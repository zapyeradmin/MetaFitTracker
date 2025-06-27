# MetaFit - Novas Implementações com IA

## Visão Geral

Este documento contém o planejamento e especificações técnicas para implementar funcionalidades de Inteligência Artificial no MetaFit, focando especificamente na geração automatizada de planos alimentares personalizados.

---

## Arquitetura Proposta

### Sistema Híbrido
- **Backend Atual (Node.js + Express)**: Mantido para operações básicas (auth, CRUD, dashboard)
- **Novo Backend AI (FastAPI + Python)**: Microserviço especializado em IA e otimização nutricional
- **Frontend (React)**: Mantido com novas interfaces para planos alimentares

### Estrutura de Diretórios
```
MetaFit/
├── backend-node/           # API atual (mantida)
│   ├── server/
│   ├── shared/
│   └── package.json
├── backend-ai/             # Nova implementação FastAPI
│   ├── app/
│   │   ├── models/
│   │   ├── services/
│   │   ├── api/
│   │   └── main.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/               # React (existente + novas páginas)
└── database/              # Shared PostgreSQL
```

---

## Base de Dados de Alimentos

### Estrutura do Schema
```python
# models/food.py
from pydantic import BaseModel
from typing import Optional, List

class NutritionalInfo(BaseModel):
    calories: float
    protein: float
    carbohydrates: float
    fats: float
    fiber: Optional[float] = None
    sodium: Optional[float] = None

class Food(BaseModel):
    id: int
    name: str
    category: str  # proteinas, carboidratos, verduras, frutas, etc
    nutritional_per_100g: NutritionalInfo
    density_score: float  # densidade nutricional
    cost_relative: str   # baixo, medio, alto
    allergens: List[str] = []
    vegan: bool = False
    vegetarian: bool = False
    gluten_free: bool = False
```

### Schema PostgreSQL
```sql
CREATE TABLE foods (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    calories_per_100g DECIMAL(8,2) NOT NULL,
    protein_per_100g DECIMAL(8,2) NOT NULL,
    carbs_per_100g DECIMAL(8,2) NOT NULL,
    fats_per_100g DECIMAL(8,2) NOT NULL,
    fiber_per_100g DECIMAL(8,2),
    sodium_per_100g DECIMAL(8,2),
    density_score DECIMAL(3,2) DEFAULT 1.0,
    cost_relative VARCHAR(20) DEFAULT 'medio',
    allergens TEXT[], -- Array de alérgenos
    is_vegan BOOLEAN DEFAULT false,
    is_vegetarian BOOLEAN DEFAULT false,
    is_gluten_free BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_foods_category ON foods(category);
CREATE INDEX idx_foods_density ON foods(density_score);
```

---

## Algoritmo de IA para Planos Alimentares

### Entrada de Dados
```python
class MealPlanRequest(BaseModel):
    user_id: str
    target_calories: int
    macro_distribution: dict  # {"protein": 30, "carbs": 40, "fats": 30}
    duration_days: int = 30
    meals_per_day: int = 6
    dietary_restrictions: List[str] = []
    food_preferences: List[str] = []
    budget_level: str = "medio"  # baixo, medio, alto
```

