import { Card, CardContent } from "@/components/ui/card";
import type { AnamnesisData } from "@/types/user";
import emagrecimentoIcon from "@assets/emagrecimento_1750982157790.png";
import hipertrofiaIcon from "@assets/hipertofia_1750982157790.png";
import manutencaoIcon from "@assets/manutencao_1750982157789.png";

interface ObjectivesProps {
  data: AnamnesisData;
  updateData: (data: Partial<AnamnesisData>) => void;
}

export default function Objectives({ data, updateData }: ObjectivesProps) {
  const objectives = [
    {
      value: "emagrecimento",
      title: "Emagrecimento",
      description: "Perder peso de forma saudável e sustentável",
      icon: emagrecimentoIcon,
      gradient: "from-emerald-400 to-teal-500",
      bgPattern: "bg-gradient-to-br from-emerald-950/40 to-teal-950/40"
    },
    {
      value: "hipertrofia",
      title: "Hipertrofia",
      description: "Ganhar massa muscular magra",
      icon: hipertrofiaIcon,
      gradient: "from-emerald-500 to-green-500",
      bgPattern: "bg-gradient-to-br from-emerald-950/40 to-green-950/40"
    },
    {
      value: "manutencao",
      title: "Manutenção",
      description: "Manter peso e composição corporal",
      icon: manutencaoIcon,
      gradient: "from-teal-400 to-emerald-500",
      bgPattern: "bg-gradient-to-br from-teal-950/40 to-emerald-950/40"
    }
  ];

  return (
    <div className="space-y-8">
      <div className="text-center">
        <p className="text-emerald-300 text-xl font-medium mb-2">
          Qual é o seu objetivo principal?
        </p>
        <p className="text-slate-400 text-sm">
          Escolha o objetivo que melhor se adequa ao seu estilo de vida
        </p>
      </div>
      
      <div className="grid md:grid-cols-3 gap-6">
        {objectives.map((objective) => {
          const isSelected = data.objective === objective.value;
          
          return (
            <Card
              key={objective.value}
              className={`group cursor-pointer transition-all duration-500 hover:scale-[1.02] glass-card overflow-hidden relative ${
                isSelected 
                  ? 'border-emerald-400/60 bg-emerald-900/30 ring-2 ring-emerald-400/40 shadow-lg shadow-emerald-500/20' 
                  : 'border-slate-600/40 hover:border-emerald-400/50 hover:bg-emerald-900/20 hover:shadow-lg hover:shadow-emerald-500/10'
              }`}
              onClick={() => updateData({ objective: objective.value })}
            >
              <CardContent className="p-0">
                {/* Background Pattern */}
                <div className={`absolute inset-0 ${objective.bgPattern} opacity-20`}></div>
                
                {/* Content */}
                <div className="relative p-8 text-center">
                  {/* Icon Container */}
                  <div className={`w-20 h-20 mx-auto mb-6 rounded-3xl bg-gradient-to-br ${objective.gradient} p-4 shadow-lg transform transition-transform duration-300 ${isSelected ? 'scale-110' : 'group-hover:scale-105'}`}>
                    <img 
                      src={objective.icon} 
                      alt={objective.title}
                      className="w-full h-full object-contain filter brightness-0 invert"
                    />
                  </div>
                  
                  {/* Title */}
                  <h3 className="font-bold text-white text-xl mb-3 tracking-wide">
                    {objective.title}
                  </h3>
                  
                  {/* Description */}
                  <p className="text-slate-300 text-sm leading-relaxed mb-4">
                    {objective.description}
                  </p>
                  
                  {/* Selection Indicator */}
                  {isSelected && (
                    <div className="flex items-center justify-center space-x-2 mt-4">
                      <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                      <div className="text-emerald-400 text-xs font-semibold tracking-wider uppercase">
                        Selecionado
                      </div>
                      <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                    </div>
                  )}
                  
                  {/* Hover Glow Effect */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${objective.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300 rounded-lg`}></div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
