import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import type { AnamnesisData } from "@/types/user";

interface LocationProps {
  data: AnamnesisData;
  updateData: (data: Partial<AnamnesisData>) => void;
}

export default function Location({ data, updateData }: LocationProps) {
  const states = [
    { value: "sp", label: "São Paulo" },
    { value: "rj", label: "Rio de Janeiro" },
    { value: "mg", label: "Minas Gerais" },
    { value: "rs", label: "Rio Grande do Sul" },
    { value: "pr", label: "Paraná" },
    { value: "sc", label: "Santa Catarina" }
  ];

  const cities = [
    { value: "sao-paulo", label: "São Paulo" },
    { value: "rio-de-janeiro", label: "Rio de Janeiro" },
    { value: "belo-horizonte", label: "Belo Horizonte" },
    { value: "porto-alegre", label: "Porto Alegre" },
    { value: "curitiba", label: "Curitiba" },
    { value: "florianopolis", label: "Florianópolis" }
  ];

  return (
    <div>
      <h2 className="text-2xl font-semibold font-[Poppins] mb-6">Localização</h2>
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
          <Select value={data.state} onValueChange={(value) => updateData({ state: value })}>
            <SelectTrigger className="bg-white/5 border-white/10 text-white focus:border-secondary">
              <SelectValue placeholder="Selecione o estado" />
            </SelectTrigger>
            <SelectContent className="bg-card-bg border-white/10">
              {states.map((state) => (
                <SelectItem key={state.value} value={state.value}>
                  {state.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div>
          <Label htmlFor="city" className="text-sm font-medium mb-2 block">Cidade</Label>
          <Select value={data.city} onValueChange={(value) => updateData({ city: value })}>
            <SelectTrigger className="bg-white/5 border-white/10 text-white focus:border-secondary">
              <SelectValue placeholder="Selecione a cidade" />
            </SelectTrigger>
            <SelectContent className="bg-card-bg border-white/10">
              {cities.map((city) => (
                <SelectItem key={city.value} value={city.value}>
                  {city.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
