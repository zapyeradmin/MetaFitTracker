import { Card, CardContent } from "@/components/ui/card";
import type { AnamnesisData } from "@/types/user";

interface IntensityProps {
  data: AnamnesisData;
  updateData: (data: Partial<AnamnesisData>) => void;
}

export default function Intensity({ data, updateData }: IntensityProps) {
  const getIntensityOptions = () => {
    switch (data.objective) {
      case 'emagrecimento':
        return [
          { value: 'leve', title: 'Leve/Sustentável', description: 'Déficit de 400 kcal/dia', calories: '-400 kcal' },
          { value: 'moderado', title: 'Moderado', description: 'Déficit de 600 kcal/dia', calories: '-600 kcal' },
          { value: 'agressivo', title: 'Agressivo/Curto Prazo', description: 'Déficit de 900 kcal/dia', calories: '-900 kcal' }
        ];
      case 'hipertrofia':
        return [
          { value: 'leve', title: 'Hipertrofia Leve e Limpa', description: 'Recomendada', calories: '+300 kcal' },
          { value: 'agressivo', title: 'Hipertrofia Agressiva', description: 'Bulking sujo', calories: '+650 kcal' },
          { value: 'recomposicao', title: 'Recomposição Corporal', description: 'Avançado', calories: '-150 kcal' }
        ];
      case 'manutencao':
        return [
          { value: 'manutencao', title: 'Manutenção', description: 'Manter peso atual', calories: '0 kcal' }
        ];
      default:
        return [];
    }
  };

  const options = getIntensityOptions();

  return (
    <div>
      <h2 className="text-2xl font-semibold font-[Poppins] mb-6">Intensidade do seu objetivo</h2>
      <div className="space-y-4">
        {options.map((option) => {
          const isSelected = data.intensity === option.value;
          
          return (
            <Card
              key={option.value}
              className={`cursor-pointer transition-all duration-300 hover:scale-[1.02] ${
                isSelected 
                  ? 'border-secondary bg-secondary/10 glass-card' 
                  : 'border-white/10 glass-card hover:border-secondary'
              }`}
              onClick={() => updateData({ intensity: option.value })}
            >
              <CardContent className="p-4 bg-[#052c2f]">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{option.title}</h3>
                    <p className="text-text-secondary text-sm">{option.description}</p>
                  </div>
                  <div className="text-secondary font-semibold">{option.calories}</div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
