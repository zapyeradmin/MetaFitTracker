import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface MacronutrientData {
  protein: { grams: number; calories: number; percentage: number };
  carbs: { grams: number; calories: number; percentage: number };
  fats: { grams: number; calories: number; percentage: number };
}

interface MacroChartProps {
  macronutrients: MacronutrientData;
}

export default function MacroChart({ macronutrients }: MacroChartProps) {
  const data = [
    {
      name: 'Proteínas',
      value: macronutrients.protein.percentage,
      grams: macronutrients.protein.grams,
      calories: macronutrients.protein.calories,
      color: '#0066FF'
    },
    {
      name: 'Carboidratos',
      value: macronutrients.carbs.percentage,
      grams: macronutrients.carbs.grams,
      calories: macronutrients.carbs.calories,
      color: '#00D4AA'
    },
    {
      name: 'Gorduras',
      value: macronutrients.fats.percentage,
      grams: macronutrients.fats.grams,
      calories: macronutrients.fats.calories,
      color: '#FF6B35'
    }
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="glass-card p-3 rounded-lg border-white/10">
          <p className="text-white font-semibold">{data.name}</p>
          <p className="text-text-secondary text-sm">{data.value}% • {data.grams}g</p>
          <p className="text-text-secondary text-sm">{data.calories} kcal</p>
        </div>
      );
    }
    return null;
  };

  const CustomLegend = ({ payload }: any) => {
    return (
      <div className="flex justify-center space-x-6 mt-4">
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center space-x-2">
            <div 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-text-secondary text-sm">{entry.value}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={5}
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend content={<CustomLegend />} />
      </PieChart>
    </ResponsiveContainer>
  );
}
