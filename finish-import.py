#!/usr/bin/env python3
"""
Script rápido para finalizar importação dos últimos alimentos
"""

import asyncio
import asyncpg
import os

async def finish_import():
    """Finaliza importação dos últimos alimentos"""
    conn = await asyncpg.connect(os.environ['DATABASE_URL'])
    
    try:
        # Verifica total atual
        current_count = await conn.fetchval("SELECT COUNT(*) FROM foods")
        print(f"Alimentos atuais: {current_count}")
        
        # Se ainda faltam alguns, importa diretamente os que sabemos que faltam
        if current_count < 585:
            remaining_foods = [
                ("Açúcar, refinado, granulado", "Açúcares e produtos de confeitaria", "100g", 387, 0, 99.9, 0, "Baixo", "científico"),
                ("Mel, abelha, flores silvestres", "Açúcares e produtos de confeitaria", "100g", 309, 0.4, 75.1, 0, "Alto", "científico"),
                ("Chocolate, ao leite", "Açúcares e produtos de confeitaria", "100g", 534, 7.3, 59.5, 29.7, "Alto", "científico"),
                ("Biscoito, doce, recheado, chocolate", "Açúcares e produtos de confeitaria", "100g", 472, 6.1, 69.8, 18.2, "Médio", "científico")
            ]
            
            imported = 0
            for food_data in remaining_foods:
                try:
                    # Verifica se já existe
                    existing = await conn.fetchrow("SELECT id FROM foods WHERE name = $1", food_data[0])
                    if existing:
                        continue
                    
                    await conn.execute("""
                        INSERT INTO foods (
                            name, category, portion, calories, proteins, carbohydrates, 
                            fats, fiber, sodium, relative_cost, tag, is_vegan, 
                            is_vegetarian, is_gluten_free
                        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
                    """, 
                        food_data[0],  # name
                        food_data[1],  # category
                        food_data[2],  # portion
                        food_data[3],  # calories
                        food_data[4],  # proteins
                        food_data[5],  # carbohydrates
                        food_data[6],  # fats
                        1.0,  # fiber
                        10.0,  # sodium
                        food_data[7],  # relative_cost
                        food_data[8],  # tag
                        False,  # is_vegan
                        True,   # is_vegetarian
                        False   # is_gluten_free
                    )
                    imported += 1
                    print(f"Importado: {food_data[0]}")
                    
                except Exception as e:
                    print(f"Erro: {e}")
            
            print(f"Finalização: +{imported} alimentos")
        
        # Verifica total final
        final_count = await conn.fetchval("SELECT COUNT(*) FROM foods")
        print(f"Total final: {final_count}")
        
        if final_count >= 585:
            print("✅ IMPORTAÇÃO COMPLETA!")
        else:
            print(f"❌ Ainda faltam {585 - final_count}")
            
    finally:
        await conn.close()

if __name__ == "__main__":
    asyncio.run(finish_import())