#!/usr/bin/env python3
"""
Script para importar alimentos brasileiros para o MetaFit AI
Converte o formato brasileiro para o formato da API e executa importação em massa
"""

import json
import requests
import time
from typing import List, Dict

def load_brazilian_foods(file_path: str) -> List[Dict]:
    """Carrega o arquivo JSON brasileiro com tratamento de caracteres especiais"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Limpar caracteres de controle inválidos
        import re
        cleaned_content = re.sub(r'[\x00-\x1f\x7f-\x9f]', '', content)
        
        data = json.loads(cleaned_content)
        return data['listadealimentos']
    except Exception as e:
        print(f"Erro ao carregar arquivo: {e}")
        # Tentar carregar linha por linha para identificar problemas
        return load_foods_line_by_line(file_path)

def load_foods_line_by_line(file_path: str) -> List[Dict]:
    """Carrega o arquivo tratando linha por linha"""
    foods = []
    try:
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()
        
        # Remover caracteres problemáticos
        content = content.replace('\r', '').replace('\n', ' ')
        content = ''.join(char for char in content if ord(char) >= 32 or char in '\t\n\r')
        
        data = json.loads(content)
        return data['listadealimentos']
    except Exception as e:
        print(f"Erro final: {e}")
        return []

def convert_to_ai_format(brazilian_foods: List[Dict]) -> List[Dict]:
    """Converte formato brasileiro para formato da API AI"""
    ai_foods = []
    
    category_mapping = {
        'Carboidratos': 'carboidratos',
        'Proteínas': 'proteinas', 
        'Gorduras': 'gorduras',
        'Verduras': 'verduras',
        'Frutas': 'frutas',
        'Laticínios': 'laticinios',
        'Outros': 'outros'
    }
    
    cost_mapping = {
        'Baixo': 'baixo',
        'Médio': 'medio', 
        'Alto': 'alto'
    }
    
    for food in brazilian_foods:
        # Determinar restrições alimentares baseado na tag
        tag = food.get('tag', '').lower()
        is_vegan = tag == 'vegano'
        is_vegetarian = tag in ['vegano', 'vegetariano']
        
        # Assumir sem glúten para a maioria dos alimentos (pode ser refinado)
        is_gluten_free = not any(keyword in food['nome_do_alimento'].lower() 
                                for keyword in ['trigo', 'farinha', 'macarrão', 'biscoito', 'bolo', 'lasanha'])
        
        # Mapear categoria
        categoria = food['categoria']
        if categoria not in category_mapping:
            categoria = 'Outros'
        
        ai_food = {
            "name": food['nome_do_alimento'],
            "category": category_mapping[categoria],
            "calories_per_100g": int(food['calorias']),
            "protein_per_100g": float(food['proteinas']),
            "carbs_per_100g": float(food['carboidratos']),
            "fats_per_100g": float(food['gorduras']),
            "fiber_per_100g": 2.0,  # Valor estimado - pode ser refinado
            "sodium_per_100g": 50,  # Valor estimado - pode ser refinado
            "density_score": calculate_density_score(food),
            "cost_relative": cost_mapping.get(food['custo_relativo'], 'medio'),
            "allergens": extract_allergens(food['nome_do_alimento']),
            "is_vegan": is_vegan,
            "is_vegetarian": is_vegetarian,
            "is_gluten_free": is_gluten_free
        }
        
        ai_foods.append(ai_food)
    
    return ai_foods

def calculate_density_score(food: Dict) -> float:
    """Calcula score de densidade nutricional baseado nos macros"""
    proteinas = food['proteinas']
    calorias = food['calorias']
    
    if calorias == 0:
        return 2.0
    
    # Score baseado na densidade proteica e valor nutricional geral
    protein_density = (proteinas * 4) / calorias if calorias > 0 else 0
    
    if protein_density > 0.3:  # Alimentos ricos em proteína
        return 4.5
    elif protein_density > 0.15:  # Moderadamente proteicos
        return 4.0
    elif calorias < 100:  # Baixa caloria (geralmente verduras)
        return 4.2
    elif calorias > 400:  # Alta caloria
        return 3.0
    else:
        return 3.5

def extract_allergens(nome: str) -> List[str]:
    """Extrai alérgenos baseado no nome do alimento"""
    allergens = []
    nome_lower = nome.lower()
    
    if any(keyword in nome_lower for keyword in ['leite', 'queijo', 'iogurte', 'nata', 'cream', 'manteiga']):
        allergens.append('lactose')
    
    if any(keyword in nome_lower for keyword in ['ovo', 'gema', 'clara']):
        allergens.append('ovos')
    
    if any(keyword in nome_lower for keyword in ['peixe', 'salmão', 'atum', 'sardinha']):
        allergens.append('peixe')
    
    if any(keyword in nome_lower for keyword in ['camarão', 'caranguejo', 'lagosta']):
        allergens.append('crustaceos')
    
    if any(keyword in nome_lower for keyword in ['amendoim', 'castanha', 'noz']):
        allergens.append('frutos_secos')
    
    return allergens

def import_to_api(foods: List[Dict], api_url: str = "http://localhost:5000") -> bool:
    """Importa os alimentos para a API"""
    try:
        # Primeiro, verificar se a API está funcionando
        health_response = requests.get(f"{api_url}/api/ai/health", timeout=10)
        if health_response.status_code != 200:
            print("❌ FastAPI não está rodando. Tentando importar via Node.js...")
            
        # Importar via endpoint Node.js
        import_url = f"{api_url}/api/foods/bulk-import"
        
        # Dividir em lotes para evitar timeout
        batch_size = 50
        total_imported = 0
        
        for i in range(0, len(foods), batch_size):
            batch = foods[i:i+batch_size]
            
            print(f"📦 Importando lote {i//batch_size + 1} ({len(batch)} alimentos)...")
            
            response = requests.post(
                import_url,
                json={"foods": batch},
                headers={"Content-Type": "application/json"},
                timeout=30
            )
            
            if response.status_code == 200:
                result = response.json()
                total_imported += result.get('imported_count', len(batch))
                print(f"✅ Lote importado com sucesso")
            else:
                print(f"❌ Erro no lote {i//batch_size + 1}: {response.status_code}")
                print(f"Response: {response.text}")
                
            # Pausa entre lotes
            time.sleep(1)
        
        print(f"\n🎉 Importação concluída! Total: {total_imported} alimentos")
        return True
        
    except requests.exceptions.RequestException as e:
        print(f"❌ Erro de conexão: {e}")
        return False
    except Exception as e:
        print(f"❌ Erro inesperado: {e}")
        return False

def main():
    """Função principal"""
    print("🇧🇷 MetaFit AI - Importador de Alimentos Brasileiros")
    print("=" * 60)
    
    # Carregar dados brasileiros
    print("📁 Carregando arquivo de alimentos...")
    brazilian_foods = load_brazilian_foods('attached_assets/lista_de_alimentos_1751048167230.json')
    print(f"✅ {len(brazilian_foods)} alimentos carregados")
    
    # Converter para formato AI
    print("🔄 Convertendo para formato da IA...")
    ai_foods = convert_to_ai_format(brazilian_foods)
    print(f"✅ {len(ai_foods)} alimentos convertidos")
    
    # Salvar arquivo convertido para referência
    with open('foods_converted.json', 'w', encoding='utf-8') as f:
        json.dump(ai_foods, f, ensure_ascii=False, indent=2)
    print("💾 Arquivo convertido salvo como 'foods_converted.json'")
    
    # Importar para API
    print("🚀 Iniciando importação para API...")
    success = import_to_api(ai_foods)
    
    if success:
        print("\n🎯 Próximos passos:")
        print("- Acesse a página Nutrição no MetaFit")
        print("- Gere seu primeiro plano alimentar personalizado")
        print("- Os alimentos brasileiros agora estão disponíveis!")
    else:
        print("\n⚠️ Importação falhou. Verifique se os serviços estão rodando:")
        print("- Node.js: http://localhost:5000")
        print("- FastAPI: http://localhost:8000")

if __name__ == "__main__":
    main()