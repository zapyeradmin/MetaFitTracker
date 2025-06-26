import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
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
import type { AnamnesisData } from "@/types/user";

const TOTAL_STEPS = 6;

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

  const saveProfileMutation = useMutation({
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
      };
      
      await apiRequest("POST", "/api/profile", payload);
    },
    onSuccess: () => {
      toast({
        title: "Sucesso!",
        description: "Seu perfil foi salvo com sucesso.",
      });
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
      saveProfileMutation.mutate(anamnesisData);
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
      default:
        return null;
    }
  };

  const stepTitles = [
    "Dados Pessoais",
    "Dados Físicos", 
    "Objetivos",
    "Intensidade",
    "Atividade",
    "Localização"
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-bg">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 bg-dark-bg">
      <div className="max-w-4xl mx-auto">
        {/* Progress Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold font-[Poppins]">Anamnese Inteligente</h1>
            <div className="text-text-secondary">
              <span>{currentStep}</span> de <span>{TOTAL_STEPS}</span>
            </div>
          </div>
          
          {/* Progress Steps */}
          <div className="flex items-center space-x-4 overflow-x-auto pb-4">
            {stepTitles.map((title, index) => {
              const stepNumber = index + 1;
              let stepClass = "step-indicator inactive";
              
              if (stepNumber < currentStep) {
                stepClass = "step-indicator completed";
              } else if (stepNumber === currentStep) {
                stepClass = "step-indicator active";
              }
              
              return (
                <div key={stepNumber} className="flex items-center space-x-2">
                  <div className={stepClass}>
                    {stepNumber < currentStep ? <Check className="w-5 h-5" /> : stepNumber}
                  </div>
                  <span className="text-sm text-text-secondary whitespace-nowrap">{title}</span>
                  {stepNumber < TOTAL_STEPS && <div className="w-8 h-0.5 bg-white/10"></div>}
                </div>
              );
            })}
          </div>
          
          {/* Progress Bar */}
          <Progress 
            value={(currentStep / TOTAL_STEPS) * 100} 
            className="mt-4 h-2"
          />
        </div>
        
        {/* Form Steps */}
        <div className="glass-card rounded-2xl p-8 animate-fade-in">
          {getStepComponent()}
          
          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8">
            {currentStep > 1 ? (
              <Button
                onClick={previousStep}
                variant="outline"
                className="px-6 py-3 border-white/20 text-white hover:bg-white/10"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Anterior
              </Button>
            ) : (
              <div />
            )}
            
            {currentStep < TOTAL_STEPS ? (
              <Button
                onClick={nextStep}
                className="btn-primary px-6 py-3 rounded-lg font-semibold"
              >
                Próximo
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={finishAnamnesis}
                disabled={saveProfileMutation.isPending}
                className="btn-primary px-6 py-3 rounded-lg font-semibold"
              >
                {saveProfileMutation.isPending ? "Salvando..." : "Finalizar"}
                <Check className="w-4 h-4 ml-2" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
