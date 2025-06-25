import type { UserProfile } from "@shared/schema";

export interface MetabolicCalculations {
  tmb: number;
  get: number;
  dailyCalories: number;
  waterIntake: number;
}

export interface MacronutrientData {
  protein: { grams: number; calories: number; percentage: number };
  carbs: { grams: number; calories: number; percentage: number };
  fats: { grams: number; calories: number; percentage: number };
}

// Calculate TMB using Mifflin-St Jeor equation
export function calculateTMB(weight: number, height: number, age: number, gender: string): number {
  if (gender === 'masculino') {
    return 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    return 10 * weight + 6.25 * height - 5 * age - 161;
  }
}

// Calculate GET (Total Energy Expenditure)
export function calculateGET(tmb: number, activityFactor: number): number {
  return tmb * activityFactor;
}

// Calculate daily caloric goal based on objective and intensity
export function calculateDailyCalories(get: number, objective: string, intensity: string): number {
  const adjustments: Record<string, Record<string, number>> = {
    'emagrecimento': {
      'leve': -400,
      'moderado': -600,
      'agressivo': -900
    },
    'hipertrofia': {
      'leve': 300,
      'agressivo': 650,
      'recomposicao': -150
    },
    'manutencao': {
      'manutencao': 0
    }
  };

  const adjustment = adjustments[objective]?.[intensity] || 0;
  return get + adjustment;
}

// Calculate water intake (50ml per kg of body weight)
export function calculateWaterIntake(weight: number): number {
  return weight * 50;
}

// Complete metabolic calculations
// Calculate precise age from birth date
export function calculateAge(birthDate: string): number {
  const birth = new Date(birthDate);
  const today = new Date();
  
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  // If birthday hasn't occurred this year yet, subtract 1
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
}

export function calculateMetabolics(profile: UserProfile, age: number): MetabolicCalculations {
  const tmb = calculateTMB(profile.currentWeight, profile.height, age, profile.gender);
  const get = calculateGET(tmb, profile.activityFactor);
  const dailyCalories = calculateDailyCalories(get, profile.objective, profile.intensity);
  const waterIntake = calculateWaterIntake(profile.currentWeight);

  return {
    tmb: Math.round(tmb),
    get: Math.round(get),
    dailyCalories: Math.round(dailyCalories),
    waterIntake: Math.round(waterIntake)
  };
}

// Get default macronutrient percentages based on objective
export function getDefaultMacroPercentages(objective: string) {
  const defaults: Record<string, { protein: number; carbs: number; fats: number }> = {
    'emagrecimento': { protein: 30, carbs: 45, fats: 25 },
    'hipertrofia': { protein: 27, carbs: 50, fats: 23 },
    'manutencao': { protein: 25, carbs: 50, fats: 25 }
  };

  return defaults[objective] || defaults.manutencao;
}

// Calculate macronutrients distribution
export function calculateMacronutrients(dailyCalories: number, profile: UserProfile): MacronutrientData {
  // Use custom macros if available, otherwise use defaults
  const macroPercentages = profile.customMacros || getDefaultMacroPercentages(profile.objective);

  const proteinCalories = dailyCalories * (macroPercentages.protein / 100);
  const carbsCalories = dailyCalories * (macroPercentages.carbs / 100);
  const fatsCalories = dailyCalories * (macroPercentages.fats / 100);

  const proteinGrams = proteinCalories / 4; // 4 kcal per gram
  const carbsGrams = carbsCalories / 4; // 4 kcal per gram
  const fatsGrams = fatsCalories / 9; // 9 kcal per gram

  return {
    protein: {
      grams: Math.round(proteinGrams),
      calories: Math.round(proteinCalories),
      percentage: macroPercentages.protein
    },
    carbs: {
      grams: Math.round(carbsGrams),
      calories: Math.round(carbsCalories),
      percentage: macroPercentages.carbs
    },
    fats: {
      grams: Math.round(fatsGrams),
      calories: Math.round(fatsCalories),
      percentage: macroPercentages.fats
    }
  };
}
