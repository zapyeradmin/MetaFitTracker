import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { AnamnesisData } from "@/types/user";

interface PersonalDataProps {
  data: AnamnesisData;
  updateData: (data: Partial<AnamnesisData>) => void;
}

export default function PersonalData({ data, updateData }: PersonalDataProps) {
  return (
    <div>
      <h2 className="text-2xl font-semibold font-[Poppins] mb-6">Dados Pessoais</h2>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="floating-label">
          <Input
            id="fullName"
            value={data.fullName}
            onChange={(e) => updateData({ fullName: e.target.value })}
            placeholder=" "
            className="bg-white/5 border-white/10 text-white focus:border-secondary"
          />
          <Label htmlFor="fullName" className="absolute left-4 top-4 transition-all duration-300 pointer-events-none text-text-secondary">
            Nome Completo
          </Label>
        </div>
        
        <div className="floating-label">
          <Input
            id="birthDate"
            type="date"
            value={data.birthDate}
            onChange={(e) => updateData({ birthDate: e.target.value })}
            className="bg-white/5 border-white/10 text-white focus:border-secondary"
          />
          <Label htmlFor="birthDate" className="absolute left-4 top-4 transition-all duration-300 pointer-events-none text-text-secondary">
            Data de Nascimento
          </Label>
        </div>
        
        <div className="floating-label">
          <Input
            id="height"
            type="number"
            value={data.height || ""}
            onChange={(e) => updateData({ height: parseInt(e.target.value) || 0 })}
            placeholder=" "
            min="100"
            max="250"
            className="bg-white/5 border-white/10 text-white focus:border-secondary"
          />
          <Label htmlFor="height" className="absolute left-4 top-4 transition-all duration-300 pointer-events-none text-text-secondary">
            Altura (cm)
          </Label>
        </div>
        
        <div>
          <Select value={data.gender} onValueChange={(value) => updateData({ gender: value })}>
            <SelectTrigger className="bg-white/5 border-white/10 text-white focus:border-secondary">
              <SelectValue placeholder="Selecione o sexo" />
            </SelectTrigger>
            <SelectContent className="bg-card-bg border-white/10">
              <SelectItem value="feminino">Feminino</SelectItem>
              <SelectItem value="masculino">Masculino</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
