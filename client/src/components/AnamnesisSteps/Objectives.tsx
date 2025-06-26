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
      gradient: "from-red-500 to-orange-500"
    },
    {
      value: "hipertrofia",
      title: "Hipertrofia",
      description: "Ganhar massa muscular",
      icon: Dumbbell,
      gradient: "from-emerald-500 to-teal-500"
    },
    {
      value: "manutencao",
      title: "Manutenção",
      description: "Manter peso atual",
      icon: Scale,
      gradient: "from-blue-500 to-cyan-500"
    }
  ];

  return (
    <div className="space-y-8">
      <div className="text-center">
        <p className="text-slate-300 text-lg">
          Qual é o seu objetivo principal?
        </p>
      </div>
      
      <div className="grid md:grid-cols-3 gap-6">
        {objectives.map((objective) => {
          const Icon = objective.icon;
          const isSelected = data.objective === objective.value;
          
          return (
            <Card
              key={objective.value}
              className={`cursor-pointer transition-all duration-300 hover:scale-105 glass-card ${
                isSelected 
                  ? 'border-emerald-400/50 bg-emerald-900/20 ring-2 ring-emerald-400/30' 
                  : 'border-slate-600/50 hover:border-emerald-400/30 hover:bg-emerald-900/10'
              }`}
              onClick={() => updateData({ objective: objective.value })}
            >
              <CardContent className="p-6 text-center">
                <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${objective.gradient} flex items-center justify-center`}>
                  <Icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-semibold text-white text-lg mb-2">{objective.title}</h3>
                <p className="text-slate-300 text-sm">{objective.description}</p>
                {isSelected && (
                  <div className="mt-4 w-2 h-2 bg-emerald-400 rounded-full mx-auto"></div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
