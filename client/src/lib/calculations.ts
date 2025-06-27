import type { UserProfile } from "@shared/schema";

export interface MetabolicCalculations {
  tmb: number;
  get: number;
  dailyCalories: number;
  waterIntake: number;
}

// Custom rounding function: only round up if decimal >= 0.5, otherwise truncate
function customRound(value: number): number {
  const decimal = value - Math.floor(value);
  if (decimal >= 0.5) {
    return Math.ceil(value);
  } else {
    return Math.floor(value);
  }
}

// Test function for custom rounding (can be removed after verification)
export function testCustomRounding() {
  console.log('Testing custom rounding:');
  console.log('2583.5 → ', customRound(2583.5)); // Should be 2584
  console.log('2785.4 → ', customRound(2785.4)); // Should be 2785
  console.log('1500.6 → ', customRound(1500.6)); // Should be 1501
  console.log('1500.3 → ', customRound(1500.3)); // Should be 1500
  console.log('1500.5 → ', customRound(1500.5)); // Should be 1501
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
      'moderado': 500,
      'agressivo': 650,
      'recomposicao': -150
    },
    'manutencao': {
      'manutencao': 0
    }
  };

  const adjustment = adjustments[objective]?.[intensity] || 0;
  return Math.round(get + adjustment);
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
    get: customRound(get),
    dailyCalories: Math.round(dailyCalories),
    waterIntake: Math.round(waterIntake)
  };
}

// Get default macronutrient percentages based on objective
export function getDefaultMacroPercentages(objective: string) {
  const defaults: Record<string, { protein: number; carbs: number; fats: number }> = {
    'emagrecimento': { protein: 30, carbs: 45, fats: 25 },
    'hipertrofia': { protein: 25, carbs: 50, fats: 25 },
    'manutencao': { protein: 25, carbs: 50, fats: 25 }
  };

  return defaults[objective] || defaults.manutencao;
}

// Validation function to ensure macros sum to exact daily calories
export function validateMacroCalculation(macros: MacronutrientData, expectedCalories: number): boolean {
  const totalCalories = macros.protein.calories + macros.carbs.calories + macros.fats.calories;
  return totalCalories === expectedCalories;
}

// Calculate macronutrients distribution with absolute precision
export function calculateMacronutrients(dailyCalories: number, profile: UserProfile): MacronutrientData {
  // Use custom macros if available, otherwise use defaults
  const macroPercentages = profile.customMacros || getDefaultMacroPercentages(profile.objective);

  // Step 1: Calculate target calories for each macro (preserve one decimal)
  const exactProteinCalories = (dailyCalories * macroPercentages.protein) / 100;
  const exactCarbsCalories = (dailyCalories * macroPercentages.carbs) / 100;
  const exactFatsCalories = (dailyCalories * macroPercentages.fats) / 100;

  // Step 2: Calculate precise grams (one decimal place for accuracy)
  const preciseProteinGrams = Math.round(exactProteinCalories / 4 * 10) / 10; // 4 kcal/g
  const preciseCarbsGrams = Math.round(exactCarbsCalories / 4 * 10) / 10; // 4 kcal/g
  const preciseFatsGrams = Math.round(exactFatsCalories / 9 * 10) / 10; // 9 kcal/g

  // Step 3: Calculate calories from the precise grams
  const calculatedProteinCalories = Math.round(preciseProteinGrams * 4);
  const calculatedFatsCalories = Math.round(preciseFatsGrams * 9);
  const calculatedCarbsCalories = dailyCalories - calculatedProteinCalories - calculatedFatsCalories;

  // Step 4: Recalculate carbs grams to match the remaining calories exactly
  const finalCarbsGrams = Math.round(calculatedCarbsCalories / 4 * 10) / 10;

  // Final validation: ensure total calories match exactly
  const totalCalories = calculatedProteinCalories + calculatedCarbsCalories + calculatedFatsCalories;
  
  if (totalCalories !== dailyCalories) {
    console.warn(`Calorie mismatch: ${totalCalories} vs ${dailyCalories}`);
  }

  return {
    protein: {
      grams: preciseProteinGrams,
      calories: calculatedProteinCalories,
      percentage: macroPercentages.protein
    },
    carbs: {
      grams: finalCarbsGrams,
      calories: calculatedCarbsCalories,
      percentage: macroPercentages.carbs
    },
    fats: {
      grams: preciseFatsGrams,
      calories: calculatedFatsCalories,
      percentage: macroPercentages.fats
    }
  };
}