### Algoritmo de Otimização
```python
# services/meal_optimizer.py
import numpy as np
from scipy.optimize import minimize
from typing import List, Dict

class MealPlanOptimizer:
    def __init__(self, foods_database: List[Food]):
        self.foods = foods_database
        
    def generate_daily_plan(self, request: MealPlanRequest) -> Dict:
        """
        Gera plano alimentar diário otimizado usando programação linear
        """
        # Matriz de restrições nutricionais
        nutrition_matrix = self._build_nutrition_matrix()
        
        # Função objetivo: maximizar variedade + densidade nutricional
        objective = self._build_objective_function()
        
        # Restrições: calorias exatas + distribuição de macros
        constraints = self._build_constraints(request)
        
        # Otimização
        result = minimize(
            objective, 
            x0=self._initial_guess(),
            constraints=constraints,
            method='SLSQP'
        )
        
        return self._format_meal_plan(result.x, request)
    
    def generate_monthly_plan(self, request: MealPlanRequest) -> Dict:
        """
        Gera plano mensal com variações semanais
        """
        monthly_plan = {}
        
        for week in range(4):
            # Varia alimentos a cada semana para evitar monotonia
            week_foods = self._rotate_food_selection(week)
            
            weekly_plan = {}
            for day in range(7):
                day_request = self._adjust_daily_variety(request, week, day)
                daily_plan = self.generate_daily_plan(day_request)
                weekly_plan[f"day_{day + 1}"] = daily_plan
                
            monthly_plan[f"week_{week + 1}"] = weekly_plan
            
        return monthly_plan
    
    def _build_nutrition_matrix(self) -> np.ndarray:
        """Constrói matriz nutricional dos alimentos"""
        matrix = []
        for food in self.foods:
            matrix.append([
                food.nutritional_per_100g.calories,
                food.nutritional_per_100g.protein,
                food.nutritional_per_100g.carbohydrates,
                food.nutritional_per_100g.fats
            ])
        return np.array(matrix)
    
    def _build_constraints(self, request: MealPlanRequest) -> List:
        """Define restrições matemáticas"""
        constraints = []
        
        # Restrição calórica exata
        constraints.append({
            'type': 'eq',
            'fun': lambda x: np.sum(x * self.nutrition_matrix[:, 0]) - request.target_calories
        })
        
        # Restrições de macronutrientes
        protein_target = request.target_calories * request.macro_distribution['protein'] / 100 / 4
        carbs_target = request.target_calories * request.macro_distribution['carbs'] / 100 / 4
        fats_target = request.target_calories * request.macro_distribution['fats'] / 100 / 9
        
        constraints.extend([
            {'type': 'eq', 'fun': lambda x: np.sum(x * self.nutrition_matrix[:, 1]) - protein_target},
            {'type': 'eq', 'fun': lambda x: np.sum(x * self.nutrition_matrix[:, 2]) - carbs_target},
            {'type': 'eq', 'fun': lambda x: np.sum(x * self.nutrition_matrix[:, 3]) - fats_target}
        ])
        
        return constraints
```

### API FastAPI
```python
# api/meal_plans.py
from fastapi import APIRouter, HTTPException, Depends
from services.meal_optimizer import MealPlanOptimizer
from models.meal_plan import MealPlanRequest, MealPlanResponse

router = APIRouter()

@router.post("/generate-daily", response_model=MealPlanResponse)
async def generate_daily_meal_plan(
    request: MealPlanRequest,
    optimizer: MealPlanOptimizer = Depends(get_optimizer)
):
    """
    Gera plano alimentar diário otimizado
    """
    try:
        # Buscar dados do usuário do banco principal (Node.js API)
        user_data = await fetch_user_data(request.user_id)
        
        # Gerar plano otimizado
        daily_plan = optimizer.generate_daily_plan(request)
        
        # Salvar plano no banco de dados
        saved_plan = await save_meal_plan(request.user_id, daily_plan)
        
        return MealPlanResponse(
            success=True,
            plan=daily_plan,
            plan_id=saved_plan.id,
            nutritional_summary=calculate_summary(daily_plan)
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/generate-monthly", response_model=MealPlanResponse)
async def generate_monthly_meal_plan(
    request: MealPlanRequest,
    optimizer: MealPlanOptimizer = Depends(get_optimizer)
):
    """
    Gera plano alimentar mensal com variações
    """
    try:
        monthly_plan = optimizer.generate_monthly_plan(request)
        
        # Salvar plano mensal
        saved_plan = await save_monthly_plan(request.user_id, monthly_plan)
        
        return MealPlanResponse(
            success=True,
            plan=monthly_plan,
            plan_id=saved_plan.id,
            duration="monthly"
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/user/{user_id}/current")
async def get_current_meal_plan(user_id: str):
    """
    Retorna plano alimentar atual do usuário
    """
    current_plan = await get_user_current_plan(user_id)
    if not current_plan:
        raise HTTPException(status_code=404, detail="No active meal plan found")
    
    return current_plan

@router.put("/plan/{plan_id}/adjust")
async def adjust_meal_plan(
    plan_id: str,
    adjustments: MealPlanAdjustments
):
    """
    Ajusta plano existente baseado em feedback do usuário
    """
    updated_plan = await adjust_existing_plan(plan_id, adjustments)
    return updated_plan
```

---

## Interface Frontend

