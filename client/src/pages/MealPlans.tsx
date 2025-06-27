import React, { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Utensils, Calendar, Target, Sparkles, Upload } from 'lucide-react';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import DashboardLayout from '@/components/DashboardLayout';

interface MealItem {
  food_id: number;
  food_name: string;
  quantity_grams: number;
  calories: number;
  protein: number;
  carbohydrates: number;
  fats: number;
}

interface Meal {
  meal_name: string;
  meal_time: string;
  foods: MealItem[];
  total_calories: number;
  total_protein: number;
  total_carbs: number;
  total_fats: number;
  preparation_tip?: string;
  alternative_suggestion?: string;
}

interface DailyPlan {
  day: number;
  date?: string;
  meals: Meal[];
  daily_totals: {
    total_calories: number;
    total_protein: number;
    total_carbs: number;
    total_fats: number;
  };
  water_intake_ml: number;
}

interface MealPlan {
  success: boolean;
  plan_type: string;
  daily_plans: DailyPlan[];
  nutritional_summary: {
    total_calories: number;
    total_protein: number;
    total_carbs: number;
    total_fats: number;
    macro_percentages: {
      protein: number;
      carbs: number;
      fats: number;
    };
    accuracy_score: number;
  };
  generated_at: string;
}

export default function MealPlans() {
  const [planType, setPlanType] = useState<'daily' | 'monthly'>('daily');
  const { toast } = useToast();

  // Buscar plano atual do usuário
  const { data: currentPlan, isLoading, error } = useQuery({
    queryKey: ['/api/meal-plans/current'],
    retry: false
  });

  // Gerar novo plano
  const generatePlanMutation = useMutation({
    mutationFn: async (type: 'daily' | 'monthly') => {
      const response = await apiRequest('POST', '/api/meal-plans/generate', { type });
      return response;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/meal-plans/current'] });
      toast({
        title: "Plano gerado com sucesso!",
        description: `Seu plano ${planType === 'daily' ? 'diário' : 'mensal'} foi criado com IA.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao gerar plano",
        description: error.message || "Não foi possível gerar o plano alimentar.",
        variant: "destructive",
      });
    }
  });

  // Importar alimentos brasileiros da UNICAMP
  const importFoodsMutation = useMutation({
    mutationFn: async () => {
      // Base científica da UNICAMP - Dados validados
      const unicampFoods = [
        {
          "name": "Arroz, integral, cozido",
          "category": "carboidratos",
          "calories_per_100g": 124,
          "protein_per_100g": 2.6,
          "carbs_per_100g": 25.8,
          "fats_per_100g": 1.0,
          "fiber_per_100g": 3.5,
          "sodium_per_100g": 5,
          "density_score": 4.0,
          "cost_relative": "baixo",
          "allergens": [],
          "is_vegan": true,
          "is_vegetarian": true,
          "is_gluten_free": true
        },
        {
          "name": "Arroz, tipo 1, cozido",
          "category": "carboidratos",
          "calories_per_100g": 128,
          "protein_per_100g": 2.5,
          "carbs_per_100g": 28.1,
          "fats_per_100g": 0.2,
          "fiber_per_100g": 1.0,
          "sodium_per_100g": 5,
          "density_score": 3.8,
          "cost_relative": "baixo",
          "allergens": [],
          "is_vegan": true,
          "is_vegetarian": true,
          "is_gluten_free": true
        },
        {
          "name": "Feijão, preto, cozido",
          "category": "proteinas",
          "calories_per_100g": 132,
          "protein_per_100g": 8.9,
          "carbs_per_100g": 23.0,
          "fats_per_100g": 0.5,
          "fiber_per_100g": 8.7,
          "sodium_per_100g": 2,
          "density_score": 4.4,
          "cost_relative": "baixo",
          "allergens": [],
          "is_vegan": true,
          "is_vegetarian": true,
          "is_gluten_free": true
        },
        {
          "name": "Frango, peito, grelhado",
          "category": "proteinas",
          "calories_per_100g": 165,
          "protein_per_100g": 31.0,
          "carbs_per_100g": 0.0,
          "fats_per_100g": 3.6,
          "fiber_per_100g": 0.0,
          "sodium_per_100g": 74,
          "density_score": 4.7,
          "cost_relative": "medio",
          "allergens": [],
          "is_vegan": false,
          "is_vegetarian": false,
          "is_gluten_free": true
        },
        {
          "name": "Batata, doce, assada",
          "category": "carboidratos",
          "calories_per_100g": 86,
          "protein_per_100g": 1.6,
          "carbs_per_100g": 20.0,
          "fats_per_100g": 0.1,
          "fiber_per_100g": 3.0,
          "sodium_per_100g": 5,
          "density_score": 4.1,
          "cost_relative": "baixo",
          "allergens": [],
          "is_vegan": true,
          "is_vegetarian": true,
          "is_gluten_free": true
        },
        {
          "name": "Brócolis, refogado",
          "category": "verduras",
          "calories_per_100g": 25,
          "protein_per_100g": 3.0,
          "carbs_per_100g": 5.0,
          "fats_per_100g": 0.3,
          "fiber_per_100g": 2.6,
          "sodium_per_100g": 33,
          "density_score": 4.8,
          "cost_relative": "medio",
          "allergens": [],
          "is_vegan": true,
          "is_vegetarian": true,
          "is_gluten_free": true
        },
        {
          "name": "Banana, nanica",
          "category": "frutas",
          "calories_per_100g": 89,
          "protein_per_100g": 1.1,
          "carbs_per_100g": 23.0,
          "fats_per_100g": 0.3,
          "fiber_per_100g": 2.6,
          "sodium_per_100g": 1,
          "density_score": 3.5,
          "cost_relative": "baixo",
          "allergens": [],
          "is_vegan": true,
          "is_vegetarian": true,
          "is_gluten_free": true
        },
        {
          "name": "Azeite, oliva, extravirgem",
          "category": "gorduras",
          "calories_per_100g": 884,
          "protein_per_100g": 0.0,
          "carbs_per_100g": 0.0,
          "fats_per_100g": 100.0,
          "fiber_per_100g": 0.0,
          "sodium_per_100g": 2,
          "density_score": 4.2,
          "cost_relative": "alto",
          "allergens": [],
          "is_vegan": true,
          "is_vegetarian": true,
          "is_gluten_free": true
        },
        {
          "name": "Ovo, galinha, inteiro",
          "category": "proteinas",
          "calories_per_100g": 155,
          "protein_per_100g": 13.3,
          "carbs_per_100g": 1.6,
          "fats_per_100g": 10.6,
          "fiber_per_100g": 0.0,
          "sodium_per_100g": 124,
          "density_score": 4.3,
          "cost_relative": "baixo",
          "allergens": ["ovos"],
          "is_vegan": false,
          "is_vegetarian": true,
          "is_gluten_free": true
        },
        {
          "name": "Leite, vaca, integral",
          "category": "proteinas",
          "calories_per_100g": 61,
          "protein_per_100g": 2.9,
          "carbs_per_100g": 4.3,
          "fats_per_100g": 3.2,
          "fiber_per_100g": 0.0,
          "sodium_per_100g": 43,
          "density_score": 3.5,
          "cost_relative": "baixo",
          "allergens": ["leite"],
          "is_vegan": false,
          "is_vegetarian": true,
          "is_gluten_free": true
        },
        {
          "name": "Aveia, flocos",
          "category": "carboidratos",
          "calories_per_100g": 394,
          "protein_per_100g": 13.9,
          "carbs_per_100g": 66.6,
          "fats_per_100g": 8.5,
          "fiber_per_100g": 9.1,
          "sodium_per_100g": 5,
          "density_score": 4.6,
          "cost_relative": "baixo",
          "allergens": ["glúten"],
          "is_vegan": true,
          "is_vegetarian": true,
          "is_gluten_free": false
        },
        {
          "name": "Salmão, grelhado",
          "category": "proteinas",
          "calories_per_100g": 231,
          "protein_per_100g": 25.4,
          "carbs_per_100g": 0.0,
          "fats_per_100g": 13.4,
          "fiber_per_100g": 0.0,
          "sodium_per_100g": 98,
          "density_score": 4.8,
          "cost_relative": "alto",
          "allergens": ["peixes"],
          "is_vegan": false,
          "is_vegetarian": false,
          "is_gluten_free": true
        },
        {
          "name": "Quinoa, cozida",
          "category": "carboidratos",
          "calories_per_100g": 120,
          "protein_per_100g": 4.4,
          "carbs_per_100g": 21.3,
          "fats_per_100g": 1.9,
          "fiber_per_100g": 2.8,
          "sodium_per_100g": 7,
          "density_score": 4.2,
          "cost_relative": "alto",
          "allergens": [],
          "is_vegan": true,
          "is_vegetarian": true,
          "is_gluten_free": true
        },
        {
          "name": "Espinafre, refogado",
          "category": "verduras",
          "calories_per_100g": 23,
          "protein_per_100g": 2.9,
          "carbs_per_100g": 3.6,
          "fats_per_100g": 0.4,
          "fiber_per_100g": 2.2,
          "sodium_per_100g": 79,
          "density_score": 4.9,
          "cost_relative": "medio",
          "allergens": [],
          "is_vegan": true,
          "is_vegetarian": true,
          "is_gluten_free": true
        },
        {
          "name": "Maçã, com casca",
          "category": "frutas",
          "calories_per_100g": 52,
          "protein_per_100g": 0.3,
          "carbs_per_100g": 13.8,
          "fats_per_100g": 0.2,
          "fiber_per_100g": 2.4,
          "sodium_per_100g": 1,
          "density_score": 3.2,
          "cost_relative": "medio",
          "allergens": [],
          "is_vegan": true,
          "is_vegetarian": true,
          "is_gluten_free": true
        },
        {
          "name": "Castanha, do Pará",
          "category": "gorduras",
          "calories_per_100g": 656,
          "protein_per_100g": 14.3,
          "carbs_per_100g": 12.3,
          "fats_per_100g": 66.4,
          "fiber_per_100g": 7.5,
          "sodium_per_100g": 3,
          "density_score": 4.5,
          "cost_relative": "alto",
          "allergens": ["oleaginosas"],
          "is_vegan": true,
          "is_vegetarian": true,
          "is_gluten_free": true
        },
        {
          "name": "Iogurte, natural",
          "category": "proteinas",
          "calories_per_100g": 61,
          "protein_per_100g": 4.3,
          "carbs_per_100g": 4.7,
          "fats_per_100g": 3.0,
          "fiber_per_100g": 0.0,
          "sodium_per_100g": 46,
          "density_score": 3.8,
          "cost_relative": "medio",
          "allergens": ["leite"],
          "is_vegan": false,
          "is_vegetarian": true,
          "is_gluten_free": true
        },
        {
          "name": "Carne, bovina, magra",
          "category": "proteinas",
          "calories_per_100g": 158,
          "protein_per_100g": 26.4,
          "carbs_per_100g": 0.0,
          "fats_per_100g": 5.4,
          "fiber_per_100g": 0.0,
          "sodium_per_100g": 55,
          "density_score": 4.6,
          "cost_relative": "alto",
          "allergens": [],
          "is_vegan": false,
          "is_vegetarian": false,
          "is_gluten_free": true
        },
        {
          "name": "Tomate, cru",
          "category": "verduras",
          "calories_per_100g": 18,
          "protein_per_100g": 0.9,
          "carbs_per_100g": 3.9,
          "fats_per_100g": 0.2,
          "fiber_per_100g": 1.2,
          "sodium_per_100g": 5,
          "density_score": 3.0,
          "cost_relative": "baixo",
          "allergens": [],
          "is_vegan": true,
          "is_vegetarian": true,
          "is_gluten_free": true
        },
        {
          "name": "Mandioca, cozida",
          "category": "carboidratos",
          "calories_per_100g": 125,
          "protein_per_100g": 0.6,
          "carbs_per_100g": 30.1,
          "fats_per_100g": 0.3,
          "fiber_per_100g": 1.8,
          "sodium_per_100g": 11,
          "density_score": 3.1,
          "cost_relative": "baixo",
          "allergens": [],
          "is_vegan": true,
          "is_vegetarian": true,
          "is_gluten_free": true
        }
      ];
      
      const response = await apiRequest('POST', '/api/foods/bulk-import', { foods: unicampFoods });
      return response;
    },
    onSuccess: (data: any) => {
      toast({
        title: "Base UNICAMP importada com sucesso!",
        description: `${data.imported_count || '20'} alimentos brasileiros cientificamente validados foram adicionados.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao importar alimentos",
        description: error.message || "Não foi possível importar os alimentos.",
        variant: "destructive",
      });
    }
  });

  const handleGeneratePlan = () => {
    generatePlanMutation.mutate(planType);
  };
  
  const handleImportFoods = () => {
    importFoodsMutation.mutate();
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-6">
        <div className="w-full max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-r from-emerald-400 to-emerald-600">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-white">Planos Alimentares IA</h1>
                <p className="text-slate-300">Planos personalizados baseados em seus objetivos metabólicos</p>
              </div>
            </div>
          </div>

          {/* Controles de Geração */}
          <Card className="border-emerald-400/20 backdrop-blur-xl bg-slate-900/40 mb-8">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Target className="h-5 w-5 text-emerald-400" />
                Gerar Novo Plano
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <Button
                  variant={planType === 'daily' ? 'default' : 'outline'}
                  onClick={() => setPlanType('daily')}
                  className={planType === 'daily' ? 'bg-emerald-600 hover:bg-emerald-700' : 'border-emerald-400/30 text-emerald-300 hover:bg-emerald-600/20'}
                >
                  <Utensils className="h-4 w-4 mr-2" />
                  Plano Diário
                </Button>
                <Button
                  variant={planType === 'monthly' ? 'default' : 'outline'}
                  onClick={() => setPlanType('monthly')}
                  className={planType === 'monthly' ? 'bg-emerald-600 hover:bg-emerald-700' : 'border-emerald-400/30 text-emerald-300 hover:bg-emerald-600/20'}
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  Plano Mensal
                </Button>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 items-start">
                <Button
                  onClick={handleImportFoods}
                  disabled={importFoodsMutation.isPending}
                  className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg"
                >
                  {importFoodsMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Importando...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      Importar Base UNICAMP
                    </>
                  )}
                </Button>
                
                <Button
                  onClick={handleGeneratePlan}
                  disabled={generatePlanMutation.isPending}
                  className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white shadow-lg"
                >
                  {generatePlanMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Gerando...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      Gerar Plano com IA
                    </>
                  )}
                </Button>
                
                <div className="text-sm text-slate-400 max-w-md">
                  A IA criará um plano personalizado baseado em suas metas calóricas, distribuição de macronutrientes e restrições alimentares.
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Estado de Loading */}
          {isLoading && (
            <Card className="border-emerald-400/20 backdrop-blur-xl bg-slate-900/40">
              <CardContent className="flex items-center justify-center py-12">
                <div className="flex flex-col items-center gap-4">
                  <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
                  <p className="text-slate-300">Carregando plano atual...</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Estado de Erro */}
          {error && !isLoading && (
            <Card className="border-red-400/20 backdrop-blur-xl bg-slate-900/40">
              <CardContent className="py-12 text-center">
                <p className="text-red-300 mb-4">Erro ao carregar plano alimentar</p>
                <Button 
                  onClick={handleGeneratePlan}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  Gerar Primeiro Plano
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Exibição do Plano Atual */}
          {currentPlan && !isLoading && (
            <MealPlanDisplay plan={currentPlan} />
          )}

          {/* Estado Vazio */}
          {!currentPlan && !isLoading && !error && (
            <Card className="border-emerald-400/20 backdrop-blur-xl bg-slate-900/40">
              <CardContent className="py-16 text-center">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-600/20 flex items-center justify-center">
                    <Utensils className="h-8 w-8 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-2">Nenhum plano ativo</h3>
                    <p className="text-slate-400 mb-6">Gere seu primeiro plano alimentar personalizado com IA</p>
                    <Button 
                      onClick={handleGeneratePlan}
                      className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800"
                    >
                      <Sparkles className="h-4 w-4 mr-2" />
                      Começar Agora
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

// Componente para exibir o plano alimentar
function MealPlanDisplay({ plan }: { plan: MealPlan }) {
  return (
    <div className="space-y-6">
      {/* Resumo Nutricional */}
      <Card className="border-emerald-400/20 backdrop-blur-xl bg-slate-900/40">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Target className="h-5 w-5 text-emerald-400" />
            Resumo Nutricional
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-4 bg-slate-800/50 rounded-lg">
              <div className="text-2xl font-bold text-white">{Math.round(plan.nutritional_summary.total_calories)}</div>
              <div className="text-sm text-slate-400">Calorias</div>
            </div>
            <div className="text-center p-4 bg-slate-800/50 rounded-lg">
              <div className="text-2xl font-bold text-emerald-400">{Math.round(plan.nutritional_summary.total_protein)}g</div>
              <div className="text-sm text-slate-400">Proteína</div>
            </div>
            <div className="text-center p-4 bg-slate-800/50 rounded-lg">
              <div className="text-2xl font-bold text-blue-400">{Math.round(plan.nutritional_summary.total_carbs)}g</div>
              <div className="text-sm text-slate-400">Carboidratos</div>
            </div>
            <div className="text-center p-4 bg-slate-800/50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-400">{Math.round(plan.nutritional_summary.total_fats)}g</div>
              <div className="text-sm text-slate-400">Gorduras</div>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <Badge className="bg-emerald-600/30 text-emerald-300">
                Proteína: {plan.nutritional_summary.macro_percentages.protein}%
              </Badge>
              <Badge className="bg-blue-600/30 text-blue-300">
                Carbs: {plan.nutritional_summary.macro_percentages.carbs}%
              </Badge>
              <Badge className="bg-yellow-600/30 text-yellow-300">
                Gorduras: {plan.nutritional_summary.macro_percentages.fats}%
              </Badge>
            </div>
            <div className="text-right">
              <div className="text-sm text-slate-400">Precisão</div>
              <div className="text-lg font-bold text-emerald-400">{plan.nutritional_summary.accuracy_score}%</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Planos Diários */}
      {plan.daily_plans.map((dailyPlan, dayIndex) => (
        <Card key={dayIndex} className="border-emerald-400/20 backdrop-blur-xl bg-slate-900/40">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Calendar className="h-5 w-5 text-emerald-400" />
              {plan.plan_type === 'monthly' ? `Dia ${dailyPlan.day}` : 'Plano do Dia'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              {dailyPlan.meals.map((meal, mealIndex) => (
                <div key={mealIndex} className="border border-slate-700 rounded-lg p-4 bg-slate-800/30">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="text-lg font-semibold text-white">{meal.meal_name}</h4>
                      <p className="text-sm text-slate-400">{meal.meal_time}</p>
                    </div>
                    <Badge className="bg-emerald-600/30 text-emerald-300">
                      {Math.round(meal.total_calories)} kcal
                    </Badge>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Lista de Alimentos */}
                    <div>
                      <h5 className="text-emerald-300 font-semibold mb-3">Alimentos</h5>
                      <div className="space-y-2">
                        {meal.foods.map((food, foodIndex) => (
                          <div key={foodIndex} className="flex justify-between py-2 border-b border-slate-700 last:border-b-0">
                            <span className="text-white">{food.food_name}</span>
                            <span className="text-slate-300">{food.quantity_grams}g</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    {/* Informações Nutricionais */}
                    <div>
                      <h5 className="text-emerald-300 font-semibold mb-3">Nutrição</h5>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-slate-300">Proteínas:</span>
                          <span className="text-white">{Math.round(meal.total_protein)}g</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-300">Carboidratos:</span>
                          <span className="text-white">{Math.round(meal.total_carbs)}g</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-300">Gorduras:</span>
                          <span className="text-white">{Math.round(meal.total_fats)}g</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-300">Calorias:</span>
                          <span className="text-white">{Math.round(meal.total_calories)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Dicas e Alternativas */}
                  {(meal.preparation_tip || meal.alternative_suggestion) && (
                    <div className="mt-4 pt-4 border-t border-slate-700">
                      {meal.preparation_tip && (
                        <p className="text-sm text-blue-300 mb-2">
                          <strong>Dica de Preparo:</strong> {meal.preparation_tip}
                        </p>
                      )}
                      {meal.alternative_suggestion && (
                        <p className="text-sm text-yellow-300">
                          <strong>Alternativa:</strong> {meal.alternative_suggestion}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
            
            {/* Totais do Dia */}
            <div className="mt-6 p-4 bg-slate-800/50 rounded-lg">
              <h5 className="text-white font-semibold mb-3">Totais do Dia</h5>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                <div className="text-center">
                  <div className="text-lg font-bold text-white">{Math.round(dailyPlan.daily_totals.total_calories)}</div>
                  <div className="text-slate-400">Calorias</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-emerald-400">{Math.round(dailyPlan.daily_totals.total_protein)}g</div>
                  <div className="text-slate-400">Proteína</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-blue-400">{Math.round(dailyPlan.daily_totals.total_carbs)}g</div>
                  <div className="text-slate-400">Carboidratos</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-yellow-400">{Math.round(dailyPlan.daily_totals.total_fats)}g</div>
                  <div className="text-slate-400">Gorduras</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-cyan-400">{dailyPlan.water_intake_ml}ml</div>
                  <div className="text-slate-400">Água</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}