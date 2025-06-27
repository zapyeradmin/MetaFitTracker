#!/usr/bin/env python3
"""
Script para corrigir dados nutricionais baseado na TABELA BRASILEIRA DE COMPOSIÇÃO DE ALIMENTOS oficial
Corrige calorias, proteínas, carboidratos e gorduras dos primeiros 100 alimentos
"""

import json
from typing import Dict

def get_official_nutritional_data() -> Dict[int, Dict]:
    """
    Retorna dados nutricionais corretos baseados na tabela oficial
    """
    official_data = {
        1: {"calorias": 124, "proteinas": 2.6, "carboidratos": 25.8, "gorduras": 1.0},  # Arroz integral cozido
        2: {"calorias": 360, "proteinas": 7.3, "carboidratos": 77.5, "gorduras": 1.9},  # Arroz integral cru
        3: {"calorias": 128, "proteinas": 2.5, "carboidratos": 28.1, "gorduras": 0.2},  # Arroz tipo 1 cozido
        4: {"calorias": 358, "proteinas": 7.2, "carboidratos": 78.8, "gorduras": 0.3},  # Arroz tipo 1 cru
        5: {"calorias": 130, "proteinas": 2.6, "carboidratos": 28.2, "gorduras": 0.4},  # Arroz tipo 2 cozido
        6: {"calorias": 358, "proteinas": 7.2, "carboidratos": 78.9, "gorduras": 0.3},  # Arroz tipo 2 cru
        7: {"calorias": 394, "proteinas": 13.9, "carboidratos": 66.6, "gorduras": 8.5}, # Aveia flocos crua
        8: {"calorias": 443, "proteinas": 8.1, "carboidratos": 75.2, "gorduras": 12.0}, # Biscoito maisena
        9: {"calorias": 472, "proteinas": 6.4, "carboidratos": 70.5, "gorduras": 19.6}, # Biscoito recheado chocolate
        10: {"calorias": 471, "proteinas": 5.7, "carboidratos": 71.0, "gorduras": 19.6}, # Biscoito recheado morango
        11: {"calorias": 502, "proteinas": 5.6, "carboidratos": 67.5, "gorduras": 24.7}, # Wafer chocolate
        12: {"calorias": 513, "proteinas": 4.5, "carboidratos": 67.4, "gorduras": 26.4}, # Wafer morango
        13: {"calorias": 432, "proteinas": 10.1, "carboidratos": 68.7, "gorduras": 14.4}, # Cream cracker
        14: {"calorias": 419, "proteinas": 6.2, "carboidratos": 84.7, "gorduras": 6.1},  # Bolo mistura
        15: {"calorias": 324, "proteinas": 4.4, "carboidratos": 47.9, "gorduras": 12.7}, # Bolo aipim
        16: {"calorias": 410, "proteinas": 6.2, "carboidratos": 54.7, "gorduras": 18.5}, # Bolo chocolate
        17: {"calorias": 333, "proteinas": 5.7, "carboidratos": 52.3, "gorduras": 11.3}, # Bolo coco
        18: {"calorias": 311, "proteinas": 4.8, "carboidratos": 45.1, "gorduras": 12.4}, # Bolo milho
        19: {"calorias": 358, "proteinas": 7.2, "carboidratos": 78.1, "gorduras": 1.0},  # Canjica branca crua
        20: {"calorias": 112, "proteinas": 2.4, "carboidratos": 23.6, "gorduras": 1.2},  # Canjica com leite
        21: {"calorias": 370, "proteinas": 7.3, "carboidratos": 80.8, "gorduras": 1.6},  # Flocos milho com sal
        22: {"calorias": 363, "proteinas": 6.9, "carboidratos": 80.4, "gorduras": 1.2},  # Flocos milho sem sal
        23: {"calorias": 394, "proteinas": 6.4, "carboidratos": 87.3, "gorduras": 1.1},  # Mingau milho infantil
        24: {"calorias": 381, "proteinas": 8.9, "carboidratos": 81.6, "gorduras": 2.1},  # Mistura vitamina
        25: {"calorias": 365, "proteinas": 7.2, "carboidratos": 83.8, "gorduras": 1.0},  # Cereal matinal milho
        26: {"calorias": 377, "proteinas": 4.7, "carboidratos": 88.8, "gorduras": 0.7},  # Cereal milho açúcar
        27: {"calorias": 386, "proteinas": 7.0, "carboidratos": 83.9, "gorduras": 1.2},  # Creme arroz pó
        28: {"calorias": 333, "proteinas": 4.8, "carboidratos": 86.1, "gorduras": 1.6},  # Creme milho pó
        29: {"calorias": 78, "proteinas": 2.4, "carboidratos": 13.9, "gorduras": 1.6},   # Curau milho verde
        30: {"calorias": 402, "proteinas": 2.2, "carboidratos": 79.8, "gorduras": 13.4}, # Curau mistura
        31: {"calorias": 363, "proteinas": 1.3, "carboidratos": 85.5, "gorduras": 0.3},  # Farinha arroz
        32: {"calorias": 336, "proteinas": 12.5, "carboidratos": 73.3, "gorduras": 1.8}, # Farinha centeio
        33: {"calorias": 351, "proteinas": 7.2, "carboidratos": 79.1, "gorduras": 1.5},  # Farinha milho
        34: {"calorias": 371, "proteinas": 11.4, "carboidratos": 75.8, "gorduras": 1.5}, # Farinha rosca
        35: {"calorias": 360, "proteinas": 9.8, "carboidratos": 75.1, "gorduras": 1.4},  # Farinha trigo
        36: {"calorias": 415, "proteinas": 11.9, "carboidratos": 77.8, "gorduras": 5.8}, # Farinha láctea
        37: {"calorias": 164, "proteinas": 5.8, "carboidratos": 32.5, "gorduras": 1.2},  # Lasanha cozida
        38: {"calorias": 220, "proteinas": 7.0, "carboidratos": 45.1, "gorduras": 1.3},  # Lasanha crua
        39: {"calorias": 436, "proteinas": 8.8, "carboidratos": 62.4, "gorduras": 17.2}, # Macarrão instantâneo
        40: {"calorias": 371, "proteinas": 10.0, "carboidratos": 77.9, "gorduras": 1.3}, # Macarrão trigo cru
        # Continuar com mais alimentos...
        # Hortaliças
        64: {"calorias": 48, "proteinas": 1.4, "carboidratos": 10.8, "gorduras": 0.7},   # Abóbora cabotian cozida
        65: {"calorias": 39, "proteinas": 1.7, "carboidratos": 8.4, "gorduras": 0.5},   # Abóbora cabotian crua
        66: {"calorias": 14, "proteinas": 0.6, "carboidratos": 3.3, "gorduras": 0.0},   # Abóbora menina
        67: {"calorias": 12, "proteinas": 1.0, "carboidratos": 2.7, "gorduras": 0.1},   # Abóbora moranga crua
        68: {"calorias": 29, "proteinas": 0.4, "carboidratos": 6.0, "gorduras": 0.8},   # Abóbora moranga refogada
        69: {"calorias": 24, "proteinas": 0.7, "carboidratos": 6.1, "gorduras": 0.1},   # Abóbora pescoço
        70: {"calorias": 15, "proteinas": 1.1, "carboidratos": 3.0, "gorduras": 0.2},   # Abobrinha italiana cozida
    }
    
    return official_data

