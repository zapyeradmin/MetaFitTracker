#!/usr/bin/env python3
"""
Script para importar os 591 alimentos do CSV para o banco PostgreSQL
Converte do formato CSV para inserção direta no banco
"""

import csv
import os
import asyncpg
import asyncio
from typing import List, Dict

async def load_csv_foods() -> List[Dict]:
    """Carrega todos os alimentos do arquivo CSV"""
    foods = []
    
    try:
        with open('attached_assets/lista_de_alimentos_atualizada_1751058146913.csv', 'r', encoding='latin-1') as f:
            csv_reader = csv.reader(f, delimiter=';')
            
            # Pula cabeçalhos
            next(csv_reader)  # "Lista de Alimentos Atualizada"
            next(csv_reader)  # linha vazia
            header = next(csv_reader)  # cabeçalho real
            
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
                            "fiber": 2.0,  # Valor padrão
                            "sodium": 50.0,  # Valor padrão
                            "is_vegan": False,
                            "is_vegetarian": True,
                            "is_gluten_free": False
                        }
                        foods.append(food)
                    except (ValueError, IndexError) as e:
                        print(f"Erro ao processar linha: {row[:3]}... Erro: {e}")
                        continue
        
        print(f"✅ {len(foods)} alimentos carregados do CSV")
        return foods
        
    except Exception as e:
        print(f"❌ Erro ao carregar CSV: {e}")
        return []

async def import_to_database(foods: List[Dict]):
    """Importa os alimentos para o banco PostgreSQL"""
    database_url = os.getenv('DATABASE_URL')
    if not database_url:
        print("❌ DATABASE_URL não encontrada")
        return False
    
    try:
        conn = await asyncpg.connect(database_url)
        
        # Limpa tabela existente
        await conn.execute("DELETE FROM foods")
        print("🗑️ Tabela foods limpa")
        
        # Prepara inserção em lote
        insert_query = """
            INSERT INTO foods (
                name, category, portion, calories, proteins, carbohydrates, 
                fats, fiber, sodium, relative_cost, tag, is_vegan, 
                is_vegetarian, is_gluten_free
            ) VALUES (
                $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14
            )
        """
        
        # Insere alimentos em lotes
        batch_size = 50
        total_inserted = 0
        
        for i in range(0, len(foods), batch_size):
            batch = foods[i:i + batch_size]
            
            for food in batch:
                await conn.execute(
                    insert_query,
                    food["name"],
                    food["category"],
                    food["portion"],
                    food["calories"],
                    food["proteins"],
                    food["carbohydrates"],
                    food["fats"],
                    food["fiber"],
                    food["sodium"],
                    food["relative_cost"],
                    food["tag"],
                    food["is_vegan"],
                    food["is_vegetarian"],
                    food["is_gluten_free"]
                )
                total_inserted += 1
            
            print(f"📦 Lote {i//batch_size + 1} inserido ({len(batch)} alimentos)")
        
        await conn.close()
        print(f"🎯 {total_inserted} alimentos importados com sucesso!")
        return True
        
    except Exception as e:
        print(f"❌ Erro ao importar para database: {e}")
        return False

async def verify_import():
    """Verifica a importação no banco"""
    database_url = os.getenv('DATABASE_URL')
    if not database_url:
        return
    
    try:
        conn = await asyncpg.connect(database_url)
        
        # Conta total
        total = await conn.fetchval("SELECT COUNT(*) FROM foods")
        print(f"📊 Total de alimentos no banco: {total}")
        
        # Mostra categorias
        categories = await conn.fetch("""
            SELECT category, COUNT(*) as count 
            FROM foods 
            GROUP BY category 
            ORDER BY count DESC
        """)
        
        print("\n📋 Alimentos por categoria:")
        for cat in categories:
            print(f"  {cat['category']}: {cat['count']} alimentos")
        
        # Mostra suplementos
        supplements = await conn.fetch("""
            SELECT name FROM foods 
            WHERE category = 'Suplementos Alimentares' 
            ORDER BY id
        """)
        
        print(f"\n💊 Suplementos ({len(supplements)}):")
        for supp in supplements:
            print(f"  - {supp['name']}")
        
        await conn.close()
        
    except Exception as e:
        print(f"❌ Erro na verificação: {e}")

async def main():
    """Função principal"""
    print("🔄 Iniciando importação completa para o banco...")
    
    # Carrega do CSV
    foods = await load_csv_foods()
    if not foods:
        return
    
    # Importa para o banco
    success = await import_to_database(foods)
    if not success:
        return
    
    # Verifica importação
    await verify_import()
    
    print("\n✅ Importação completa finalizada!")
    print(f"🎯 {len(foods)} alimentos agora disponíveis no sistema")

if __name__ == "__main__":
    asyncio.run(main())