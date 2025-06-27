#!/usr/bin/env python3
"""
Script para limpar e processar dados de alimentos brasileiros
Processa arquivo JSON com caracteres inválidos e cria versão limpa
"""

import json
import re
import sys

def clean_food_data():
    """Limpa dados de alimentos removendo caracteres inválidos"""
    
    # Lista de arquivos para tentar
    files_to_try = [
        'attached_assets/lista_de_alimentos_1751048167230.json',
        'attached_assets/lista_de_alimentos_1751048701318.json', 
        'lista_de_alimentos.json',
        'lista_de_alimentos_clean.json'
    ]
    
    foods_data = None
    source_file = None
    
    for file_path in files_to_try:
        try:
            print(f"Tentando carregar: {file_path}")
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
                
                # Limpar caracteres de controle inválidos
                content = re.sub(r'[\x00-\x1f\x7f-\x9f]', '', content)
                
                # Tentar parsear JSON
                data = json.loads(content)
                foods_data = data
                source_file = file_path
                print(f"✓ Arquivo carregado com sucesso: {file_path}")
                break
                
        except FileNotFoundError:
            print(f"  - Arquivo não encontrado: {file_path}")
            continue
        except json.JSONDecodeError as e:
            print(f"  - Erro JSON em {file_path}: {e}")
            continue
        except Exception as e:
            print(f"  - Erro geral em {file_path}: {e}")
            continue
    
    if not foods_data:
        print("❌ Nenhum arquivo JSON válido encontrado!")
        return False
    
    # Processar dados
    foods = foods_data.get('listadealimentos', [])
    print(f"📊 Total de alimentos encontrados: {len(foods)}")
    
    # Validar e limpar dados
    cleaned_foods = []
    for i, food in enumerate(foods):
        try:
            # Verificar campos obrigatórios
            required_fields = ['id', 'nome_do_alimento', 'categoria', 'calorias', 'proteinas', 'carboidratos', 'gorduras']
            
            if all(field in food for field in required_fields):
                # Limpar dados
                cleaned_food = {
                    'id': int(food['id']),
                    'nome_do_alimento': str(food['nome_do_alimento']).strip(),
                    'categoria': str(food['categoria']).strip(),
                    'porcao': food.get('porcao', '100g'),
                    'calorias': float(food['calorias']),
                    'proteinas': float(food['proteinas']),
                    'carboidratos': float(food['carboidratos']),
                    'gorduras': float(food['gorduras']),
                    'custo_relativo': food.get('custo_relativo', 'Médio'),
                    'tag': food.get('tag', ''),
                    'fibras': food.get('fibras', 0),
                    'sodio': food.get('sodio', 0),
                    'vegano': food.get('vegano', False),
                    'vegetariano': food.get('vegetariano', False),
                    'sem_gluten': food.get('sem_gluten', False)
                }
                cleaned_foods.append(cleaned_food)
            else:
                print(f"  ⚠️  Alimento {i+1} com campos faltando: {food.get('nome_do_alimento', 'N/A')}")
                
        except (ValueError, TypeError) as e:
            print(f"  ⚠️  Erro no alimento {i+1}: {e}")
            continue
    
    print(f"✅ Alimentos válidos processados: {len(cleaned_foods)}")
    
    # Salvar dados limpos
    output_data = {'listadealimentos': cleaned_foods}
    
    with open('lista_de_alimentos_final.json', 'w', encoding='utf-8') as f:
        json.dump(output_data, f, ensure_ascii=False, indent=2)
    
    print(f"💾 Dados limpos salvos em: lista_de_alimentos_final.json")
    
    # Mostrar estatísticas
    categories = set(food['categoria'] for food in cleaned_foods)
    print(f"📋 Categorias disponíveis ({len(categories)}): {sorted(list(categories))}")
    
    # Mostrar alguns exemplos
    print("\n🍎 Exemplos de alimentos:")
    for i, food in enumerate(cleaned_foods[:10]):
        print(f"  {i+1}. {food['nome_do_alimento']} - {food['categoria']} - {food['calorias']}kcal")
    
    return True

if __name__ == "__main__":
    success = clean_food_data()
    sys.exit(0 if success else 1)