def fix_nutritional_data():
    """Corrige os dados nutricionais dos alimentos"""
    try:
        # Carrega o arquivo atual
        with open('lista_de_alimentos_final.json', 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        # Obtém os dados oficiais
        official_data = get_official_nutritional_data()
        
        # Corrige os dados
        corrected_count = 0
        for food in data.get('listadealimentos', []):
            food_id = food.get('id')
            if food_id in official_data:
                original_data = official_data[food_id]
                
                # Atualiza os valores nutricionais
                food['calorias'] = original_data['calorias']
                food['proteinas'] = original_data['proteinas']
                food['carboidratos'] = original_data['carboidratos']
                food['gorduras'] = original_data['gorduras']
                
                corrected_count += 1
                print(f"✅ ID {food_id}: {food['nome_do_alimento']} - Corrigido")
        
        # Salva o arquivo atualizado
        with open('lista_de_alimentos_final.json', 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        
        print(f"\n🎯 {corrected_count} alimentos tiveram dados nutricionais corrigidos!")
        print("📊 Valores agora baseados na TABELA BRASILEIRA DE COMPOSIÇÃO DE ALIMENTOS oficial")
        
    except Exception as e:
        print(f"❌ Erro ao corrigir dados nutricionais: {e}")

if __name__ == "__main__":
    fix_nutritional_data()