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

  const getObjectiveBadgeColor = (objective: string) => {
    switch (objective) {
      case 'Emagrecimento': return 'bg-red-100 text-red-800 border-red-200';
      case 'Hipertrofia': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Manutenção': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getIntensityBadgeColor = (intensity: string) => {
    switch (intensity) {
      case 'Baixa': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Moderada': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Alta': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <DashboardLayout>
      <div className="container mx-auto p-6 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Meta Dados</h1>
            <p className="text-gray-600 mt-2">
              Histórico completo das suas anamnesis com dados detalhados de saúde e fitness
            </p>
          </div>
          
          <Button 
            onClick={() => setLocation('/anamnesis')}
            className="w-full sm:w-auto"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nova Anamnesis
          </Button>
        </div>

        {/* Anamneses List */}
        {isLoading ? (
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="animate-pulse">
                    <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : anamneses.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Nenhuma anamnesis encontrada</h3>
              <p className="text-gray-600 mb-6">
                Você ainda não possui nenhuma anamnesis registrada. Crie a primeira para começar a acompanhar seus dados.
              </p>
              <Button onClick={() => setLocation('/anamnesis')}>
                <Plus className="w-4 h-4 mr-2" />
                Criar primeira anamnesis
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {anamneses.map((anamnesis) => (
              <Card key={anamnesis.id} className="overflow-hidden">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <User className="w-5 h-5 text-blue-600" />
                        </div>
                        {anamnesis.fullName}
                      </CardTitle>
                      <div className="flex items-center gap-2 text-sm text-gray-500 mt-2">
                        <Calendar className="w-4 h-4" />
                        Criada em {format(new Date(anamnesis.createdAt!), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                      </div>
                    </div>
                    
                    {anamnesis.isActive ? (
                      <Badge className="bg-green-100 text-green-800 border-green-200">
                        <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                        Ativa
                      </Badge>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => activateAnamnesisMutation.mutate(anamnesis.id)}
                        disabled={activateAnamnesisMutation.isPending}
                      >
                        {activateAnamnesisMutation.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          'Ativar'
                        )}
                      </Button>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="space-y-6">
                  {/* Personal Data */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Dados Pessoais
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                          <Calendar className="w-3 h-3" />
                          Data de Nascimento
                        </div>
                        <div className="font-medium">
                          {anamnesis.birthDate && format(new Date(anamnesis.birthDate), "dd/MM/yyyy")}
                        </div>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                          <User className="w-3 h-3" />
                          Gênero
                        </div>
                        <div className="font-medium">{anamnesis.gender}</div>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                          <Ruler className="w-3 h-3" />
                          Altura
                        </div>
                        <div className="font-medium">{anamnesis.height} cm</div>
                      </div>
                    </div>
                  </div>

                  {/* Goals */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <Target className="w-4 h-4" />
                      Objetivos & Metas
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                          <Target className="w-3 h-3" />
                          Objetivo
                        </div>
                        <Badge className={getObjectiveBadgeColor(anamnesis.objective)}>
                          {anamnesis.objective}
                        </Badge>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                          <Activity className="w-3 h-3" />
                          Intensidade
                        </div>
                        <Badge className={getIntensityBadgeColor(anamnesis.intensity)}>
                          {anamnesis.intensity}
                        </Badge>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                          <Weight className="w-3 h-3" />
                          Peso Atual → Meta
                        </div>
                        <div className="font-medium">
                          {anamnesis.currentWeight}kg → {anamnesis.goalWeight}kg
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Location */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Localização
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                          <MapPin className="w-3 h-3" />
                          País
                        </div>
                        <div className="font-medium">Brasil</div>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                          <MapPin className="w-3 h-3" />
                          Estado
                        </div>
                        <div className="font-medium">{anamnesis.state}</div>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                          <MapPin className="w-3 h-3" />
                          Cidade
                        </div>
                        <div className="font-medium">{anamnesis.city}</div>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                          <Activity className="w-3 h-3" />
                          Coeficiente de Atividade
                        </div>
                        <div className="font-medium">{anamnesis.activityFactor}</div>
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