### Nova Página: Planos Alimentares
```typescript
// client/src/pages/MealPlans.tsx
import React, { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface MealPlan {
  id: string;
  type: 'daily' | 'monthly';
  meals: MealItem[];
  nutritional_summary: NutritionalSummary;
  created_at: string;
}

export default function MealPlans() {
  const [planType, setPlanType] = useState<'daily' | 'monthly'>('daily');
  
  // Buscar plano atual do usuário
  const { data: currentPlan, isLoading } = useQuery({
    queryKey: ['/api/ai/meal-plans/current'],
    queryFn: () => fetch('/api/ai/meal-plans/current').then(res => res.json())
  });
  
  // Gerar novo plano
  const generatePlanMutation = useMutation({
    mutationFn: async (type: 'daily' | 'monthly') => {
      const response = await fetch(`/api/ai/generate-${type}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target_calories: 2000, // Vem dos dados do usuário
          macro_distribution: { protein: 30, carbs: 40, fats: 30 },
          duration_days: type === 'monthly' ? 30 : 1
        })
      });
      return response.json();
    },
    onSuccess: () => {
      // Atualizar cache
      queryClient.invalidateQueries({ queryKey: ['/api/ai/meal-plans'] });
    }
  });
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950">
      <div className="container mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">Planos Alimentares IA</h1>
          <p className="text-slate-300">Planos personalizados baseados em seus objetivos</p>
        </div>
        
        {/* Controles de Geração */}
        <Card className="glass-card border-emerald-400/20 backdrop-blur-xl bg-slate-900/40 mb-6">
          <CardHeader>
            <CardTitle className="text-white">Gerar Novo Plano</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex space-x-4 mb-4">
              <Button
                variant={planType === 'daily' ? 'default' : 'outline'}
                onClick={() => setPlanType('daily')}
              >
                Plano Diário
              </Button>
              <Button
                variant={planType === 'monthly' ? 'default' : 'outline'}
                onClick={() => setPlanType('monthly')}
              >
                Plano Mensal
              </Button>
            </div>
            <Button
              onClick={() => generatePlanMutation.mutate(planType)}
              disabled={generatePlanMutation.isPending}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {generatePlanMutation.isPending ? 'Gerando...' : 'Gerar Plano com IA'}
            </Button>
          </CardContent>
        </Card>
        
        {/* Exibição do Plano */}
        {currentPlan && (
          <MealPlanDisplay plan={currentPlan} />
        )}
      </div>
    </div>
  );
}
```

### Componente de Exibição de Refeições
```typescript
// client/src/components/MealPlanDisplay.tsx
interface MealPlanDisplayProps {
  plan: MealPlan;
}

