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
import { Sidebar, SidebarBody, SidebarLink } from "@/components/ui/sidebar";
import { 
  LayoutDashboard, 
  Settings, 
  LogOut, 
  Utensils,
  BarChart3,
  Database,
  Menu,
  X
} from "lucide-react";
import { motion } from "framer-motion";
import logoExpanded from "@assets/logo-metafit-ai_1750995020911.png";
import logoCollapsed from "@assets/logo-recolhida_1750995020912.png";
import adminIcon from "@assets/admin_1751003650047.png";
import NotificationLink from "@/components/NotificationLink";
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
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = async () => {
    try {
      await fetch('/api/logout', {
        method: 'POST',
        credentials: 'include',
      });
      window.location.href = '/landing';
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const links = [
    {
      label: "Dashboard",
      href: "/",
      icon: <LayoutDashboard className="h-6 w-6 flex-shrink-0" />,
    },
    {
      label: "Meta Dados",
      href: "/meta-dados",
      icon: <Database className="h-6 w-6 flex-shrink-0" />,
    },
    {
      label: "Nutrição",
      href: "/nutrition",
      icon: <Utensils className="h-6 w-6 flex-shrink-0" />,
    },
    {
      label: "Lembretes",
      href: "/reminders",
      icon: <NotificationLink open={true} />,
    },
    {
      label: "Relatórios",
      href: "/reports",
      icon: <BarChart3 className="h-6 w-6 flex-shrink-0" />,
    },
    {
      label: "Configurações",
      href: "/settings",
      icon: <Settings className="h-6 w-6 flex-shrink-0" />,
    },
  ];

  if (user?.role === 'admin' || user?.role === 'superadmin') {
    links.push({
      label: "Admin Panel",
      href: "/admin",
      icon: <img src={adminIcon} alt="Admin" className="h-6 w-6 flex-shrink-0" />,
    });
  }

  const Logo = () => {
    return (
      <img 
        src={logoExpanded} 
        alt="MetaFit AI" 
        className="h-12 w-auto"
      />
    );
  };

  const LogoIcon = () => {
    return (
      <img 
        src={logoCollapsed} 
        alt="MetaFit" 
        className="h-8 w-8"
      />
    );
  };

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
    <div className="flex min-h-screen bg-neutral-100 dark:bg-neutral-800">
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen}>
        <SidebarBody className="justify-between gap-10">
          <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
            {sidebarOpen ? <Logo /> : <LogoIcon />}
            <div className="mt-8 flex flex-col gap-2">
              {links.map((link, idx) => (
                <SidebarLink key={idx} link={link} />
              ))}
            </div>
          </div>
          <div>
            <SidebarLink
              link={{
                label: user?.firstName || "User",
                href: "/profile",
                icon: (
                  <img
                    src={user?.profileImageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.firstName || 'User')}&background=10b981&color=fff`}
                    className="h-8 w-8 rounded-full"
                    width={32}
                    height={32}
                    alt="Profile"
                  />
                ),
              }}
            />
            <div onClick={handleLogout} className="cursor-pointer">
              <SidebarLink
                link={{
                  label: "Sair",
                  href: "#",
                  icon: <LogOut className="h-6 w-6 flex-shrink-0 text-emerald-500" />,
                }}
              />
            </div>
          </div>
        </SidebarBody>
      </Sidebar>
      
      <div 
        className="fixed inset-0 w-screen h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 overflow-auto"
        style={{
          marginLeft: sidebarOpen ? '280px' : '70px',
          transition: 'margin-left 0.3s ease'
        }}
      >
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
                  <div className="w-32 h-32 mx-auto mb-8 rounded-full bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 flex items-center justify-center backdrop-blur-sm border border-emerald-500/30">
                    <User className="w-16 h-16 text-emerald-400" />
                  </div>
                  <h3 className="text-3xl lg:text-4xl font-bold text-white mb-6 font-[Poppins]">
                    Nenhuma anamnesis encontrada
                  </h3>
                  <p className="text-slate-300 mb-10 text-xl lg:text-2xl font-light max-w-3xl mx-auto leading-relaxed">
                    Crie sua primeira anamnesis para começar a acompanhar seus dados de saúde e transformar seus objetivos fitness em realidade
                  </p>
                  <Button 
                    onClick={() => setLocation('/anamnesis')}
                    className="bg-gradient-to-r from-emerald-500 via-emerald-600 to-emerald-700 hover:from-emerald-600 hover:via-emerald-700 hover:to-emerald-800 text-white font-bold px-10 py-5 text-xl rounded-2xl shadow-xl shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all duration-300 hover:scale-105"
                  >
                    <Plus className="w-6 h-6 mr-3" />
                    Criar primeira anamnesis
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-8">
                {anamneses.map((anamnesis: Anamnesis) => (
                  <Card key={anamnesis.id} className="backdrop-blur-xl bg-slate-900/60 border-emerald-500/30 hover:border-emerald-400/50 transition-all duration-300 shadow-2xl shadow-emerald-500/10 hover:shadow-emerald-500/20 hover:bg-slate-900/70">
                    <CardHeader className="pb-6 px-8 pt-8">
                      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                        <div className="flex items-center gap-6">
                          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 flex items-center justify-center backdrop-blur-sm border border-emerald-500/30">
                            <User className="w-10 h-10 text-emerald-400" />
                          </div>
                          <div>
                            <CardTitle className="text-white text-2xl lg:text-3xl font-bold font-[Poppins] mb-2">
                              {(anamnesis as any)?.fullName}
                            </CardTitle>
                            <div className="flex items-center gap-3 text-base text-slate-300">
                              <Calendar className="w-5 h-5 text-emerald-400" />
                              <span>
                                Criada em {format(new Date((anamnesis as any)?.createdAt!), "dd 'de' MMM 'de' yyyy", { locale: ptBR })}
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4">
                          {(anamnesis as any)?.isActive && (
                            <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/30 px-4 py-2 text-sm font-semibold">
                              <Clock className="w-4 h-4 mr-2" />
                              Ativa
                            </Badge>
                          )}
                          {!(anamnesis as any)?.isActive && (
                            <Button
                              onClick={() => activateAnamnesisMutation.mutate((anamnesis as any)?.id)}
                              disabled={activateAnamnesisMutation.isPending}
                              className="bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 hover:border-emerald-500/50 px-6 py-3"
                            >
                              {activateAnamnesisMutation.isPending ? (
                                <>
                                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                  Ativando...
                                </>
                              ) : (
                                <>
                                  <Check className="w-4 h-4 mr-2" />
                                  Ativar
                                </>
                              )}
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="px-8 pb-8">
                      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
                        {/* Dados Pessoais */}
                        <div className="space-y-6">
                          <h4 className="text-emerald-400 font-bold text-lg uppercase tracking-wider border-b border-emerald-500/30 pb-3 font-[Poppins]">
                            Dados Pessoais
                          </h4>
                          
                          <div className="space-y-5">
                            <div className="p-4 rounded-xl bg-slate-800/50 border border-emerald-500/20 backdrop-blur-sm">
                              <div className="flex items-center gap-3 text-sm text-emerald-400 mb-2">
                                <Calendar className="w-4 h-4" />
                                <span className="font-semibold">Data de Nascimento</span>
                              </div>
                              <div className="text-white text-lg font-bold">
                                {format(new Date((anamnesis as any)?.birthDate), "dd/MM/yyyy")}
                              </div>
                            </div>
                            
                            <div className="p-4 rounded-xl bg-slate-800/50 border border-emerald-500/20 backdrop-blur-sm">
                              <div className="flex items-center gap-3 text-sm text-emerald-400 mb-2">
                                <User className="w-4 h-4" />
                                <span className="font-semibold">Gênero</span>
                              </div>
                              <div className="text-white text-lg font-bold">
                                {(anamnesis as any)?.gender}
                              </div>
                            </div>
                            
                            <div className="p-4 rounded-xl bg-slate-800/50 border border-emerald-500/20 backdrop-blur-sm">
                              <div className="flex items-center gap-3 text-sm text-emerald-400 mb-2">
                                <Scale className="w-4 h-4" />
                                <span className="font-semibold">Altura</span>
                              </div>
                              <div className="text-white text-lg font-bold">
                                {(anamnesis as any)?.height} cm
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Objetivos e Metas */}
                        <div className="space-y-6">
                          <h4 className="text-emerald-400 font-bold text-lg uppercase tracking-wider border-b border-emerald-500/30 pb-3 font-[Poppins]">
                            Objetivos & Metas
                          </h4>
                          
                          <div className="space-y-5">
                            <div className="p-4 rounded-xl bg-slate-800/50 border border-emerald-500/20 backdrop-blur-sm">
                              <div className="flex items-center gap-3 text-sm text-emerald-400 mb-3">
                                <Target className="w-4 h-4" />
                                <span className="font-semibold">Objetivo</span>
                              </div>
                              <div className={`inline-flex px-4 py-2 rounded-xl text-sm font-bold border ${getObjectiveBadgeClass((anamnesis as any)?.objective)}`}>
                                {(anamnesis as any)?.objective}
                              </div>
                            </div>
                            
                            <div className="p-4 rounded-xl bg-slate-800/50 border border-emerald-500/20 backdrop-blur-sm">
                              <div className="flex items-center gap-3 text-sm text-emerald-400 mb-3">
                                <Activity className="w-4 h-4" />
                                <span className="font-semibold">Intensidade</span>
                              </div>
                              <div className={`inline-flex px-4 py-2 rounded-xl text-sm font-bold border ${getIntensityBadgeClass((anamnesis as any)?.intensity)}`}>
                                {(anamnesis as any)?.intensity}
                              </div>
                            </div>
                            
                            <div className="p-4 rounded-xl bg-slate-800/50 border border-emerald-500/20 backdrop-blur-sm">
                              <div className="flex items-center gap-3 text-sm text-emerald-400 mb-2">
                                <Scale className="w-4 h-4" />
                                <span className="font-semibold">Peso Atual → Meta</span>
                              </div>
                              <div className="text-white text-lg font-bold">
                                {(anamnesis as any)?.currentWeight}kg → {(anamnesis as any)?.goalWeight}kg
                              </div>
                            </div>

                            <div className="p-4 rounded-xl bg-slate-800/50 border border-emerald-500/20 backdrop-blur-sm">
                              <div className="flex items-center gap-3 text-sm text-emerald-400 mb-2">
                                <Activity className="w-4 h-4" />
                                <span className="font-semibold">Coeficiente de Atividade</span>
                              </div>
                              <div className="text-white text-lg font-bold">
                                {String((anamnesis as any)?.activityFactor)}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Localização */}
                        <div className="space-y-6">
                          <h4 className="text-emerald-400 font-bold text-lg uppercase tracking-wider border-b border-emerald-500/30 pb-3 font-[Poppins]">
                            Localização
                          </h4>
                          
                          <div className="space-y-5">
                            <div className="p-4 rounded-xl bg-slate-800/50 border border-emerald-500/20 backdrop-blur-sm">
                              <div className="flex items-center gap-3 text-sm text-emerald-400 mb-2">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                                </svg>
                                <span className="font-semibold">País</span>
                              </div>
                              <div className="text-white text-lg font-bold">
                                {(anamnesis as any)?.country}
                              </div>
                            </div>
                            
                            <div className="p-4 rounded-xl bg-slate-800/50 border border-emerald-500/20 backdrop-blur-sm">
                              <div className="flex items-center gap-3 text-sm text-emerald-400 mb-2">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                                </svg>
                                <span className="font-semibold">Estado</span>
                              </div>
                              <div className="text-white text-lg font-bold">
                                {(anamnesis as any)?.state}
                              </div>
                            </div>
                            
                            <div className="p-4 rounded-xl bg-slate-800/50 border border-emerald-500/20 backdrop-blur-sm">
                              <div className="flex items-center gap-3 text-sm text-emerald-400 mb-2">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                                </svg>
                                <span className="font-semibold">Cidade</span>
                              </div>
                              <div className="text-white text-lg font-bold">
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
    </div>
  );
}