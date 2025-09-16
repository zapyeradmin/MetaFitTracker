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
import { eq, like, desc, and } from "drizzle-orm";
import { randomUUID } from "crypto";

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
  
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: Omit<InsertUser, 'id'>): Promise<User> {
    const [user] = await db.insert(users).values({
      id: randomUUID(),
      ...userData
    }).returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async updateUserRole(userId: string, role: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ role })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async updateUserProfileImage(userId: string, imageUrl: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ profileImageUrl: imageUrl })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async getSystemStats(): Promise<any> {
    const totalUsers = await db.select().from(users);
    const totalProfiles = await db.select().from(userProfiles);
    
    const usersByRole = totalUsers.reduce((acc, user) => {
      acc[user.role] = (acc[user.role] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const profileCompletionRate = totalUsers.length > 0 
      ? ((totalProfiles.length / totalUsers.length) * 100).toFixed(1)
      : "0";
    
    return {
      totalUsers: totalUsers.length,
      totalProfiles: totalProfiles.length,
      usersByRole,
      profileCompletionRate
    };
  }

  // User profile operations
  async getUserProfile(userId: string): Promise<UserProfile | undefined> {
    const [profile] = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId));
    return profile;
  }

  async createUserProfile(profile: InsertUserProfile): Promise<UserProfile> {
    const [newProfile] = await db.insert(userProfiles).values({
      id: randomUUID(),
      ...profile
    }).returning();
    return newProfile;
  }

  async updateUserProfile(userId: string, profileData: Partial<InsertUserProfile>): Promise<UserProfile> {
    const [updatedProfile] = await db
      .update(userProfiles)
      .set({ ...profileData, updatedAt: new Date() })
      .where(eq(userProfiles.userId, userId))
      .returning();
    return updatedProfile;
  }

  async syncAnamnesisToProfile(userId: string, anamnesisData: Anamnesis): Promise<UserProfile> {
    const profileData = {
      userId,
      fullName: anamnesisData.fullName,
      birthDate: anamnesisData.birthDate,
      gender: anamnesisData.gender,
      height: anamnesisData.height,
      currentWeight: anamnesisData.currentWeight,
      goalWeight: anamnesisData.goalWeight,
      country: anamnesisData.country,
      state: anamnesisData.state,
      city: anamnesisData.city,
      objective: anamnesisData.objective,
      intensity: anamnesisData.intensity,
      activityLevel: anamnesisData.activityLevel,
      phone: anamnesisData.phone,
      mealsPerDay: anamnesisData.mealsPerDay,
      dietaryRestrictions: anamnesisData.dietaryRestrictions,
      allergies: anamnesisData.allergies,
      foodAversions: anamnesisData.foodAversions,
      medicalConditions: anamnesisData.medicalConditions,
      customMacros: anamnesisData.customMacros
    };

    const existingProfile = await this.getUserProfile(userId);
    
    if (existingProfile) {
      return await this.updateUserProfile(userId, profileData);
    } else {
      return await this.createUserProfile(profileData);
    }
  }

  // Anamnesis operations
  async getUserAnamneses(userId: string): Promise<Anamnesis[]> {
    return await db.select().from(anamnesis).where(eq(anamnesis.userId, userId)).orderBy(desc(anamnesis.createdAt));
  }

  async getActiveAnamnesis(userId: string): Promise<Anamnesis | undefined> {
    const [anamnesisRecord] = await db.select().from(anamnesis).where(
      and(eq(anamnesis.userId, userId), eq(anamnesis.isActive, true))
    );
    return anamnesisRecord;
  }

  async createAnamnesis(anamnesisData: InsertAnamnesis): Promise<Anamnesis> {
    await db.update(anamnesis)
      .set({ isActive: false })
      .where(eq(anamnesis.userId, anamnesisData.userId));
    
    const [anamnesisRecord] = await db.insert(anamnesis).values({
      id: randomUUID(),
      ...anamnesisData,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();
    
    await this.syncAnamnesisToProfile(anamnesisData.userId, anamnesisRecord);
    
    return anamnesisRecord;
  }

  async setActiveAnamnesis(userId: string, anamnesisId: string): Promise<void> {
    await db.update(anamnesis).set({ isActive: false }).where(eq(anamnesis.userId, userId));
    await db.update(anamnesis).set({ isActive: true }).where(eq(anamnesis.id, anamnesisId));
    
    const activeAnamnesis = await db.select().from(anamnesis).where(eq(anamnesis.id, anamnesisId));
    if (activeAnamnesis.length > 0) {
      await this.syncAnamnesisToProfile(userId, activeAnamnesis[0]);
    }
  }

  async updateActiveAnamnesisCustomMacros(userId: string, customMacros: any): Promise<Anamnesis | undefined> {
    const [updatedAnamnesis] = await db
      .update(anamnesis)
      .set({ customMacros, updatedAt: new Date() })
      .where(and(eq(anamnesis.userId, userId), eq(anamnesis.isActive, true)))
      .returning();
    return updatedAnamnesis;
  }

  // Notification operations
  async getUserNotifications(userId: string): Promise<Notification[]> {
    return await db.select().from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async getUnreadNotifications(userId: string): Promise<Notification[]> {
    return await db.select().from(notifications)
      .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)))
      .orderBy(desc(notifications.createdAt));
  }

  async createNotification(notificationData: InsertNotification): Promise<Notification> {
    const [notification] = await db.insert(notifications).values({
      id: randomUUID(),
      ...notificationData,
      createdAt: new Date()
    }).returning();
    return notification;
  }

  async markNotificationAsRead(notificationId: string): Promise<void> {
    await db.update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, notificationId));
  }

  async deleteNotification(notificationId: string): Promise<void> {
    await db.delete(notifications).where(eq(notifications.id, notificationId));
  }

  // Reminder settings operations
  async getUserReminderSettings(userId: string): Promise<ReminderSettings[]> {
    return await db.select().from(reminderSettings)
      .where(eq(reminderSettings.userId, userId));
  }

  async createReminderSettings(settingsData: InsertReminderSettings): Promise<ReminderSettings> {
    const [settings] = await db.insert(reminderSettings).values({
      id: randomUUID(),
      ...settingsData,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();
    return settings;
  }

  async updateReminderSettings(settingsId: string, settingsData: Partial<InsertReminderSettings>): Promise<ReminderSettings | undefined> {
    const [settings] = await db
      .update(reminderSettings)
      .set({ ...settingsData, updatedAt: new Date() })
      .where(eq(reminderSettings.id, settingsId))
      .returning();
    return settings;
  }

  async deleteReminderSettings(settingsId: string): Promise<void> {
    await db.delete(reminderSettings).where(eq(reminderSettings.id, settingsId));
  }

  // Food operations
  async getAllFoods(): Promise<Food[]> {
    return await db.select().from(foods);
  }

  async getFoodById(id: number): Promise<Food | undefined> {
    const [food] = await db.select().from(foods).where(eq(foods.id, id));
    return food;
  }

  async searchFoods(query: string): Promise<Food[]> {
    return await db.select().from(foods).where(like(foods.name, `%${query}%`));
  }

  async getFoodsByCategory(category: string): Promise<Food[]> {
    return await db.select().from(foods).where(eq(foods.category, category));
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
    return await db.select().from(savedMealPlans).where(eq(savedMealPlans.userId, userId));
  }

  async getSavedMealPlanById(id: number): Promise<SavedMealPlan | undefined> {
    const [plan] = await db.select().from(savedMealPlans).where(eq(savedMealPlans.id, id));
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