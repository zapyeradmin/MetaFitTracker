#!/usr/bin/env python3
"""
Sistema de Equivalências Alimentares MetaFit 2025
Mapeamento científico baseado em categorias e propriedades nutricionais
"""

import os
import asyncio
import asyncpg
from typing import List, Dict, Any, Tuple

DATABASE_URL = os.getenv('DATABASE_URL')

# Mapeamento de equivalências por categoria
EQUIVALENCE_RULES = {
    # Proteínas Animais - Diversidade de sabores mantendo perfil proteico
    "Proteína da Carne": {
        "primary_categories": ["Proteína da Carne", "Proteína da Ave", "Proteína do Peixe"],
        "secondary_categories": ["Proteína do Ovo", "Proteínas"],
        "focus": "proteins",
        "variance_threshold": 0.3
    },
    
    "Proteína da Ave": {
        "primary_categories": ["Proteína da Ave", "Proteína da Carne", "Proteína do Peixe"],
        "secondary_categories": ["Proteína do Ovo", "Proteínas"],
        "focus": "proteins", 
        "variance_threshold": 0.3
    },
    
    "Proteína do Peixe": {
        "primary_categories": ["Proteína do Peixe", "Proteína da Carne", "Proteína da Ave"],
        "secondary_categories": ["Proteína do Ovo", "Proteínas"],
        "focus": "proteins",
        "variance_threshold": 0.3
    },
    
    "Proteína do Ovo": {
        "primary_categories": ["Proteína do Ovo", "Proteínas"],
        "secondary_categories": ["Proteína da Ave", "Proteína da Carne", "Proteína do Peixe"],
        "focus": "proteins",
        "variance_threshold": 0.2
    },
    
    # Proteínas Vegetais - Foco em diversidade vegetal
    "Proteína Vegetal": {
        "primary_categories": ["Proteína Vegetal", "Suplementos alimentares"],
        "secondary_categories": ["Laticínio"],
        "focus": "proteins",
        "variance_threshold": 0.4
    },
    
    # Carboidratos - Variação entre simples e complexos
    "Carboidratos Complexos": {
        "primary_categories": ["Carboidratos Complexos", "Carboidratos Simples"],
        "secondary_categories": ["Industrializado Processados"],
        "focus": "carbohydrates",
        "variance_threshold": 0.4
    },
    
    "Carboidratos Simples": {
        "primary_categories": ["Carboidratos Simples", "Carboidratos Complexos"],
        "secondary_categories": ["Frutas"],
        "focus": "carbohydrates",
        "variance_threshold": 0.3
    },
    
    # Frutas - Diversidade de sabores e texturas
    "Frutas": {
        "primary_categories": ["Frutas", "Frutas Ácidas", "Frutas Ricas em Água", "Frutas Ricas em Fibras"],
        "secondary_categories": ["Verduras"],
        "focus": "carbohydrates",
        "variance_threshold": 0.5
    },
    
    "Frutas Ácidas": {
        "primary_categories": ["Frutas Ácidas", "Frutas", "Frutas Ricas em Água"],
        "secondary_categories": ["Bebida Não Alcoólica"],
        "focus": "carbohydrates",
        "variance_threshold": 0.4
    },
    
    "Frutas Ricas em Água": {
        "primary_categories": ["Frutas Ricas em Água", "Frutas", "Frutas Ácidas"],
        "secondary_categories": ["Bebida Não Alcoólica"],
        "focus": "carbohydrates",
        "variance_threshold": 0.4
    },
    
    "Frutas Ricas em Fibras": {
        "primary_categories": ["Frutas Ricas em Fibras", "Frutas", "Verduras"],
        "secondary_categories": ["Carboidratos Complexos"],
        "focus": "fiber",
        "variance_threshold": 0.3
    },
    
    # Verduras - Foco em variedade nutricional
    "Verduras": {
        "primary_categories": ["Verduras"],
        "secondary_categories": ["Frutas Ricas em Fibras", "Alimento In Natura"],
        "focus": "fiber",
        "variance_threshold": 0.6
    },
    
    # Gorduras - Foco em perfil lipídico
    "Gorduras": {
        "primary_categories": ["Gorduras", "Sementes Oleaginosas"],
        "secondary_categories": ["Laticínio"],
        "focus": "fats",
        "variance_threshold": 0.3
    },
    
    "Sementes Oleaginosas": {
        "primary_categories": ["Sementes Oleaginosas", "Gorduras"],
        "secondary_categories": ["Proteína Vegetal"],
        "focus": "fats",
        "variance_threshold": 0.2
    },
    
    # Laticínios - Diversidade de texturas
    "Laticínio": {
        "primary_categories": ["Laticínio", "Mistura Láctea"],
        "secondary_categories": ["Proteína Vegetal"],
        "focus": "proteins",
        "variance_threshold": 0.4
    },
    
    "Mistura Láctea": {
        "primary_categories": ["Mistura Láctea", "Laticínio"],
        "secondary_categories": ["Carboidratos Complexos"],
        "focus": "proteins",
        "variance_threshold": 0.4
    },
    
    # Suplementos - Foco em finalidade específica
    "Suplementos alimentares": {
        "primary_categories": ["Suplementos alimentares"],
        "secondary_categories": ["Proteína Vegetal", "Proteínas"],
        "focus": "proteins",
        "variance_threshold": 0.2
    },
    
    # Processados - Alternativas dentro do grupo
    "Industrializado Processados": {
        "primary_categories": ["Industrializado Processados", "Industrializado Minimamente Processado"],
        "secondary_categories": ["Carboidratos Complexos"],
        "focus": "calories",
        "variance_threshold": 0.5
    },
    
    "Industrializado Ultra Processado": {
        "primary_categories": ["Industrializado Ultra Processado", "Industrializado Processados"],
        "secondary_categories": ["Carboidratos Simples"],
        "focus": "calories",
        "variance_threshold": 0.4
    },
    
    "Industrializado Minimamente Processado": {
        "primary_categories": ["Industrializado Minimamente Processado", "Industrializado Processados"],
        "secondary_categories": ["Alimento In Natura"],
        "focus": "calories",
        "variance_threshold": 0.3
    },
    
    # Bebidas - Alternativas líquidas
    "Bebida Não Alcoólica": {
        "primary_categories": ["Bebida Não Alcoólica"],
        "secondary_categories": ["Frutas Ácidas", "Frutas Ricas em Água"],
        "focus": "carbohydrates",
        "variance_threshold": 0.6
    },
    
    "Bebida Alcoólica": {
        "primary_categories": ["Bebida Alcoólica"],
        "secondary_categories": ["Bebida Não Alcoólica"],
        "focus": "calories",
        "variance_threshold": 0.4
    },
    
    # Outros
    "Alimento In Natura": {
        "primary_categories": ["Alimento In Natura", "Verduras"],
        "secondary_categories": ["Industrializado Minimamente Processado"],
        "focus": "fiber",
        "variance_threshold": 0.5
    },
    
    "Miscelânea": {
        "primary_categories": ["Miscelânea", "Gorduras"],
        "secondary_categories": ["Carboidratos Simples"],
        "focus": "calories",
        "variance_threshold": 0.7
    },
    
    "Proteínas": {
        "primary_categories": ["Proteínas", "Proteína do Ovo"],
        "secondary_categories": ["Suplementos alimentares", "Proteína Vegetal"],
        "focus": "proteins",
        "variance_threshold": 0.2
    }
}

