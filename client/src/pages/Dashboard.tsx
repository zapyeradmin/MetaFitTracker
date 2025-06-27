import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  User, 
  Edit, 
  LogOut, 
  Flame, 
  Activity, 
  Target, 
  Droplets,
  Utensils,
  Beef,
  Wheat,
  Cookie
} from "lucide-react";
import MacroEditor from "@/components/MacroEditor";
import MacroChart from "@/components/Charts/MacroChart";
import ProgressChart from "@/components/Charts/ProgressChart";
import ProfileImageUpload from "@/components/ProfileImageUpload";
import { calculateMetabolics, calculateMacronutrients, calculateAge, validateMacroCalculation } from "@/lib/calculations";
import type { UserProfile, Anamnesis } from "@shared/schema";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isLoading } = useAuth();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: profile, isLoading: profileLoading } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
    retry: false,
  });

  const { data: activeAnamnesis, isLoading: anamnesisLoading, error } = useQuery<Anamnesis>({
    queryKey: ["/api/anamneses/active"],
    retry: false,
  });

  useEffect(() => {
    if (error && isUnauthorizedError(error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [error, toast]);

  // Redirect to anamnesis if no active anamnesis
  useEffect(() => {
    if (!anamnesisLoading && !activeAnamnesis && !error) {
      setLocation("/anamnesis");
    }
  }, [activeAnamnesis, anamnesisLoading, error, setLocation]);

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  if (isLoading || profileLoading || anamnesisLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!activeAnamnesis) {
    return null; // Will redirect to anamnesis
  }

  const age = calculateAge(activeAnamnesis.birthDate);
  const calculations = calculateMetabolics(activeAnamnesis, age);
  const macronutrients = calculateMacronutrients(calculations.dailyCalories, activeAnamnesis);

  // Validate that macros sum to exact daily calories
  const isValidMacroCalc = validateMacroCalculation(macronutrients, calculations.dailyCalories);
  const totalMacroCalories = macronutrients.protein.calories + macronutrients.carbs.calories + macronutrients.fats.calories;

  // Additional validation for gram calculations
  const proteinCalFromGrams = Math.round(macronutrients.protein.grams * 4);
  const carbsCalFromGrams = Math.round(macronutrients.carbs.grams * 4);
  const fatsCalFromGrams = Math.round(macronutrients.fats.grams * 9);
  const totalCalFromGrams = proteinCalFromGrams + carbsCalFromGrams + fatsCalFromGrams;

  const gramsCalculationValid = totalCalFromGrams === calculations.dailyCalories;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(16,185,129,0.1),transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(16,185,129,0.05),transparent_50%)]" />

      <div className="relative z-10 p-4 sm:p-6">
        <div className="w-full">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 sm:mb-8">
            <div className="mb-4 sm:mb-0">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-[Poppins] bg-gradient-to-r from-white to-emerald-200 bg-clip-text text-transparent">
                Dashboard MetaFit
              </h1>
              <p className="text-slate-300 mt-2 text-base sm:text-lg">Seu plano nutricional personalizado</p>
            </div>
            
            <Button
              onClick={() => setLocation("/anamnesis")}
              className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white border-0 px-6 py-2 h-auto font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              Atualizar Anamnesis
            </Button>
          </div>

          {/* User Info Section */}
          <Card className="glass-card border-emerald-400/20 backdrop-blur-xl bg-slate-900/40 mb-6 sm:mb-8">
            <CardContent className="p-4 sm:p-6 lg:p-8">
              <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-6">
                <ProfileImageUpload 
                  currentImageUrl={user?.profileImageUrl} 
                  onImageUpdate={(imageUrl) => {
                    // Update the user data in cache
                    queryClient.setQueryData(["/api/auth/user"], (oldData: any) => ({
                      ...oldData,
                      profileImageUrl: imageUrl
                    }));
                  }}
                />
                <div className="flex-1 text-center sm:text-left">
                  <h2 className="text-2xl sm:text-3xl font-bold font-[Poppins] text-white mb-4">{activeAnamnesis.fullName}</h2>
                  
                  {/* Primary Info Grid */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6">
                    <div className="text-center">
                      <p className="text-emerald-300 text-sm font-medium mb-1">Idade</p>
                      <p className="text-white text-xl font-bold">{age} anos</p>
                    </div>
                    <div className="text-center">
                      <p className="text-emerald-300 text-sm font-medium mb-1">Altura</p>
                      <p className="text-white text-xl font-bold">{activeAnamnesis.height} cm</p>
                    </div>
                    <div className="text-center">
                      <p className="text-emerald-300 text-sm font-medium mb-1">Peso Atual</p>
                      <p className="text-white text-xl font-bold">{activeAnamnesis.currentWeight} kg</p>
                    </div>
                    <div className="text-center">
                      <p className="text-emerald-300 text-sm font-medium mb-1">Objetivo</p>
                      <Badge className="bg-emerald-600/30 text-emerald-300 border-emerald-400/50 hover:bg-emerald-600/40">
                        {activeAnamnesis.objective === 'emagrecimento' ? 'Emagrecimento' :
                         activeAnamnesis.objective === 'hipertrofia' ? 'Hipertrofia' : 'Manutenção'}
                      </Badge>
                    </div>
                  </div>

                  {/* Additional Anamnesis Info Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 pt-4 border-t border-slate-700/50">
                    <div className="text-center sm:text-left">
                      <p className="text-emerald-300 text-sm font-medium mb-1">Meta de Peso</p>
                      <div className="flex items-center justify-center sm:justify-start space-x-2">
                        <p className="text-white text-lg font-bold">{activeAnamnesis.goalWeight} kg</p>
                        <div className="text-xs px-2 py-1 rounded-full bg-slate-800/50 text-slate-300">
                          {activeAnamnesis.goalWeight > activeAnamnesis.currentWeight ? 
                            `+${(activeAnamnesis.goalWeight - activeAnamnesis.currentWeight).toFixed(1)}kg` :
                            `${(activeAnamnesis.goalWeight - activeAnamnesis.currentWeight).toFixed(1)}kg`
                          }
                        </div>
                      </div>
                    </div>
                    <div className="text-center sm:text-left">
                      <p className="text-emerald-300 text-sm font-medium mb-1">Intensidade do Objetivo</p>
                      <Badge className="bg-blue-600/30 text-blue-300 border-blue-400/50 hover:bg-blue-600/40 capitalize">
                        {activeAnamnesis.intensity}
                      </Badge>
                    </div>
                    <div className="text-center sm:text-left">
                      <p className="text-emerald-300 text-sm font-medium mb-1">Coeficiente de Atividade Física</p>
                      <div className="flex items-center justify-center sm:justify-start space-x-2">
                        <p className="text-white text-lg font-bold">{activeAnamnesis.activityFactor}</p>
                        <div className="text-xs px-2 py-1 rounded-full bg-slate-800/50 text-slate-300">
                          {activeAnamnesis.activityFactor <= 1.2 ? 'Sedentário' :
                           activeAnamnesis.activityFactor <= 1.375 ? 'Leve' :
                           activeAnamnesis.activityFactor <= 1.55 ? 'Moderado' :
                           activeAnamnesis.activityFactor <= 1.725 ? 'Intenso' : 'Muito Intenso'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Calculations Grid */}
          <div className="grid xl:grid-cols-3 gap-6 lg:gap-8 mb-6 sm:mb-8">

            {/* Metabolic Calculations */}
            <div className="xl:col-span-2 space-y-4 sm:space-y-6">

              {/* TMB and GET Cards */}
              <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
                <Card className="glass-card border-emerald-400/20 backdrop-blur-xl bg-slate-900/40 hover:bg-slate-900/60 transition-all duration-300">
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex items-center justify-between mb-3 sm:mb-4">
                      <h3 className="font-semibold font-[Poppins] text-base sm:text-lg text-white">TMB</h3>
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center shadow-lg">
                        <Flame className="text-white text-lg sm:text-xl" />
                      </div>
                    </div>
                    <div className="mb-2">
                      <span className="text-2xl sm:text-3xl font-bold text-white">{calculations.tmb.toLocaleString()}</span>
                      <span className="text-emerald-300 ml-2 text-xs sm:text-sm">kcal/dia</span>
                    </div>
                    <p className="text-slate-300 text-xs sm:text-sm">Taxa Metabólica Basal</p>
                  </CardContent>
                </Card>

                <Card className="glass-card border-emerald-400/20 backdrop-blur-xl bg-slate-900/40 hover:bg-slate-900/60 transition-all duration-300">
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex items-center justify-between mb-3 sm:mb-4">
                      <h3 className="font-semibold font-[Poppins] text-base sm:text-lg text-white">GET</h3>
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-emerald-600 to-green-500 rounded-lg flex items-center justify-center shadow-lg">
                        <Activity className="text-white text-lg sm:text-xl" />
                      </div>
                    </div>
                    <div className="mb-2">
                      <span className="text-2xl sm:text-3xl font-bold text-white">{calculations.get.toLocaleString()}</span>
                      <span className="text-emerald-300 ml-2 text-xs sm:text-sm">kcal/dia</span>
                    </div>
                    <p className="text-slate-300 text-xs sm:text-sm">Gasto Energético Total</p>
                  </CardContent>
                </Card>
              </div>

              {/* Daily Calories */}
              <Card className="glass-card border-emerald-400/20 backdrop-blur-xl bg-slate-900/40 hover:bg-slate-900/60 transition-all duration-300">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold font-[Poppins] text-lg text-white">Meta Calórica Diária</h3>
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-700 to-green-600 rounded-lg flex items-center justify-center shadow-lg">
                      <Target className="text-white text-xl" />
                    </div>
                  </div>
                  <div className="mb-4">
                    <span className="text-4xl font-bold text-white">{calculations.dailyCalories.toLocaleString()}</span>
                    <span className="text-emerald-300 ml-2">kcal/dia</span>
                  </div>
                  {/* Validation indicators */}
                  <div className="space-y-2 text-xs mb-4">
                    <div className="flex items-center justify-between p-2 bg-slate-800/40 rounded-lg">
                      <span className="text-slate-300">Soma dos Macros:</span>
                      <span className={`font-medium ${isValidMacroCalc ? 'text-emerald-400' : 'text-red-400'}`}>
                        {totalMacroCalories.toLocaleString()} kcal
                        {isValidMacroCalc ? ' ✓' : ' ⚠️'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-slate-800/40 rounded-lg">
                      <span className="text-slate-300">Validação Gramas:</span>
                      <span className={`font-medium ${gramsCalculationValid ? 'text-emerald-400' : 'text-red-400'}`}>
                        {totalCalFromGrams.toLocaleString()} kcal
                        {gramsCalculationValid ? ' ✓' : ' ⚠️'}
                      </span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-700/50 rounded-full h-4 mb-3">
                    <div 
                      className="bg-gradient-to-r from-emerald-500 to-teal-400 h-4 rounded-full transition-all duration-500 shadow-lg" 
                      style={{ width: `${Math.min((calculations.dailyCalories / calculations.get) * 100, 100)}%` }}
                    ></div>
                  </div>
                  <p className="text-emerald-200 text-sm">
                    {activeAnamnesis.objective === 'perder_peso' ? `Déficit calórico para ${activeAnamnesis.intensity} emagrecimento` :
                     activeAnamnesis.objective === 'ganhar_massa' ? `Superávit calórico para ${activeAnamnesis.intensity} hipertrofia` :
                     'Manutenção do peso atual'}
                  </p>
                </CardContent>
              </Card>

              {/* Macronutrients */}
              <Card className="glass-card border-emerald-400/20 backdrop-blur-xl bg-slate-900/40 hover:bg-slate-900/60 transition-all duration-300">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-semibold font-[Poppins] text-lg text-white">Macronutrientes</h3>
                    <MacroEditor anamnesis={activeAnamnesis} calculations={calculations} />
                  </div>

                  <div className="grid md:grid-cols-3 gap-6">
                    <div className="text-center p-4 rounded-xl bg-slate-800/30 hover:bg-slate-800/50 transition-all duration-300">
                      <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg">
                        <Beef className="text-white text-xl" />
                      </div>
                      <div className="mb-2">
                        <div className="text-2xl font-bold text-white">{macronutrients.protein.grams}g</div>
                        <div className="text-emerald-300 text-sm">{macronutrients.protein.calories} kcal</div>
                        <div className="text-slate-400 text-xs">({proteinCalFromGrams} cal)</div>
                      </div>
                      <div className="text-red-400 font-semibold text-lg">{macronutrients.protein.percentage}%</div>
                      <p className="text-slate-300 text-sm mt-1">Proteínas</p>
                    </div>

                    <div className="text-center p-4 rounded-xl bg-slate-800/30 hover:bg-slate-800/50 transition-all duration-300">
                      <div className="w-16 h-16 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg">
                        <Wheat className="text-white text-xl" />
                      </div>
                      <div className="mb-2">
                        <div className="text-2xl font-bold text-white">{macronutrients.carbs.grams}g</div>
                        <div className="text-emerald-300 text-sm">{macronutrients.carbs.calories} kcal</div>
                        <div className="text-slate-400 text-xs">({carbsCalFromGrams} cal)</div>
                      </div>
                      <div className="text-yellow-400 font-semibold text-lg">{macronutrients.carbs.percentage}%</div>
                      <p className="text-slate-300 text-sm mt-1">Carboidratos</p>
                    </div>

                    <div className="text-center p-4 rounded-xl bg-slate-800/30 hover:bg-slate-800/50 transition-all duration-300">
                      <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg">
                        <Cookie className="text-white text-xl" />
                      </div>
                      <div className="mb-2">
                        <div className="text-2xl font-bold text-white">{macronutrients.fats.grams}g</div>
                        <div className="text-emerald-300 text-sm">{macronutrients.fats.calories} kcal</div>
                        <div className="text-slate-400 text-xs">({fatsCalFromGrams} cal)</div>
                      </div>
                      <div className="text-purple-400 font-semibold text-lg">{macronutrients.fats.percentage}%</div>
                      <p className="text-slate-300 text-sm mt-1">Gorduras</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Hydration */}
              <Card className="glass-card border-emerald-400/20 backdrop-blur-xl bg-slate-900/40 hover:bg-slate-900/60 transition-all duration-300">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold font-[Poppins] text-lg text-white">Hidratação Diária</h3>
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-lg flex items-center justify-center shadow-lg">
                      <Droplets className="text-white text-xl" />
                    </div>
                  </div>
                  <div className="mb-4">
                    <span className="text-4xl font-bold text-white">{calculations.waterIntake.toLocaleString()}</span>
                    <span className="text-emerald-300 ml-2">ml/dia</span>
                  </div>
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="flex-1">
                      <div className="w-full bg-slate-700/50 rounded-full h-4">
                        <div className="bg-gradient-to-r from-blue-500 to-cyan-400 h-4 rounded-full transition-all duration-500 shadow-lg" style={{ width: "100%" }}></div>
                      </div>
                    </div>
                    <div className="text-blue-400 font-semibold bg-slate-800/50 px-3 py-1 rounded-lg">
                      <span>{Math.round(calculations.waterIntake / 250)}</span> copos
                    </div>
                  </div>
                  <p className="text-emerald-200 text-sm">Recomendação: 50ml × peso corporal</p>
                </CardContent>
              </Card>
            </div>

            {/* Charts Section */}
            <div className="space-y-6">

              {/* Macro Distribution Chart */}
              <Card className="glass-card border-emerald-400/20 backdrop-blur-xl bg-slate-900/40 hover:bg-slate-900/60 transition-all duration-300">
                <CardContent className="p-6">
                  <h3 className="font-semibold font-[Poppins] text-lg mb-4 text-white">Distribuição de Macros</h3>
                  <div className="h-[300px] bg-slate-800/20 rounded-lg p-4">
                    <MacroChart macronutrients={macronutrients} />
                  </div>
                </CardContent>
              </Card>

              {/* Progress Chart */}
              <Card className="glass-card border-emerald-400/20 backdrop-blur-xl bg-slate-900/40 hover:bg-slate-900/60 transition-all duration-300">
                <CardContent className="p-6">
                  <h3 className="font-semibold font-[Poppins] text-lg mb-4 text-white">Progresso Semanal</h3>
                  <div className="h-[300px] bg-slate-800/20 rounded-lg p-4">
                    <ProgressChart currentWeight={activeAnamnesis.currentWeight} goalWeight={activeAnamnesis.goalWeight} />
                  </div>
                </CardContent>
              </Card>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}