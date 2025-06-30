import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Plus, Clock, Trash2, GripVertical, Search, CheckCircle2, Save, BookOpen } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { calculateTMB, calculateGET, calculateDailyCalories, calculateMacronutrients, calculateAge } from "@/lib/calculations";

interface Food {
  id: number;
  name: string;
  category: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber?: number;
  sodium?: number;
  is_vegan: boolean;
  is_vegetarian: boolean;
  is_gluten_free: boolean;
  cost_relative: string;
  density_score: number;
  allergens: string[];
  preparation_tip?: string;
  alternative_suggestion?: string;
}

interface MealFood {
  food: Food;
  quantity: number;
}

interface Meal {
  name: string;
  time: string;
  isCompleted: boolean;
  items: MealFood[];
}

interface DailyTotals {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

interface FoodEquivalent {
  food: Food;
  calculatedPortion: number;
  score: number;
  nutritionalComparison: {
    calories: { original: number; equivalent: number; diff: number };
    proteins: { original: number; equivalent: number; diff: number };
    carbohydrates: { original: number; equivalent: number; diff: number };
    fats: { original: number; equivalent: number; diff: number };
  };
}

export default function MealPlans() {
  const { toast } = useToast();
  const [mealPlan, setMealPlan] = useState<Meal[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [mealToAddTo, setMealToAddTo] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [draggedItem, setDraggedItem] = useState<number | null>(null);
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [quantity, setQuantity] = useState("100");
  const [editingMealIndex, setEditingMealIndex] = useState<number | null>(null);
  const [editingMealName, setEditingMealName] = useState("");
  const [isSavePlanModalOpen, setIsSavePlanModalOpen] = useState(false);
  const [planName, setPlanName] = useState("");
  const [equivalents, setEquivalents] = useState<Record<string, FoodEquivalent[]>>({});
  const [suggestedEquivalents, setSuggestedEquivalents] = useState<FoodEquivalent[]>([]);
  const [loadingEquivalents, setLoadingEquivalents] = useState(false);

  // Função para buscar equivalências em tempo real
  const fetchEquivalences = async (food: Food, quantity: number) => {
    if (!food) return;
    
    setLoadingEquivalents(true);
    try {
      const response = await fetch('/api/foods/equivalents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ foodId: food.id, quantity })
      });

      if (response.ok) {
        const suggestions: FoodEquivalent[] = await response.json();
        setSuggestedEquivalents(suggestions);
      } else {
        setSuggestedEquivalents([]);
      }
    } catch (error) {
      console.error('Erro ao buscar equivalências:', error);
      setSuggestedEquivalents([]);
    } finally {
      setLoadingEquivalents(false);
    }
  };

  // Atualizar equivalências quando alimento ou quantidade mudam
  useEffect(() => {
    if (selectedFood && quantity && parseInt(quantity) > 0) {
      fetchEquivalences(selectedFood, parseInt(quantity));
    } else {
      setSuggestedEquivalents([]);
    }
  }, [selectedFood, quantity]);


  // Buscar dados da anamnesis ativa para metas
  const { data: activeAnamnesis } = useQuery({
    queryKey: ["/api/anamneses/active"],
    retry: false,
  });

  // Buscar lista de alimentos UNICAMP
  const { data: foods, refetch: refetchFoods } = useQuery<Food[]>({
    queryKey: ["/api/foods"],
    retry: false,
  });

  // Função para recarregar lista de alimentos
  const handleRefreshFoods = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/foods"] });
    refetchFoods();
    toast({
      title: "Lista atualizada",
      description: "A lista de alimentos foi recarregada com sucesso.",
    });
  };

