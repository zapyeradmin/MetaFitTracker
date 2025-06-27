import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Phone, Utensils, AlertTriangle, Heart, X } from "lucide-react";
import type { AnamnesisData } from "@/types/user";

interface ComplementaryDataProps {
  data: AnamnesisData;
  updateData: (data: Partial<AnamnesisData>) => void;
}

export default function ComplementaryData({ data, updateData }: ComplementaryDataProps) {
  return (
    <div className="space-y-6">
      <div className="text-center space-y-2 mb-8">
        <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center mb-4">
          <Heart className="h-8 w-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-white">Informações Complementares</h2>
        <p className="text-emerald-200">Dados adicionais para personalizar melhor sua experiência</p>
      </div>

      <div className="space-y-6">
        {/* Telefone/WhatsApp */}
        <div className="space-y-2">
          <Label className="text-emerald-200 font-medium flex items-center gap-2">
            <Phone className="h-4 w-4" />
            Telefone/WhatsApp
          </Label>
          <Input
            type="tel"
            placeholder="(11) 99999-9999"
            value={data.phone || ""}
            onChange={(e) => updateData({ phone: e.target.value })}
            className="bg-white/5 border-emerald-400/30 text-white placeholder:text-gray-400 focus:border-emerald-400/50 focus:bg-white/10 transition-all duration-300"
          />
        </div>

        {/* Número de Refeições */}
        <div className="space-y-2">
          <Label className="text-emerald-200 font-medium flex items-center gap-2">
            <Utensils className="h-4 w-4" />
            Quantas refeições faz no dia?
          </Label>
          <Select 
            value={data.mealsPerDay?.toString() || ""} 
            onValueChange={(value) => updateData({ mealsPerDay: parseInt(value) })}
          >
            <SelectTrigger className="bg-white/5 border-emerald-400/30 text-white focus:border-emerald-400/50 focus:bg-white/10 transition-all duration-300">
              <SelectValue placeholder="Selecione o número de refeições" />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-emerald-400/30">
              <SelectItem value="2" className="text-white hover:bg-emerald-600/30 focus:bg-emerald-600/30 data-[highlighted]:bg-emerald-600/30 data-[state=checked]:bg-emerald-600 data-[state=checked]:text-white">2 refeições</SelectItem>
              <SelectItem value="3" className="text-white hover:bg-emerald-600/30 focus:bg-emerald-600/30 data-[highlighted]:bg-emerald-600/30 data-[state=checked]:bg-emerald-600 data-[state=checked]:text-white">3 refeições</SelectItem>
              <SelectItem value="4" className="text-white hover:bg-emerald-600/30 focus:bg-emerald-600/30 data-[highlighted]:bg-emerald-600/30 data-[state=checked]:bg-emerald-600 data-[state=checked]:text-white">4 refeições</SelectItem>
              <SelectItem value="5" className="text-white hover:bg-emerald-600/30 focus:bg-emerald-600/30 data-[highlighted]:bg-emerald-600/30 data-[state=checked]:bg-emerald-600 data-[state=checked]:text-white">5 refeições</SelectItem>
              <SelectItem value="6" className="text-white hover:bg-emerald-600/30 focus:bg-emerald-600/30 data-[highlighted]:bg-emerald-600/30 data-[state=checked]:bg-emerald-600 data-[state=checked]:text-white">6 refeições</SelectItem>
              <SelectItem value="7" className="text-white hover:bg-emerald-600/30 focus:bg-emerald-600/30 data-[highlighted]:bg-emerald-600/30 data-[state=checked]:bg-emerald-600 data-[state=checked]:text-white">7 ou mais refeições</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Restrições Alimentares */}
        <div className="space-y-2">
          <Label className="text-emerald-200 font-medium flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            Possui alguma restrição alimentar?
          </Label>
          <Textarea
            placeholder="Ex: Vegetariano, vegano, sem glúten, sem lactose, etc."
            value={data.dietaryRestrictions || ""}
            onChange={(e) => updateData({ dietaryRestrictions: e.target.value })}
            className="bg-white/5 border-emerald-400/30 text-white placeholder:text-gray-400 focus:border-emerald-400/50 focus:bg-white/10 transition-all duration-300 min-h-[80px]"
          />
        </div>

        {/* Alergias */}
        <div className="space-y-2">
          <Label className="text-emerald-200 font-medium flex items-center gap-2">
            <X className="h-4 w-4" />
            Possui alguma alergia?
          </Label>
          <Textarea
            placeholder="Ex: Amendoim, frutos do mar, leite, ovos, etc."
            value={data.allergies || ""}
            onChange={(e) => updateData({ allergies: e.target.value })}
            className="bg-white/5 border-emerald-400/30 text-white placeholder:text-gray-400 focus:border-emerald-400/50 focus:bg-white/10 transition-all duration-300 min-h-[80px]"
          />
        </div>

        {/* Aversões Alimentares */}
        <div className="space-y-2">
          <Label className="text-emerald-200 font-medium">
            Possui alguma aversão a algum tipo de alimento?
          </Label>
          <Textarea
            placeholder="Ex: Não gosta de brócolis, peixe, etc."
            value={data.foodAversions || ""}
            onChange={(e) => updateData({ foodAversions: e.target.value })}
            className="bg-white/5 border-emerald-400/30 text-white placeholder:text-gray-400 focus:border-emerald-400/50 focus:bg-white/10 transition-all duration-300 min-h-[80px]"
          />
        </div>

        {/* Patologias */}
        <div className="space-y-2">
          <Label className="text-emerald-200 font-medium flex items-center gap-2">
            <Heart className="h-4 w-4" />
            Possui alguma patologia?
          </Label>
          <Textarea
            placeholder="Ex: Diabetes, hipertensão, hipotireoidismo, etc."
            value={data.medicalConditions || ""}
            onChange={(e) => updateData({ medicalConditions: e.target.value })}
            className="bg-white/5 border-emerald-400/30 text-white placeholder:text-gray-400 focus:border-emerald-400/50 focus:bg-white/10 transition-all duration-300 min-h-[80px]"
          />
        </div>
      </div>
    </div>
  );
}