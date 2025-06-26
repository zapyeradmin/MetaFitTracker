import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AnamnesisData } from "@/types/user";

interface PhysicalDataProps {
  data: AnamnesisData;
  updateData: (data: Partial<AnamnesisData>) => void;
}

export default function PhysicalData({ data, updateData }: PhysicalDataProps) {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <p className="text-slate-300 text-lg">
          Agora, informe seus dados físicos atuais e suas metas
        </p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-2">
          <Label htmlFor="currentWeight" className="text-emerald-300 font-medium">
            Peso Atual (kg)
          </Label>
          <Input
            id="currentWeight"
            type="number"
            value={data.currentWeight || ""}
            onChange={(e) => updateData({ currentWeight: parseFloat(e.target.value) || 0 })}
            placeholder="Ex: 70.5"
            min="30"
            max="300"
            step="0.1"
            className="glass-input bg-slate-800/50 border-emerald-400/30 text-white placeholder:text-slate-400 focus:border-emerald-400 focus:ring-emerald-400/20"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="goalWeight" className="text-emerald-300 font-medium">
            Meta de Peso (kg)
          </Label>
          <Input
            id="goalWeight"
            type="number"
            value={data.goalWeight || ""}
            onChange={(e) => updateData({ goalWeight: parseFloat(e.target.value) || 0 })}
            placeholder="Ex: 65.0"
            min="30"
            max="300"
            step="0.1"
            className="glass-input bg-slate-800/50 border-emerald-400/30 text-white placeholder:text-slate-400 focus:border-emerald-400 focus:ring-emerald-400/20"
          />
        </div>
      </div>
      
      <div className="bg-emerald-900/20 border border-emerald-400/30 rounded-lg p-4">
        <p className="text-emerald-300 text-sm">
          💡 <strong>Dica:</strong> Seja realista com sua meta de peso. Mudanças graduais são mais sustentáveis e saudáveis.
        </p>
      </div>
    </div>
  );
}
