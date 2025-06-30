"""
Script para gerar equivalências para TODOS os 595 alimentos
Algoritmo otimizado para criação em massa
"""
import asyncio
import asyncpg
import os
from typing import Dict, List, Tuple

async def get_database_connection():
    """Conecta ao banco PostgreSQL"""
    return await asyncpg.connect(os.environ["DATABASE_URL"])

async def get_all_foods(conn) -> List[Dict]:
    """Carrega todos os alimentos"""
    query = """
    SELECT id, name, category, calories, proteins, carbohydrates, fats
    FROM foods 
    ORDER BY id
    """
    rows = await conn.fetch(query)
    return [dict(row) for row in rows]

async def get_existing_equivalences(conn) -> set:
    """Obtém IDs dos alimentos que já têm equivalências"""
    query = "SELECT DISTINCT food_id FROM food_equivalences"
    rows = await conn.fetch(query)
    return {row['food_id'] for row in rows}

def calculate_similarity_score(food1: Dict, food2: Dict) -> float:
    """Calcula score de similaridade nutricional"""
    # Peso maior para proteínas (importante para equivalências)
    protein_diff = abs(food1['proteins'] - food2['proteins']) * 2
    calorie_diff = abs(food1['calories'] - food2['calories']) * 0.5
    carb_diff = abs(food1['carbohydrates'] - food2['carbohydrates']) * 1
    fat_diff = abs(food1['fats'] - food2['fats']) * 1.5
    
    total_diff = protein_diff + calorie_diff + carb_diff + fat_diff
    
    # Converte diferença em score (0-1), menor diferença = maior score
    max_possible_diff = 200  # Valor estimado máximo de diferença
    return max(0, 1 - (total_diff / max_possible_diff))

def find_best_equivalents(target_food: Dict, all_foods: List[Dict]) -> List[Tuple[int, float]]:
    """Encontra as 2 melhores equivalências para um alimento"""
    candidates = []
    
    for food in all_foods:
        if food['id'] == target_food['id']:
            continue
            
        # Priorizar mesma categoria para não-proteínas
        same_category = food['category'] == target_food['category']
        
        # Para proteínas, permitir qualquer categoria de proteína
        is_protein_match = (
            ('Proteína' in target_food['category'] or 'Carne' in target_food['category']) and
            ('Proteína' in food['category'] or 'Carne' in food['category'])
        )
        
        # Calcular score base
        base_score = calculate_similarity_score(target_food, food)
        
        # Bonus por categoria
        if same_category:
            final_score = base_score + 0.3
        elif is_protein_match:
            final_score = base_score + 0.2
        else:
            final_score = base_score
            
        candidates.append((food['id'], min(final_score, 1.0)))
    
    # Ordenar por score e pegar os 2 melhores
    candidates.sort(key=lambda x: x[1], reverse=True)
    return candidates[:2]

async def insert_equivalences_batch(conn, equivalences: List[Tuple]):
    """Insere equivalências em lote"""
    if not equivalences:
        return
        
    query = """
    INSERT INTO food_equivalences (food_id, equivalent_food_id, score, position)
    VALUES ($1, $2, $3, $4)
    ON CONFLICT (food_id, equivalent_food_id) DO UPDATE SET
    score = EXCLUDED.score,
    position = EXCLUDED.position
    """
    
    await conn.executemany(query, equivalences)

async def generate_all_equivalences():
    """Gera equivalências para todos os alimentos"""
    conn = await get_database_connection()
    
    try:
        print("🔄 Carregando alimentos...")
        all_foods = await get_all_foods(conn)
        existing_equivalences = await get_existing_equivalences(conn)
        
        print(f"📊 Total de alimentos: {len(all_foods)}")
        print(f"📊 Alimentos com equivalências: {len(existing_equivalences)}")
        
        foods_without_equiv = [f for f in all_foods if f['id'] not in existing_equivalences]
        print(f"📊 Alimentos SEM equivalências: {len(foods_without_equiv)}")
        
        # Processar em lotes de 50
        batch_size = 50
        total_processed = 0
        
        for i in range(0, len(foods_without_equiv), batch_size):
            batch = foods_without_equiv[i:i + batch_size]
            equivalences_to_insert = []
            
            for food in batch:
                best_equivalents = find_best_equivalents(food, all_foods)
                
                for position, (equiv_id, score) in enumerate(best_equivalents, 1):
                    equivalences_to_insert.append((
                        food['id'],
                        equiv_id, 
                        round(score, 3),
                        position
                    ))
            
            # Inserir lote
            if equivalences_to_insert:
                await insert_equivalences_batch(conn, equivalences_to_insert)
                total_processed += len(batch)
                print(f"✅ Processados {total_processed}/{len(foods_without_equiv)} alimentos")
        
        # Verificar resultado final
        final_count = await conn.fetchval("SELECT COUNT(DISTINCT food_id) FROM food_equivalences")
        total_equivalences = await conn.fetchval("SELECT COUNT(*) FROM food_equivalences")
        
        print(f"\n🎉 CONCLUÍDO!")
        print(f"📊 Alimentos com equivalências: {final_count}/595")
        print(f"📊 Total de equivalências: {total_equivalences}")
        
    finally:
        await conn.close()

if __name__ == "__main__":
    asyncio.run(generate_all_equivalences())