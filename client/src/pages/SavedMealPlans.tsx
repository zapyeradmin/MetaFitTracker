import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { BookOpen, Eye, Edit, Download, Trash2, Search, Calendar, Clock, Utensils } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAnamnesis } from "@/hooks/useAnamnesis";
import { calculateAge } from "@/lib/calculations";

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
  
  // Buscar dados da anamnesis ativa para informações do usuário
  const { activeAnamnesis: anamnesis } = useAnamnesis();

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

  // Filtrar planos por termo de busca
  const filteredPlans = savedPlans.filter((plan: SavedMealPlan) =>
    plan.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Função para visualizar plano
  const viewPlan = (plan: SavedMealPlan) => {
    setSelectedPlan(plan);
    setIsViewModalOpen(true);
  };

  // Função para exportar para PDF
  const exportToPDF = async (plan: SavedMealPlan) => {
    try {
      const { jsPDF } = await import('jspdf');
      const html2canvas = await import('html2canvas');

      // Create a hidden div with the content to be converted to PDF
      const printDiv = document.createElement('div');
      printDiv.style.position = 'absolute';
      printDiv.style.left = '-9999px';
      printDiv.style.width = '800px';
      printDiv.style.padding = '20px';
      printDiv.style.backgroundColor = 'white';
      printDiv.style.fontFamily = 'Arial, sans-serif';
      printDiv.style.color = '#333';
      printDiv.style.lineHeight = '1.6';

      printDiv.innerHTML = `
        <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid #10b981; padding-bottom: 20px;">
          <img src="/logo-pdf.png" alt="MetaFit AI" style="height: 72px; margin: 0 auto 8px auto; display: block;" />
          <h2 style="margin: 0 0 10px 0; font-size: 22px;">${plan.name}</h2>
          <p style="margin: 0; color: #6b7280; font-size: 14px;">Gerado em: ${new Date().toLocaleDateString('pt-BR')}</p>
        </div>
        
        ${anamnesis ? `
        <div style="background: #f8f9fa; padding: 20px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #10b981;">
          <h3 style="margin: 0 0 15px 0; color: #10b981; font-size: 16px; font-weight: bold;">Informações do Usuário</h3>
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px;">
            <div>
              <strong style="color: #374151;">Nome:</strong><br>
              <span style="color: #6b7280;">${(anamnesis as any)?.fullName || 'Não informado'}</span>
            </div>
            <div>
              <strong style="color: #374151;">Idade:</strong><br>
              <span style="color: #6b7280;">${(anamnesis as any)?.birthDate ? calculateAge((anamnesis as any).birthDate) : 'Não informado'} anos</span>
            </div>
            <div>
              <strong style="color: #374151;">Peso Atual:</strong><br>
              <span style="color: #6b7280;">${(anamnesis as any)?.currentWeight || 'Não informado'} kg</span>
            </div>
            <div>
              <strong style="color: #374151;">Objetivo:</strong><br>
              <span style="color: #6b7280;">${(anamnesis as any)?.objective === 'emagrecimento' ? 'Emagrecimento' : 
                (anamnesis as any)?.objective === 'hipertrofia' ? 'Hipertrofia' : 
                (anamnesis as any)?.objective === 'manutencao' ? 'Manutenção' : 'Não informado'}</span>
            </div>
            <div>
              <strong style="color: #374151;">Meta de Peso:</strong><br>
              <span style="color: #6b7280;">${(anamnesis as any)?.targetWeight || 'Não informado'} kg</span>
            </div>
            <div>
              <strong style="color: #374151;">Altura:</strong><br>
              <span style="color: #6b7280;">${(anamnesis as any)?.height || 'Não informado'} cm</span>
            </div>
          </div>
        </div>
        ` : ''}
        
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin: 20px 0; background: #f8f9fa; padding: 20px; border-radius: 8px;">
          <div style="text-align: center; padding: 10px;">
            <h3 style="margin: 0; color: #10b981; font-size: 14px;">Calorias</h3>
            <p style="margin: 5px 0 0 0; font-size: 18px; font-weight: bold;">${(plan.totalCalories || 0).toFixed(0)} kcal</p>
          </div>
          <div style="text-align: center; padding: 10px;">
            <h3 style="margin: 0; color: #10b981; font-size: 14px;">Proteínas</h3>
            <p style="margin: 5px 0 0 0; font-size: 18px; font-weight: bold;">${(plan.totalProtein || 0).toFixed(1)}g</p>
          </div>
          <div style="text-align: center; padding: 10px;">
            <h3 style="margin: 0; color: #10b981; font-size: 14px;">Carboidratos</h3>
            <p style="margin: 5px 0 0 0; font-size: 18px; font-weight: bold;">${(plan.totalCarbs || 0).toFixed(1)}g</p>
          </div>
          <div style="text-align: center; padding: 10px;">
            <h3 style="margin: 0; color: #10b981; font-size: 14px;">Gorduras</h3>
            <p style="margin: 5px 0 0 0; font-size: 18px; font-weight: bold;">${(plan.totalFats || 0).toFixed(1)}g</p>
          </div>
        </div>
        
        <div style="margin-top: 30px;">
          ${(plan.meals || []).map((meal: any, index: number) => `
            <div style="margin-bottom: 25px; border: 1px solid #e5e7eb; border-radius: 8px; padding: 15px; page-break-inside: avoid;">
              <div style="font-size: 18px; font-weight: bold; color: #10b981; margin-bottom: 10px; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px;">
                ${meal.name || `Refeição ${index + 1}`}
              </div>
              ${(meal.items || meal.foods || []).map((item: any) => {
                const food = item.food || item;
                const quantity = item.quantity || 100;
                const calories = Math.round((food.calories * quantity) / 100);
                const protein = ((food.protein || food.proteins || 0) * quantity / 100).toFixed(1);
                const carbs = ((food.carbs || food.carbohydrates || 0) * quantity / 100).toFixed(1);
                const fats = ((food.fats || 0) * quantity / 100).toFixed(1);
                
                // Gerar seção de equivalências se disponíveis
                const equivalentsSection = item.equivalents && item.equivalents.length > 0 
                  ? `
                    <div style="margin-top: 8px; padding: 8px; background: #ecfdf5; border-radius: 4px; border-left: 3px solid #059669;">
                      <div style="font-size: 12px; font-weight: bold; color: #059669; margin-bottom: 4px;">✨ Sugestões de Equivalências:</div>
                      ${item.equivalents.map((equiv: any, i: number) => `
                        <div style="font-size: 11px; color: #065f46; margin: 2px 0;">
                          ${i + 1}. <strong>${equiv.food.name}</strong> - ${equiv.calculatedPortion}g
                          <span style="color: #6b7280;">(Score: ${(equiv.score * 100).toFixed(0)}%)</span>
                        </div>
                      `).join("")}
                    </div>
                  ` : '';
                
                return `
                  <div style="margin: 8px 0; padding: 8px; background: #f9fafb; border-radius: 4px; font-size: 14px; border-left: 3px solid #10b981;">
                    <strong>${food.name || 'Alimento'}</strong> - ${quantity}g<br>
                    Calorias: ${calories}kcal | Proteínas: ${protein}g | Carbs: ${carbs}g | Gorduras: ${fats}g
                    ${equivalentsSection}
                  </div>
                `;
              }).join("")}
            </div>
          `).join("")}
        </div>
        
        <div style="margin-top: 40px; text-align: center; font-size: 12px; color: #6b7280; border-top: 1px solid #e5e7eb; padding-top: 20px;">
          <p style="margin: 5px 0;">Plano gerado pelo MetaFit - Sistema de Nutrição Personalizada</p>
          <p style="margin: 5px 0;">Este plano foi criado com base em suas informações pessoais e objetivos.</p>
        </div>
      `;

      document.body.appendChild(printDiv);

      // Convert HTML to canvas
      const canvas = await html2canvas.default(printDiv, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff'
      });

      // Create PDF
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 295; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;

      const imgData = canvas.toDataURL('image/png');
      let position = 0;

      // Add first page
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      // Add additional pages if needed
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      // Save the PDF
      const fileName = `plano-alimentar-${plan.name.replace(/[^a-zA-Z0-9]/g, "-")}.pdf`;
      pdf.save(fileName);

      toast({
        title: "PDF exportado com sucesso!",
        description: `O arquivo ${fileName} foi baixado.`,
      });

    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      toast({
        title: "Erro ao exportar PDF",
        description: "Não foi possível gerar o arquivo PDF. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      // Remove the temporary div if it exists
      const tempDiv = document.querySelector('div[style*="position: absolute"][style*="left: -9999px"]');
      if (tempDiv) {
        document.body.removeChild(tempDiv);
      }
    }
  };

  // Função para deletar plano
  const deletePlan = (planId: number, planName: string) => {
    if (confirm(`Tem certeza que deseja excluir o plano "${planName}"?`)) {
      deletePlanMutation.mutate(planId);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 flex items-center justify-center">
        <div className="text-emerald-400 text-xl">Carregando planos...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950">
      <div className="w-full h-full p-4 sm:p-6 lg:p-8">
        {/* Cabeçalho */}
        <div className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent mb-4">
            Meus Planos Alimentares
          </h1>
          <p className="text-slate-300 text-lg">
            Gerencie seus planos alimentares salvos
          </p>
        </div>

        {/* Barra de busca */}
        <div className="mb-8">
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input
              type="text"
              placeholder="Buscar planos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-[#081a27]/50 border-emerald-500/30 text-white placeholder-slate-400 focus:border-emerald-400"
            />
          </div>
        </div>

        {/* Lista de planos */}
        <div className="space-y-4 w-full">
          {filteredPlans.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-300 mb-2">
                {searchTerm ? "Nenhum plano encontrado" : "Nenhum plano salvo"}
              </h3>
              <p className="text-slate-400">
                {searchTerm 
                  ? "Tente buscar com outros termos" 
                  : "Crie e salve planos na página de Nutrição"}
              </p>
            </div>
          ) : (
            filteredPlans.map((plan: SavedMealPlan) => (
              <div
                key={plan.id}
                className="bg-[#081a27]/30 backdrop-blur-xl border border-emerald-500/20 rounded-lg p-6 hover:border-emerald-400/40 transition-all duration-300"
              >
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  {/* Informações do plano */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <Utensils className="h-5 w-5 text-emerald-400" />
                      <h3 className="text-xl font-semibold text-white">
                        {plan.name}
                      </h3>
                    </div>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-3">
                      <div className="text-center">
                        <div className="text-sm text-slate-400">Calorias</div>
                        <div className="text-emerald-400 font-semibold">
                          {plan.totalCalories?.toFixed(0) || 0} kcal
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-slate-400">Proteínas</div>
                        <div className="text-blue-400 font-semibold">
                          {plan.totalProtein?.toFixed(1) || 0}g
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-slate-400">Carboidratos</div>
                        <div className="text-yellow-400 font-semibold">
                          {plan.totalCarbs?.toFixed(1) || 0}g
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-slate-400">Gorduras</div>
                        <div className="text-orange-400 font-semibold" style={{backgroundColor: 'transparent', background: 'none'}}>
                          {plan.totalFats?.toFixed(1) || 0}g
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm text-slate-400">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        Criado: {new Date(plan.createdAt).toLocaleDateString("pt-BR")}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {plan.meals?.length || 0} refeições
                      </div>
                    </div>
                  </div>

                  {/* Botões de ação */}
                  <div className="flex flex-col sm:flex-row gap-2 lg:ml-6">
                    <Button
                      size="sm"
                      onClick={() => viewPlan(plan)}
                      className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      Visualizar
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => exportToPDF(plan)}
                      className="bg-green-600 hover:bg-green-700 text-white rounded-lg"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Exportar PDF
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => deletePlan(plan.id, plan.name)}
                      variant="outline"
                      className="border-red-500 text-red-400 hover:bg-red-500/10 rounded-lg"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Excluir
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Modal de visualização */}
        {selectedPlan && (
          <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
            <DialogContent className="bg-gray-800/90 backdrop-blur-xl border-emerald-500/20 max-w-4xl max-h-[80vh]">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-white">
                  {selectedPlan?.name}
                </DialogTitle>
              </DialogHeader>
              
              <ScrollArea className="max-h-[60vh] pr-4">
                <div className="space-y-6">
                  {/* Resumo nutricional */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="bg-emerald-500/10 p-4 rounded-lg text-center">
                      <div className="text-emerald-400 text-2xl font-bold">
                        {selectedPlan.totalCalories?.toFixed(0) || 0}
                      </div>
                      <div className="text-slate-300 text-sm">Calorias</div>
                    </div>
                    <div className="bg-blue-500/10 p-4 rounded-lg text-center">
                      <div className="text-blue-400 text-2xl font-bold">
                        {selectedPlan.totalProtein?.toFixed(1) || 0}g
                      </div>
                      <div className="text-slate-300 text-sm">Proteínas</div>
                    </div>
                    <div className="bg-yellow-500/10 p-4 rounded-lg text-center">
                      <div className="text-yellow-400 text-2xl font-bold">
                        {selectedPlan.totalCarbs?.toFixed(1) || 0}g
                      </div>
                      <div className="text-slate-300 text-sm">Carboidratos</div>
                    </div>
                    <div className="bg-transparent border border-orange-500/20 p-4 rounded-lg text-center">
                      <div className="text-orange-400 text-2xl font-bold">
                        {selectedPlan.totalFats?.toFixed(1) || 0}g
                      </div>
                      <div className="text-slate-300 text-sm">Gorduras</div>
                    </div>
                  </div>

                  {/* Refeições */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-emerald-400">Refeições</h3>
                    {selectedPlan.meals?.map((meal: any, index: number) => (
                      <div key={index} className="bg-slate-700/30 p-4 rounded-lg">
                        <h4 className="font-semibold text-white mb-3">
                          {meal.name || `Refeição ${index + 1}`}
                        </h4>
                        <div className="space-y-2">
                          {(meal.items || meal.foods || []).map((item: any, foodIndex: number) => {
                            // Se item tem propriedade 'food', usar essa estrutura, senão usar item diretamente
                            const food = item.food || item;
                            const quantity = item.quantity || 100;
                            
                            return (
                              <div key={foodIndex} className="bg-slate-600/30 p-3 rounded space-y-3">
                                {/* Alimento principal */}
                                <div className="flex justify-between items-center">
                                  <div>
                                    <div className="text-white font-medium">{food.name}</div>
                                    <div className="text-slate-400 text-sm">
                                      Porção: {quantity}g
                                    </div>
                                  </div>
                                  <div className="text-right text-sm">
                                    <div className="text-emerald-400">
                                      {Math.round((food.calories * quantity) / 100)}kcal
                                    </div>
                                    <div className="text-slate-400">
                                      P: {((food.protein || food.proteins || 0) * quantity / 100).toFixed(1)}g | 
                                      C: {((food.carbs || food.carbohydrates || 0) * quantity / 100).toFixed(1)}g | 
                                      G: {((food.fats || 0) * quantity / 100).toFixed(1)}g
                                    </div>
                                  </div>
                                </div>

                                {/* Equivalências (se disponíveis) */}
                                {item.equivalents && item.equivalents.length > 0 && (
                                  <div className="border-t border-slate-500/30 pt-3">
                                    <div className="text-emerald-400 text-xs font-semibold mb-2 flex items-center gap-1">
                                      ✨ Sugestões de Equivalências:
                                    </div>
                                    <div className="space-y-1">
                                      {item.equivalents.map((equiv: any, equivIndex: number) => (
                                        <div key={equivIndex} className="text-xs text-slate-300 bg-emerald-500/10 p-2 rounded">
                                          <span className="text-emerald-300 font-medium">
                                            {equivIndex + 1}. {equiv.food.name}
                                          </span>
                                          <span className="text-slate-400 ml-2">
                                            - {equiv.calculatedPortion}g 
                                            (Score: {(equiv.score * 100).toFixed(0)}%)
                                          </span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollArea>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}