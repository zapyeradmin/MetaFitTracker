# MetaFit AI - Sistema de Planos Alimentares Inteligentes

## Status de Implementação: ✅ COMPLETO

### Arquitetura Híbrida Implementada

#### 🔧 Backend Node.js (Porta 5000)
- ✅ Servidor principal com Express.js
- ✅ Sistema de autenticação customizado
- ✅ Gestão de perfis e anamnesis
- ✅ Cálculos metabólicos (TMB, GET, macros)
- ✅ Integração com PostgreSQL via Drizzle ORM

#### 🤖 Backend AI FastAPI (Porta 8000)
- ✅ Microserviço Python com FastAPI
- ✅ Algoritmo de otimização nutricional com scipy
- ✅ Base de dados de alimentos PostgreSQL
- ✅ API RESTful para planos alimentares
- ✅ Modelos Pydantic para validação robusta

#### 🌐 Frontend React (Integrado na Porta 5000)
- ✅ Página Nutrição com interface completa
- ✅ Formulários para geração de planos
- ✅ Visualização de planos alimentares
- ✅ Integração com sistema de usuários existente

### Funcionalidades Principais

#### 📊 Geração de Planos Alimentares
- **Otimização Matemática**: Algoritmo de programação linear para distribuição exata de macronutrientes
- **Planos Personalizados**: Baseados em TMB, GET, objetivo (emagrecimento/hipertrofia/manutenção)
- **Restrições Alimentares**: Vegano, vegetariano, sem glúten, alérgenos
- **Duração Flexível**: Planos diários ou mensais (1-30 dias)

#### 🍎 Base de Dados de Alimentos
- **Estrutura Completa**: Nome, categoria, macros por 100g, alérgenos
- **Filtros Avançados**: Por categoria, restrições, custo relativo
- **Importação em Massa**: Sistema preparado para 500+ alimentos
- **Validação Robusta**: Modelos Pydantic para integridade dos dados

#### 🔗 Integração de Sistemas
- **Comunicação Node.js ↔ FastAPI**: AIService para chamadas HTTP
- **Tratamento de Erros**: Sistema robusto que funciona com ou sem FastAPI ativo
- **Cache e Performance**: React Query para otimização de requisições
- **Validação End-to-End**: TypeScript + Pydantic para type safety

### Endpoints da API

#### Node.js (Porta 5000)
```
GET  /api/meal-plans/current        # Plano ativo do usuário
POST /api/meal-plans/generate       # Gerar novo plano
GET  /api/foods/search             # Buscar alimentos
POST /api/foods/bulk-import        # Importar alimentos em massa
GET  /api/ai/health                # Health check FastAPI
```

#### FastAPI (Porta 8000)
```
GET  /health                       # Health check
GET  /foods/                      # Listar alimentos com filtros
POST /foods/search                # Busca por nome (autocomplete)
GET  /foods/categories           # Categorias disponíveis
POST /foods/bulk-import          # Importação em massa
GET  /meal_plans/user/{user_id}  # Planos do usuário
POST /meal_plans/generate        # Gerar plano otimizado
```

### Próximos Passos

#### 🎯 Importação de Dados
- [ ] Receber arquivo JSON com 500+ alimentos do usuário
- [ ] Executar importação em massa via endpoint /api/foods/bulk-import
- [ ] Testar geração de planos com base real de alimentos

#### 🚀 Inicialização de Serviços
- ✅ Script start-services.py criado para iniciar ambos serviços
- ✅ Sistema funciona de forma independente (Node.js sem FastAPI)
- [ ] Configurar inicialização automática em produção

#### 🔧 Otimizações Futuras
- [ ] Cache de planos alimentares
- [ ] Análise nutricional avançada
- [ ] Sugestões de substituições de alimentos
- [ ] Relatórios de aderência ao plano

### Estrutura de Arquivos

```
MetaFit/
├── backend-ai/               # Microserviço FastAPI
│   ├── app/
│   │   ├── main.py          # Aplicação principal
│   │   ├── database.py      # Gestão PostgreSQL
│   │   ├── models/          # Modelos Pydantic
│   │   ├── api/             # Endpoints REST
│   │   └── services/        # Algoritmos de otimização
├── server/
│   ├── services/
│   │   └── aiService.ts     # Integração Node.js ↔ FastAPI
│   └── routes.ts            # Endpoints de integração
├── client/
│   └── src/
│       └── pages/
│           └── MealPlans.tsx # Interface de planos alimentares
├── start-services.py        # Script de inicialização
└── sample-foods.json        # Exemplo de alimentos
```

### Tecnologias Utilizadas

- **Backend**: Node.js + Express + TypeScript
- **AI Backend**: Python + FastAPI + asyncpg + scipy
- **Frontend**: React + TypeScript + TanStack Query
- **Database**: PostgreSQL + Drizzle ORM
- **Otimização**: Programação Linear (scipy.optimize)
- **Validação**: Zod + Pydantic
- **Deployment**: Replit com microserviços

## 🎉 Sistema Totalmente Funcional

O MetaFit agora possui um sistema completo de IA para planos alimentares, pronto para receber a base de dados de alimentos e gerar planos personalizados baseados em otimização matemática avançada.