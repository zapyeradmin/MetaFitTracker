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
      case 'Emagrecimento': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Hipertrofia': return 'bg-emerald-600/10 text-emerald-300 border-emerald-600/20';
      case 'Manutenção': return 'bg-teal-500/10 text-teal-400 border-teal-500/20';
      default: return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    }
  };

  const getIntensityBadgeClass = (intensity: string) => {
    switch (intensity) {
      case 'Baixa': return 'bg-emerald-400/10 text-emerald-300 border-emerald-400/20';
      case 'Moderada': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Alta': return 'bg-emerald-600/10 text-emerald-500 border-emerald-600/20';
      default: return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    }
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(16,185,129,0.1),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(16,185,129,0.05),transparent_50%)]" />
        
        <div className="relative z-10 pl-1 pr-6 py-6 lg:pl-2 lg:pr-8 lg:py-8">
          <div className="w-full max-w-none space-y-8">
            {/* Header */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 py-4">
              <div className="flex-1">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-[Poppins] bg-gradient-to-r from-white to-emerald-200 bg-clip-text text-transparent mb-3">
                  Meta Dados
                </h1>
                <p className="text-slate-300 text-lg sm:text-xl lg:text-2xl font-light">
                  Histórico completo das suas anamnesis
                </p>
              </div>
              
              <Button 
                onClick={() => setLocation('/anamnesis')}
                className="w-full lg:w-auto bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-semibold px-8 py-4 text-lg rounded-xl backdrop-blur-sm border border-emerald-500/20 transition-all duration-200 hover:scale-105 shadow-lg shadow-emerald-500/25"
                size="lg"
              >
                <Plus className="w-5 h-5 mr-3" />
                Nova Anamnesis
              </Button>
            </div>

            {/* Anamneses List */}
            {isLoading ? (
              <div className="space-y-6">
                {[...Array(3)].map((_, i) => (
                  <Card key={i} className="backdrop-blur-sm bg-slate-900/40 border-emerald-500/20 hover:border-emerald-500/40 transition-all duration-300">
                    <CardContent className="p-8">
                      <div className="animate-pulse">
                        <div className="h-8 bg-emerald-700/30 rounded mb-6"></div>
                        <div className="h-6 bg-emerald-700/20 rounded w-3/4 mb-4"></div>
                        <div className="h-4 bg-emerald-700/20 rounded w-1/2"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : anamneses.length === 0 ? (
              <Card className="backdrop-blur-sm bg-slate-900/40 border-emerald-500/20 hover:border-emerald-500/40 transition-all duration-300">
                <CardContent className="p-12 text-center">
                  <div className="w-24 h-24 mx-auto mb-8 rounded-full bg-emerald-500/10 flex items-center justify-center">
                    <User className="w-12 h-12 text-emerald-400" />
                  </div>
                  <h3 className="text-2xl lg:text-3xl font-bold text-white mb-4">
                    Nenhuma anamnesis encontrada
                  </h3>
                  <p className="text-slate-300 mb-8 text-xl lg:text-2xl font-light max-w-2xl mx-auto">
                    Crie sua primeira anamnesis para começar a acompanhar seus dados de saúde
                  </p>
                  <Button 
                    onClick={() => setLocation('/anamnesis')}
                    className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-semibold px-8 py-4 text-lg rounded-xl shadow-lg shadow-emerald-500/25"
                    size="lg"
                  >
                    <Plus className="w-5 h-5 mr-3" />
                    Criar primeira anamnesis
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-8">
                {anamneses.map((anamnesis: Anamnesis) => (
                  <Card key={anamnesis.id} className="backdrop-blur-sm bg-slate-900/40 border-emerald-500/20 hover:border-emerald-400/40 transition-all duration-200 hover:shadow-emerald-500/10 shadow-lg">
                    <CardHeader className="pb-6 px-8 pt-8">
                      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 rounded-full bg-emerald-500/10 flex items-center justify-center">
                            <User className="w-7 h-7 text-emerald-400" />
                          </div>
                          <div>
                            <CardTitle className="text-white text-xl lg:text-2xl font-bold">
                              {(anamnesis as any)?.fullName}
                            </CardTitle>
                            <div className="flex items-center gap-2 text-base text-slate-300 mt-2">
                              <Calendar className="w-5 h-5" />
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
                    
                    <CardContent className="pt-0 px-8 pb-8">
                      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
                        {/* Dados Pessoais */}
                        <div className="space-y-6">
                          <h4 className="text-emerald-400 font-semibold text-base uppercase tracking-wider border-b border-emerald-500/20 pb-3">Dados Pessoais</h4>
                          
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <div className="flex items-center gap-3 text-sm text-slate-400">
                                <Calendar className="w-4 h-4" />
                                <span>Data de Nascimento</span>
                              </div>
                              <div className="text-white text-lg font-medium">
                                {format(new Date((anamnesis as any)?.birthDate), "dd/MM/yyyy")}
                              </div>
                            </div>
                            
                            <div className="space-y-2">
                              <div className="flex items-center gap-3 text-sm text-slate-400">
                                <User className="w-4 h-4" />
                                <span>Gênero</span>
                              </div>
                              <div className="text-white text-lg font-medium">
                                {(anamnesis as any)?.gender}
                              </div>
                            </div>
                            
                            <div className="space-y-2">
                              <div className="flex items-center gap-3 text-sm text-slate-400">
                                <Scale className="w-4 h-4" />
                                <span>Altura</span>
                              </div>
                              <div className="text-white text-lg font-medium">
                                {(anamnesis as any)?.height} cm
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Objetivos e Metas */}
                        <div className="space-y-6">
                          <h4 className="text-emerald-400 font-semibold text-base uppercase tracking-wider border-b border-emerald-500/20 pb-3">Objetivos & Metas</h4>
                          
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <div className="flex items-center gap-3 text-sm text-slate-400">
                                <Target className="w-4 h-4" />
                                <span>Objetivo</span>
                              </div>
                              <div className={`inline-flex px-4 py-2 rounded-full text-sm font-semibold ${getObjectiveBadgeClass((anamnesis as any)?.objective)}`}>
                                {(anamnesis as any)?.objective}
                              </div>
                            </div>
                            
                            <div className="space-y-2">
                              <div className="flex items-center gap-3 text-sm text-slate-400">
                                <Activity className="w-4 h-4" />
                                <span>Intensidade</span>
                              </div>
                              <div className={`inline-flex px-4 py-2 rounded-full text-sm font-semibold ${getIntensityBadgeClass((anamnesis as any)?.intensity)}`}>
                                {(anamnesis as any)?.intensity}
                              </div>
                            </div>
                            
                            <div className="space-y-2">
                              <div className="flex items-center gap-3 text-sm text-slate-400">
                                <Scale className="w-4 h-4" />
                                <span>Peso Atual → Meta</span>
                              </div>
                              <div className="text-white text-lg font-bold">
                                {(anamnesis as any)?.currentWeight}kg → {(anamnesis as any)?.goalWeight}kg
                              </div>
                            </div>

                            <div className="space-y-2">
                              <div className="flex items-center gap-3 text-sm text-slate-400">
                                <Activity className="w-4 h-4" />
                                <span>Coeficiente de Atividade</span>
                              </div>
                              <div className="text-white text-lg font-medium">
                                {String((anamnesis as any)?.activityFactor)}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Localização */}
                        <div className="space-y-6">
                          <h4 className="text-emerald-400 font-semibold text-base uppercase tracking-wider border-b border-emerald-500/20 pb-3">Localização</h4>
                          
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <div className="flex items-center gap-3 text-sm text-slate-400">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                                </svg>
                                <span>País</span>
                              </div>
                              <div className="text-white text-lg font-medium">
                                {(anamnesis as any)?.country}
                              </div>
                            </div>
                            
                            <div className="space-y-2">
                              <div className="flex items-center gap-3 text-sm text-slate-400">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                                </svg>
                                <span>Estado</span>
                              </div>
                              <div className="text-white text-lg font-medium">
                                {(anamnesis as any)?.state}
                              </div>
                            </div>
                            
                            <div className="space-y-2">
                              <div className="flex items-center gap-3 text-sm text-slate-400">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                                </svg>
                                <span>Cidade</span>
                              </div>
                              <div className="text-white text-lg font-medium">
                                {(anamnesis as any)?.city}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}