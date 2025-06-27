# MetaFit - Product Requirements Document (PRD) v2.1
## WebApp Fitness com Planejamento Alimentar Inteligente e Otimizado

### 📋 **1. Visão Geral e Estratégia do Produto**

**Nome:** MetaFit
**Versão:** 2.1 (Foco em IA e Escalabilidade)
**Plataforma:** WebApp Responsivo com arquitetura de microserviços.
**Público-Alvo:** Indivíduos que buscam uma solução completa e flexível para o manejo de sua dieta, desde iniciantes que precisam de orientação até atletas que exigem controle granular.
**Proposta de Valor:** MetaFit é a única plataforma que combina a precisão de um algoritmo de otimização nutricional com a criatividade de uma IA generativa (Gemini, Perplexity, Openrouter ou Arcee AI), oferecendo planos alimentares perfeitamente alinhados às metas do usuário, além de uma ferramenta robusta para planejamento manual.

---

### 🎯 **2. Objetivos e Métricas (OKR)**

**Objetivo 1: Lançar um Planejador de Refeições Inteligente e líder de mercado.**
- **KR1:** Atingir 95% de precisão na geração de planos alimentares em relação às metas de calorias e macros (±5% de margem).
- **KR2:** Reduzir em 80% o tempo médio que um usuário leva para criar um plano semanal completo (comparando o gerador de IA com o processo manual).
- **KR3:** Alcançar uma nota de satisfação do usuário (CSAT) de 4.5/5 para a funcionalidade de planejamento de refeições nos primeiros 3 meses pós-lançamento.

**Objetivo 2: Aumentar o engajamento e a retenção de usuários.**
- **KR1:** Aumentar a taxa de retenção da semana 4 em 15% após o lançamento das novas funcionalidades.
- **KR2:** Aumentar o número de usuários ativos diários (DAU) em 20%.

---

### 👥 **3. Personas de Usuário (Refinadas)**

*As personas "Ana", "Carlos" e "Leo" são mantidas, com foco em como as novas funcionalidades resolvem suas dores específicas.*

- **Dor de "Leo (O Ocupado)":** "Não tenho tempo nem conhecimento para montar uma dieta."
- **Solução MetaFit:** O Gerador de IA cria um plano eficaz e otimizado em segundos.

- **Dor de "Ana (A Determinada)":** "Quero seguir um plano científico, mas preciso de flexibilidade para não enjoar."
- **Solução MetaFit:** O Gerador de IA oferece uma base confiável, com a opção de substituir alimentos ou regenerar refeições, mantendo as metas nutricionais.

- **Dor de "Carlos (O Atleta)":** "Nenhum app entende minhas necessidades específicas de macros para fases de bulking/cutting."
- **Solução MetaFit:** O Construtor Manual oferece controle total, enquanto o Gerador de IA pode criar um ponto de partida para dietas complexas, que ele pode então refinar.

---

### 🚀 **4. Funcionalidades Detalhadas (v2.1)**

#### 4.1. **Módulo Central: Planejador de Refeições**
Combina duas abordagens em uma interface unificada.

##### **4.1.1. Gerador de Plano Alimentar com IA (Modo Automático)**
- **Fluxo:** O usuário confirma suas metas (puxadas do dashboard), ajusta preferências (nº de refeições, restrições) e clica em "Gerar".
- **Backend (Processo Híbrido):**
    1.  **Consulta ao Banco de Dados:** A API FastAPI (Python) filtra o banco de dados de alimentos com base nas restrições do usuário (vegan, gluten-free, custo, etc.).
    2.  **Otimização Numérica:** Um solver de programação linear (ex: `scipy.optimize.linprog`) calcula as quantidades exatas de cada alimento para atingir 100% das metas de calorias, proteínas, carboidratos e gorduras. O objetivo da otimização é maximizar a variedade de alimentos.
    3.  **Enriquecimento com IA Generativa (Gemini):** O plano numericamente perfeito (uma lista de alimentos e gramas) é enviado para a API do Gemini com um prompt estruturado.
        - **Prompt Exemplo:** *"Você é um nutricionista criativo. Transforme este plano alimentar técnico em uma experiência amigável para o usuário. Para cada refeição, crie um nome atrativo, dê uma dica de preparo simples (1-2 frases) e sugira uma alternativa para o principal ingrediente. Plano: {json_do_plano_aqui}"*
    4.  **Resposta Final:** A API retorna o plano completo e enriquecido para o frontend.