  // Calcular metas diárias baseadas na anamnesis
  const getDailyTargets = () => {
    if (!activeAnamnesis) {
      return { calories: 2000, protein: 150, carbs: 200, fats: 65 };
    }
    
    const anamnesis = activeAnamnesis as any;
    
    // Calcular idade a partir da data de nascimento
    const age = calculateAge(anamnesis.birthDate);
    
    // Verificar campos obrigatórios
    if (!anamnesis.currentWeight || !anamnesis.height || !anamnesis.birthDate || !anamnesis.gender) {
      return { calories: 2000, protein: 150, carbs: 200, fats: 65 };
    }
    
    try {
      // Calcular TMB
      const tmb = calculateTMB(
        anamnesis.currentWeight,
        anamnesis.height,
        age,
        anamnesis.gender
      );
      
      // Calcular GET
      const get = calculateGET(tmb, anamnesis.activityFactor);
      
      // Calcular Meta Calórica Diária
      const dailyCalories = calculateDailyCalories(get, anamnesis.objective, anamnesis.intensity);
      
      // Calcular distribuição de macronutrientes
      const macros = calculateMacronutrients(dailyCalories, anamnesis);
      
      return {
        calories: Math.round(dailyCalories),
        protein: Math.round(macros.protein.grams),
        carbs: Math.round(macros.carbs.grams),
        fats: Math.round(macros.fats.grams)
      };
    } catch (error) {
      console.error("Erro ao calcular metas:", error);
      return { calories: 2000, protein: 150, carbs: 200, fats: 65 };
    }
  };

  // Inicializar plano padrão
  useEffect(() => {
    const savedPlan = localStorage.getItem('metafit_meal_plan');
    if (savedPlan) {
      try {
        const parsedPlan = JSON.parse(savedPlan);
        if (Array.isArray(parsedPlan) && parsedPlan.length > 0) {
          setMealPlan(parsedPlan);
          return;
        }
      } catch (error) {
        console.error("Erro ao carregar plano salvo:", error);
      }
    }
    
    // Gerar plano inicial padrão
    const defaultPlan: Meal[] = [
      { name: 'Café da Manhã', time: '08:00', isCompleted: false, items: [] },
      { name: 'Almoço', time: '12:00', isCompleted: false, items: [] },
      { name: 'Lanche da Tarde', time: '16:00', isCompleted: false, items: [] },
      { name: 'Jantar', time: '20:00', isCompleted: false, items: [] }
    ];
    setMealPlan(defaultPlan);
  }, []);

  // Salvar plano no localStorage
  const savePlan = (plan: Meal[]) => {
    localStorage.setItem('metafit_meal_plan', JSON.stringify(plan));
    setMealPlan(plan);
  };

  // Calcular totais do dia
  const calculateDailyTotals = (): DailyTotals => {
    return mealPlan.reduce((totals, meal) => {
      meal.items.forEach(item => {
        const multiplier = item.quantity / 100;
        totals.calories += item.food.calories * multiplier;
        totals.protein += item.food.protein * multiplier;
        totals.carbs += item.food.carbs * multiplier;
        totals.fats += item.food.fats * multiplier;
      });
      return totals;
    }, { calories: 0, protein: 0, carbs: 0, fats: 0 });
  };

  // Adicionar nova refeição
  const addNewMeal = () => {
    const mealName = prompt("Nome da nova refeição:", `Refeição ${mealPlan.length + 1}`);
    if (mealName) {
      const newMeal: Meal = {
        name: mealName,
        time: "14:00",
        isCompleted: false,
        items: []
      };
      savePlan([...mealPlan, newMeal]);
    }
  };

