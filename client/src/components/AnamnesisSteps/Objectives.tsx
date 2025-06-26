import { Card, CardContent } from "@/components/ui/card";
import type { AnamnesisData } from "@/types/user";

// Custom SVG Icons based on the provided designs
const EmagrecimentoIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
    <path d="M12 2C8.5 2 5.5 4.5 5 8C4.5 11.5 6.5 15 10 16.5L12 22L14 16.5C17.5 15 19.5 11.5 19 8C18.5 4.5 15.5 2 12 2ZM12 14C10.3 14 9 12.7 9 11C9 9.3 10.3 8 12 8C13.7 8 15 9.3 15 11C15 12.7 13.7 14 12 14Z"/>
    <path d="M12 9.5C11.2 9.5 10.5 10.2 10.5 11C10.5 11.8 11.2 12.5 12 12.5C12.8 12.5 13.5 11.8 13.5 11C13.5 10.2 12.8 9.5 12 9.5Z"/>
  </svg>
);

const HipertrofiaIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
    <path d="M4 7V17H6V13H8V17H10V7H8V11H6V7H4Z"/>
    <path d="M14 7V17H16V13H18V17H20V7H18V11H16V7H14Z"/>
    <rect x="2" y="5" width="2" height="2" rx="1"/>
    <rect x="2" y="17" width="2" height="2" rx="1"/>
    <rect x="20" y="5" width="2" height="2" rx="1"/>
    <rect x="20" y="17" width="2" height="2" rx="1"/>
    <rect x="10" y="9" width="4" height="6" rx="1"/>
  </svg>
);

const ManutencaoIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
    <path d="M12 2L15.09 8.26L22 9L17 14L18.18 21L12 17.77L5.82 21L7 14L2 9L8.91 8.26L12 2Z"/>
    <circle cx="12" cy="12" r="3"/>
    <path d="M12 8.5C10.1 8.5 8.5 10.1 8.5 12C8.5 13.9 10.1 15.5 12 15.5C13.9 15.5 15.5 13.9 15.5 12C15.5 10.1 13.9 8.5 12 8.5Z"/>
  </svg>
);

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
      icon: EmagrecimentoIcon,
      gradient: "from-emerald-400 to-teal-500",
      bgPattern: "bg-gradient-to-br from-emerald-950/40 to-teal-950/40"
    },
    {
      value: "hipertrofia",
      title: "Hipertrofia",
      description: "Ganhar massa muscular magra",
      icon: HipertrofiaIcon,
      gradient: "from-emerald-500 to-green-500",
      bgPattern: "bg-gradient-to-br from-emerald-950/40 to-green-950/40"
    },
    {
      value: "manutencao",
      title: "Manutenção",
      description: "Manter peso e composição corporal",
      icon: ManutencaoIcon,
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
          const IconComponent = objective.icon;
          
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
                    <div className="w-full h-full text-white">
                      <IconComponent />
                    </div>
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