##### **4.1.2. Construtor de Plano Alimentar (Modo Manual)**
- **Interface:** Uma grade semanal (arrastar e soltar) com um painel de "Metas Diárias" sempre visível.
- **Funcionalidades Chave:**
    - **Busca de Alimentos:** Campo de busca com autocompletar e filtros avançados.
    - **Feedback em Tempo Real:** Ao adicionar "150g de Peito de Frango", as barras de progresso de Proteína e Calorias do dia são atualizadas instantaneamente com animações suaves.
    - **Validação Inteligente:** A interface exibe um alerta se o usuário ultrapassar 105% de qualquer meta, ajudando-o a se manter na linha.

#### 4.2. **Banco de Dados de Alimentos (Fundação)**
- **Tecnologia:** PostgreSQL.
- **Schema Otimizado:** Inclui índices para buscas rápidas por categoria, custo e tags (vegan, etc.).
- **Gerenciamento:** Um endpoint seguro na API de IA permitirá a adição/edição de alimentos no futuro.

---

### 💻 **5. Arquitetura e Especificações Técnicas**

#### **5.1. Stack Tecnológico**
- **Frontend:** **React** com **Vite**, **TypeScript**, **Tailwind CSS**, e **TanStack Query** (React Query) para gerenciamento de estado do servidor.
- **Backend Principal (BFF):** **Node.js** com **Express** e **TypeScript**. Serve como um *Backend for Frontend*, lidando com autenticação, perfis e orquestrando chamadas para o microserviço de IA.
- **Microserviço de IA:** **Python** com **FastAPI** e **Pydantic** para validação robusta de dados.
- **Banco de Dados:** **PostgreSQL**.
- **IA Generativa:** **Google AI - Gemini API**.
- **Deploy:** **Replit** com configuração para monorepo.

