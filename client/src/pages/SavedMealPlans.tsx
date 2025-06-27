import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { BookOpen, Eye, Edit, Download, Trash2, Search, Calendar, Clock } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

interface SavedMealPlan {
  id: number;
  userId: string;
  name: string;
  meals: any[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFats: number;
  createdAt: string;
  updatedAt: string;
}

export default function SavedMealPlans() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPlan, setSelectedPlan] = useState<SavedMealPlan | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingPlanName, setEditingPlanName] = useState("");

  // Buscar planos salvos
  const { data: savedPlans = [], isLoading } = useQuery({
    queryKey: ["/api/saved-meal-plans"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/saved-meal-plans");
      return await response.json();
    },
  });

  // Mutação para deletar plano
  const deletePlanMutation = useMutation({
    mutationFn: async (planId: number) => {
      await apiRequest("DELETE", `/api/saved-meal-plans/${planId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/saved-meal-plans"] });
      toast({
        title: "Plano excluído!",
        description: "O plano alimentar foi excluído com sucesso",
      });
    },
    onError: () => {
      toast({
        title: "Erro ao excluir",
        description: "Não foi possível excluir o plano alimentar",
        variant: "destructive",
      });
    },
  });

  // Mutação para atualizar plano
  const updatePlanMutation = useMutation({
    mutationFn: async ({ planId, data }: { planId: number; data: Partial<SavedMealPlan> }) => {
      const response = await apiRequest("PUT", `/api/saved-meal-plans/${planId}`, data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/saved-meal-plans"] });
      setIsEditModalOpen(false);
      setSelectedPlan(null);
      toast({
        title: "Plano atualizado!",
        description: "O plano alimentar foi atualizado com sucesso",
      });
    },
    onError: () => {
      toast({
        title: "Erro ao atualizar",
        description: "Não foi possível atualizar o plano alimentar",
        variant: "destructive",
      });
    },
  });

  // Filtrar planos por termo de busca
  const filteredPlans = savedPlans.filter((plan: SavedMealPlan) =>
    plan.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Função para visualizar plano
  const viewPlan = (plan: SavedMealPlan) => {
    setSelectedPlan(plan);
    setIsViewModalOpen(true);
  };

  // Função para editar plano
  const editPlan = (plan: SavedMealPlan) => {
    setSelectedPlan(plan);
    setEditingPlanName(plan.name);
    setIsEditModalOpen(true);
  };

  // Função para salvar edição
  const saveEdit = () => {
    if (!selectedPlan || !editingPlanName.trim()) return;

    updatePlanMutation.mutate({
      planId: selectedPlan.id,
      data: { name: editingPlanName.trim() }
    });
  };

  // Função para exportar para PDF
  const exportToPDF = (plan: SavedMealPlan) => {
    // Criar conteúdo HTML para o PDF
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>${plan.name} - MetaFit</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; color: #333; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #10b981; padding-bottom: 20px; }
          .header h1 { color: #10b981; margin: 0; font-size: 28px; }
          .header p { color: #666; margin: 5px 0; }
          .totals { background: #f0fdf4; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .totals h3 { color: #10b981; margin-top: 0; }
          .totals-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; }
          .total-item { text-align: center; }
          .total-value { font-size: 24px; font-weight: bold; color: #10b981; }
          .total-label { color: #666; font-size: 14px; }
          .meal { margin: 20px 0; border: 1px solid #e5e7eb; border-radius: 8px; padding: 15px; }
          .meal-header { display: flex; justify-content: between; align-items: center; margin-bottom: 15px; }
          .meal-name { font-size: 18px; font-weight: bold; color: #374151; }
          .meal-time { color: #10b981; font-weight: 500; }
          .food-item { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f3f4f6; }
          .food-name { font-weight: 500; }
          .food-quantity { color: #666; font-size: 14px; }
          .food-nutrition { color: #10b981; font-size: 14px; font-weight: 500; }
          .meal-total { background: #f9fafb; padding: 10px; border-radius: 6px; margin-top: 10px; text-align: right; }
          .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${plan.name}</h1>
          <p>Plano Alimentar MetaFit</p>
          <p>Gerado em: ${new Date().toLocaleDateString('pt-BR')}</p>
        </div>
        
        <div class="totals">
          <h3>Resumo Nutricional Diário</h3>
          <div class="totals-grid">
            <div class="total-item">
              <div class="total-value">${Math.round(plan.totalCalories)}</div>
              <div class="total-label">Calorias</div>
            </div>
            <div class="total-item">
              <div class="total-value">${Math.round(plan.totalProtein)}g</div>
              <div class="total-label">Proteínas</div>
            </div>
            <div class="total-item">
              <div class="total-value">${Math.round(plan.totalCarbs)}g</div>
              <div class="total-label">Carboidratos</div>
            </div>
            <div class="total-item">
              <div class="total-value">${Math.round(plan.totalFats)}g</div>
              <div class="total-label">Gorduras</div>
            </div>
          </div>
        </div>

        ${plan.meals.map((meal: any) => `
          <div class="meal">
            <div class="meal-header">
              <span class="meal-name">${meal.name}</span>
              <span class="meal-time">${meal.time}</span>
            </div>
            ${meal.items.map((item: any) => `
              <div class="food-item">
                <div>
                  <div class="food-name">${item.food.name}</div>
                  <div class="food-quantity">${item.quantity}g</div>
                </div>
                <div class="food-nutrition">
                  ${Math.round(item.food.calories * item.quantity / 100)}kcal |
                  P:${Math.round(item.food.protein * item.quantity / 100)}g
                  C:${Math.round(item.food.carbs * item.quantity / 100)}g
                  G:${Math.round(item.food.fats * item.quantity / 100)}g
                </div>
              </div>
            `).join('')}
            ${meal.items.length > 0 ? `
              <div class="meal-total">
                <strong>Total da refeição: ${Math.round(meal.items.reduce((sum: number, item: any) => 
                  sum + (item.food.calories * item.quantity / 100), 0
                ))}kcal</strong>
              </div>
            ` : ''}
          </div>
        `).join('')}

        <div class="footer">
          <p>Este plano foi gerado pelo MetaFit - Sua plataforma de nutrição personalizada</p>
          <p>Para mais informações e atualizações, acesse sua conta no MetaFit</p>
        </div>
      </body>
      </html>
    `;

    // Criar blob e baixar
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${plan.name.replace(/[^a-zA-Z0-9]/g, '_')}_MetaFit.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Plano exportado!",
      description: "O arquivo HTML foi baixado. Abra-o no navegador e use Ctrl+P para converter em PDF",
    });
  };

  // Função para excluir plano
  const deletePlan = (planId: number, planName: string) => {
    if (confirm(`Tem certeza que deseja excluir o plano "${planName}"?`)) {
      deletePlanMutation.mutate(planId);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(16,185,129,0.1),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(16,185,129,0.05),transparent_50%)]" />
        <div className="relative z-10 p-6">
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mx-auto mb-4"></div>
              <p className="text-white">Carregando planos alimentares...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(16,185,129,0.1),transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(16,185,129,0.05),transparent_50%)]" />
      
      <div className="relative z-10 p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 sm:mb-8">
          <div className="mb-4 sm:mb-0">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-[Poppins] bg-gradient-to-r from-white to-emerald-200 bg-clip-text text-transparent">
              Meus Planos Alimentares
            </h1>
            <p className="text-slate-300 mt-2 text-base sm:text-lg">
              Gerencie seus planos alimentares salvos
            </p>
          </div>
        </div>

        {/* Barra de pesquisa */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Pesquisar planos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-white/10 border-emerald-500/30 text-white placeholder-gray-400"
            />
          </div>
        </div>

        {/* Lista de planos */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPlans.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <BookOpen className="mx-auto h-12 w-12 text-gray-500 mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">
                {searchTerm ? "Nenhum plano encontrado" : "Nenhum plano salvo"}
              </h3>
              <p className="text-gray-400">
                {searchTerm 
                  ? "Tente pesquisar com outros termos" 
                  : "Crie um plano alimentar na página de nutrição para vê-lo aqui"
                }
              </p>
            </div>
          ) : (
            filteredPlans.map((plan: SavedMealPlan) => (
              <div
                key={plan.id}
                className="bg-white/10 backdrop-blur-sm border border-emerald-500/20 rounded-lg p-6 hover:bg-white/15 transition-all duration-300"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">{plan.name}</h3>
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Calendar className="h-4 w-4" />
                      {new Date(plan.createdAt).toLocaleDateString('pt-BR')}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="text-center p-3 bg-emerald-900/30 rounded-lg">
                    <div className="text-xl font-bold text-emerald-400">{Math.round(plan.totalCalories)}</div>
                    <div className="text-xs text-gray-400">Calorias</div>
                  </div>
                  <div className="text-center p-3 bg-emerald-900/30 rounded-lg">
                    <div className="text-xl font-bold text-emerald-400">{plan.meals.length}</div>
                    <div className="text-xs text-gray-400">Refeições</div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => viewPlan(plan)}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg"
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    Ver
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => editPlan(plan)}
                    variant="outline"
                    className="flex-1 border-emerald-500 text-emerald-400 hover:bg-emerald-500/10 rounded-lg"
                  >
                    <Edit className="h-4 w-4 mr-1" />
                    Editar
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => exportToPDF(plan)}
                    variant="outline"
                    className="border-blue-500 text-blue-400 hover:bg-blue-500/10 rounded-lg"
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => deletePlan(plan.id, plan.name)}
                    variant="outline"
                    className="border-red-500 text-red-400 hover:bg-red-500/10 rounded-lg"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Modal de visualização */}
        <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
          <DialogContent className="bg-gray-800/90 backdrop-blur-xl border-emerald-500/20 max-w-4xl max-h-[80vh]">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-white">
                {selectedPlan?.name}
              </DialogTitle>
            </DialogHeader>
            
            {selectedPlan && (
              <ScrollArea className="h-[60vh]">
                <div className="space-y-4">
                  {/* Resumo nutricional */}
                  <div className="bg-emerald-900/30 rounded-lg p-4">
                    <h4 className="text-emerald-400 font-semibold mb-3">Resumo Nutricional</h4>
                    <div className="grid grid-cols-4 gap-4 text-center">
                      <div>
                        <div className="text-xl font-bold text-white">{Math.round(selectedPlan.totalCalories)}</div>
                        <div className="text-sm text-gray-400">Calorias</div>
                      </div>
                      <div>
                        <div className="text-xl font-bold text-white">{Math.round(selectedPlan.totalProtein)}g</div>
                        <div className="text-sm text-gray-400">Proteínas</div>
                      </div>
                      <div>
                        <div className="text-xl font-bold text-white">{Math.round(selectedPlan.totalCarbs)}g</div>
                        <div className="text-sm text-gray-400">Carboidratos</div>
                      </div>
                      <div>
                        <div className="text-xl font-bold text-white">{Math.round(selectedPlan.totalFats)}g</div>
                        <div className="text-sm text-gray-400">Gorduras</div>
                      </div>
                    </div>
                  </div>

                  {/* Refeições */}
                  {selectedPlan.meals.map((meal: any, index: number) => (
                    <div key={index} className="bg-gray-700/50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h5 className="text-lg font-semibold text-white">{meal.name}</h5>
                        <div className="flex items-center gap-1 text-emerald-400">
                          <Clock className="h-4 w-4" />
                          <span className="text-sm">{meal.time}</span>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        {meal.items.map((item: any, itemIndex: number) => (
                          <div key={itemIndex} className="flex justify-between items-center p-2 bg-gray-800/50 rounded">
                            <div>
                              <span className="font-medium text-white">{item.food.name}</span>
                              <span className="text-sm text-gray-400 ml-2">({item.quantity}g)</span>
                            </div>
                            <div className="text-right text-sm text-gray-300">
                              <div>{Math.round(item.food.calories * item.quantity / 100)} kcal</div>
                              <div className="text-xs">
                                P:{Math.round(item.food.protein * item.quantity / 100)}g{' '}
                                C:{Math.round(item.food.carbs * item.quantity / 100)}g{' '}
                                G:{Math.round(item.food.fats * item.quantity / 100)}g
                              </div>
                            </div>
                          </div>
                        ))}
                        
                        {meal.items.length > 0 && (
                          <div className="mt-3 pt-2 border-t border-gray-600 text-right">
                            <span className="text-emerald-400 font-medium">
                              Total da refeição: {Math.round(meal.items.reduce((sum: number, item: any) => 
                                sum + (item.food.calories * item.quantity / 100), 0
                              ))} kcal
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </DialogContent>
        </Dialog>

        {/* Modal de edição */}
        <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
          <DialogContent className="bg-gray-800/90 backdrop-blur-xl border-emerald-500/20">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-white">
                Editar Plano Alimentar
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-emerald-400 mb-2 block">
                  Nome do Plano:
                </label>
                <Input
                  value={editingPlanName}
                  onChange={(e) => setEditingPlanName(e.target.value)}
                  placeholder="Digite o novo nome..."
                  className="bg-gray-700/50 border-gray-600 text-white placeholder-gray-400"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveEdit();
                  }}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setSelectedPlan(null);
                  }}
                  variant="outline"
                  className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700"
                >
                  Cancelar
                </Button>
                <Button
                  onClick={saveEdit}
                  disabled={!editingPlanName.trim() || updatePlanMutation.isPending}
                  className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 rounded-lg"
                >
                  {updatePlanMutation.isPending ? "Salvando..." : "Salvar"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}