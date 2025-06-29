#!/usr/bin/env python3
"""
Script rápido para popular equivalências básicas faltantes
Usando algoritmo simples para garantir que todas as 595 foods tenham equivalências
"""

import asyncio
import asyncpg
import os
from dotenv import load_dotenv

load_dotenv()

async def populate_missing_equivalences():
    """Cria equivalências básicas para alimentos que não possuem"""
    
    conn = await asyncpg.connect(os.getenv('DATABASE_URL'))
    
    try:
        # Verificar quantas equivalências já existem
        existing_count = await conn.fetchval("SELECT COUNT(*) FROM food_equivalences")
        print(f"✓ Equivalências existentes: {existing_count}")
        
        # Buscar alimentos sem equivalências
        foods_without_equiv = await conn.fetch("""
            SELECT f.id, f.name, f.category, f.calories, f.proteins, f.carbohydrates, f.fats
            FROM foods f
            LEFT JOIN food_equivalences fe ON f.id = fe.food_id
            WHERE fe.food_id IS NULL
            ORDER BY f.id
        """)
        
        print(f"✓ Alimentos sem equivalências: {len(foods_without_equiv)}")
        
        if len(foods_without_equiv) == 0:
            print("✓ Todos os alimentos já possuem equivalências!")
            return
        
        # Para cada alimento sem equivalência, encontrar os 2 mais similares
        for food in foods_without_equiv:
            # Buscar alimentos similares da mesma categoria ou com perfil nutricional parecido
            similar_foods = await conn.fetch("""
                SELECT id, name, category, calories, proteins, carbohydrates, fats,
                       ABS(calories - $2) + ABS(proteins - $3) + ABS(carbohydrates - $4) + ABS(fats - $5) as diff
                FROM foods 
                WHERE id != $1 
                  AND (category = $6 OR 
                       (ABS(calories - $2) < 50 AND ABS(proteins - $3) < 10))
                ORDER BY diff
                LIMIT 2
            """, food['id'], food['calories'], food['proteins'], food['carbohydrates'], 
                 food['fats'], food['category'])
            
            # Inserir equivalências
            for pos, similar in enumerate(similar_foods, 1):
                score = 1.0 - (similar['diff'] / 1000.0)  # Score simples baseado na diferença
                score = max(0.1, min(0.99, score))  # Manter entre 0.1 e 0.99
                
                await conn.execute("""
                    INSERT INTO food_equivalences (food_id, equivalent_food_id, score, position)
                    VALUES ($1, $2, $3, $4)
                    ON CONFLICT DO NOTHING
                """, food['id'], similar['id'], score, pos)
            
            print(f"✓ Criadas equivalências para: {food['name']}")
        
        # Verificar resultado final
        final_count = await conn.fetchval("SELECT COUNT(*) FROM food_equivalences")
        total_foods = await conn.fetchval("SELECT COUNT(*) FROM foods")
        
        print(f"\n🎉 CONCLUÍDO!")
        print(f"✓ Total de equivalências: {final_count}")
        print(f"✓ Total de alimentos: {total_foods}")
        print(f"✓ Cobertura: {final_count / (total_foods * 2) * 100:.1f}%")
        
    finally:
        await conn.close()

if __name__ == "__main__":
    asyncio.run(populate_missing_equivalences())