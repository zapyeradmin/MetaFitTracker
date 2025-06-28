import {
  pgTable,
  text,
  varchar,
  timestamp,
  jsonb,
  index,
  integer,
  real,
  date,
  boolean,
  serial,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for custom authentication.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: varchar("email").unique().notNull(),
  password: varchar("password").notNull(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").notNull().default("user"), // user, admin, superadmin
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User profiles with complete health and personal data
export const userProfiles = pgTable("user_profiles", {
  id: varchar("id").primaryKey().notNull(),
  userId: varchar("user_id").notNull().references(() => users.id),
  fullName: varchar("full_name").notNull(),
  birthDate: date("birth_date").notNull(),
  height: integer("height").notNull(), // cm
  gender: varchar("gender").notNull(), // masculino/feminino
  currentWeight: real("current_weight"),
  goalWeight: real("goal_weight"),
  objective: varchar("objective"), // emagrecimento/hipertrofia/manutencao
  intensity: varchar("intensity"),
  activityFactor: real("activity_factor"),
  country: varchar("country").notNull(),
  state: varchar("state").notNull(),
  city: varchar("city").notNull(),
  phone: varchar("phone"),
  mealsPerDay: integer("meals_per_day"),
  dietaryRestrictions: text("dietary_restrictions"),
  allergies: text("allergies"),
  foodAversions: text("food_aversions"),
  medicalConditions: text("medical_conditions"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Anamnesis history - multiple records per user
export const anamnesis = pgTable("anamnesis", {
  id: varchar("id").primaryKey().notNull(),
  userId: varchar("user_id").notNull().references(() => users.id),
  fullName: varchar("full_name").notNull(),
  birthDate: varchar("birth_date").notNull(),
  height: real("height").notNull(), // cm
  gender: varchar("gender").notNull(),
  currentWeight: real("current_weight").notNull(), // kg
  goalWeight: real("goal_weight").notNull(), // kg
  objective: varchar("objective").notNull(), // emagrecimento/hipertrofia/manutencao
  intensity: varchar("intensity").notNull(),
  activityFactor: real("activity_factor").notNull(),
  country: varchar("country").notNull(),
  state: varchar("state").notNull(),
  city: varchar("city").notNull(),
  phone: varchar("phone"),
  mealsPerDay: integer("meals_per_day"),
  dietaryRestrictions: text("dietary_restrictions"),
  allergies: text("allergies"),
  foodAversions: text("food_aversions"),
  medicalConditions: text("medical_conditions"),
  customMacros: jsonb("custom_macros"), // {protein: number, carbs: number, fats: number}
  isActive: boolean("is_active").default(false).notNull(), // Current active anamnesis
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Notifications and reminders system
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().notNull(),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: varchar("type").notNull(), // meal, water, workout, progress, custom
  title: varchar("title").notNull(),
  message: text("message").notNull(),
  scheduledFor: timestamp("scheduled_for").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Reminder templates and user preferences
export const reminderSettings = pgTable("reminder_settings", {
  id: varchar("id").primaryKey().notNull(),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: varchar("type").notNull(), // meal, water, workout, progress
  isEnabled: boolean("is_enabled").notNull().default(true),
  frequency: varchar("frequency").notNull(), // daily, weekly, custom
  times: jsonb("times").notNull(), // Array of time strings ["08:00", "12:00", "18:00"]
  customMessage: text("custom_message"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAnamnesisSchema = createInsertSchema(anamnesis).omit({
  id: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
});

// User auth schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
});

export const registerSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
  firstName: z.string().min(1, "Nome é obrigatório"),
  lastName: z.string().min(1, "Sobrenome é obrigatório"),
  role: z.enum(["user", "admin", "superadmin"]).optional().default("user"),
});

// Notification schemas
export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export const insertReminderSettingsSchema = createInsertSchema(reminderSettings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Foods table for scientific nutrition database
export const foods = pgTable("foods", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  portion: varchar("portion", { length: 50 }).notNull().default("100g"),
  calories: real("calories").notNull(),
  proteins: real("proteins").notNull(),
  carbohydrates: real("carbohydrates").notNull(),
  fats: real("fats").notNull(),
  fiber: real("fiber").default(0),
  sodium: real("sodium").default(0),
  relativeCost: varchar("relative_cost", { length: 50 }).default("Médio"),
  tag: varchar("tag", { length: 50 }).default("científico"),
  isVegan: boolean("is_vegan").default(false),
  isVegetarian: boolean("is_vegetarian").default(true),
  isGlutenFree: boolean("is_gluten_free").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertFoodSchema = createInsertSchema(foods).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Saved meal plans table
export const savedMealPlans = pgTable("saved_meal_plans", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: varchar("name", { length: 255 }).notNull(),
  meals: jsonb("meals").notNull(), // Array of meal objects with foods
  totalCalories: real("total_calories").notNull(),
  totalProtein: real("total_protein").notNull(),
  totalCarbs: real("total_carbs").notNull(),
  totalFats: real("total_fats").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertSavedMealPlanSchema = createInsertSchema(savedMealPlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type LoginData = z.infer<typeof loginSchema>;
export type RegisterData = z.infer<typeof registerSchema>;
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertAnamnesis = z.infer<typeof insertAnamnesisSchema>;
export type Anamnesis = typeof anamnesis.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertReminderSettings = z.infer<typeof insertReminderSettingsSchema>;
export type ReminderSettings = typeof reminderSettings.$inferSelect;
export type InsertFood = z.infer<typeof insertFoodSchema>;
export type Food = typeof foods.$inferSelect;

// Food Equivalence Types
export interface FoodEquivalent {
  food: Food;
  calculatedPortion: number;
  score: number;
  nutritionalComparison: {
    calories: { original: number; equivalent: number; diff: number };
    proteins: { original: number; equivalent: number; diff: number };
    carbohydrates: { original: number; equivalent: number; diff: number };
    fats: { original: number; equivalent: number; diff: number };
  };
}

export interface EquivalenceRequest {
  foodId: number;
  quantity: number;
}

export const equivalenceRequestSchema = z.object({
  foodId: z.number().positive(),
  quantity: z.number().positive(),
});
export type InsertSavedMealPlan = z.infer<typeof insertSavedMealPlanSchema>;
export type SavedMealPlan = typeof savedMealPlans.$inferSelect;