def calculate_nutritional_score(food1: Dict, food2: Dict, focus: str) -> float:
    """Calcula score de similaridade nutricional focado em um macronutriente"""
    
    # Pesos por macronutriente dependendo do foco
    weights = {
        "proteins": {"proteins": 0.6, "calories": 0.2, "carbohydrates": 0.1, "fats": 0.1},
        "carbohydrates": {"carbohydrates": 0.6, "calories": 0.2, "proteins": 0.1, "fats": 0.1},
        "fats": {"fats": 0.6, "calories": 0.2, "proteins": 0.1, "carbohydrates": 0.1},
        "fiber": {"fiber": 0.5, "carbohydrates": 0.3, "calories": 0.2},
        "calories": {"calories": 0.5, "proteins": 0.2, "carbohydrates": 0.15, "fats": 0.15}
    }
    
    weight_set = weights.get(focus, weights["calories"])
    
    score = 0.0
    total_weight = 0.0
    
    for nutrient, weight in weight_set.items():
        if nutrient == "fiber" and (food1.get('fiber') is None or food2.get('fiber') is None):
            continue
            
        val1 = food1.get(nutrient, 0) or 0
        val2 = food2.get(nutrient, 0) or 0
        
        if val1 == 0 and val2 == 0:
            similarity = 1.0
        elif val1 == 0 or val2 == 0:
            similarity = 0.0
        else:
            # Similaridade baseada na diferença relativa
            diff = abs(val1 - val2) / max(val1, val2)
            similarity = max(0, 1 - diff)
        
        score += similarity * weight
        total_weight += weight
    
    return score / total_weight if total_weight > 0 else 0.0

