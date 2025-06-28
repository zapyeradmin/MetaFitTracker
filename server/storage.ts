import {
  users,
  userProfiles,
  anamnesis,
  notifications,
  reminderSettings,
  foods,
  savedMealPlans,
  type User,
  type InsertUser,
  type UserProfile,
  type InsertUserProfile,
  type Anamnesis,
  type InsertAnamnesis,
  type Notification,
  type InsertNotification,
  type ReminderSettings,
  type InsertReminderSettings,
  type Food,
  type InsertFood,
  type SavedMealPlan,
  type InsertSavedMealPlan,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations for custom authentication
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: Omit<InsertUser, 'id'>): Promise<User>;
  updateUserProfileImage(userId: string, imageUrl: string): Promise<User | undefined>;
  
  // Admin operations
  getAllUsers(): Promise<User[]>;
  updateUserRole(userId: string, role: string): Promise<User | undefined>;
  getSystemStats(): Promise<{
    totalUsers: number;
    totalProfiles: number;
    usersByRole: Record<string, number>;
    profileCompletionRate: string;
  }>;
  
  // User profile operations
  getUserProfile(userId: string): Promise<UserProfile | undefined>;
  createUserProfile(profile: InsertUserProfile): Promise<UserProfile>;
  updateUserProfile(userId: string, profile: Partial<InsertUserProfile>): Promise<UserProfile>;
  syncAnamnesisToProfile(userId: string, anamnesisData: Anamnesis): Promise<UserProfile>;
  
  // Anamnesis operations
  getUserAnamneses(userId: string): Promise<Anamnesis[]>;
  getActiveAnamnesis(userId: string): Promise<Anamnesis | undefined>;
  createAnamnesis(anamnesis: InsertAnamnesis): Promise<Anamnesis>;
  setActiveAnamnesis(userId: string, anamnesisId: string): Promise<void>;
  updateActiveAnamnesisCustomMacros(userId: string, customMacros: any): Promise<Anamnesis | undefined>;
  
  // Notification operations
  getUserNotifications(userId: string): Promise<Notification[]>;
  getUnreadNotifications(userId: string): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationAsRead(notificationId: string): Promise<void>;
  deleteNotification(notificationId: string): Promise<void>;
  
  // Reminder settings operations
  getUserReminderSettings(userId: string): Promise<ReminderSettings[]>;
  createReminderSettings(settings: InsertReminderSettings): Promise<ReminderSettings>;
  updateReminderSettings(settingsId: string, settings: Partial<InsertReminderSettings>): Promise<ReminderSettings | undefined>;
  deleteReminderSettings(settingsId: string): Promise<void>;
  
  // Food operations  
  getAllFoods(): Promise<Food[]>;
  getFoodById(id: number): Promise<Food | undefined>;
  searchFoods(query: string): Promise<Food[]>;
  getFoodsByCategory(category: string): Promise<Food[]>;
  createFood(food: InsertFood): Promise<Food>;
  updateFood(id: number, food: Partial<InsertFood>): Promise<Food | undefined>;
  deleteFood(id: number): Promise<void>;
  getEquivalentFoods(foodId: number, quantity: number): Promise<Array<{
    food: Food;
    calculatedPortion: number;
    score: number;
    nutritionalComparison: {
      calories: { original: number; equivalent: number; diff: number };
      proteins: { original: number; equivalent: number; diff: number };
      carbohydrates: { original: number; equivalent: number; diff: number };
      fats: { original: number; equivalent: number; diff: number };
    };
  }>>;
  
  // Saved meal plans operations
  getUserSavedMealPlans(userId: string): Promise<SavedMealPlan[]>;
  getSavedMealPlanById(id: number): Promise<SavedMealPlan | undefined>;
  createSavedMealPlan(plan: InsertSavedMealPlan): Promise<SavedMealPlan>;
  updateSavedMealPlan(id: number, plan: Partial<InsertSavedMealPlan>): Promise<SavedMealPlan | undefined>;
  deleteSavedMealPlan(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations for custom authentication
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: Omit<InsertUser, 'id'>): Promise<User> {
    const id = crypto.randomUUID();
    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        id,
      })
      .returning();
    return user;
  }

  // Admin operations
  async getAllUsers(): Promise<User[]> {
    const allUsers = await db.select().from(users);
    return allUsers;
  }

  async updateUserRole(userId: string, role: string): Promise<User | undefined> {
    const [updatedUser] = await db
      .update(users)
      .set({ role, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return updatedUser;
  }

  async updateUserProfileImage(userId: string, imageUrl: string): Promise<User | undefined> {
    const [updatedUser] = await db
      .update(users)
      .set({ profileImageUrl: imageUrl, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return updatedUser;
  }

  async getSystemStats(): Promise<any> {
    const totalUsers = await db.select().from(users);
    const totalProfiles = await db.select().from(userProfiles);
    
    const usersByRole = totalUsers.reduce((acc, user) => {
      acc[user.role] = (acc[user.role] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      totalUsers: totalUsers.length,
      totalProfiles: totalProfiles.length,
      usersByRole,
      profileCompletionRate: totalProfiles.length > 0 ? ((totalProfiles.length / totalUsers.length) * 100).toFixed(2) : 0,
    };
  }

  // User profile operations
  async getUserProfile(userId: string): Promise<UserProfile | undefined> {
    const [profile] = await db
      .select()
      .from(userProfiles)
      .where(eq(userProfiles.userId, userId));
    return profile;
  }

  async createUserProfile(profile: InsertUserProfile): Promise<UserProfile> {
    const [newProfile] = await db
      .insert(userProfiles)
      .values({
        ...profile,
        id: crypto.randomUUID(),
      })
      .returning();
    return newProfile;
  }

  async updateUserProfile(userId: string, profileData: Partial<InsertUserProfile>): Promise<UserProfile> {
    const [updatedProfile] = await db
      .update(userProfiles)
      .set({
        ...profileData,
        updatedAt: new Date(),
      })
      .where(eq(userProfiles.userId, userId))
      .returning();
    return updatedProfile;
  }

  async syncAnamnesisToProfile(userId: string, anamnesisData: Anamnesis): Promise<UserProfile> {
    // Check if profile exists
    const existingProfile = await this.getUserProfile(userId);
    
    const profileData = {
      userId,
      fullName: anamnesisData.fullName,
      birthDate: anamnesisData.birthDate,
      height: parseInt(anamnesisData.height.toString()),
      gender: anamnesisData.gender,
      currentWeight: anamnesisData.currentWeight,
      goalWeight: anamnesisData.goalWeight,
      objective: anamnesisData.objective,
      intensity: anamnesisData.intensity,
      activityFactor: anamnesisData.activityFactor,
      country: anamnesisData.country,
      state: anamnesisData.state,
      city: anamnesisData.city,
      phone: anamnesisData.phone,
      mealsPerDay: anamnesisData.mealsPerDay,
      dietaryRestrictions: anamnesisData.dietaryRestrictions,
      allergies: anamnesisData.allergies,
      foodAversions: anamnesisData.foodAversions,
      medicalConditions: anamnesisData.medicalConditions,
    };

    if (existingProfile) {
      // Update existing profile
      return await this.updateUserProfile(userId, profileData);
    } else {
      // Create new profile
      return await this.createUserProfile(profileData);
    }
  }

  // Anamnesis operations
  async getUserAnamneses(userId: string): Promise<Anamnesis[]> {
    const anamneses = await db
      .select()
      .from(anamnesis)
      .where(eq(anamnesis.userId, userId))
      .orderBy(desc(anamnesis.createdAt));
    return anamneses;
  }

  async getActiveAnamnesis(userId: string): Promise<Anamnesis | undefined> {
    const [activeAnamnesis] = await db
      .select()
      .from(anamnesis)
      .where(and(
        eq(anamnesis.userId, userId),
        eq(anamnesis.isActive, true)
      ));
    return activeAnamnesis;
  }

  async createAnamnesis(anamnesisData: InsertAnamnesis): Promise<Anamnesis> {
    const id = crypto.randomUUID();
    
    // Deactivate any existing active anamnesis for this user
    await db
      .update(anamnesis)
      .set({ isActive: false })
      .where(eq(anamnesis.userId, anamnesisData.userId));

    const [newAnamnesis] = await db
      .insert(anamnesis)
      .values({
        id,
        ...anamnesisData,
        isActive: true,
      })
      .returning();
    
    // Automatically sync anamnesis data to user profile
    await this.syncAnamnesisToProfile(anamnesisData.userId, newAnamnesis);
    
    return newAnamnesis;
  }

  async setActiveAnamnesis(userId: string, anamnesisId: string): Promise<void> {
    // Deactivate all anamnesis for user
    await db
      .update(anamnesis)
      .set({ isActive: false })
      .where(eq(anamnesis.userId, userId));

    // Activate the selected anamnesis
    await db
      .update(anamnesis)
      .set({ isActive: true })
      .where(eq(anamnesis.id, anamnesisId));
  }

  async updateActiveAnamnesisCustomMacros(userId: string, customMacros: any): Promise<Anamnesis | undefined> {
    const [updatedAnamnesis] = await db
      .update(anamnesis)
      .set({ 
        customMacros,
        updatedAt: new Date()
      })
      .where(and(
        eq(anamnesis.userId, userId),
        eq(anamnesis.isActive, true)
      ))
      .returning();
    
    return updatedAnamnesis;
  }

  // Notification operations
  async getUserNotifications(userId: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async getUnreadNotifications(userId: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(and(
        eq(notifications.userId, userId),
        eq(notifications.isRead, false),
        eq(notifications.isActive, true)
      ))
      .orderBy(desc(notifications.createdAt));
  }

  async createNotification(notificationData: InsertNotification): Promise<Notification> {
    const [notification] = await db
      .insert(notifications)
      .values({
        id: crypto.randomUUID(),
        ...notificationData,
      })
      .returning();
    return notification;
  }

  async markNotificationAsRead(notificationId: string): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, notificationId));
  }

  async deleteNotification(notificationId: string): Promise<void> {
    await db
      .delete(notifications)
      .where(eq(notifications.id, notificationId));
  }

  // Reminder settings operations
  async getUserReminderSettings(userId: string): Promise<ReminderSettings[]> {
    return await db
      .select()
      .from(reminderSettings)
      .where(eq(reminderSettings.userId, userId))
      .orderBy(desc(reminderSettings.createdAt));
  }

  async createReminderSettings(settingsData: InsertReminderSettings): Promise<ReminderSettings> {
    const [settings] = await db
      .insert(reminderSettings)
      .values({
        id: crypto.randomUUID(),
        ...settingsData,
      })
      .returning();
    return settings;
  }

  async updateReminderSettings(settingsId: string, settingsData: Partial<InsertReminderSettings>): Promise<ReminderSettings | undefined> {
    const [settings] = await db
      .update(reminderSettings)
      .set({
        ...settingsData,
        updatedAt: new Date()
      })
      .where(eq(reminderSettings.id, settingsId))
      .returning();
    return settings;
  }

  async deleteReminderSettings(settingsId: string): Promise<void> {
    await db
      .delete(reminderSettings)
      .where(eq(reminderSettings.id, settingsId));
  }

  // Food operations implementation
  async getAllFoods(): Promise<Food[]> {
    return await db.select().from(foods).orderBy(foods.name);
  }

  async getFoodById(id: number): Promise<Food | undefined> {
    const [food] = await db.select().from(foods).where(eq(foods.id, id));
    return food;
  }

  async searchFoods(query: string): Promise<Food[]> {
    const results = await db.select().from(foods).where(
      sql`${foods.name} ILIKE ${`%${query}%`} OR ${foods.category} ILIKE ${`%${query}%`}`
    ).orderBy(foods.name);
    return results;
  }

  async getFoodsByCategory(category: string): Promise<Food[]> {
    return await db.select().from(foods).where(eq(foods.category, category)).orderBy(foods.name);
  }

  async createFood(foodData: InsertFood): Promise<Food> {
    const [food] = await db.insert(foods).values(foodData).returning();
    return food;
  }

  async updateFood(id: number, foodData: Partial<InsertFood>): Promise<Food | undefined> {
    const [food] = await db
      .update(foods)
      .set({ ...foodData, updatedAt: new Date() })
      .where(eq(foods.id, id))
      .returning();
    return food;
  }

  async deleteFood(id: number): Promise<void> {
    await db.delete(foods).where(eq(foods.id, id));
  }

  // Food equivalence logic implementation
  async getEquivalentFoods(foodId: number, quantity: number): Promise<Array<{
    food: Food;
    calculatedPortion: number;
    score: number;
    nutritionalComparison: {
      calories: { original: number; equivalent: number; diff: number };
      proteins: { original: number; equivalent: number; diff: number };
      carbohydrates: { original: number; equivalent: number; diff: number };
      fats: { original: number; equivalent: number; diff: number };
    };
  }>> {
    // Passo 1: Obter dados do alimento original
    const originalFood = await this.getFoodById(foodId);
    if (!originalFood) {
      return [];
    }

    // Calcular valores alvo baseados na quantidade
    const targetCalories = (originalFood.calories / 100) * quantity;
    const targetProteins = (originalFood.proteins / 100) * quantity;
    const targetCarbs = (originalFood.carbohydrates / 100) * quantity;
    const targetFats = (originalFood.fats / 100) * quantity;

    // Passo 2: Buscar candidatos com diversidade de sabores
    let candidates: Food[] = [];
    const primaryMacro = this.getPrimaryMacroForCategory(originalFood.category);
    
    if (primaryMacro === 'proteins') {
      // Para proteínas, buscar variedade de fontes proteicas
      const proteinCategories = [
        'Proteínas', 'Carne', 'Carnes', 'Aves', 'Frango', 
        'Peixe', 'Peixes', 'Ovos', 'Laticínios', 'Leite',
        'Queijo', 'Iogurte', 'Suplementos'
      ];

      let allCandidates: Food[] = [];
      
      // Buscar em múltiplas categorias de proteína
      for (const category of proteinCategories) {
        try {
          const categoryFoods = await this.getFoodsByCategory(category);
          allCandidates.push(...categoryFoods);
        } catch (error) {
          continue;
        }
      }

      // Buscar proteínas por nome e teor proteico
      try {
        const proteinNames = await db.select().from(foods).where(
          sql`${foods.name} ILIKE '%whey%' OR 
              ${foods.name} ILIKE '%albumina%' OR 
              ${foods.name} ILIKE '%proteína%' OR
              ${foods.proteins} > 15`
        );
        allCandidates.push(...proteinNames);
      } catch (error) {
        console.log('Erro ao buscar proteínas por nome:', error);
      }

      // Remover duplicatas
      candidates = allCandidates.filter((food, index, self) => 
        index === self.findIndex(f => f.id === food.id)
      );
    } else {
      // Para outras categorias, manter lógica original
      candidates = await this.getFoodsByCategory(originalFood.category);
    }
    
    const filteredCandidates = candidates.filter(food => food.id !== originalFood.id);

    const scoredCandidates: Array<{
      food: Food;
      calculatedPortion: number;
      score: number;
      nutritionalComparison: {
        calories: { original: number; equivalent: number; diff: number };
        proteins: { original: number; equivalent: number; diff: number };
        carbohydrates: { original: number; equivalent: number; diff: number };
        fats: { original: number; equivalent: number; diff: number };
      };
    }> = [];

    for (const candidate of filteredCandidates) {
      // Passo 3: Determinar macronutriente principal por categoria
      let newPortion = 100;
      const primaryMacro = this.getPrimaryMacroForCategory(originalFood.category);
      let targetMacroValue: number;
      let candidateMacroValuePer100g: number;

      // Define os valores alvo baseado no macro principal
      if (primaryMacro === 'proteins' && candidate.proteins > 0) {
        targetMacroValue = targetProteins;
        candidateMacroValuePer100g = candidate.proteins;
      } else if (primaryMacro === 'carbohydrates' && candidate.carbohydrates > 0) {
        targetMacroValue = targetCarbs;
        candidateMacroValuePer100g = candidate.carbohydrates;
      } else if (primaryMacro === 'fats' && candidate.fats > 0) {
        targetMacroValue = targetFats;
        candidateMacroValuePer100g = candidate.fats;
      } else {
        // Fallback para calorias
        targetMacroValue = targetCalories;
        candidateMacroValuePer100g = candidate.calories;
      }

      // Calcula a nova porção para equiparar o macro principal
      if (candidateMacroValuePer100g > 0) {
        newPortion = (targetMacroValue / candidateMacroValuePer100g) * 100;
      }

      // Passo 4: Calcular valores nutricionais com a nova porção
      const newCalories = (candidate.calories / 100) * newPortion;
      const newProteins = (candidate.proteins / 100) * newPortion;
      const newCarbs = (candidate.carbohydrates / 100) * newPortion;
      const newFats = (candidate.fats / 100) * newPortion;

      // Passo 5: Calcular score de similaridade (menor é melhor)
      const diffCalories = targetCalories > 0 ? Math.abs(newCalories - targetCalories) / targetCalories : 0;
      const diffProteins = targetProteins > 0 ? Math.abs(newProteins - targetProteins) / targetProteins : 0;
      const diffCarbs = targetCarbs > 0 ? Math.abs(newCarbs - targetCarbs) / targetCarbs : 0;
      const diffFats = targetFats > 0 ? Math.abs(newFats - targetFats) / targetFats : 0;

      // Aplicar bônus de diversidade de sabor para proteínas
      let diversityBonus = 0;
      if (primaryMacro === 'proteins') {
        diversityBonus = this.calculateFlavorDiversityBonusMethod(originalFood, candidate);
      }

      // Pesos: Calorias são importantes, macros também, diversidade dá bônus
      const score = (diffCalories * 0.4) + (diffProteins * 0.2) + (diffCarbs * 0.2) + (diffFats * 0.2) - diversityBonus;

      // Filtrar apenas porções razoáveis (entre 10g e 500g)
      if (newPortion >= 10 && newPortion <= 500 && !isNaN(score) && score < 2) {
        scoredCandidates.push({
          food: candidate,
          calculatedPortion: Math.round(newPortion),
          score: score,
          nutritionalComparison: {
            calories: { 
              original: Math.round(targetCalories * 10) / 10, 
              equivalent: Math.round(newCalories * 10) / 10, 
              diff: Math.round(diffCalories * 1000) / 10 
            },
            proteins: { 
              original: Math.round(targetProteins * 10) / 10, 
              equivalent: Math.round(newProteins * 10) / 10, 
              diff: Math.round(diffProteins * 1000) / 10 
            },
            carbohydrates: { 
              original: Math.round(targetCarbs * 10) / 10, 
              equivalent: Math.round(newCarbs * 10) / 10, 
              diff: Math.round(diffCarbs * 1000) / 10 
            },
            fats: { 
              original: Math.round(targetFats * 10) / 10, 
              equivalent: Math.round(newFats * 10) / 10, 
              diff: Math.round(diffFats * 1000) / 10 
            },
          },
        });
      }
    }

    // Passo 6: Retornar os 2 melhores candidatos
    return scoredCandidates
      .sort((a, b) => a.score - b.score)
      .slice(0, 2);
  }

  // Método auxiliar para determinar macronutriente principal por categoria
  private getPrimaryMacroForCategory(category: string): 'proteins' | 'carbohydrates' | 'fats' | 'calories' {
    const lowerCategory = category.toLowerCase();
    
    // Categorias com foco em proteínas
    if (lowerCategory.includes('proteína') || lowerCategory.includes('carne') || 
        lowerCategory.includes('laticínio') || lowerCategory.includes('ovo')) {
      return 'proteins';
    }
    
    // Categorias com foco em carboidratos
    if (lowerCategory.includes('carboidrato') || lowerCategory.includes('cereal') || 
        lowerCategory.includes('grão') || lowerCategory.includes('raiz') || 
        lowerCategory.includes('fruta') || lowerCategory.includes('açúcar')) {
      return 'carbohydrates';
    }
    
    // Categorias com foco em gorduras
    if (lowerCategory.includes('gordura') || lowerCategory.includes('óleo') || 
        lowerCategory.includes('oleaginosa') || lowerCategory.includes('semente')) {
      return 'fats';
    }
    
    // Fallback para calorias (verduras, bebidas, etc.)
    return 'calories';
  }

  // Método para buscar variedade de proteínas (diferentes sabores)
  private async getProteinVarietyCandidatesMethod(originalFood: Food): Promise<Food[]> {
    // Buscar em categorias de proteínas para diversidade de sabores
    const proteinCategories = [
      'Proteínas', 'Carne', 'Carnes', 'Aves', 'Frango', 
      'Peixe', 'Peixes', 'Ovos', 'Laticínios', 'Leite',
      'Queijo', 'Iogurte', 'Suplementos'
    ];

    let allCandidates: Food[] = [];
    
    for (const category of proteinCategories) {
      try {
        const categoryFoods = await this.getFoodsByCategory(category);
        allCandidates.push(...categoryFoods);
      } catch (error) {
        // Continue se categoria não existir
        continue;
      }
    }

    // Também incluir busca por nomes que indicam proteínas
    try {
      const proteinNames = await db.select().from(foods).where(
        sql`${foods.name} ILIKE '%whey%' OR 
            ${foods.name} ILIKE '%albumina%' OR 
            ${foods.name} ILIKE '%proteína%' OR
            ${foods.proteins} > 15`
      );
      allCandidates.push(...proteinNames);
    } catch (error) {
      console.log('Erro ao buscar proteínas por nome:', error);
    }

    // Remover duplicatas baseado no ID
    const uniqueCandidates = allCandidates.filter((food, index, self) => 
      index === self.findIndex(f => f.id === food.id)
    );

    return uniqueCandidates;
  }

  // Método para calcular bônus de diversidade de sabor
  private calculateFlavorDiversityBonusMethod(originalFood: Food, candidateFood: Food): number {
    const originalName = originalFood.name.toLowerCase();
    const candidateName = candidateFood.name.toLowerCase();
    
    // Mapeamento de tipos de proteína
    const proteinTypes = {
      beef: ['bovina', 'boi', 'vaca', 'carne', 'patinho', 'alcatra', 'picanha', 'músculo'],
      chicken: ['frango', 'galinha', 'ave', 'peito', 'coxa', 'asa'],
      fish: ['peixe', 'salmão', 'tilápia', 'sardinha', 'atum', 'bacalhau', 'linguado'],
      pork: ['suína', 'porco', 'presunto', 'bacon', 'costela'],
      eggs: ['ovo', 'clara', 'gema'],
      dairy: ['leite', 'queijo', 'iogurte', 'requeijão', 'cottage'],
      supplements: ['whey', 'albumina', 'proteína', 'suplemento', 'isolado', 'concentrado']
    };

    // Identificar tipo da proteína original
    let originalType = 'other';
    let candidateType = 'other';

    for (const [type, keywords] of Object.entries(proteinTypes)) {
      if (keywords.some(keyword => originalName.includes(keyword))) {
        originalType = type;
      }
      if (keywords.some(keyword => candidateName.includes(keyword))) {
        candidateType = type;
      }
    }

    // Calcular bônus baseado na diversidade
    let bonus = 0;

    // Bônus máximo para mudança completa de tipo (ex: carne bovina → frango)
    if (originalType !== candidateType && originalType !== 'other' && candidateType !== 'other') {
      // Priorizar certas transições específicas
      if (originalType === 'beef' && (candidateType === 'chicken' || candidateType === 'fish')) {
        bonus = 0.3; // Bônus alto para carne → frango/peixe
      } else if (originalType === 'eggs' && (candidateType === 'supplements' || candidateType === 'beef' || candidateType === 'chicken')) {
        bonus = 0.25; // Bônus alto para ovos → whey/carne
      } else if (originalType === 'chicken' && candidateType === 'fish') {
        bonus = 0.2; // Bônus médio para frango → peixe
      } else {
        bonus = 0.15; // Bônus padrão para outras mudanças de tipo
      }
    }

    // Bônus menor para variações dentro do mesmo tipo
    else if (originalType === candidateType && originalType !== 'other') {
      bonus = 0.05;
    }

    // Bônus extra para suplementos quando o original não é suplemento
    if (originalType !== 'supplements' && candidateType === 'supplements') {
      bonus += 0.1;
    }

    return bonus;
  }

  // Saved meal plans operations
  async getUserSavedMealPlans(userId: string): Promise<SavedMealPlan[]> {
    return await db
      .select()
      .from(savedMealPlans)
      .where(eq(savedMealPlans.userId, userId))
      .orderBy(desc(savedMealPlans.createdAt));
  }

  async getSavedMealPlanById(id: number): Promise<SavedMealPlan | undefined> {
    const [plan] = await db
      .select()
      .from(savedMealPlans)
      .where(eq(savedMealPlans.id, id));
    return plan;
  }

  async createSavedMealPlan(planData: InsertSavedMealPlan): Promise<SavedMealPlan> {
    const [plan] = await db.insert(savedMealPlans).values(planData).returning();
    return plan;
  }

  async updateSavedMealPlan(id: number, planData: Partial<InsertSavedMealPlan>): Promise<SavedMealPlan | undefined> {
    const [plan] = await db
      .update(savedMealPlans)
      .set({ ...planData, updatedAt: new Date() })
      .where(eq(savedMealPlans.id, id))
      .returning();
    return plan;
  }

  async deleteSavedMealPlan(id: number): Promise<void> {
    await db.delete(savedMealPlans).where(eq(savedMealPlans.id, id));
  }
}

export const storage = new DatabaseStorage();