export function MealPlanDisplay({ plan }: MealPlanDisplayProps) {
  return (
    <div className="space-y-6">
      {plan.meals.map((meal, index) => (
        <Card key={index} className="glass-card border-emerald-400/20">
          <CardHeader>
            <CardTitle className="text-white flex items-center justify-between">
              {meal.name}
              <Badge className="bg-emerald-600/30 text-emerald-300">
                {meal.total_calories} kcal
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              {/* Lista de Alimentos */}
              <div>
                <h4 className="text-emerald-300 font-semibold mb-3">Alimentos</h4>
                {meal.foods.map((food, i) => (
                  <div key={i} className="flex justify-between py-2 border-b border-slate-700">
                    <span className="text-white">{food.name}</span>
                    <span className="text-slate-300">{food.quantity}g</span>
                  </div>
                ))}
              </div>
              
              {/* Informações Nutricionais */}
              <div>
                <h4 className="text-emerald-300 font-semibold mb-3">Nutrição</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-300">Proteínas:</span>
                    <span className="text-white">{meal.nutrition.protein}g</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-300">Carboidratos:</span>
                    <span className="text-white">{meal.nutrition.carbs}g</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-300">Gorduras:</span>
                    <span className="text-white">{meal.nutrition.fats}g</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
```

---

## Integração com Sistema Atual

### Comunicação entre APIs
```javascript
// backend-node/services/aiService.js
const AI_API_BASE = process.env.AI_API_URL || 'http://localhost:8000';

export async function generateMealPlan(userId, planType = 'daily') {
  // Buscar dados do usuário da anamnesis ativa
  const activeAnamnesis = await storage.getActiveAnamnesis(userId);
  
  if (!activeAnamnesis) {
    throw new Error('No active anamnesis found');
  }
  
  // Calcular dados metabólicos
  const age = calculateAge(activeAnamnesis.birthDate);
  const calculations = calculateMetabolics(activeAnamnesis, age);
  
  // Preparar request para IA
  const aiRequest = {
    user_id: userId,
    target_calories: calculations.dailyCalories,
    macro_distribution: {
      protein: 30, // Pode vir de custom_macros
      carbs: 40,
      fats: 30
    },
    dietary_restrictions: parseRestrictions(activeAnamnesis.dietaryRestrictions),
    meals_per_day: activeAnamnesis.mealsPerDay || 6
  };
  
  // Chamar API de IA
  const response = await fetch(`${AI_API_BASE}/api/generate-${planType}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(aiRequest)
  });
  
  return response.json();
}
```

### Novos Endpoints Node.js
```javascript
// backend-node/routes.ts - Adicionar aos endpoints existentes
app.get('/api/meal-plans/current', isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.session.userId;
    const currentPlan = await aiService.getCurrentMealPlan(userId);
    res.json(currentPlan);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch meal plan" });
  }
});

app.post('/api/meal-plans/generate', isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.session.userId;
    const { type } = req.body; // 'daily' ou 'monthly'
    
    const mealPlan = await aiService.generateMealPlan(userId, type);
    res.json(mealPlan);
  } catch (error) {
    res.status(500).json({ message: "Failed to generate meal plan" });
  }
});
```

---

## Tecnologias e Bibliotecas

### Backend AI (FastAPI)
```txt
# requirements.txt
fastapi==0.104.1
uvicorn==0.24.0
pydantic==2.4.2
numpy==1.24.3
scipy==1.11.3
pandas==2.0.3
scikit-learn==1.3.0
asyncpg==0.28.0
python-multipart==0.0.6
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
```

### Estrutura FastAPI Principal
```python
# backend-ai/app/main.py
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from api import meal_plans, foods
from database import init_db

app = FastAPI(
    title="MetaFit AI API",
    description="API de IA para geração de planos alimentares personalizados",
    version="1.0.0"
)

# CORS para comunicação com frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configurar para produção
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Incluir routers
app.include_router(meal_plans.router, prefix="/api", tags=["meal-plans"])
app.include_router(foods.router, prefix="/api", tags=["foods"])

@app.on_event("startup")
async def startup_event():
    await init_db()

@app.get("/")
async def root():
    return {"message": "MetaFit AI API - Sistema de planos alimentares inteligentes"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "metafit-ai"}
```

---

## Fluxo de Implementação

### Fase 1: Setup Backend AI
1. Criar estrutura FastAPI
2. Configurar banco de dados para alimentos
3. Implementar upload e processamento do arquivo de 500+ alimentos
4. Criar endpoints básicos

### Fase 2: Algoritmo Core
1. Implementar algoritmo de otimização
2. Testes com dados reais
3. Validação de precisão nutricional
4. Otimização de performance

### Fase 3: Integração
1. Conectar FastAPI com Node.js atual
2. Criar comunicação entre APIs
3. Implementar cache e otimizações
4. Testes de integração

### Fase 4: Frontend
1. Criar páginas de planos alimentares
2. Interface de visualização de refeições
3. Funcionalidades de ajuste e personalização
4. Integração com dashboard existente

### Fase 5: Deploy e Otimização
1. Configurar deploy do FastAPI no Replit
2. Monitoramento e logs
3. Otimizações de performance
4. Feedback e melhorias

---

## Benefícios Esperados

### Para Usuários
- Planos alimentares matematicamente precisos
- Variedade automática de alimentos
- Personalização baseada em restrições
- Economia de tempo no planejamento

### Para o Sistema
- Diferencial competitivo significativo
- Maior engajamento dos usuários
- Dados valiosos sobre padrões alimentares
- Escalabilidade para milhares de usuários

### Técnico
- Arquitetura moderna e escalável
- Separação clara de responsabilidades
- Facilidade para adicionar novas funcionalidades de IA
- Performance otimizada para cálculos complexos

---

Este documento serve como base técnica completa para implementação das funcionalidades de IA no MetaFit, mantendo a compatibilidade com o sistema atual e preparando para expansões futuras.