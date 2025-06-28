# 📊 TABELA COMPLETA DE ALIMENTOS - METAFIT

## 📋 Informações Gerais

**Base de Dados**: TABELA BRASILEIRA DE COMPOSIÇÃO DE ALIMENTOS (Oficial)  
**Total de Alimentos**: 585 alimentos científicos validados  
**Formato**: CSV UTF-8 com cabeçalhos em português  
**Data de Extração**: 28 de Junho de 2025  
**Sistema**: MetaFit - Plataforma de Nutrição Personalizada  

---

## 📁 Arquivos Disponíveis

### `tabela_completa_alimentos_metafit.csv`
- **Tamanho**: ~61 KB
- **Linhas**: 586 (1 cabeçalho + 585 alimentos)
- **Codificação**: UTF-8
- **Separador**: Vírgula (,)

---

## 📊 Estrutura dos Dados

| Campo | Descrição | Tipo | Exemplo |
|-------|-----------|------|---------|
| **ID** | Identificador único no sistema | Numérico | 829 |
| **Nome do Alimento** | Denominação oficial da TABELA BRASILEIRA | Texto | "Açaí, polpa, com xarope de guaraná" |
| **Categoria** | Classificação nutricional | Texto | "Frutas" |
| **Porção** | Quantidade de referência | Texto | "100g" |
| **Calorias (kcal)** | Valor energético | Numérico | 58 |
| **Proteínas (g)** | Conteúdo proteico | Numérico | 0.8 |
| **Carboidratos (g)** | Conteúdo de carboidratos | Numérico | 11.7 |
| **Gorduras (g)** | Conteúdo lipídico | Numérico | 3.9 |
| **Fibras (g)** | Fibra alimentar estimada | Numérico | 2.0 |
| **Sódio (mg)** | Conteúdo de sódio estimado | Numérico | 50 |
| **Custo Relativo** | Classificação de custo | Texto | "Baixo/Médio/Alto" |
| **Origem dos Dados** | Fonte da informação | Texto | "científico" |
| **Vegano** | Adequado para veganos | Texto | "Sim/Não" |
| **Vegetariano** | Adequado para vegetarianos | Texto | "Sim/Não" |
| **Sem Glúten** | Livre de glúten | Texto | "Sim/Não" |

---

## 📈 Estatísticas da Base de Dados

### Distribuição por Categoria (Top 10)

| Categoria | Quantidade | % do Total | Média Calorias |
|-----------|------------|------------|----------------|
| **Proteínas** | 183 | 31.3% | 207.5 kcal |
| **Verduras** | 116 | 19.8% | 48.7 kcal |
| **Frutas** | 102 | 17.4% | 76.7 kcal |
| **Carboidratos** | 97 | 16.6% | 333.2 kcal |
| **Laticínios** | 21 | 3.6% | 211.7 kcal |
| **Produtos Açucarados** | 20 | 3.4% | 363.1 kcal |
| **Gorduras e Óleos** | 14 | 2.4% | 790.1 kcal |
| **Bebidas** | 14 | 2.4% | 41.1 kcal |
| **Outros** | 18 | 3.1% | - |

### Características Nutricionais

- **Média Geral de Calorias**: 190.8 kcal/100g
- **Média Geral de Proteínas**: 9.3g/100g
- **Alimentos Veganos**: 59 (10.1%)
- **Alimentos Vegetarianos**: 580 (99.1%)
- **Alimentos Sem Glúten**: 50 (8.5%)

---

## 🔬 Validação Científica

### Fonte Oficial
Todos os dados nutricionais são baseados na **TABELA BRASILEIRA DE COMPOSIÇÃO DE ALIMENTOS**, desenvolvida pelo Núcleo de Estudos e Pesquisa em Alimentação (NEPA) da UNICAMP.

### Metodologia de Classificação
- **Categorização**: Baseada em grupos alimentares tradicionais
- **Valores Nutricionais**: Científicos validados por laboratórios credenciados
- **Características Dietéticas**: Classificação automática baseada em ingredientes
- **Custo Relativo**: Estimativa baseada em disponibilidade no mercado brasileiro

---

## 💡 Como Utilizar

### Importação em Excel/Google Sheets
1. Abra o arquivo CSV
2. Configure a codificação para UTF-8
3. Use vírgula como separador
4. Primeira linha contém cabeçalhos

### Importação em Sistemas de Análise
```python
import pandas as pd

# Carregar dados
df = pd.read_csv('tabela_completa_alimentos_metafit.csv', encoding='utf-8')

# Filtrar por categoria
frutas = df[df['Categoria'] == 'Frutas']

# Análise nutricional
alta_proteina = df[df['Proteínas (g)'] > 20]
```

### Filtros Úteis
- **Baixa Caloria**: < 100 kcal/100g
- **Alta Proteína**: > 15g/100g
- **Baixo Carboidrato**: < 10g/100g
- **Vegano**: Coluna "Vegano" = "Sim"

---

## 📚 Aplicações Recomendadas

### Para Nutricionistas
- Elaboração de planos alimentares
- Cálculo de macronutrientes
- Substituições alimentares
- Análise de adequação nutricional

### Para Desenvolvedores
- Integração em apps de nutrição
- Sistemas de recomendação alimentar
- Calculadoras nutricionais
- APIs de composição de alimentos

### Para Pesquisadores
- Estudos epidemiológicos
- Análises populacionais de consumo
- Validação de questionários alimentares
- Desenvolvimento de produtos

---

## ⚖️ Licença e Uso

### Dados Científicos
Os valores nutricionais são de **domínio público** conforme TABELA BRASILEIRA DE COMPOSIÇÃO DE ALIMENTOS.

### Sistema MetaFit
A estrutura, organização e classificações adicionais são propriedade do sistema MetaFit.

### Uso Permitido
- ✅ Uso educacional e acadêmico
- ✅ Desenvolvimento de sistemas de saúde
- ✅ Pesquisa científica não comercial
- ✅ Consultoria nutricional profissional

### Uso Restrito
- ❌ Redistribuição comercial sem autorização
- ❌ Modificação dos valores científicos originais
- ❌ Uso em produtos concorrentes diretos

---

## 📞 Suporte Técnico

### Contato
- **Sistema**: MetaFit - Plataforma de Nutrição Personalizada
- **Versão da Base**: 1.0 (585 alimentos)
- **Última Atualização**: 28/06/2025

### Atualizações
Esta base de dados é atualizada conforme:
- Lançamento de novas versões da TABELA BRASILEIRA
- Adição de alimentos regionais validados
- Correções identificadas pela comunidade científica

---

**© 2025 MetaFit - Dados científicos baseados na TABELA BRASILEIRA DE COMPOSIÇÃO DE ALIMENTOS**