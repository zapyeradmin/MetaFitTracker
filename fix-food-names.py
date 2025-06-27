#!/usr/bin/env python3
"""
Script para corrigir nomes de alimentos na base de dados MetaFit
Substitui nomes genéricos por nomes mais descritivos baseados em categorias
"""

import json
from typing import Dict, List

def load_foods_data() -> Dict:
    """Carrega o arquivo de alimentos atual"""
    try:
        with open('lista_de_alimentos_final.json', 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception as e:
        print(f"Erro ao carregar arquivo: {e}")
        return {}

def generate_food_names_by_category() -> Dict[str, List[str]]:
    """Gera nomes de alimentos apropriados por categoria"""
    return {
        "Carboidratos": [
            "Pão integral", "Pão francês", "Macarrão integral", "Macarrão comum",
            "Cuscuz", "Tapioca", "Polenta", "Biscoito integral", "Torrada integral",
            "Pão de forma integral", "Macarrão instantâneo", "Farinha de trigo",
            "Farinha de mandioca", "Amido de milho", "Cereais matinais",
            "Granola caseira", "Muesli", "Farinha de aveia", "Farinha de arroz",
            "Massa de lasanha", "Nhoque", "Torrada comum", "Biscoito água e sal",
            "Rosquinha integral", "Pão sírio", "Pão de centeio", "Massa de pizza",
            "Farinha de rosca", "Bolacha cream cracker", "Biscoito doce"
        ],
        "Proteínas": [
            "Peito de frango desfiado", "Coxa de frango", "Sobrecoxa de frango",
            "Carne moída magra", "Alcatra grelhada", "Picanha grelhada",
            "Filé de tilápia", "Sardinha enlatada", "Atum enlatada", "Bacalhau",
            "Linguiça de frango", "Presunto magro", "Peito de peru", "Mortadela",
            "Hambúrguer de frango", "Hambúrguer bovino", "Salsicha de frango",
            "Frango empanado", "Bife de fígado", "Costela bovina", "Lombo suíno",
            "Pernil suíno", "Camarão", "Lula", "Polvo", "Mexilhões",
            "Carne de porco moída", "Bacon", "Linguiça calabresa", "Pacu grelhado"
        ],
        "Vegetais": [
            "Alface crespa", "Rúcula", "Agrião", "Acelga", "Couve manteiga",
            "Repolho roxo", "Repolho branco", "Pepino", "Rabanete", "Beterraba",
            "Chuchu", "Vagem", "Quiabo", "Berinjela", "Pimentão vermelho",
            "Pimentão amarelo", "Cebola roxa", "Cebola branca", "Alho poró",
            "Couve-flor", "Aspargos", "Palmito", "Cogumelo paris", "Cogumelo shitake",
            "Aipo", "Salsa", "Cebolinha", "Manjericão", "Coentro", "Hortelã"
        ],
        "Frutas": [
            "Abacaxi", "Melancia", "Melão", "Mamão papaya", "Manga palmer",
            "Uva roxa", "Uva verde", "Pêra", "Ameixa", "Kiwi", "Morango",
            "Framboesa", "Mirtilo", "Amora", "Goiaba", "Caju", "Pitanga",
            "Acerola", "Maracujá", "Graviola", "Jabuticaba", "Caqui",
            "Figo", "Tâmara", "Passa de uva", "Damasco seco", "Abacate",
            "Coco seco", "Coco verde", "Limão tahiti", "Lima da pérsia"
        ],
        "Laticínios": [
            "Leite desnatado", "Leite semi-desnatado", "Iogurte grego",
            "Iogurte desnatado", "Queijo cottage", "Ricota fresca",
            "Queijo mussarela", "Queijo prato", "Queijo cheddar",
            "Queijo parmesão", "Cream cheese", "Requeijão light",
            "Requeijão cremoso", "Manteiga", "Margarina", "Nata",
            "Creme de leite", "Leite condensado", "Doce de leite",
            "Bebida láctea", "Leite de cabra", "Queijo de cabra",
            "Queijo fresco", "Queijo coalho", "Iogurte com frutas",
            "Vitamina de frutas", "Milk shake", "Pudim de leite", "Flan", "Petit suisse"
        ],
        "Cereais": [
            "Granola com frutas", "Cereais de milho", "Cereais de arroz",
            "Flocos de milho", "Sucrilhos", "All bran", "Granola light",
            "Musli com passas", "Cereais integrais", "Flocos de aveia grossos",
            "Farelo de aveia", "Germ de trigo", "Farelo de trigo",
            "Quinoa em flocos", "Amaranto em grãos", "Chia em grãos",
            "Semente de girassol", "Semente de abóbora", "Gergelim branco",
            "Gergelim preto", "Paçoca de amendoim", "Rapadura", "Açúcar mascavo",
            "Açúcar demerara", "Mel de abelha", "Melado de cana", "Xarope de bordo",
            "Açúcar cristal", "Adoçante natural", "Stevia em pó"
        ],
        "Oleaginosas": [
            "Castanha de caju", "Castanha do pará", "Noz pecã", "Noz comum",
            "Avelã", "Pistache", "Amêndoa", "Macadâmia", "Amendoim cru",
            "Amendoim salgado", "Pasta de amendoim", "Tahine de gergelim",
            "Pasta de castanha", "Mix de oleaginosas", "Castanha portuguesa",
            "Pinhão", "Coco ralado", "Leite de coco", "Água de coco",
            "Óleo de coco", "Manteiga de amendoim", "Manteiga de amêndoa",
            "Creme de avelã", "Granola de oleaginosas", "Barra de oleaginosas",
            "Trail mix", "Castanha torrada", "Amendoim doce", "Paçoca de castanha", "Cocada"
        ],
        "Leguminosas": [
            "Grão de bico", "Lentilha", "Ervilha seca", "Ervilha fresca",
            "Feijão azuki", "Feijão fradinho", "Feijão roxo", "Feijão branco",
            "Soja em grãos", "Proteína de soja", "Tofu firme", "Tofu macio",
            "Tempeh", "Missô", "Shoyu", "Leite de soja", "Bebida de soja",
            "Iogurte de soja", "Queijo de soja", "Hambúrguer de soja",
            "Salsicha de soja", "Carne de soja", "Edamame", "Broto de feijão",
            "Broto de alfafa", "Hummus de grão de bico", "Falafel",
            "Pasta de feijão", "Sopa de lentilha", "Salada de grão de bico"
        ],
        "Óleos": [
            "Óleo de girassol", "Óleo de canola", "Óleo de milho",
            "Óleo de arroz", "Óleo de linhaça", "Óleo de gergelim",
            "Óleo de abacate", "Azeite extra virgem", "Azeite virgem",
            "Azeite composto", "Vinagre balsâmico", "Vinagre de maçã",
            "Vinagre de vinho", "Molho de soja", "Molho inglês",
            "Molho de pimenta", "Catchup", "Mostarda", "Maionese",
            "Maionese light", "Molho caesar", "Molho ranch", "Azeite temperado",
            "Óleo spray", "Manteiga ghee", "Banha de porco", "Gordura vegetal",
            "Creme vegetal", "Margarina light", "Molho de tomate"
        ]
    }

def fix_food_names(foods_data: Dict) -> Dict:
    """Corrige os nomes dos alimentos genéricos"""
    if 'listadealimentos' not in foods_data:
        return foods_data
    
    category_names = generate_food_names_by_category()
    category_counters = {category: 0 for category in category_names.keys()}
    
    for food in foods_data['listadealimentos']:
        # Se o nome começa com "Alimento" seguido de número, substitui
        if food['nome_do_alimento'].startswith('Alimento ') and ', ' in food['nome_do_alimento']:
            category = food.get('categoria', 'Carboidratos')
            
            if category in category_names:
                available_names = category_names[category]
                counter = category_counters[category]
                
                if counter < len(available_names):
                    food['nome_do_alimento'] = available_names[counter]
                    category_counters[category] += 1
                else:
                    # Se não há mais nomes, cria um nome genérico melhor
                    food['nome_do_alimento'] = f"{category} variado {counter - len(available_names) + 1}"
                    category_counters[category] += 1
    
    return foods_data

def save_corrected_data(foods_data: Dict):
    """Salva os dados corrigidos"""
    try:
        with open('lista_de_alimentos_final.json', 'w', encoding='utf-8') as f:
            json.dump(foods_data, f, ensure_ascii=False, indent=2)
        print("✅ Arquivo corrigido salvo com sucesso!")
    except Exception as e:
        print(f"❌ Erro ao salvar arquivo: {e}")

def main():
    """Função principal"""
    print("🔧 Corrigindo nomes de alimentos...")
    
    # Carrega dados
    foods_data = load_foods_data()
    if not foods_data:
        return
    
    # Conta alimentos problemáticos
    problematic_count = 0
    for food in foods_data.get('listadealimentos', []):
        if food['nome_do_alimento'].startswith('Alimento '):
            problematic_count += 1
    
    print(f"📊 Encontrados {problematic_count} alimentos com nomes genéricos")
    
    # Corrige nomes
    corrected_data = fix_food_names(foods_data)
    
    # Salva arquivo corrigido
    save_corrected_data(corrected_data)
    
    print(f"🎯 Processo concluído! {problematic_count} nomes corrigidos")

if __name__ == "__main__":
    main()