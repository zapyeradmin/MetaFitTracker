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
    <div>
      <h2 className="text-2xl font-semibold font-[Poppins] mb-6">Selecione onde reside</h2>
      <div className="grid md:grid-cols-3 gap-6">
        <div>
          <Label htmlFor="country" className="text-sm font-medium mb-2 block">País</Label>
          <Select value={data.country} onValueChange={(value) => updateData({ country: value })}>
            <SelectTrigger className="bg-white/5 border-white/10 text-white focus:border-secondary">
              <SelectValue placeholder="Selecione o país" />
            </SelectTrigger>
            <SelectContent className="bg-card-bg border-white/10">
              <SelectItem value="brasil">Brasil</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div>
          <Label htmlFor="state" className="text-sm font-medium mb-2 block">Estado</Label>
          <Select value={data.state} onValueChange={handleStateChange}>
            <SelectTrigger className="bg-white/5 border-white/10 text-white focus:border-secondary">
              <SelectValue placeholder="Selecione o estado" />
            </SelectTrigger>
            <SelectContent className="bg-card-bg border-white/10 max-h-60">
              {brazilianStates.map((state) => (
                <SelectItem key={state.value} value={state.value}>
                  {state.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div>
          <Label htmlFor="city" className="text-sm font-medium mb-2 block">Cidade</Label>
          <Select 
            value={data.city} 
            onValueChange={(value) => updateData({ city: value })}
            disabled={!data.state}
          >
            <SelectTrigger className="bg-white/5 border-white/10 text-white focus:border-secondary">
              <SelectValue placeholder={data.state ? "Selecione a cidade" : "Selecione o estado primeiro"} />
            </SelectTrigger>
            <SelectContent className="bg-card-bg border-white/10 max-h-60">
              {availableCities.map((city) => (
                <SelectItem key={city} value={city}>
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
