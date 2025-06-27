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
