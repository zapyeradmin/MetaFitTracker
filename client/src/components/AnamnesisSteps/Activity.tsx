import { Card, CardContent } from "@/components/ui/card";
import type { AnamnesisData } from "@/types/user";

interface ActivityProps {
  data: AnamnesisData;
  updateData: (data: Partial<AnamnesisData>) => void;
}

export default function Activity({ data, updateData }: ActivityProps) {
  const activities = [
    {
      factor: 1.2,
      title: "Sedentário",
      description: "Pouco ou nenhum exercício",
      caf: "CAF 1.2"
    },
    {
      factor: 1.375,
      title: "Levemente Ativo",
      description: "1-3 dias por semana",
      caf: "CAF 1.375"
    },
    {
      factor: 1.55,
      title: "Moderadamente Ativo",
      description: "3-5 dias por semana",
      caf: "CAF 1.55"
    },
    {
      factor: 1.725,
      title: "Muito Ativo",
      description: "6-7 dias por semana",
      caf: "CAF 1.725"
    },
    {
      factor: 1.9,
      title: "Extremamente Ativo",
      description: "2x por dia ou treinos intensos",
      caf: "CAF 1.9"
    }
  ];

  return (
    <div>
      <h2 className="text-2xl font-semibold font-[Poppins] mb-6">Nível de Atividade Física</h2>
      <div className="space-y-4">
        {activities.map((activity) => {
          const isSelected = data.activityFactor === activity.factor;
          
          return (
            <Card
              key={activity.factor}
              className={`cursor-pointer transition-all duration-300 hover:scale-[1.02] ${
                isSelected 
                  ? 'border-secondary bg-secondary/10 glass-card' 
                  : 'border-white/10 glass-card hover:border-secondary'
              }`}
              onClick={() => updateData({ activityFactor: activity.factor })}
            >
              <CardContent className="p-4 bg-[#062e30]">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{activity.title}</h3>
                    <p className="text-text-secondary text-sm">{activity.description}</p>
                  </div>
                  <div className="text-secondary font-semibold">{activity.caf}</div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
