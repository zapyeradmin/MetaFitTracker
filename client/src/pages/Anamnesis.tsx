import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, ArrowRight, Check, Heart, Target, Activity as ActivityIcon } from "lucide-react";
import PersonalData from "@/components/AnamnesisSteps/PersonalData";
import PhysicalData from "@/components/AnamnesisSteps/PhysicalData";
import Objectives from "@/components/AnamnesisSteps/Objectives";
import Intensity from "@/components/AnamnesisSteps/Intensity";
import Activity from "@/components/AnamnesisSteps/Activity";
import Location from "@/components/AnamnesisSteps/Location";
import ComplementaryData from "@/components/AnamnesisSteps/ComplementaryData";
import type { AnamnesisData } from "@/types/user";

const TOTAL_STEPS = 7;

export default function Anamnesis() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [anamnesisData, setAnamnesisData] = useState<AnamnesisData>({
    fullName: "",
    birthDate: "",
    height: 0,
    gender: "",
    currentWeight: 0,
    goalWeight: 0,
    objective: "",
    intensity: "",
    activityFactor: 0,
    country: "",
    state: "",
    city: "",
    phone: "",
    mealsPerDay: 0,
    dietaryRestrictions: "",
    allergies: "",
    foodAversions: "",
    medicalConditions: "",
  });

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

  const saveAnamnesisMutation = useMutation({
    mutationFn: async (data: AnamnesisData) => {
      const payload = {
        fullName: data.fullName,
        birthDate: data.birthDate,
        height: data.height,
        gender: data.gender,
        currentWeight: data.currentWeight,
        goalWeight: data.goalWeight,
        objective: data.objective,
        intensity: data.intensity,
        activityFactor: data.activityFactor,
        country: data.country,
        state: data.state,
        city: data.city,
        phone: data.phone || null,
        mealsPerDay: data.mealsPerDay || null,
        dietaryRestrictions: data.dietaryRestrictions || null,
        allergies: data.allergies || null,
        foodAversions: data.foodAversions || null,
        medicalConditions: data.medicalConditions || null,
      };
      
      const response = await apiRequest("POST", "/api/anamneses", payload);
      return response.json();
    },
    onSuccess: () => {
      // Invalidate relevant caches to ensure fresh data
      queryClient.invalidateQueries({ queryKey: ['/api/anamneses'] });
      queryClient.invalidateQueries({ queryKey: ['/api/anamneses/active'] });
      queryClient.invalidateQueries({ queryKey: ['/api/profile'] });
      
      toast({
        title: "Sucesso!",
        description: "Sua anamnesis foi salva com sucesso. Redirecionando para o Dashboard...",
      });
      
      // Redirect to Dashboard
      setLocation("/");
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      
      toast({
        title: "Erro",
        description: "Falha ao salvar perfil. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const updateData = (stepData: Partial<AnamnesisData>) => {
    setAnamnesisData(prev => ({ ...prev, ...stepData }));
  };

  const validateCurrentStep = (): boolean => {
    switch (currentStep) {
      case 1:
        return !!(anamnesisData.fullName && anamnesisData.birthDate && anamnesisData.height && anamnesisData.gender);
      case 2:
        return !!(anamnesisData.currentWeight && anamnesisData.goalWeight);
      case 3:
        return !!anamnesisData.objective;
      case 4:
        return !!anamnesisData.intensity;
      case 5:
        return !!anamnesisData.activityFactor;
      case 6:
        return !!(anamnesisData.country && anamnesisData.state && anamnesisData.city);
      case 7:
        return true; // Complementary data is optional
      default:
        return false;
    }
  };

  const nextStep = () => {
    if (validateCurrentStep()) {
      if (currentStep < TOTAL_STEPS) {
        setCurrentStep(currentStep + 1);
      }
    } else {
      toast({
        title: "Campos obrigatórios",
        description: "Por favor, preencha todos os campos obrigatórios.",
        variant: "destructive",
      });
    }
  };

  const previousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const finishAnamnesis = () => {
    if (validateCurrentStep()) {
      saveAnamnesisMutation.mutate(anamnesisData);
    } else {
      toast({
        title: "Campos obrigatórios",
        description: "Por favor, preencha todos os campos obrigatórios.",
        variant: "destructive",
      });
    }
  };

  const getStepComponent = () => {
    switch (currentStep) {
      case 1:
        return <PersonalData data={anamnesisData} updateData={updateData} />;
      case 2:
        return <PhysicalData data={anamnesisData} updateData={updateData} />;
      case 3:
        return <Objectives data={anamnesisData} updateData={updateData} />;
      case 4:
        return <Intensity data={anamnesisData} updateData={updateData} />;
      case 5:
        return <Activity data={anamnesisData} updateData={updateData} />;
      case 6:
        return <Location data={anamnesisData} updateData={updateData} />;
      case 7:
        return <ComplementaryData data={anamnesisData} updateData={updateData} />;
      default:
        return null;
    }
  };

  const stepTitles = [
    "Dados Pessoais",
    "Dados Físicos", 
    "Objetivos",
    "Intensidade do seu Objetivo",
    "Coeficiente de Atividade Física | CAF",
    "Qual sua Localização?",
    "Informações Complementares"
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(16,185,129,0.1),transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(16,185,129,0.05),transparent_50%)]" />
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header with Gradient */}
        <div className="bg-gradient-to-r from-emerald-600/20 to-teal-600/20 backdrop-blur-sm border-b border-emerald-400/20">
          <div className="w-full px-4 sm:px-6 py-6 sm:py-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6">
              <div className="mb-4 sm:mb-0">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-[Poppins] bg-gradient-to-r from-white to-emerald-200 bg-clip-text text-transparent">
                  Anamnese MetaFit
                </h1>
                <p className="text-slate-300 mt-2 text-sm sm:text-base lg:text-lg">
                  Conte-nos sobre você para criar seu plano personalizado
                </p>
              </div>
              <div className="flex items-center justify-between sm:justify-end space-x-3 sm:space-x-4">
                <div className="text-left sm:text-right">
                  <div className="text-emerald-400 font-semibold text-base sm:text-lg">
                    Passo {currentStep} de {TOTAL_STEPS}
                  </div>
                  <div className="text-slate-400 text-xs sm:text-sm">
                    {stepTitles[currentStep - 1]}
                  </div>
                </div>
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl sm:rounded-2xl flex items-center justify-center">
                  {currentStep <= 2 && <Heart className="w-8 h-8 text-white" />}
                  {currentStep > 2 && currentStep <= 4 && <Target className="w-8 h-8 text-white" />}
                  {currentStep > 4 && <ActivityIcon className="w-8 h-8 text-white" />}
                </div>
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full rounded-full h-3 overflow-hidden bg-[#e4ede7e8]">
              <div 
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${(currentStep / TOTAL_STEPS) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-4 sm:p-6">
          <div className="w-full">
            <Card className="glass-card border-emerald-400/20 backdrop-blur-xl bg-slate-900/40">
              <CardHeader className="pb-4 sm:pb-6">
                <CardTitle className="text-xl sm:text-2xl font-[Poppins] text-center text-white">
                  {stepTitles[currentStep - 1]}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 sm:space-y-6">
                {getStepComponent()}
              </CardContent>
            </Card>

            {/* Navigation */}
            <div className="flex flex-col sm:flex-row justify-between gap-4 sm:gap-0 mt-6 sm:mt-8">
              <Button
                onClick={previousStep}
                disabled={currentStep === 1}
                size="lg"
                className="w-full sm:w-auto bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold px-6 sm:px-8 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ArrowLeft className="w-4 sm:w-5 h-4 sm:h-5 mr-2" />
                Anterior
              </Button>

              {currentStep === TOTAL_STEPS ? (
                <Button
                  onClick={finishAnamnesis}
                  disabled={saveAnamnesisMutation.isPending || !validateCurrentStep()}
                  size="lg"
                  className="w-full sm:w-auto bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold px-6 sm:px-8 disabled:opacity-50"
                >
                  {saveAnamnesisMutation.isPending ? (
                    <>
                      <div className="w-4 sm:w-5 h-4 sm:h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      <span className="hidden sm:inline">Finalizando...</span>
                      <span className="sm:hidden">Salvando...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 sm:w-5 h-4 sm:h-5 mr-2" />
                      <span className="hidden sm:inline">Finalizar Anamnesis</span>
                      <span className="sm:hidden">Finalizar</span>
                    </>
                  )}
                </Button>
              ) : (
                <Button
                  onClick={nextStep}
                  disabled={!validateCurrentStep()}
                  size="lg"
                  className="w-full sm:w-auto bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold px-6 sm:px-8 disabled:opacity-50"
                >
                  Próximo Passo
                  <ArrowRight className="w-4 sm:w-5 h-4 sm:h-5 ml-2" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
