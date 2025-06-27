import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { Edit } from "lucide-react";
import type { Anamnesis } from "@shared/schema";
import type { MetabolicCalculations } from "@/lib/calculations";

interface MacroEditorProps {
  anamnesis: Anamnesis;
  calculations: MetabolicCalculations;
}

export default function MacroEditor({ anamnesis, calculations }: MacroEditorProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  
  // Initialize with custom macros or default values
  const defaultMacros = getDefaultMacros(anamnesis.objective || 'Manutenção');
  const currentMacros = anamnesis.customMacros || defaultMacros;
  
  const [protein, setProtein] = useState((currentMacros as any)?.protein || defaultMacros.protein);
  const [carbs, setCarbs] = useState((currentMacros as any)?.carbs || defaultMacros.carbs);
  const [fats, setFats] = useState((currentMacros as any)?.fats || defaultMacros.fats);

  const updateMacrosMutation = useMutation({
    mutationFn: async (macros: { protein: number; carbs: number; fats: number }) => {
      await apiRequest("PATCH", "/api/anamneses/active/macros", macros);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/anamneses/active"] });
      toast({
        title: "Sucesso!",
        description: "Macronutrientes atualizados com sucesso.",
      });
      setIsOpen(false);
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
        description: "Falha ao atualizar macronutrientes.",
        variant: "destructive",
      });
    },
  });

  const total = protein + carbs + fats;
  const isValidTotal = total === 100;

  const calculatePreview = (percentage: number) => {
    const calories = calculations.dailyCalories * (percentage / 100);
    return {
      calories: Math.round(calories),
      grams: Math.round(calories / (percentage === fats ? 9 : 4)),
    };
  };

  const proteinPreview = calculatePreview(protein);
  const carbsPreview = calculatePreview(carbs);
  const fatsPreview = { ...calculatePreview(fats), grams: Math.round((calculations.dailyCalories * (fats / 100)) / 9) };

  const handleSave = () => {
    if (!isValidTotal) {
      toast({
        title: "Erro de validação",
        description: "A soma dos macronutrientes deve ser igual a 100%",
        variant: "destructive",
      });
      return;
    }

    updateMacrosMutation.mutate({ protein, carbs, fats });
  };

  const handleReset = () => {
    const defaults = getDefaultMacros(anamnesis.objective);
    setProtein(defaults.protein);
    setCarbs(defaults.carbs);
    setFats(defaults.fats);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-secondary hover:text-white">
          <Edit className="w-4 h-4 mr-1" />
          Editar
        </Button>
      </DialogTrigger>
      <DialogContent className="glass-card border-white/10 max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold font-[Poppins]">Editor de Macronutrientes</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* Protein Slider */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="font-semibold">Proteínas</label>
              <span className="text-primary font-bold">{protein}%</span>
            </div>
            <Slider
              value={[protein]}
              onValueChange={(value) => setProtein(value[0])}
              min={15}
              max={50}
              step={1}
              className="w-full"
            />
          </div>
          
          {/* Carbs Slider */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="font-semibold">Carboidratos</label>
              <span className="text-secondary font-bold">{carbs}%</span>
            </div>
            <Slider
              value={[carbs]}
              onValueChange={(value) => setCarbs(value[0])}
              min={10}
              max={70}
              step={1}
              className="w-full"
            />
          </div>
          
          {/* Fats Slider */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="font-semibold">Gorduras</label>
              <span className="text-accent font-bold">{fats}%</span>
            </div>
            <Slider
              value={[fats]}
              onValueChange={(value) => setFats(value[0])}
              min={10}
              max={50}
              step={1}
              className="w-full"
            />
          </div>
          
          {/* Total Percentage */}
          <div className="p-4 bg-white/5 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Total:</span>
              <span className={`text-2xl font-bold ${isValidTotal ? 'text-green-400' : 'text-red-400'}`}>
                {total}%
              </span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-2 mt-2">
              <div 
                className={`h-2 rounded-full transition-all duration-300 ${
                  isValidTotal 
                    ? 'bg-gradient-to-r from-primary via-secondary to-accent' 
                    : total < 100 
                      ? 'bg-gradient-to-r from-yellow-400 to-yellow-600'
                      : 'bg-gradient-to-r from-red-400 to-red-600'
                }`}
                style={{ width: `${Math.min(total, 100)}%` }}
              ></div>
            </div>
          </div>
          
          {/* Preview */}
          <div className="grid grid-cols-3 gap-4 p-4 bg-white/5 rounded-lg">
            <div className="text-center">
              <div className="text-lg font-bold">{proteinPreview.grams}g</div>
              <div className="text-text-secondary text-sm">{proteinPreview.calories} kcal</div>
              <div className="text-text-secondary text-sm">Proteínas</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold">{carbsPreview.grams}g</div>
              <div className="text-text-secondary text-sm">{carbsPreview.calories} kcal</div>
              <div className="text-text-secondary text-sm">Carboidratos</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold">{fatsPreview.grams}g</div>
              <div className="text-text-secondary text-sm">{fatsPreview.calories} kcal</div>
              <div className="text-text-secondary text-sm">Gorduras</div>
            </div>
          </div>
          
          {/* Buttons */}
          <div className="flex space-x-4 pt-4">
            <Button 
              onClick={handleReset}
              variant="outline"
              className="flex-1 border-white/20 hover:bg-white/10"
            >
              Resetar Padrão
            </Button>
            <Button 
              onClick={handleSave}
              disabled={!isValidTotal || updateMacrosMutation.isPending}
              className="flex-1 btn-primary"
            >
              {updateMacrosMutation.isPending ? "Salvando..." : "Salvar Alterações"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function getDefaultMacros(objective: string) {
  const defaults = {
    'emagrecimento': { protein: 30, carbs: 45, fats: 25 },
    'hipertrofia': { protein: 27, carbs: 50, fats: 23 },
    'manutencao': { protein: 25, carbs: 50, fats: 25 }
  };
  
  return defaults[objective as keyof typeof defaults] || defaults.manutencao;
}
