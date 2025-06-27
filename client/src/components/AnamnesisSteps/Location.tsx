import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { brazilianStates, getCitiesByState } from "@/data/brazilian-locations";
import type { AnamnesisData } from "@/types/user";

interface LocationProps {
  data: AnamnesisData;
  updateData: (data: Partial<AnamnesisData>) => void;
}

export default function Location({ data, updateData }: LocationProps) {
  const handleStateChange = (stateCode: string) => {
    updateData({ state: stateCode, city: "" }); // Reset city when state changes
  };

  const availableCities = data.state ? getCitiesByState(data.state) : [];

  return (
    <div className="space-y-8">
      <div className="text-center">
        <p className="text-emerald-300 text-xl font-medium mb-2">
          Selecione onde reside
        </p>
        <p className="text-slate-400 text-sm">
          Informe sua localização para personalizar melhor sua experiência
        </p>
      </div>
      
      <div className="grid md:grid-cols-3 gap-6">
        <div className="space-y-2">
          <Label htmlFor="country" className="text-emerald-300 font-medium">País</Label>
          <Select value={data.country} onValueChange={(value) => updateData({ country: value })}>
            <SelectTrigger className="glass-input bg-slate-800/50 border-emerald-400/30 text-white focus:border-emerald-400 focus:ring-emerald-400/20">
              <SelectValue placeholder="Selecione o país" />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-emerald-400/30">
              <SelectItem value="brasil" className="text-white hover:bg-emerald-600/20 focus:bg-emerald-600/30 data-[state=checked]:bg-emerald-600/40">Brasil</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="state" className="text-emerald-300 font-medium">Estado</Label>
          <Select value={data.state} onValueChange={handleStateChange}>
            <SelectTrigger className="glass-input bg-slate-800/50 border-emerald-400/30 text-white focus:border-emerald-400 focus:ring-emerald-400/20">
              <SelectValue placeholder="Selecione o estado" />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-emerald-400/30 max-h-60">
              {brazilianStates.map((state) => (
                <SelectItem 
                  key={state.value} 
                  value={state.value}
                  className="text-white hover:bg-emerald-600/20 focus:bg-emerald-600/30 data-[state=checked]:bg-emerald-600/40"
                >
                  {state.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="city" className="text-emerald-300 font-medium">Cidade</Label>
          <Select 
            value={data.city} 
            onValueChange={(value) => updateData({ city: value })}
            disabled={!data.state}
          >
            <SelectTrigger className="glass-input bg-slate-800/50 border-emerald-400/30 text-white focus:border-emerald-400 focus:ring-emerald-400/20 disabled:opacity-50">
              <SelectValue placeholder={data.state ? "Selecione a cidade" : "Selecione o estado primeiro"} />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-emerald-400/30 max-h-60">
              {availableCities.map((city) => (
                <SelectItem 
                  key={city} 
                  value={city}
                  className="text-white hover:bg-emerald-600/20 focus:bg-emerald-600/30 data-[state=checked]:bg-emerald-600/40"
                >
                  {city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