  // Adicionar alimento à refeição
  const addFoodToMeal = async (foodId: number, quantity: number) => {
    if (mealToAddTo === null) return;
    
    const food = foods?.find(f => f.id === foodId);
    if (!food) return;

    const updatedPlan = [...mealPlan];
    const itemIndex = updatedPlan[mealToAddTo].items.length; // Índice do novo item
    updatedPlan[mealToAddTo].items.push({ food, quantity });
    savePlan(updatedPlan);
    setIsModalOpen(false);
    setMealToAddTo(null);
    
    // Gerar ID único para este item (usando mesmo padrão da renderização)
    const foodItemId = `${mealToAddTo}-${foodId}-${itemIndex}`;
    
    // Buscar equivalências para este alimento
    try {
      console.log(`Buscando equivalências para ${food.name} (${quantity}g)`);
      
      const response = await fetch('/api/foods/equivalents', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ foodId, quantity })
      });

      if (response.ok) {
        const suggestions: FoodEquivalent[] = await response.json();
        console.log(`Encontradas ${suggestions.length} sugestões para ${food.name}`);
        
        // Armazenar as sugestões no estado, associadas ao ID do item
        setEquivalents(prev => ({ 
          ...prev, 
          [foodItemId]: suggestions 
        }));
      } else {
        console.log('Nenhuma equivalência encontrada ou erro na requisição');
      }
    } catch (error) {
      console.error('Erro ao buscar equivalências:', error);
    }
    
    toast({
      title: "Alimento adicionado",
      description: `${food.name} foi adicionado à ${updatedPlan[mealToAddTo].name}`,
    });
  };

  // Remover alimento da refeição
  const removeFoodFromMeal = (mealIndex: number, itemIndex: number) => {
    const updatedPlan = [...mealPlan];
    
    // Remover equivalências associadas ao item removido
    const foodItemId = `${mealIndex}-${updatedPlan[mealIndex].items[itemIndex].food.id}-${itemIndex}`;
    setEquivalents(prev => {
      const updated = { ...prev };
      delete updated[foodItemId];
      return updated;
    });
    
    updatedPlan[mealIndex].items.splice(itemIndex, 1);
    savePlan(updatedPlan);
  };



  // Marcar refeição como completa
  const toggleMealCompletion = (mealIndex: number) => {
    const updatedPlan = [...mealPlan];
    updatedPlan[mealIndex].isCompleted = !updatedPlan[mealIndex].isCompleted;
    savePlan(updatedPlan);
  };

  // Atualizar horário da refeição
  const updateMealTime = (mealIndex: number, time: string) => {
    const updatedPlan = [...mealPlan];
    updatedPlan[mealIndex].time = time;
    savePlan(updatedPlan);
  };

  // Funções para editar nome da refeição
  const startEditingMealName = (mealIndex: number, currentName: string) => {
    setEditingMealIndex(mealIndex);
    setEditingMealName(currentName);
  };

  const saveMealName = () => {
    if (editingMealIndex !== null && editingMealName.trim()) {
      const updatedPlan = [...mealPlan];
      updatedPlan[editingMealIndex].name = editingMealName.trim();
      savePlan(updatedPlan);
    }
    setEditingMealIndex(null);
    setEditingMealName("");
  };

  const cancelEditingMealName = () => {
    setEditingMealIndex(null);
    setEditingMealName("");
  };

  // Função para salvar plano alimentar
  const saveMealPlan = async () => {
    if (!planName.trim()) {
      toast({
        title: "Nome obrigatório",
        description: "Digite um nome para o plano alimentar",
        variant: "destructive",
      });
      return;
    }

    if (mealPlan.length === 0 || mealPlan.every(meal => meal.items.length === 0)) {
      toast({
        title: "Plano vazio",
        description: "Adicione alimentos ao plano antes de salvá-lo",
        variant: "destructive",
      });
      return;
    }

    try {
      // Enriquecer dados com equivalências armazenadas
      const enrichedMeals = mealPlan.map((meal, mealIndex) => ({
        ...meal,
        items: meal.items.map((item, itemIndex) => {
          const foodItemId = `${mealIndex}-${item.food.id}-${itemIndex}`;
          return {
            ...item,
            equivalents: equivalents[foodItemId] || [] // Adicionar equivalências se existirem
          };
        })
      }));

      const planData = {
        name: planName.trim(),
        meals: enrichedMeals, // Usar refeições enriquecidas com equivalências
        totalCalories: mealPlan.reduce((total, meal) => 
          total + meal.items.reduce((mealTotal, item) => 
            mealTotal + (item.food.calories * item.quantity / 100), 0
          ), 0
        ),
        totalProtein: mealPlan.reduce((total, meal) => 
          total + meal.items.reduce((mealTotal, item) => 
            mealTotal + (item.food.protein * item.quantity / 100), 0
          ), 0
        ),
        totalCarbs: mealPlan.reduce((total, meal) => 
          total + meal.items.reduce((mealTotal, item) => 
            mealTotal + (item.food.carbs * item.quantity / 100), 0
          ), 0
        ),
        totalFats: mealPlan.reduce((total, meal) => 
          total + meal.items.reduce((mealTotal, item) => 
            mealTotal + (item.food.fats * item.quantity / 100), 0
          ), 0
        ),
      };

      await apiRequest("POST", "/api/saved-meal-plans", planData);
      
      toast({
        title: "Plano salvo!",
        description: `O plano "${planName}" foi salvo com sucesso`,
      });

      setPlanName("");
      setIsSavePlanModalOpen(false);
    } catch (error) {
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar o plano alimentar",
        variant: "destructive",
      });
    }
  };

  const dailyTotals = calculateDailyTotals();
  const targets = getDailyTargets();
  const filteredFoods = foods?.filter(food =>
    food.name.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  console.log("Foods carregados:", foods?.length || 0);
  console.log("Foods filtrados:", filteredFoods.length);
  console.log("Modal aberto:", isModalOpen);
  console.log("Meal para adicionar:", mealToAddTo);

  // Componente para barra de progresso
  const ProgressBar = ({ label, current, target, unit }: {
    label: string;
    current: number;
    target: number;
    unit: string;
  }) => {
    const percentage = target > 0 ? Math.min((current / target) * 100, 100) : 0;
    const isOver = current > target;
    
    return (
      <div>
        <div className="flex justify-between text-sm mb-1">
          <span className="font-semibold text-white">{label}</span>
          <span className="text-gray-400">
            {Math.round(current)} / {target} {unit}
          </span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isOver ? 'bg-red-500' : 'bg-gradient-to-r from-emerald-500 to-teal-500'
            }`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(16,185,129,0.1),transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(16,185,129,0.05),transparent_50%)]" />

      <div className="relative z-10 w-full space-y-6 p-4 sm:p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 sm:mb-8">
          <div className="mb-4 sm:mb-0">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-[Poppins] bg-gradient-to-r from-white to-emerald-200 bg-clip-text text-transparent">
              Meu Plano Alimentar
            </h1>
            <p className="text-slate-300 mt-2 text-base sm:text-lg">
              Construa e organize a sua dieta diária
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={handleRefreshFoods}
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white border-0 px-4 py-2 h-auto font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              <BookOpen className="h-4 w-4 mr-2" />
              Atualizar Lista
            </Button>
            <Button
              onClick={addNewMeal}
              className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white border-0 px-6 py-2 h-auto font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              <Plus className="h-4 w-4 mr-2" />
              Adicionar Refeição
            </Button>
          </div>
        </div>
      {/* Meta Diária */}
      <div className="bg-gray-800/70 backdrop-blur-xl border border-emerald-500/20 rounded-2xl p-6 hover:border-emerald-400/40 transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/10">
        <h2 className="text-2xl font-bold mb-4 text-white">Meta Diária de Calorias e Macronutrientes</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <ProgressBar
            label="Calorias"
            current={dailyTotals.calories}
            target={targets.calories}
            unit="kcal"
          />
          <ProgressBar
            label="Proteínas"
            current={dailyTotals.protein}
            target={targets.protein}
            unit="g"
          />
          <ProgressBar
            label="Carboidratos"
            current={dailyTotals.carbs}
            target={targets.carbs}
            unit="g"
          />
          <ProgressBar
            label="Gorduras"
            current={dailyTotals.fats}
            target={targets.fats}
            unit="g"
          />
        </div>
      </div>
      {/* Lista de Refeições */}
      <div className="space-y-6">
        {mealPlan.map((meal, mealIndex) => (
          <div
            key={mealIndex}
            className={`bg-gray-800/70 backdrop-blur-xl border border-emerald-500/20 rounded-2xl p-6 transition-all duration-300 hover:border-emerald-400/40 hover:shadow-lg hover:shadow-emerald-500/10 hover:-translate-y-1 ${
              meal.isCompleted ? 'opacity-60 border-l-4 border-l-emerald-500' : ''
            }`}
            draggable
            onDragStart={() => setDraggedItem(mealIndex)}
            onDragEnd={() => setDraggedItem(null)}
          >
            <div className="flex flex-wrap justify-between items-center mb-3 gap-2">
              <div className="flex items-center gap-4">
                <GripVertical className="h-5 w-5 text-gray-500 cursor-move" />
                {meal.isCompleted && (
                  <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                )}
                {editingMealIndex === mealIndex ? (
                  <div className="flex items-center gap-2">
                    <Input
                      value={editingMealName}
                      onChange={(e) => setEditingMealName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveMealName();
                        if (e.key === 'Escape') cancelEditingMealName();
                      }}
                      className="text-xl font-semibold bg-white/10 border-emerald-500 text-white focus:border-emerald-400 focus:ring-emerald-400"
                      autoFocus
                    />
                    <Button
                      size="sm"
                      onClick={saveMealName}
                      className="bg-emerald-600 hover:bg-emerald-700 px-2 py-1 h-8"
                    >
                      ✓
                    </Button>
                    <Button
                      size="sm"
                      onClick={cancelEditingMealName}
                      variant="outline"
                      className="border-gray-400 hover:bg-white/10 px-2 py-1 h-8 bg-[#081a27]"
                    >
                      ✕
                    </Button>
                  </div>
                ) : (
                  <h3 
                    className="text-xl font-semibold text-white cursor-pointer hover:text-emerald-300 transition-colors"
                    onClick={() => startEditingMealName(mealIndex, meal.name)}
                    title="Clique para editar o nome da refeição"
                  >
                    {meal.name}
                  </h3>
                )}
                <Input
                  type="time"
                  value={meal.time}
                  onChange={(e) => updateMealTime(mealIndex, e.target.value)}
                  className="w-20 bg-transparent border-none text-gray-400 text-sm p-0 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id={`meal-${mealIndex}`}
                    checked={meal.isCompleted}
                    onCheckedChange={() => toggleMealCompletion(mealIndex)}
                    className="border-emerald-500 data-[state=checked]:bg-emerald-500"
                  />
                  <label htmlFor={`meal-${mealIndex}`} className="text-sm text-white cursor-pointer">
                    Feita
                  </label>
                </div>
                <Dialog 
                  open={isModalOpen && mealToAddTo === mealIndex} 
                  onOpenChange={(open) => {
                    setIsModalOpen(open);
                    if (open) setMealToAddTo(mealIndex);
                  }}
                >
                  <DialogTrigger asChild>
                    <Button
                      className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-sm font-bold py-1 px-3 rounded-lg"
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Adicionar
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-gray-800/90 backdrop-blur-xl border-emerald-500/20 max-w-2xl">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-bold text-white">
                        Adicionar Alimento
                      </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      {!selectedFood ? (
                        // Lista de alimentos
                        <>
                          <div className="relative">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                            <Input
                              placeholder="Pesquisar alimento..."
                              value={searchTerm}
                              onChange={(e) => setSearchTerm(e.target.value)}
                              className="pl-10 bg-gray-700/50 border-gray-600 text-white placeholder-gray-400"
                            />
                          </div>
                          <ScrollArea className="h-60">
                            <div className="space-y-2 pr-4">
                              {filteredFoods.map((food) => (
                                <div
                                  key={food.id}
                                  className="p-3 bg-gray-700/50 rounded-lg hover:bg-emerald-800/50 cursor-pointer transition-colors"
                                  onClick={() => setSelectedFood(food)}
                                >
                                  <p className="font-semibold text-white">{food.name}</p>
                                  <p className="text-xs text-gray-400">
                                    {food.calories} kcal | P:{food.protein}g C:{food.carbs}g G:{food.fats}g (por 100g)
                                  </p>
                                  <div className="flex gap-1 mt-1">
                                    {food.is_vegan && <Badge variant="secondary" className="text-xs">Vegano</Badge>}
                                    {food.is_vegetarian && <Badge variant="secondary" className="text-xs">Vegetariano</Badge>}
                                    {food.is_gluten_free && <Badge variant="secondary" className="text-xs">Sem Glúten</Badge>}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </ScrollArea>
                        </>
                      ) : (
                        // Detalhes do alimento selecionado e entrada de quantidade
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-white">{selectedFood.name}</h3>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedFood(null)}
                              className="text-gray-400 hover:text-white"
                            >
                              ← Voltar
                            </Button>
                          </div>
                          
                          <div className="bg-gray-700/50 rounded-lg p-4">
                            <p className="text-sm text-emerald-400 mb-2">Informações nutricionais (por 100g):</p>
                            <div className="grid grid-cols-2 gap-4 text-sm text-gray-300">
                              <div>Calorias: <span className="text-white font-semibold">{selectedFood.calories} kcal</span></div>
                              <div>Proteínas: <span className="text-white font-semibold">{selectedFood.protein}g</span></div>
                              <div>Carboidratos: <span className="text-white font-semibold">{selectedFood.carbs}g</span></div>
                              <div>Gorduras: <span className="text-white font-semibold">{selectedFood.fats}g</span></div>
                            </div>
                            <div className="flex gap-1 mt-3">
                              {selectedFood.is_vegan && <Badge variant="secondary" className="text-xs">Vegano</Badge>}
                              {selectedFood.is_vegetarian && <Badge variant="secondary" className="text-xs">Vegetariano</Badge>}
                              {selectedFood.is_gluten_free && <Badge variant="secondary" className="text-xs">Sem Glúten</Badge>}
                            </div>
                          </div>

                          <div className="space-y-3">
                            <label className="text-sm font-medium text-emerald-400">Quantidade (gramas):</label>
                            <Input
                              type="number"
                              value={quantity}
                              onChange={(e) => setQuantity(e.target.value)}
                              placeholder="100"
                              min="1"
                              className="bg-gray-700/50 border-gray-600 text-white"
                            />
                          </div>

                          {quantity && parseInt(quantity) > 0 && (
                            <div className="bg-emerald-900/30 border border-emerald-500/30 rounded-lg p-4">
                              <p className="text-sm text-emerald-400 mb-2">Valores nutricionais para {quantity}g:</p>
                              <div className="grid grid-cols-2 gap-4 text-sm text-gray-300">
                                <div>Calorias: <span className="text-white font-semibold">
                                  {Math.round(selectedFood.calories * parseInt(quantity) / 100)} kcal
                                </span></div>
                                <div>Proteínas: <span className="text-white font-semibold">
                                  {Math.round(selectedFood.protein * parseInt(quantity) / 100 * 10) / 10}g
                                </span></div>
                                <div>Carboidratos: <span className="text-white font-semibold">
                                  {Math.round(selectedFood.carbs * parseInt(quantity) / 100 * 10) / 10}g
                                </span></div>
                                <div>Gorduras: <span className="text-white font-semibold">
                                  {Math.round(selectedFood.fats * parseInt(quantity) / 100 * 10) / 10}g
                                </span></div>
                              </div>
                            </div>
                          )}

                          {/* Seção de Sugestões de Equivalências */}
                          {suggestedEquivalents.length > 0 && (
                            <div className="bg-emerald-900/20 border border-emerald-500/30 rounded-lg p-4">
                              <div className="flex items-center gap-2 mb-4">
                                <div className="h-5 w-5 text-emerald-400">
                                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M4 12H20M20 12L16 8M20 12L16 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                  </svg>
                                </div>
                                <h4 className="text-sm font-bold text-emerald-300 tracking-wider">SUGESTÕES DE TROCA PARA ESTA ESCOLHA</h4>
                              </div>
                              
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {suggestedEquivalents.slice(0, 2).map((equivalent, index) => (
                                  <div 
                                    key={index} 
                                    className="p-4 rounded-lg bg-slate-700/40 border border-slate-600/50 hover:border-emerald-400/50 transition-colors cursor-pointer"
                                    onClick={() => {
                                      // Substituir a seleção atual pela equivalência
                                      setSelectedFood(equivalent.food);
                                      setQuantity(Math.round(equivalent.calculatedPortion).toString());
                                    }}
                                  >
                                    <div className="mb-2">
                                      <div className="text-xs font-bold tracking-wider text-emerald-300">
                                        {index === 0 ? '1ª OPÇÃO' : '2ª OPÇÃO'}
                                      </div>
                                    </div>
                                    
                                    <div className="text-sm text-slate-300 mb-3">
                                      <span className="font-semibold text-white">{equivalent.calculatedPortion}g</span>
                                      {' '}de{' '}
                                      <span className="text-emerald-200 font-medium">
                                        {equivalent.food.name}
                                      </span>
                                    </div>
                                    
                                    <div className="text-xs text-slate-400 mb-2">
                                      {Math.round(equivalent.nutritionalComparison.calories.equivalent)} kcal |{' '}
                                      P:{Math.round(equivalent.nutritionalComparison.proteins.equivalent)}g{' '}
                                      C:{Math.round(equivalent.nutritionalComparison.carbohydrates.equivalent)}g{' '}
                                      G:{Math.round(equivalent.nutritionalComparison.fats.equivalent)}g
                                    </div>
                                    
                                    <div className="text-xs text-emerald-400">
                                      Score: {equivalent.score.toFixed(2)} | Categoria: {equivalent.food.category}
                                    </div>
                                    
                                    <div className="text-xs text-slate-500 mt-1">
                                      Clique para selecionar esta opção
                                    </div>
                                  </div>
                                ))}
                              </div>
                              
                              {loadingEquivalents && (
                                <div className="text-center py-4">
                                  <div className="text-emerald-400 text-sm">Buscando equivalências...</div>
                                </div>
                              )}
                            </div>
                          )}

                          <div className="flex gap-3 pt-4">
                            <Button
                              onClick={() => setSelectedFood(null)}
                              variant="outline"
                              className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700"
                            >
                              Cancelar
                            </Button>
                            <Button
                              onClick={() => {
                                const qty = parseInt(quantity);
                                if (qty > 0) {
                                  addFoodToMeal(selectedFood.id, qty);
                                  setSelectedFood(null);
                                  setQuantity("100");
                                  setIsModalOpen(false);
                                  setMealToAddTo(null);
                                  setSearchTerm("");
                                }
                              }}
                              disabled={!quantity || parseInt(quantity) <= 0}
                              className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 rounded-lg"
                            >
                              Adicionar à Refeição
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
            
            <div className="space-y-2">
              {meal.items.length > 0 ? (
                meal.items.map((item, itemIndex) => {
                  // Gerar ID único para este item (baseado em informações disponíveis)
                  const foodItemId = `${mealIndex}-${item.food.id}-${itemIndex}`;
                  const foodEquivalents = equivalents[foodItemId] || [];
                  
                  return (
                    <div key={itemIndex} className="space-y-3">
                      {/* Item principal do alimento */}
                      <div className="flex justify-between items-center p-2 bg-gray-800/50 rounded-md">
                        <div>
                          <span className="font-semibold text-white">{item.food.name}</span>
                          <span className="text-sm text-gray-400 ml-2">({item.quantity}g)</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right text-sm text-gray-300">
                            <div>{Math.round(item.food.calories * item.quantity / 100)} kcal</div>
                            <div className="text-xs">
                              P:{Math.round(item.food.protein * item.quantity / 100)}g{' '}
                              C:{Math.round(item.food.carbs * item.quantity / 100)}g{' '}
                              G:{Math.round(item.food.fats * item.quantity / 100)}g
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFoodFromMeal(mealIndex, itemIndex)}
                            className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      {/* Seção de Equivalências */}
                      {foodEquivalents.length > 0 && (
                        <div className="ml-4 p-3 bg-slate-800/50 border-l-2 border-emerald-500 rounded-r-lg">
                          <div className="flex items-center gap-2 mb-3">
                            <div className="h-4 w-4 text-emerald-400">
                              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M4 12H20M20 12L16 8M20 12L16 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                            </div>
                            <h5 className="text-xs font-bold text-emerald-300 tracking-wider">SUGESTÕES DE TROCA</h5>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {foodEquivalents.map((equivalent, eqIndex) => (
                              <div 
                                key={eqIndex} 
                                className="p-3 rounded-lg bg-slate-700/30 border border-slate-600/50"
                              >
                                <div className="mb-2">
                                  <div className="text-xs font-bold tracking-wider text-emerald-300">
                                    {eqIndex === 0 ? '1ª OPÇÃO' : '2ª OPÇÃO'}
                                  </div>
                                </div>
                                
                                <div className="text-sm text-slate-300">
                                  <span className="font-semibold text-white">{equivalent.calculatedPortion}g</span>
                                  {' '}de{' '}
                                  <span className="text-emerald-200">
                                    {equivalent.food.name}
                                  </span>
                                </div>
                                
                                <div className="text-xs text-slate-400 mt-2">
                                  {Math.round(equivalent.nutritionalComparison.calories.equivalent)} kcal |{' '}
                                  P:{Math.round(equivalent.nutritionalComparison.proteins.equivalent)}g{' '}
                                  C:{Math.round(equivalent.nutritionalComparison.carbohydrates.equivalent)}g{' '}
                                  G:{Math.round(equivalent.nutritionalComparison.fats.equivalent)}g
                                </div>
                                
                                <div className="text-xs mt-1 text-emerald-400">
                                  Score: {equivalent.score.toFixed(2)}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="text-gray-500 italic text-center py-4">
                  Nenhum alimento adicionado
                </div>
              )}
            </div>
            
            {/* Total da refeição */}
            {meal.items.length > 0 && (
              <div className="mt-4 pt-3 border-t border-gray-600">
                <div className="flex justify-between items-center text-sm font-medium text-emerald-400">
                  <span>Total da refeição:</span>
                  <span>
                    {Math.round(meal.items.reduce((sum, item) => 
                      sum + (item.food.calories * item.quantity / 100), 0
                    ))} kcal |{' '}
                    P:{Math.round(meal.items.reduce((sum, item) => 
                      sum + (item.food.protein * item.quantity / 100), 0
                    ))}g{' '}
                    C:{Math.round(meal.items.reduce((sum, item) => 
                      sum + (item.food.carbs * item.quantity / 100), 0
                    ))}g{' '}
                    G:{Math.round(meal.items.reduce((sum, item) => 
                      sum + (item.food.fats * item.quantity / 100), 0
                    ))}g
                  </span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Botão Salvar Plano Alimentar */}
      <div className="mt-8 pb-8 flex justify-center">
        <Dialog open={isSavePlanModalOpen} onOpenChange={setIsSavePlanModalOpen}>
          <DialogTrigger asChild>
            <Button 
              className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white px-8 py-3 text-lg font-bold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              disabled={mealPlan.length === 0 || mealPlan.every(meal => meal.items.length === 0)}
            >
              <Save className="h-5 w-5 mr-2" />
              Salvar Plano Alimentar
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-gray-800/90 backdrop-blur-xl border-emerald-500/20">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-white">
                Salvar Plano Alimentar
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-emerald-400 mb-2 block">
                  Nome do Plano:
                </label>
                <Input
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                  placeholder="Digite um nome para o plano..."
                  className="bg-gray-700/50 border-gray-600 text-white placeholder-gray-400"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveMealPlan();
                  }}
                />
              </div>
              
              <div className="bg-gray-700/50 rounded-lg p-4">
                <p className="text-sm text-emerald-400 mb-2">Resumo do plano:</p>
                <div className="grid grid-cols-2 gap-4 text-sm text-gray-300">
                  <div>Refeições: <span className="text-white font-semibold">{mealPlan.filter(meal => meal.items.length > 0).length}</span></div>
                  <div>Total Calorias: <span className="text-white font-semibold">
                    {Math.round(mealPlan.reduce((total, meal) => 
                      total + meal.items.reduce((mealTotal, item) => 
                        mealTotal + (item.food.calories * item.quantity / 100), 0
                      ), 0
                    ))} kcal
                  </span></div>
                  <div>Proteínas: <span className="text-white font-semibold">
                    {Math.round(mealPlan.reduce((total, meal) => 
                      total + meal.items.reduce((mealTotal, item) => 
                        mealTotal + (item.food.protein * item.quantity / 100), 0
                      ), 0
                    ))}g
                  </span></div>
                  <div>Carboidratos: <span className="text-white font-semibold">
                    {Math.round(mealPlan.reduce((total, meal) => 
                      total + meal.items.reduce((mealTotal, item) => 
                        mealTotal + (item.food.carbs * item.quantity / 100), 0
                      ), 0
                    ))}g
                  </span></div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  onClick={() => {
                    setPlanName("");
                    setIsSavePlanModalOpen(false);
                  }}
                  variant="outline"
                  className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700"
                >
                  Cancelar
                </Button>
                <Button
                  onClick={saveMealPlan}
                  disabled={!planName.trim()}
                  className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 rounded-lg"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Salvar Plano
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      </div>
    </div>
  );
}