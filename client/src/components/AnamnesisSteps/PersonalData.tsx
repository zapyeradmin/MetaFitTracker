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
    <div className="space-y-8">
      <div className="text-center">
        <p className="text-slate-300 text-lg">
          Vamos começar com suas informações básicas
        </p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="fullName" className="text-emerald-300 font-medium">
            Nome Completo
          </Label>
          <Input
            id="fullName"
            value={data.fullName}
            onChange={(e) => updateData({ fullName: e.target.value })}
            placeholder="Digite seu nome completo"
            className="glass-input bg-slate-800/50 border-emerald-400/30 text-white placeholder:text-slate-400 focus:border-emerald-400 focus:ring-emerald-400/20"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="birthDate" className="text-emerald-300 font-medium">
            Data de Nascimento
          </Label>
          <Input
            id="birthDate"
            type="date"
            value={data.birthDate}
            onChange={(e) => updateData({ birthDate: e.target.value })}
            className="glass-input bg-slate-800/50 border-emerald-400/30 text-white focus:border-emerald-400 focus:ring-emerald-400/20"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="height" className="text-emerald-300 font-medium">
            Altura (cm)
          </Label>
          <Input
            id="height"
            type="number"
            value={data.height || ""}
            onChange={(e) => updateData({ height: parseInt(e.target.value) || 0 })}
            placeholder="Ex: 175"
            min="100"
            max="250"
            className="glass-input bg-slate-800/50 border-emerald-400/30 text-white placeholder:text-slate-400 focus:border-emerald-400 focus:ring-emerald-400/20"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="gender" className="text-emerald-300 font-medium">
            Gênero
          </Label>
          <Select value={data.gender} onValueChange={(value) => updateData({ gender: value })}>
            <SelectTrigger className="glass-input bg-slate-800/50 border-emerald-400/30 text-white focus:border-emerald-400 focus:ring-emerald-400/20">
              <SelectValue placeholder="Selecione seu gênero" />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-emerald-400/30">
              <SelectItem value="masculino" className="text-white hover:bg-emerald-600/20 focus:bg-emerald-600/30 data-[state=checked]:bg-emerald-600/40">Masculino</SelectItem>
              <SelectItem value="feminino" className="text-white hover:bg-emerald-600/20 focus:bg-emerald-600/30 data-[state=checked]:bg-emerald-600/40">Feminino</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
