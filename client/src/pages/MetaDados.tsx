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
  MapPin, 
  Ruler, 
  Weight,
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
      case 'Emagrecimento': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      case 'Hipertrofia': return 'bg-emerald-600/20 text-emerald-200 border-emerald-600/30';
      case 'Manutenção': return 'bg-teal-500/20 text-teal-300 border-teal-500/30';
      default: return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
    }
  };

  const getIntensityBadgeClass = (intensity: string) => {
    switch (intensity) {
      case 'Baixa': return 'bg-emerald-400/20 text-emerald-200 border-emerald-400/30';
      case 'Moderada': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      case 'Alta': return 'bg-emerald-600/20 text-emerald-400 border-emerald-600/30';
      default: return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
    }
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen w-full bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 relative">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(16,185,129,0.15),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(16,185,129,0.1),transparent_60%)]" />
        <div className="absolute inset-0 bg-[conic-gradient(from_90deg_at_50%_50%,transparent_0deg,rgba(16,185,129,0.03)_60deg,transparent_120deg)]" />
        
        {/* Content */}
        <div className="relative z-10 w-full h-full">
          <div className="px-6 py-8 max-w-none">
            {/* Header */}
            <div className="mb-8">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                <div className="flex-1">
                  <h1 className="text-4xl lg:text-6xl font-bold font-[Poppins] bg-gradient-to-r from-white via-emerald-100 to-emerald-300 bg-clip-text text-transparent mb-4">
                    Meta Dados
                  </h1>
                  <p className="text-slate-300 text-xl lg:text-2xl font-light max-w-2xl">
                    Histórico completo das suas anamnesis com dados detalhados de saúde e fitness
                  </p>
                </div>
                
                <Button 
                  onClick={() => setLocation('/anamnesis')}
                  className="w-full lg:w-auto bg-gradient-to-r from-emerald-500 via-emerald-600 to-emerald-700 hover:from-emerald-600 hover:via-emerald-700 hover:to-emerald-800 text-white font-bold px-8 py-4 text-lg rounded-2xl backdrop-blur-sm border border-emerald-500/30 transition-all duration-300 hover:scale-105 shadow-xl shadow-emerald-500/25 hover:shadow-emerald-500/40"
                >
                  <Plus className="w-6 h-6 mr-3" />
                  Nova Anamnesis
                </Button>
              </div>
            </div>

            {/* Anamneses List */}
            {isLoading ? (
              <div className="space-y-6">
                {[...Array(3)].map((_, i) => (
                  <Card key={i} className="backdrop-blur-xl bg-slate-900/60 border-emerald-500/30 hover:border-emerald-400/50 transition-all duration-300 shadow-2xl shadow-emerald-500/10">
                    <CardContent className="p-8">
                      <div className="animate-pulse">
                        <div className="h-8 bg-emerald-700/30 rounded-xl mb-6"></div>
                        <div className="h-6 bg-emerald-700/20 rounded-lg w-3/4 mb-4"></div>
                        <div className="h-4 bg-emerald-700/20 rounded-lg w-1/2"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : anamneses.length === 0 ? (
              <Card className="backdrop-blur-xl bg-slate-900/60 border-emerald-500/30 hover:border-emerald-400/50 transition-all duration-300 shadow-2xl shadow-emerald-500/10">
                <CardContent className="p-16 text-center">
                  <div className="text-6xl mb-6">📊</div>
                  <h3 className="text-2xl font-bold text-emerald-300 mb-4">Nenhuma anamnesis encontrada</h3>
                  <p className="text-slate-400 text-lg mb-8 max-w-md mx-auto">
                    Você ainda não possui nenhuma anamnesis registrada. Crie a primeira para começar a acompanhar seus dados.
                  </p>
                  <Button 
                    onClick={() => setLocation('/anamnesis')}
                    className="bg-gradient-to-r from-emerald-500 via-emerald-600 to-emerald-700 hover:from-emerald-600 hover:via-emerald-700 hover:to-emerald-800 text-white font-bold px-8 py-4 text-lg rounded-xl backdrop-blur-sm border border-emerald-500/30 transition-all duration-300 hover:scale-105 shadow-xl shadow-emerald-500/25 hover:shadow-emerald-500/40"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Criar primeira anamnesis
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {anamneses.map((anamnesis) => (
                  <Card key={anamnesis.id} className="backdrop-blur-xl bg-slate-900/60 border-emerald-500/30 hover:border-emerald-400/50 transition-all duration-300 shadow-2xl shadow-emerald-500/10 hover:shadow-emerald-500/20">
                    <CardContent className="p-8">
                      <div className="flex flex-col lg:flex-row justify-between items-start gap-8">
                        {/* Header */}
                        <div className="flex-1">
                          <div className="flex items-center gap-4 mb-6">
                            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                              <User className="w-7 h-7 text-white" />
                            </div>
                            <div>
                              <h3 className="text-2xl font-bold text-white mb-1">{anamnesis.fullName}</h3>
                              <div className="flex items-center gap-2 text-emerald-300">
                                <Calendar className="w-4 h-4" />
                                <span className="text-sm">
                                  Criada em {format(new Date(anamnesis.createdAt!), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Badge - Active Status */}
                          {anamnesis.isActive && (
                            <div className="mb-6">
                              <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 px-3 py-1 text-sm font-semibold">
                                <div className="w-2 h-2 bg-emerald-400 rounded-full mr-2 animate-pulse"></div>
                                Ativa
                              </Badge>
                            </div>
                          )}

                          {/* Data Grid */}
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {/* Personal Data Section */}
                            <div className="space-y-4">
                              <h4 className="text-emerald-300 font-bold text-lg mb-4 border-b border-emerald-500/30 pb-2">Dados Pessoais</h4>
                              
                              <div className="space-y-3">
                                <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
                                  <div className="flex items-center gap-3 mb-2">
                                    <Calendar className="w-4 h-4 text-emerald-400" />
                                    <span className="text-emerald-300 text-sm font-medium">Data de Nascimento</span>
                                  </div>
                                  <div className="text-white font-semibold">
                                    {anamnesis.birthDate && format(new Date(anamnesis.birthDate), "dd/MM/yyyy")}
                                  </div>
                                </div>

                                <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
                                  <div className="flex items-center gap-3 mb-2">
                                    <User className="w-4 h-4 text-emerald-400" />
                                    <span className="text-emerald-300 text-sm font-medium">Gênero</span>
                                  </div>
                                  <div className="text-white font-semibold">{anamnesis.gender}</div>
                                </div>

                                <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
                                  <div className="flex items-center gap-3 mb-2">
                                    <Ruler className="w-4 h-4 text-emerald-400" />
                                    <span className="text-emerald-300 text-sm font-medium">Altura</span>
                                  </div>
                                  <div className="text-white font-semibold">{anamnesis.height} cm</div>
                                </div>
                              </div>
                            </div>

                            {/* Goals & Targets Section */}
                            <div className="space-y-4">
                              <h4 className="text-emerald-300 font-bold text-lg mb-4 border-b border-emerald-500/30 pb-2">Objetivos & Metas</h4>
                              
                              <div className="space-y-3">
                                <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
                                  <div className="flex items-center gap-3 mb-2">
                                    <Target className="w-4 h-4 text-emerald-400" />
                                    <span className="text-emerald-300 text-sm font-medium">Objetivo</span>
                                  </div>
                                  <Badge className={getObjectiveBadgeClass(anamnesis.objective)}>
                                    {anamnesis.objective}
                                  </Badge>
                                </div>

                                <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
                                  <div className="flex items-center gap-3 mb-2">
                                    <Activity className="w-4 h-4 text-emerald-400" />
                                    <span className="text-emerald-300 text-sm font-medium">Intensidade</span>
                                  </div>
                                  <Badge className={getIntensityBadgeClass(anamnesis.intensity)}>
                                    {anamnesis.intensity}
                                  </Badge>
                                </div>

                                <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
                                  <div className="flex items-center gap-3 mb-2">
                                    <Weight className="w-4 h-4 text-emerald-400" />
                                    <span className="text-emerald-300 text-sm font-medium">Peso Atual → Meta</span>
                                  </div>
                                  <div className="text-white font-semibold">
                                    {anamnesis.currentWeight}kg → {anamnesis.goalWeight}kg
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Location Section */}
                            <div className="space-y-4">
                              <h4 className="text-emerald-300 font-bold text-lg mb-4 border-b border-emerald-500/30 pb-2">Localização</h4>
                              
                              <div className="space-y-3">
                                <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
                                  <div className="flex items-center gap-3 mb-2">
                                    <MapPin className="w-4 h-4 text-emerald-400" />
                                    <span className="text-emerald-300 text-sm font-medium">País</span>
                                  </div>
                                  <div className="text-white font-semibold">Brasil</div>
                                </div>

                                <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
                                  <div className="flex items-center gap-3 mb-2">
                                    <MapPin className="w-4 h-4 text-emerald-400" />
                                    <span className="text-emerald-300 text-sm font-medium">Estado</span>
                                  </div>
                                  <div className="text-white font-semibold">{anamnesis.state}</div>
                                </div>

                                <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
                                  <div className="flex items-center gap-3 mb-2">
                                    <MapPin className="w-4 h-4 text-emerald-400" />
                                    <span className="text-emerald-300 text-sm font-medium">Cidade</span>
                                  </div>
                                  <div className="text-white font-semibold">{anamnesis.city}</div>
                                </div>

                                <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
                                  <div className="flex items-center gap-3 mb-2">
                                    <Activity className="w-4 h-4 text-emerald-400" />
                                    <span className="text-emerald-300 text-sm font-medium">Coeficiente de Atividade</span>
                                  </div>
                                  <div className="text-white font-semibold">{anamnesis.activityFactor}</div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Action Button */}
                        {!anamnesis.isActive && (
                          <div className="flex-shrink-0">
                            <Button
                              onClick={() => activateAnamnesisMutation.mutate(anamnesis.id)}
                              disabled={activateAnamnesisMutation.isPending}
                              className="bg-gradient-to-r from-emerald-500 via-emerald-600 to-emerald-700 hover:from-emerald-600 hover:via-emerald-700 hover:to-emerald-800 text-white font-bold px-6 py-3 rounded-xl backdrop-blur-sm border border-emerald-500/30 transition-all duration-300 hover:scale-105 shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40"
                            >
                              {activateAnamnesisMutation.isPending ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                'Ativar'
                              )}
                            </Button>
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
      </div>
    </DashboardLayout>
  );
}