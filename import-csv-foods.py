#!/usr/bin/env python3
"""
Script para importar a lista atualizada de 591 alimentos do CSV oficial
Inclui os 577 alimentos originais + 14 suplementos alimentares
"""

import csv
import json
from typing import List, Dict

def load_csv_foods() -> List[Dict]:
    """Carrega todos os alimentos do arquivo CSV atualizado"""
    foods = []
    
    try:
        with open('attached_assets/lista_de_alimentos_atualizada_1751058146913.csv', 'r', encoding='latin-1') as f:
            csv_reader = csv.reader(f, delimiter=';')
            
            # Pula as primeiras 2 linhas (cabeçalho do Excel)
            next(csv_reader)  # "Lista de Alimentos Atualizada"
            next(csv_reader)  # linha vazia
            header = next(csv_reader)  # cabeçalho real
            
            print(f"Cabeçalho encontrado: {header}")
            
            for row in csv_reader:
                if len(row) >= 9 and row[0].strip():  # Verifica se tem dados suficientes
                    try:
                        food = {
                            "id": int(row[0].strip()),
                            "nome_do_alimento": row[1].strip(),
                            "categoria": row[2].strip(),
                            "porcao": row[3].strip(),
                            "calorias": float(row[4].strip().replace(',', '.')),
                            "proteinas": float(row[5].strip().replace(',', '.')),
                            "carboidratos": float(row[6].strip().replace(',', '.')),
                            "gorduras": float(row[7].strip().replace(',', '.')),
                            "custo_relativo": row[8].strip() if len(row) > 8 else "Médio",
                            "tag": row[9].strip() if len(row) > 9 else "científico",
                            # Campos adicionais padrão
                            "fibras": 2.0,  # Valor médio padrão
                            "sodio": 50.0,  # Valor médio padrão
                            "vegano": False,
                            "vegetariano": True,
                            "sem_gluten": False
                        }
                        foods.append(food)
                        
                        if len(foods) <= 5:  # Mostra os primeiros para verificação
                            print(f"Alimento {food['id']}: {food['nome_do_alimento']} - {food['calorias']}kcal")
                            
                    except (ValueError, IndexError) as e:
                        print(f"Erro ao processar linha: {row[:5]}... Erro: {e}")
                        continue
        
        print(f"\n✅ {len(foods)} alimentos carregados do CSV")
        return foods
        
    except Exception as e:
        print(f"❌ Erro ao carregar CSV: {e}")
        return []

def create_updated_json(foods: List[Dict]):
    """Cria arquivo JSON atualizado com todos os alimentos"""
    try:
        json_data = {
            "listadealimentos": foods
        }
        
        with open('lista_de_alimentos_completa.json', 'w', encoding='utf-8') as f:
            json.dump(json_data, f, ensure_ascii=False, indent=2)
        
        print(f"✅ Arquivo JSON criado com {len(foods)} alimentos")
        
        # Substitui o arquivo principal
        with open('lista_de_alimentos_final.json', 'w', encoding='utf-8') as f:
            json.dump(json_data, f, ensure_ascii=False, indent=2)
        
        print("✅ Arquivo principal atualizado")
        
    except Exception as e:
        print(f"❌ Erro ao criar JSON: {e}")

def verify_supplements(foods: List[Dict]):
    """Verifica os suplementos alimentares (IDs 578-591)"""
    supplements = [food for food in foods if food['id'] >= 578]
    
    print(f"\n🔍 Suplementos encontrados ({len(supplements)}):")
    for supp in supplements:
        print(f"ID {supp['id']}: {supp['nome_do_alimento']} - {supp['categoria']}")

def main():
    """Função principal"""
    print("🔄 Importando lista atualizada de alimentos...")
    
    # Carrega alimentos do CSV
    foods = load_csv_foods()
    
    if not foods:
        print("❌ Nenhum alimento foi carregado. Verifique o arquivo CSV.")
        return
    
    # Verifica suplementos
    verify_supplements(foods)
    
    # Cria JSON atualizado
    create_updated_json(foods)
    
    print("\n🎯 Importação concluída!")
    print(f"📊 Total: {len(foods)} alimentos (577 originais + {len([f for f in foods if f['id'] >= 578])} suplementos)")

if __name__ == "__main__":
    main()