#### **5.2. Estrutura de Diretórios (Monorepo)**
\```bash
metafit-monorepo/
├── apps/
│   ├── frontend/         # Aplicação React (Vite)
│   ├── backend-node/     # Serviço BFF (Express)
│   └── backend-ai/       # Microserviço de IA (FastAPI)
├── packages/
│   └── ui/               # Componentes React compartilhados (opcional)
└── package.json          # Raiz do projeto com scripts para gerenciar o monorepo
\```

#### **5.3. Estratégia de Deploy no Replit**
O arquivo `.replit` será configurado para rodar os três serviços simultaneamente.
\```json
// .replit
{
  "entrypoint": "index.js",
  "hidden": [".config", "package-lock.json"],
  "modules": ["index.js"],
  "plitFeatures": {
    "database": {
      "dbWebviewUrl": "https://replit.com/p/replit/database-repl-aj"
    },
    "guessedImports": ["express"],
    "packagerV3": true
  },
  "run": "npm --prefix apps/backend-node start & npm --prefix apps/backend-ai start & npm --prefix apps/frontend dev"
}
\```
*Nota: Este comando inicia os três serviços em paralelo. Serão necessárias configurações de porta para evitar conflitos.*

---

### 🔐 **6. Segurança e APIs**

- **Autenticação:** O serviço Node.js gerencia tokens (JWT). As requisições para a API de IA devem ser validadas por um token de serviço interno para garantir que apenas o BFF possa acessá-la.
- **Chaves de API (Gemini):** A chave da API do Gemini será armazenada de forma segura nos **Secrets** do Replit e acessada apenas pelo microserviço de IA. Ela nunca deve ser exposta no frontend ou no BFF.

---

### 📊 **7. Estruturas de Dados e Código (Exemplos Otimizados)**

#### **7.1. Schema `foods` (PostgreSQL)**
\```sql
CREATE TABLE foods (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    calories_per_100g DECIMAL(8,2) NOT NULL,
    protein_per_100g DECIMAL(8,2) NOT NULL,
    carbs_per_100g DECIMAL(8,2) NOT NULL,
    fats_per_100g DECIMAL(8,2) NOT NULL,
    fiber_per_100g DECIMAL(8,2) DEFAULT 0,
    cost_relative VARCHAR(20) CHECK (cost_relative IN ('baixo', 'medio', 'alto')) DEFAULT 'medio',
    tags TEXT[] -- Ex: {'vegano', 'sem-gluten'}
);

-- Índices para otimizar buscas
CREATE INDEX idx_foods_category ON foods(category);
CREATE INDEX idx_foods_tags ON foods USING GIN(tags);
\```

#### **7.2. Requisição para a API de IA (Pydantic)**
\```python
# backend-ai/app/models.py
from pydantic import BaseModel, Field
from typing import List, Dict

class MealPlanRequest(BaseModel):
    user_id: str
    target_calories: int = Field(..., gt=0, description="Meta de calorias diárias")
    macro_distribution: Dict[str, float] = Field(..., description="Distribuição de macros em %")
    meals_per_day: int = Field(default=5, gt=0, le=8)
    dietary_restrictions: List[str] = Field(default=[], description="Tags de restrição, ex: 'sem-lactose'")
    budget_level: str = "medio"
\```

#### **7.3. Componente React para Exibir o Plano (Exemplo)**
\```jsx
// frontend/src/components/MealPlanDisplay.tsx
import React from 'react';

// Tipos gerados a partir da resposta da API de IA
interface Meal {
  mealName: string;
  preparationTip: string;
  items: {
    foodName: string;
    quantityGrams: number;
    calories: number;
    protein: number;
  }[];
  alternativeSuggestion: string;
}

interface MealPlanDisplayProps {
  plan: Meal[];
  isLoading: boolean;
}

export const MealPlanDisplay: React.FC<MealPlanDisplayProps> = ({ plan, isLoading }) => {
  if (isLoading) return <div className="text-center p-8">Gerando seu plano com IA...</div>;

  return (
    <div className="space-y-6">
      {plan.map((meal, index) => (
        <div key={index} className="bg-gray-800/50 p-6 rounded-lg border border-gray-700">
          <h3 className="text-xl font-bold text-green-400">{meal.mealName}</h3>
          <p className="text-sm text-gray-400 italic mb-4">{meal.preparationTip}</p>
          <ul className="mb-4">
            {meal.items.map((item, itemIndex) => (
              <li key={itemIndex} className="flex justify-between py-1 border-b border-gray-700">
                <span>{item.foodName} ({item.quantityGrams}g)</span>
                <span className="font-mono text-sm">{item.calories}kcal / {item.protein}g P</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-gray-500">
            <strong>Dica do Chef:</strong> {meal.alternativeSuggestion}
          </p>
        </div>
      ))}
    </div>
  );
};
\```

---

### 📈 **8. Roadmap de Desenvolvimento (Sprint-Based)**

**Sprint 1 & 2: Fundação e Backend AI (2 semanas)**
- [ ] Configurar monorepo no Replit com os 3 serviços.
- [ ] Definir e aplicar o schema do DB no PostgreSQL do Replit.
- [ ] Criar script para popular o DB com a lista de alimentos.
- [ ] Desenvolver endpoints básicos na API de IA para listar alimentos com filtros.

**Sprint 3 & 4: Construtor Manual (4 semanas)**
- [ ] Desenvolver a UI do construtor manual no React.
- [ ] Integrar a UI com os endpoints da API de IA para buscar alimentos.
- [ ] Implementar a lógica de feedback em tempo real no frontend.
- [ ] Criar lógica no BFF e API de IA para salvar/carregar planos manuais.

**Sprint 5 & 6: Engine de IA e Integração (2 semanas)**
- [ ] Implementar o algoritmo de otimização numérica no FastAPI.
- [ ] Integrar a API do Gemini ou Perplexity ou Openrouter ou OpenAI ou Arcee AI para enriquecimento do texto.
- [ ] Criar o endpoint principal `/generate-plan` e testar exaustivamente.
- [ ] Desenvolver a UI no React para solicitar e exibir o plano gerado.

**Sprint 7: Testes, Refinamento e Lançamento Beta (1 semana)**
- [ ] Realizar testes de ponta-a-ponta.
- [ ] Otimizar performance e tempos de resposta da API.
- [ ] Coletar feedback de um grupo pequeno de usuários beta.
- [ ] Preparar para o lançamento público.