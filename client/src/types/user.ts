export interface AnamnesisData {
  fullName: string;
  birthDate: string;
  height: number;
  gender: string;
  currentWeight: number;
  goalWeight: number;
  objective: string;
  intensity: string;
  activityFactor: number;
  country: string;
  state: string;
  city: string;
  phone?: string;
  mealsPerDay?: number;
  dietaryRestrictions?: string;
  allergies?: string;
  foodAversions?: string;
  medicalConditions?: string;
}

export interface UserData {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  profileImageUrl?: string;
  role?: string;
}
