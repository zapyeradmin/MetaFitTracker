import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import DashboardLayout from "@/components/DashboardLayout";
import { Plus, Calendar, User, Target, Activity, MapPin, Clock } from "lucide-react";
import { useLocation } from "wouter";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Anamnesis } from "@shared/schema";

export default function MetaDados() {
  const [, setLocation] = useLocation();

  const { data: anamneses = [], isLoading } = useQuery<Anamnesis[]>({
    queryKey: ['/api/anamneses'],
  });

  const activateAnamnesisMutation = useMutation({
    mutationFn: async (anamnesisId: string) => {
      await apiRequest("PUT", `/api/anamneses/${anamnesisId}/activate`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/anamneses'] });
      queryClient.invalidateQueries({ queryKey: ['/api/anamneses/active'] });
      queryClient.invalidateQueries({ queryKey: ['/api/profile'] });
      toast({
        title: "Anamnesis ativada",
        description: "Anamnesis foi ativada com sucesso. O Dashboard foi atualizado.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const getObjectiveLabel = (objective: string) => {
    switch (objective) {
      case 'perder_peso': return 'Emagrecimento';
      case 'ganhar_massa': return 'Hipertrofia';
      case 'manter_peso': return 'Manutenção';
      default: return objective;
    }
  };

  const getIntensityLabel = (intensity: string) => {
    switch (intensity) {
      case 'leve': return 'Leve';
      case 'moderado': return 'Moderado';
      case 'intenso': return 'Intenso';
      default: return intensity;
    }
  };

  const getObjectiveColor = (objective: string) => {
    switch (objective) {
      case 'perder_peso': return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'ganhar_massa': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'manter_peso': return 'bg-green-500/10 text-green-400 border-green-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 pt-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-emerald-600 bg-clip-text text-transparent">
              Meta Dados
            </h1>
            <p className="text-gray-400 mt-2">
              Histórico completo das suas anamnesis
            </p>
          </div>
          
          <Button 
            onClick={() => setLocation('/anamnesis')}
            className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-medium px-6 py-2 rounded-xl backdrop-blur-sm border border-emerald-500/20 transition-all duration-200 hover:scale-105"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nova Anamnesis
          </Button>
        </div>

        {/* Anamneses List */}
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="bg-gray-900/40 backdrop-blur-sm border border-gray-800/50 animate-pulse">
                <CardContent className="p-6">
                  <div className="h-4 bg-gray-700 rounded mb-2"></div>
                  <div className="h-3 bg-gray-700 rounded w-1/2"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : anamneses.length === 0 ? (
          <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800/50">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-500/10 flex items-center justify-center">
                <User className="w-8 h-8 text-emerald-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">
                Nenhuma anamnesis encontrada
              </h3>
              <p className="text-gray-400 mb-6">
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
            {anamneses.map((anamnesis) => (
              <Card key={anamnesis.id} className="bg-gray-900/40 backdrop-blur-sm border border-gray-800/50 hover:border-emerald-500/30 transition-all duration-200">
                <CardHeader className="pb-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
                        <User className="w-5 h-5 text-emerald-400" />
                      </div>
                      <div>
                        <CardTitle className="text-white text-lg font-semibold">
                          {anamnesis.fullName}
                        </CardTitle>
                        <div className="flex items-center gap-2 text-sm text-gray-400 mt-1">
                          <Calendar className="w-4 h-4" />
                          <span>
                            Criada em {format(new Date(anamnesis.createdAt!), "dd 'de' MMM 'de' yyyy", { locale: ptBR })}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {anamnesis.isActive && (
                        <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20">
                          <Clock className="w-3 h-3 mr-1" />
                          Ativa
                        </Badge>
                      )}
                      {!anamnesis.isActive && (
                        <Button
                          size="sm"
                          onClick={() => activateAnamnesisMutation.mutate(anamnesis.id)}
                          disabled={activateAnamnesisMutation.isPending}
                          className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 hover:border-emerald-500/30"
                        >
                          Ativar
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-0">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Objective */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-gray-400">
                        <Target className="w-4 h-4" />
                        <span>Objetivo</span>
                      </div>
                      <Badge className={getObjectiveColor(anamnesis.objective)}>
                        {getObjectiveLabel(anamnesis.objective)}
                      </Badge>
                    </div>

                    {/* Physical Data */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-gray-400">
                        <Activity className="w-4 h-4" />
                        <span>Dados Físicos</span>
                      </div>
                      <div className="text-white">
                        <div className="text-sm">
                          <span className="text-gray-400">Peso:</span> {anamnesis.currentWeight}kg
                        </div>
                        <div className="text-sm">
                          <span className="text-gray-400">Meta:</span> {anamnesis.goalWeight}kg
                        </div>
                        <div className="text-sm">
                          <span className="text-gray-400">Altura:</span> {anamnesis.height}cm
                        </div>
                      </div>
                    </div>

                    {/* Intensity & Activity */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-gray-400">
                        <Activity className="w-4 h-4" />
                        <span>Atividade</span>
                      </div>
                      <div className="text-white">
                        <div className="text-sm">
                          <span className="text-gray-400">Intensidade:</span> {getIntensityLabel(anamnesis.intensity)}
                        </div>
                        <div className="text-sm">
                          <span className="text-gray-400">CAF:</span> {anamnesis.activityFactor}
                        </div>
                      </div>
                    </div>

                    {/* Location */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-gray-400">
                        <MapPin className="w-4 h-4" />
                        <span>Localização</span>
                      </div>
                      <div className="text-white">
                        <div className="text-sm">
                          {anamnesis.city}, {anamnesis.state}
                        </div>
                        <div className="text-sm text-gray-400">
                          {anamnesis.country}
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
    </DashboardLayout>
  );
}