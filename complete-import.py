#!/usr/bin/env python3
"""
Script otimizado para finalizar a importação dos alimentos restantes
"""

import csv
import os
import asyncpg
import asyncio

async def complete_import():
    """Finaliza a importação dos alimentos restantes"""
    database_url = os.getenv('DATABASE_URL')
    if not database_url:
        print("❌ DATABASE_URL não encontrada")
        return
    
    try:
        conn = await asyncpg.connect(database_url)
        
        # Conta quantos já temos
        current_count = await conn.fetchval("SELECT COUNT(*) FROM foods")
        print(f"📊 Alimentos atuais no banco: {current_count}")
        
        # Se temos menos de 500, continua importação
        if current_count < 500:
            # Carrega CSV novamente
            foods = []
            with open('attached_assets/lista_de_alimentos_atualizada_1751058146913.csv', 'r', encoding='latin-1') as f:
                csv_reader = csv.reader(f, delimiter=';')
                next(csv_reader)  # Skip headers
                next(csv_reader)
                next(csv_reader)
                
                for row in csv_reader:
                    if len(row) >= 9 and row[0].strip().isdigit():
                        try:
                            food = {
                                "name": row[1].strip(),
                                "category": row[2].strip(),
                                "portion": row[3].strip(),
                                "calories": float(row[4].strip().replace(',', '.')),
                                "proteins": float(row[5].strip().replace(',', '.')),
                                "carbohydrates": float(row[6].strip().replace(',', '.')),
                                "fats": float(row[7].strip().replace(',', '.')),
                                "relative_cost": row[8].strip() if len(row) > 8 else "Médio",
                                "tag": row[9].strip() if len(row) > 9 else "científico",
                            }
                            foods.append(food)
                        except (ValueError, IndexError):
                            continue
            
            # Verifica quais já existem
            existing_names = await conn.fetch("SELECT name FROM foods")
            existing_set = {row['name'] for row in existing_names}
            
            # Filtra apenas novos
            new_foods = [f for f in foods if f['name'] not in existing_set]
            
            print(f"🔄 Importando {len(new_foods)} alimentos restantes...")
            
            # Insere novos alimentos
            insert_query = """
                INSERT INTO foods (
                    name, category, portion, calories, proteins, carbohydrates, 
                    fats, fiber, sodium, relative_cost, tag, is_vegan, 
                    is_vegetarian, is_gluten_free
                ) VALUES (
                    $1, $2, $3, $4, $5, $6, $7, 2.0, 50.0, $8, $9, false, true, false
                )
            """
            
            for food in new_foods:
                await conn.execute(
                    insert_query,
                    food["name"],
                    food["category"], 
                    food["portion"],
                    food["calories"],
                    food["proteins"],
                    food["carbohydrates"],
                    food["fats"],
                    food["relative_cost"],
                    food["tag"]
                )
        
        # Conta final
        final_count = await conn.fetchval("SELECT COUNT(*) FROM foods")
        print(f"✅ Total final: {final_count} alimentos")
        
        # Mostra categorias
        categories = await conn.fetch("""
            SELECT category, COUNT(*) as count 
            FROM foods 
            GROUP BY category 
            ORDER BY count DESC
        """)
        
        print("\n📋 Categorias:")
        for cat in categories:
            print(f"  {cat['category']}: {cat['count']}")
        
        await conn.close()
        
    except Exception as e:
        print(f"❌ Erro: {e}")

if __name__ == "__main__":
    asyncio.run(complete_import())