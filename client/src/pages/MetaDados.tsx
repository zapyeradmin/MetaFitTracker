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
  const { data: anamneses = [], isLoading } = useQuery({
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
    <DashboardLayout>
      <div className="space-y-8 pt-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-4">
          <div>
            <h1 className="text-4xl font-bold font-[Poppins] bg-gradient-to-r from-white to-emerald-200 bg-clip-text text-transparent">
              Meta Dados
            </h1>
            <p className="text-slate-300 mt-2 text-lg">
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
                          {anamnesis.fullName}
                        </CardTitle>
                        <div className="flex items-center gap-2 text-sm text-slate-300 mt-1">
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
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-slate-300">
                        <Target className="w-4 h-4" />
                        <span>Objetivo</span>
                      </div>
                      <div className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${getObjectiveBadgeClass(anamnesis.objective)}`}>
                        {anamnesis.objective}
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-slate-300">
                        <Activity className="w-4 h-4" />
                        <span>Intensidade</span>
                      </div>
                      <div className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${getIntensityBadgeClass(anamnesis.intensity)}`}>
                        {anamnesis.intensity}
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-slate-300">
                        <Scale className="w-4 h-4" />
                        <span>Peso</span>
                      </div>
                      <div className="text-white font-medium">
                        {anamnesis.currentWeight}kg → {anamnesis.goalWeight}kg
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