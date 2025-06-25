import { Card, CardContent } from "@/components/ui/card";
import { Weight, Dumbbell, Scale } from "lucide-react";
import type { AnamnesisData } from "@/types/user";

interface ObjectivesProps {
  data: AnamnesisData;
  updateData: (data: Partial<AnamnesisData>) => void;
}

export default function Objectives({ data, updateData }: ObjectivesProps) {
  const objectives = [
    {
      value: "emagrecimento",
      title: "Emagrecimento",
      description: "Perder peso de forma saudável",
      icon: Weight,
      color: "text-accent",
      bgColor: "bg-accent/20"
    },
    {
      value: "hipertrofia",
      title: "Hipertrofia",
      description: "Ganhar massa muscular",
      icon: Dumbbell,
      color: "text-primary",
      bgColor: "bg-primary/20"
    },
    {
      value: "manutencao",
      title: "Manutenção",
      description: "Manter peso atual",
      icon: Scale,
      color: "text-secondary",
      bgColor: "bg-secondary/20"
    }
  ];

  return (
    <div>
      <h2 className="text-2xl font-semibold font-[Poppins] mb-6">Qual seu objetivo principal?</h2>
      <div className="grid md:grid-cols-3 gap-4">
        {objectives.map((objective) => {
          const Icon = objective.icon;
          const isSelected = data.objective === objective.value;
          
          return (
            <Card
              key={objective.value}
              className={`cursor-pointer transition-all duration-300 hover:scale-105 ${
                isSelected 
                  ? 'border-secondary bg-secondary/10 glass-card' 
                  : 'border-white/10 glass-card hover:border-secondary'
              }`}
              onClick={() => updateData({ objective: objective.value })}
            >
              <CardContent className="p-6">
                <div className={`w-12 h-12 ${objective.bgColor} rounded-lg flex items-center justify-center mb-4 mx-auto`}>
                  <Icon className={`${objective.color} text-xl`} />
                </div>
                <h3 className="font-semibold text-center mb-2">{objective.title}</h3>
                <p className="text-text-secondary text-sm text-center">{objective.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
