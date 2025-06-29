#!/usr/bin/env python3
"""
Script para atualizar TODA a base de dados MetaFit com a lista completa 2025
Processamento completo: 595 alimentos com categorias corretas e dados científicos
"""

import os
import csv
import asyncio
import asyncpg
from typing import List, Dict, Any

# Configuração do banco
DATABASE_URL = os.getenv('DATABASE_URL')

async def clear_existing_foods():
    """Remove todos os alimentos existentes"""
    conn = await asyncpg.connect(DATABASE_URL)
    try:
        print("Limpando base de dados existente...")
        await conn.execute("DELETE FROM foods")
        print("✓ Base de dados limpa")
    finally:
        await conn.close()

def parse_numeric_value(value: str) -> float:
    """Converte string com vírgula para float"""
    if not value or value.strip() == '':
        return 0.0
    try:
        # Substitui vírgula por ponto
        cleaned = value.replace(',', '.')
        return float(cleaned)
    except ValueError:
        return 0.0

def parse_boolean(value: str) -> bool:
    """Converte Sim/Não para boolean"""
    return value.strip().lower() == 'sim'

def load_foods_from_csv() -> List[Dict[str, Any]]:
    """Carrega todos os alimentos do CSV atualizado"""
    foods = []
    
    with open('listas_de_alimentos_completa_atualizada_2025.csv', 'r', encoding='utf-8') as file:
        reader = csv.DictReader(file)
        
        for row in reader:
            food = {
                'id': int(row['ID']),
                'name': row['Nome do Alimento'].strip(),
                'category': row['Categoria'].strip(),
                'portion': row['Porção 100g'].strip(),
                'calories': parse_numeric_value(row['Calorias (kcal)']),
                'proteins': parse_numeric_value(row['Proteínas (g)']),
                'carbohydrates': parse_numeric_value(row['Carboidratos (g)']),
                'fats': parse_numeric_value(row['Gorduras (g)']),
                'fiber': parse_numeric_value(row['Fibras (g)']),
                'sodium': parse_numeric_value(row['Sódio (mg)']),
                'cost': row['Custo Relativo'].strip(),
                'dataSource': row['Origem dos Dados'].strip(),
                'isVegan': parse_boolean(row['Vegano']),
                'isVegetarian': parse_boolean(row['Vegetariano']),
                'isGlutenFree': parse_boolean(row['Sem Glúten'])
            }
            foods.append(food)
    
    return foods

async def insert_foods_batch(foods: List[Dict[str, Any]]):
    """Insere alimentos em lotes para melhor performance"""
    conn = await asyncpg.connect(DATABASE_URL)
    
    try:
        batch_size = 50
        total_foods = len(foods)
        
        print(f"Inserindo {total_foods} alimentos em lotes de {batch_size}...")
        
        for i in range(0, total_foods, batch_size):
            batch = foods[i:i + batch_size]
            
            # Preparar dados para inserção
            values = []
            for food in batch:
                values.append((
                    food['id'],
                    food['name'],
                    food['category'],
                    food['portion'],
                    food['calories'],
                    food['proteins'],
                    food['carbohydrates'],
                    food['fats'],
                    food['fiber'],
                    food['sodium'],
                    food['cost'],
                    food['dataSource'],
                    food['isVegan'],
                    food['isVegetarian'],
                    food['isGlutenFree']
                ))
            
            # Inserção em lote
            await conn.executemany("""
                INSERT INTO foods (
                    id, name, category, portion, calories, proteins, 
                    carbohydrates, fats, fiber, sodium, cost, "dataSource",
                    "isVegan", "isVegetarian", "isGlutenFree"
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
                ON CONFLICT (id) DO UPDATE SET
                    name = EXCLUDED.name,
                    category = EXCLUDED.category,
                    portion = EXCLUDED.portion,
                    calories = EXCLUDED.calories,
                    proteins = EXCLUDED.proteins,
                    carbohydrates = EXCLUDED.carbohydrates,
                    fats = EXCLUDED.fats,
                    fiber = EXCLUDED.fiber,
                    sodium = EXCLUDED.sodium,
                    cost = EXCLUDED.cost,
                    "dataSource" = EXCLUDED."dataSource",
                    "isVegan" = EXCLUDED."isVegan",
                    "isVegetarian" = EXCLUDED."isVegetarian",
                    "isGlutenFree" = EXCLUDED."isGlutenFree"
            """, values)
            
            print(f"✓ Inserido lote {i//batch_size + 1}/{(total_foods-1)//batch_size + 1}")
        
        print(f"✓ {total_foods} alimentos inseridos com sucesso!")
        
    finally:
        await conn.close()

async def verify_database():
    """Verifica o resultado da atualização"""
    conn = await asyncpg.connect(DATABASE_URL)
    try:
        # Contar total
        total = await conn.fetchval("SELECT COUNT(*) FROM foods")
        print(f"\n📊 VERIFICAÇÃO FINAL:")
        print(f"Total de alimentos: {total}")
        
        # Contar por categoria
        categories = await conn.fetch("""
            SELECT category, COUNT(*) as count 
            FROM foods 
            GROUP BY category 
            ORDER BY count DESC
        """)
        
        print(f"\n📋 DISTRIBUIÇÃO POR CATEGORIA:")
        for row in categories:
            print(f"  {row['category']}: {row['count']} alimentos")
        
        # Verificar alguns alimentos específicos
        samples = await conn.fetch("""
            SELECT id, name, category, calories, proteins 
            FROM foods 
            WHERE id IN (1, 100, 200, 300, 400, 500, 595)
            ORDER BY id
        """)
        
        print(f"\n🔍 AMOSTRAS DE VERIFICAÇÃO:")
        for food in samples:
            print(f"  ID {food['id']}: {food['name']} ({food['category']}) - {food['calories']}kcal, {food['proteins']}g prot")
        
    finally:
        await conn.close()

def analyze_csv_structure():
    """Analisa estrutura do CSV para debug"""
    print("📋 ANÁLISE DO ARQUIVO CSV:")
    
    foods = load_foods_from_csv()
    
    # Categorias únicas
    categories = set(food['category'] for food in foods)
    print(f"\n🏷️ CATEGORIAS ENCONTRADAS ({len(categories)}):")
    for cat in sorted(categories):
        count = sum(1 for food in foods if food['category'] == cat)
        print(f"  - {cat}: {count} alimentos")
    
    print(f"\n📊 TOTAL DE ALIMENTOS: {len(foods)}")
    print(f"ID mínimo: {min(food['id'] for food in foods)}")
    print(f"ID máximo: {max(food['id'] for food in foods)}")

async def main():
    """Função principal"""
    print("🚀 ATUALIZAÇÂO COMPLETA DA BASE METAFIT 2025")
    print("=" * 60)
    
    # 1. Analisar CSV
    analyze_csv_structure()
    
    # 2. Carregar dados
    print("\n📥 CARREGANDO DADOS DO CSV...")
    foods = load_foods_from_csv()
    print(f"✓ {len(foods)} alimentos carregados")
    
    # 3. Limpar base existente
    await clear_existing_foods()
    
    # 4. Inserir novos dados
    await insert_foods_batch(foods)
    
    # 5. Verificar resultado
    await verify_database()
    
    print("\n🎉 ATUALIZAÇÃO CONCLUÍDA COM SUCESSO!")
    print("Base de dados MetaFit 2025 totalmente atualizada")

if __name__ == "__main__":
    asyncio.run(main())