async def get_all_foods() -> List[Dict]:
    """Carrega todos os alimentos do banco"""
    conn = await asyncpg.connect(DATABASE_URL)
    try:
        rows = await conn.fetch("""
            SELECT id, name, category, calories, proteins, carbohydrates, 
                   fats, fiber, sodium, is_vegan, is_vegetarian, is_gluten_free
            FROM foods 
            ORDER BY category, name
        """)
        
        foods = []
        for row in rows:
            food = dict(row)
            # Garantir que fiber não seja None
            if food['fiber'] is None:
                food['fiber'] = 0.0
            foods.append(food)
        
        return foods
    finally:
        await conn.close()

async def find_best_equivalents(target_food: Dict, all_foods: List[Dict]) -> List[Dict]:
    """Encontra as 2 melhores equivalências para um alimento"""
    
    category = target_food['category']
    rules = EQUIVALENCE_RULES.get(category)
    
    if not rules:
        return []
    
    # Coletar candidatos das categorias primárias e secundárias
    candidates = []
    
    # Primeira prioridade: categorias primárias
    for cat in rules['primary_categories']:
        candidates.extend([f for f in all_foods if f['category'] == cat and f['id'] != target_food['id']])
    
    # Segunda prioridade: categorias secundárias
    for cat in rules.get('secondary_categories', []):
        candidates.extend([f for f in all_foods if f['category'] == cat and f['id'] != target_food['id']])
    
    if not candidates:
        return []
    
    # Calcular scores e filtrar por variance_threshold
    scored_candidates = []
    focus = rules['focus']
    variance_threshold = rules['variance_threshold']
    
    for candidate in candidates:
        score = calculate_nutritional_score(target_food, candidate, focus)
        
        # Aplicar threshold baseado na categoria
        if score >= (1 - variance_threshold):
            scored_candidates.append({
                'food': candidate,
                'score': score,
                'category_priority': 'primary' if candidate['category'] in rules['primary_categories'] else 'secondary'
            })
    
    # Ordenar por prioridade de categoria e depois por score
    scored_candidates.sort(key=lambda x: (
        x['category_priority'] == 'secondary',  # Primary first
        -x['score']  # Higher score first
    ))
    
    # Retornar as 2 melhores, priorizando diversidade de categoria quando possível
    results = []
    used_categories = set()
    
    # Primeira passada: priorizar diferentes categorias
    for candidate in scored_candidates:
        if len(results) >= 2:
            break
        if candidate['food']['category'] not in used_categories:
            results.append(candidate)
            used_categories.add(candidate['food']['category'])
    
    # Segunda passada: completar com melhores scores se necessário
    for candidate in scored_candidates:
        if len(results) >= 2:
            break
        if candidate not in results:
            results.append(candidate)
    
    return results[:2]

async def create_equivalences_table():
    """Cria tabela de equivalências no banco"""
    conn = await asyncpg.connect(DATABASE_URL)
    try:
        await conn.execute("""
            DROP TABLE IF EXISTS food_equivalences;
            
            CREATE TABLE food_equivalences (
                id SERIAL PRIMARY KEY,
                food_id INTEGER NOT NULL REFERENCES foods(id),
                equivalent_food_id INTEGER NOT NULL REFERENCES foods(id),
                score REAL NOT NULL,
                position INTEGER NOT NULL CHECK (position IN (1, 2)),
                created_at TIMESTAMP DEFAULT NOW(),
                UNIQUE(food_id, position)
            );
            
            CREATE INDEX idx_food_equivalences_food_id ON food_equivalences(food_id);
            CREATE INDEX idx_food_equivalences_score ON food_equivalences(score DESC);
        """)
        print("✓ Tabela food_equivalences criada")
    finally:
        await conn.close()

