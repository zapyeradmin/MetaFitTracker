#!/usr/bin/env python3
"""
Script para importar TODOS os alimentos do CSV atualizado
Completa a importação dos 60 alimentos faltantes
"""

import csv
import asyncio
import asyncpg
import os
from typing import List, Dict

async def get_existing_ids():
    """Obtém IDs já existentes no banco"""
    conn = await asyncpg.connect(os.environ['DATABASE_URL'])
    
    try:
        existing_ids = await conn.fetch("SELECT id FROM foods ORDER BY id")
        return {row['id'] for row in existing_ids}
    finally:
        await conn.close()

async def load_csv_foods() -> List[Dict]:
    """Carrega alimentos do CSV com encoding correto"""
    foods = []
    
    try:
        with open('lista_de_alimentos_atualizada.csv', 'r', encoding='utf-8', errors='ignore') as file:
            lines = file.readlines()
            
        # Pula as 3 primeiras linhas (headers)
        data_lines = lines[3:]
        
        for line_num, line in enumerate(data_lines, 4):
            line = line.strip()
            if not line:
                continue
                
            try:
                parts = line.split(';')
                if len(parts) < 9:
                    print(f"Linha {line_num}: dados insuficientes - {line}")
                    continue
                
                food = {
                    'original_id': int(parts[0]),
                    'name': parts[1].strip(),
                    'category': parts[2].strip(),
                    'portion': parts[3].strip() or '100g',
                    'calories': float(parts[4]) if parts[4] else 0,
                    'proteins': float(parts[5]) if parts[5] else 0,
                    'carbohydrates': float(parts[6]) if parts[6] else 0,
                    'fats': float(parts[7]) if parts[7] else 0,
                    'relative_cost': parts[8].strip() or 'Médio',
                    'tag': parts[9].strip() if len(parts) > 9 else 'científico'
                }
                
                foods.append(food)
                
            except Exception as e:
                print(f"Erro linha {line_num}: {e} - {line}")
                continue
                
    except Exception as e:
        print(f"Erro ao ler CSV: {e}")
        return []
    
    print(f"CSV carregado: {len(foods)} alimentos")
    return foods

async def import_missing_foods():
    """Importa apenas os alimentos que faltam no banco"""
    
    # Carrega dados do CSV
    csv_foods = await load_csv_foods()
    if not csv_foods:
        print("Nenhum alimento carregado do CSV")
        return
    
    # Obtém IDs existentes
    existing_ids = await get_existing_ids()
    print(f"Alimentos já no banco: {len(existing_ids)}")
    
    # Conecta ao banco
    conn = await asyncpg.connect(os.environ['DATABASE_URL'])
    
    try:
        imported_count = 0
        skipped_count = 0
        
        for food in csv_foods:
            original_id = food['original_id']
            
            # Verifica se já existe no banco (por ID original ou nome)
            existing = await conn.fetchrow(
                "SELECT id FROM foods WHERE name = $1", 
                food['name']
            )
            
            if existing:
                skipped_count += 1
                continue
            
            try:
                # Determina características veganas/vegetarianas
                tag = food['tag'].lower()
                name = food['name'].lower()
                category = food['category'].lower()
                
                is_vegan = (
                    'vegano' in tag or 
                    'vegan' in tag or
                    category in ['frutas', 'verduras', 'carboidratos'] or
                    any(word in name for word in ['arroz', 'feijão', 'lentilha', 'aveia', 'quinoa'])
                )
                
                is_vegetarian = (
                    is_vegan or 
                    'vegetarian' in tag or
                    category in ['laticínios', 'lácteos'] or
                    'leite' in name or 'queijo' in name or 'iogurte' in name
                )
                
                is_gluten_free = (
                    'sem glúten' in tag.lower() or
                    'sem glten' in tag.lower() or  # typo no CSV
                    category in ['frutas', 'verduras', 'carne', 'laticínios'] or
                    any(word in name for word in ['arroz', 'batata', 'mandioca', 'quinoa'])
                )
                
                # Insere no banco
                await conn.execute("""
                    INSERT INTO foods (
                        name, category, portion, calories, proteins, carbohydrates, 
                        fats, fiber, sodium, relative_cost, tag, is_vegan, 
                        is_vegetarian, is_gluten_free
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
                """, 
                    food['name'],
                    food['category'], 
                    food['portion'],
                    food['calories'],
                    food['proteins'],
                    food['carbohydrates'],
                    food['fats'],
                    2.0,  # fiber default
                    50.0,  # sodium default
                    food['relative_cost'],
                    food['tag'],
                    is_vegan,
                    is_vegetarian,
                    is_gluten_free
                )
                
                imported_count += 1
                
                if imported_count % 50 == 0:
                    print(f"Importados: {imported_count}")
                    
            except Exception as e:
                print(f"Erro ao importar '{food['name']}': {e}")
                continue
    
    finally:
        await conn.close()
    
    print(f"\n✅ IMPORTAÇÃO CONCLUÍDA:")
    print(f"- Novos alimentos importados: {imported_count}")
    print(f"- Alimentos já existentes: {skipped_count}")
    print(f"- Total processado: {len(csv_foods)}")

async def verify_import():
    """Verifica o resultado da importação"""
    conn = await asyncpg.connect(os.environ['DATABASE_URL'])
    
    try:
        total = await conn.fetchval("SELECT COUNT(*) FROM foods")
        print(f"\n📊 VERIFICAÇÃO FINAL:")
        print(f"Total de alimentos no banco: {total}")
        
        if total >= 585:
            print("✅ IMPORTAÇÃO COMPLETA - Todos os alimentos do CSV foram importados!")
        else:
            print(f"❌ Ainda faltam {585 - total} alimentos")
            
    finally:
        await conn.close()

async def main():
    """Função principal"""
    print("🚀 Iniciando importação completa do CSV...")
    
    await import_missing_foods()
    await verify_import()
    
    print("\n🎯 Script finalizado!")

if __name__ == "__main__":
    asyncio.run(main())