import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ProgressChartProps {
  currentWeight: number;
  goalWeight: number;
}

export default function ProgressChart({ currentWeight, goalWeight }: ProgressChartProps) {
  // Generate mock progress data for demonstration
  const generateProgressData = () => {
    const data = [];
    const weightDifference = currentWeight - goalWeight;
    const weeksToGoal = 12; // Assume 12 weeks to reach goal
    
    for (let week = 0; week <= weeksToGoal; week++) {
      const progressRatio = week / weeksToGoal;
      // Add some realistic variation to the weight loss/gain
      const baseProgress = currentWeight - (weightDifference * progressRatio);
      const variation = (Math.random() - 0.5) * 0.5; // Random variation of ±0.25kg
      const weight = Math.max(0, baseProgress + variation);
      
      data.push({
        week: `Sem ${week}`,
        weight: Number(weight.toFixed(1)),
        target: week === 0 ? currentWeight : goalWeight
      });
    }
    
    return data;
  };

  const data = generateProgressData();

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-card p-3 rounded-lg border-white/10">
          <p className="text-white font-semibold">{label}</p>
          <p className="text-secondary text-sm">
            Peso: {payload[0].value}kg
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
        <XAxis 
          dataKey="week" 
          stroke="#AAAAAA"
          fontSize={12}
        />
        <YAxis 
          stroke="#AAAAAA"
          fontSize={12}
          domain={['dataMin - 2', 'dataMax + 2']}
        />
        <Tooltip content={<CustomTooltip />} />
        <Line 
          type="monotone" 
          dataKey="weight" 
          stroke="#00D4AA" 
          strokeWidth={3}
          dot={{ fill: '#00D4AA', strokeWidth: 2, stroke: '#FFFFFF', r: 4 }}
          activeDot={{ r: 6, stroke: '#00D4AA', strokeWidth: 2 }}
        />
        <Line 
          type="monotone" 
          dataKey="target" 
          stroke="#FF6B35" 
          strokeWidth={2}
          strokeDasharray="5 5"
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