async def populate_equivalences():
    """Popula tabela de equivalências para todos os alimentos"""
    
    all_foods = await get_all_foods()
    print(f"Processando equivalências para {len(all_foods)} alimentos...")
    
    conn = await asyncpg.connect(DATABASE_URL)
    try:
        total_processed = 0
        total_equivalences = 0
        
        for food in all_foods:
            equivalents = await find_best_equivalents(food, all_foods)
            
            if equivalents:
                for position, equiv in enumerate(equivalents, 1):
                    await conn.execute("""
                        INSERT INTO food_equivalences (food_id, equivalent_food_id, score, position)
                        VALUES ($1, $2, $3, $4)
                        ON CONFLICT (food_id, position) DO UPDATE SET
                            equivalent_food_id = EXCLUDED.equivalent_food_id,
                            score = EXCLUDED.score
                    """, food['id'], equiv['food']['id'], equiv['score'], position)
                    
                total_equivalences += len(equivalents)
            
            total_processed += 1
            if total_processed % 50 == 0:
                print(f"✓ Processados {total_processed}/{len(all_foods)} alimentos")
        
        print(f"✓ {total_equivalences} equivalências criadas para {total_processed} alimentos")
        
    finally:
        await conn.close()

async def verify_equivalences():
    """Verifica o resultado das equivalências"""
    conn = await asyncpg.connect(DATABASE_URL)
    try:
        # Estatísticas gerais
        total = await conn.fetchval("SELECT COUNT(*) FROM food_equivalences")
        foods_with_equiv = await conn.fetchval("SELECT COUNT(DISTINCT food_id) FROM food_equivalences")
        
        print(f"\n📊 VERIFICAÇÃO DE EQUIVALÊNCIAS:")
        print(f"Total de equivalências: {total}")
        print(f"Alimentos com equivalências: {foods_with_equiv}")
        
        # Top categorias com mais equivalências
        cat_stats = await conn.fetch("""
            SELECT f.category, COUNT(*) as equiv_count
            FROM food_equivalences fe
            JOIN foods f ON fe.food_id = f.id
            GROUP BY f.category
            ORDER BY equiv_count DESC
            LIMIT 10
        """)
        
        print(f"\n🏷️ TOP CATEGORIAS COM EQUIVALÊNCIAS:")
        for row in cat_stats:
            print(f"  {row['category']}: {row['equiv_count']} equivalências")
        
        # Exemplo de equivalências
        examples = await conn.fetch("""
            SELECT 
                f1.name as food_name,
                f1.category as food_category,
                f2.name as equiv_name,
                f2.category as equiv_category,
                fe.score,
                fe.position
            FROM food_equivalences fe
            JOIN foods f1 ON fe.food_id = f1.id
            JOIN foods f2 ON fe.equivalent_food_id = f2.id
            WHERE f1.category IN ('Proteína da Carne', 'Frutas', 'Verduras')
            ORDER BY f1.category, fe.food_id, fe.position
            LIMIT 15
        """)
        
        print(f"\n🔍 EXEMPLOS DE EQUIVALÊNCIAS:")
        current_food = None
        for ex in examples:
            if ex['food_name'] != current_food:
                print(f"\n  {ex['food_name']} ({ex['food_category']}):")
                current_food = ex['food_name']
            print(f"    {ex['position']}ª opção: {ex['equiv_name']} ({ex['equiv_category']}) - Score: {ex['score']:.3f}")
        
    finally:
        await conn.close()

async def main():
    """Função principal"""
    print("🔄 CRIANDO SISTEMA DE EQUIVALÊNCIAS METAFIT 2025")
    print("=" * 60)
    
    # 1. Criar tabela
    await create_equivalences_table()
    
    # 2. Processar equivalências
    await populate_equivalences()
    
    # 3. Verificar resultado
    await verify_equivalences()
    
    print("\n🎉 SISTEMA DE EQUIVALÊNCIAS CRIADO COM SUCESSO!")
    print("Equivalências baseadas em categorias e perfil nutricional")

if __name__ == "__main__":
    asyncio.run(main())