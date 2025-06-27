import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import DashboardLayout from "@/components/DashboardLayout";
import { 
  Plus, 
  User, 
  Calendar, 
  Clock, 
  Target, 
  Activity, 
  Scale,
  Check,
  Loader2
} from "lucide-react";
import type { Anamnesis } from "@shared/schema";

export default function MetaDados() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuth();

  // Fetch anamneses
  const { data: anamneses = [], isLoading } = useQuery<Anamnesis[]>({
    queryKey: ["/api/anamneses"],
    enabled: !!user,
  });

  // Activate anamnesis mutation
  const activateAnamnesisMutation = useMutation({
    mutationFn: async (anamnesisId: string) => {
      await apiRequest("POST", `/api/anamneses/${anamnesisId}/activate`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/anamneses"] });
      queryClient.invalidateQueries({ queryKey: ["/api/anamneses/active"] });
      toast({
        title: "Sucesso",
        description: "Anamnesis ativada com sucesso",
      });
    },
    onError: (error: Error) => {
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
        description: "Falha ao ativar anamnesis",
        variant: "destructive",
      });
    },
  });

  const getObjectiveBadgeClass = (objective: string) => {
    switch (objective) {
      case 'Emagrecimento': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'Hipertrofia': return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'Manutenção': return 'bg-green-500/10 text-green-400 border-green-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  const getIntensityBadgeClass = (intensity: string) => {
    switch (intensity) {
      case 'Baixa': return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'Moderada': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      case 'Alta': return 'bg-red-500/10 text-red-400 border-red-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(16,185,129,0.1),transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(16,185,129,0.05),transparent_50%)]" />
      
      <DashboardLayout>
        <div className="relative z-10 -ml-4 pl-4 pr-4 sm:pr-6 py-4 sm:py-6">
          <div className="max-w-7xl space-y-6 sm:space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-2 sm:pt-4">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-[Poppins] bg-gradient-to-r from-white to-emerald-200 bg-clip-text text-transparent">
              Meta Dados
            </h1>
            <p className="text-slate-300 mt-2 text-base sm:text-lg">
              Histórico completo das suas anamnesis
            </p>
          </div>
          
          <Button 
            onClick={() => setLocation('/anamnesis')}
            className="w-full sm:w-auto bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-medium px-4 sm:px-6 py-2 rounded-xl backdrop-blur-sm border border-emerald-500/20 transition-all duration-200 hover:scale-105"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nova Anamnesis
          </Button>
        </div>

        {/* Anamneses List */}
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="glass-card bg-slate-900/40 backdrop-blur-xl border border-emerald-500/20 shadow-2xl">
                <CardContent className="p-6">
                  <div className="animate-pulse">
                    <div className="h-6 bg-gray-700 rounded mb-4"></div>
                    <div className="h-4 bg-gray-700 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-700 rounded w-1/2"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : anamneses.length === 0 ? (
          <Card className="glass-card bg-slate-900/40 backdrop-blur-xl border border-emerald-500/20 shadow-2xl">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-500/10 flex items-center justify-center">
                <User className="w-8 h-8 text-emerald-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">
                Nenhuma anamnesis encontrada
              </h3>
              <p className="text-slate-300 mb-6 text-lg">
                Crie sua primeira anamnesis para começar a acompanhar seus dados de saúde
              </p>
              <Button 
                onClick={() => setLocation('/anamnesis')}
                className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-medium px-6 py-2 rounded-xl"
              >
                <Plus className="w-4 h-4 mr-2" />
                Criar primeira anamnesis
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {anamneses.map((anamnesis: Anamnesis) => (
              <Card key={anamnesis.id} className="glass-card bg-slate-900/40 backdrop-blur-xl border border-emerald-500/20 shadow-2xl hover:border-emerald-400/40 transition-all duration-200 hover:shadow-emerald-500/10">
                <CardHeader className="pb-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
                        <User className="w-5 h-5 text-emerald-400" />
                      </div>
                      <div>
                        <CardTitle className="text-white text-lg font-semibold">
                          {(anamnesis as any)?.fullName}
                        </CardTitle>
                        <div className="flex items-center gap-2 text-sm text-slate-300 mt-1">
                          <Calendar className="w-4 h-4" />
                          <span>
                            Criada em {format(new Date((anamnesis as any)?.createdAt!), "dd 'de' MMM 'de' yyyy", { locale: ptBR })}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {(anamnesis as any)?.isActive && (
                        <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20">
                          <Clock className="w-3 h-3 mr-1" />
                          Ativa
                        </Badge>
                      )}
                      {!(anamnesis as any)?.isActive && (
                        <Button
                          size="sm"
                          onClick={() => activateAnamnesisMutation.mutate((anamnesis as any)?.id)}
                          disabled={activateAnamnesisMutation.isPending}
                          className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20"
                        >
                          {activateAnamnesisMutation.isPending ? (
                            <>
                              <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                              Ativando...
                            </>
                          ) : (
                            <>
                              <Check className="w-3 h-3 mr-1" />
                              Ativar
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-0">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Dados Pessoais */}
                    <div className="space-y-4">
                      <h4 className="text-emerald-400 font-medium text-sm uppercase tracking-wider">Dados Pessoais</h4>
                      
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <Calendar className="w-3 h-3" />
                            <span>Data de Nascimento</span>
                          </div>
                          <div className="text-white text-sm">
                            {format(new Date((anamnesis as any)?.birthDate), "dd/MM/yyyy")}
                          </div>
                        </div>
                        
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <User className="w-3 h-3" />
                            <span>Gênero</span>
                          </div>
                          <div className="text-white text-sm">
                            {(anamnesis as any)?.gender}
                          </div>
                        </div>
                        
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <Scale className="w-3 h-3" />
                            <span>Altura</span>
                          </div>
                          <div className="text-white text-sm">
                            {(anamnesis as any)?.height} cm
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Objetivos e Metas */}
                    <div className="space-y-4">
                      <h4 className="text-emerald-400 font-medium text-sm uppercase tracking-wider">Objetivos & Metas</h4>
                      
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <Target className="w-3 h-3" />
                            <span>Objetivo</span>
                          </div>
                          <div className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getObjectiveBadgeClass((anamnesis as any)?.objective)}`}>
                            {(anamnesis as any)?.objective}
                          </div>
                        </div>
                        
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <Activity className="w-3 h-3" />
                            <span>Intensidade</span>
                          </div>
                          <div className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getIntensityBadgeClass((anamnesis as any)?.intensity)}`}>
                            {(anamnesis as any)?.intensity}
                          </div>
                        </div>
                        
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <Scale className="w-3 h-3" />
                            <span>Peso Atual → Meta</span>
                          </div>
                          <div className="text-white text-sm font-medium">
                            {(anamnesis as any)?.currentWeight}kg → {(anamnesis as any)?.goalWeight}kg
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <Activity className="w-3 h-3" />
                            <span>Coeficiente de Atividade</span>
                          </div>
                          <div className="text-white text-sm">
                            {String((anamnesis as any)?.activityFactor)}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Localização */}
                    <div className="space-y-4">
                      <h4 className="text-emerald-400 font-medium text-sm uppercase tracking-wider">Localização</h4>
                      
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                            </svg>
                            <span>País</span>
                          </div>
                          <div className="text-white text-sm">
                            {(anamnesis as any)?.country}
                          </div>
                        </div>
                        
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                            </svg>
                            <span>Estado</span>
                          </div>
                          <div className="text-white text-sm">
                            {anamnesis.state}
                          </div>
                        </div>
                        
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                            </svg>
                            <span>Cidade</span>
                          </div>
                          <div className="text-white text-sm">
                            {(anamnesis as any)?.city}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Macronutrientes Personalizados */}
                    {(anamnesis as any)?.customMacros && (
                      <div className="col-span-full space-y-4 mt-6 pt-6 border-t border-emerald-500/20">
                        <h4 className="text-emerald-400 font-medium text-sm uppercase tracking-wider">Macronutrientes Personalizados</h4>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-xs text-slate-400">
                              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/>
                                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd"/>
                              </svg>
                              <span>Proteínas</span>
                            </div>
                            <div className="text-white text-sm">
                              {typeof (anamnesis as any)?.customMacros === 'object' && ((anamnesis as any).customMacros as any)?.protein ? `${((anamnesis as any).customMacros as any).protein}%` : 'Não definido'}
                            </div>
                          </div>
                          
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-xs text-slate-400">
                              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/>
                                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd"/>
                              </svg>
                              <span>Carboidratos</span>
                            </div>
                            <div className="text-white text-sm">
                              {typeof (anamnesis as any)?.customMacros === 'object' && ((anamnesis as any).customMacros as any)?.carbs ? `${((anamnesis as any).customMacros as any).carbs}%` : 'Não definido'}
                            </div>
                          </div>
                          
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-xs text-slate-400">
                              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/>
                                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd"/>
                              </svg>
                              <span>Gorduras</span>
                            </div>
                            <div className="text-white text-sm">
                              {typeof (anamnesis as any)?.customMacros === 'object' && ((anamnesis as any).customMacros as any)?.fats ? `${((anamnesis as any).customMacros as any).fats}%` : 'Não definido'}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
          </div>
        </div>
      </DashboardLayout>
    </div>
  );
}