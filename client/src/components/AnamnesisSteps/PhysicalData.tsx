import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AnamnesisData } from "@/types/user";

interface PhysicalDataProps {
  data: AnamnesisData;
  updateData: (data: Partial<AnamnesisData>) => void;
}

export default function PhysicalData({ data, updateData }: PhysicalDataProps) {
  return (
    <div>
      <h2 className="text-2xl font-semibold font-[Poppins] mb-6">Dados Físicos</h2>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="floating-label">
          <Input
            id="currentWeight"
            type="number"
            value={data.currentWeight || ""}
            onChange={(e) => updateData({ currentWeight: parseFloat(e.target.value) || 0 })}
            placeholder=" "
            min="30"
            max="300"
            step="0.1"
            className="bg-white/5 border-white/10 text-white focus:border-secondary"
          />
          <Label htmlFor="currentWeight" className="absolute left-4 top-4 transition-all duration-300 pointer-events-none text-text-secondary">
            Peso Atual (kg)
          </Label>
        </div>
        
        <div className="floating-label">
          <Input
            id="goalWeight"
            type="number"
            value={data.goalWeight || ""}
            onChange={(e) => updateData({ goalWeight: parseFloat(e.target.value) || 0 })}
            placeholder=" "
            min="30"
            max="300"
            step="0.1"
            className="bg-white/5 border-white/10 text-white focus:border-secondary"
          />
          <Label htmlFor="goalWeight" className="absolute left-4 top-4 transition-all duration-300 pointer-events-none text-text-secondary">
            Meta de Peso (kg)
          </Label>
        </div>
      </div>
    </div>
  );
}
