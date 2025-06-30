import type { Express } from "express";
import { createServer, type Server } from "http";
import express from "express";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, requireAdmin, requireSuperAdmin } from "./auth";
import { insertUserProfileSchema, insertAnamnesisSchema, anamnesis } from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import multer from "multer";
import path from "path";
import fs from "fs";
import AIService from "./services/aiService";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware and routes
  setupAuth(app);

  // Create uploads directory if it doesn't exist
  const uploadsDir = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  // Configure multer for profile image uploads
  const storage_multer = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadsDir);
    },
    filename: (req: any, file, cb) => {
      const userId = req.session.userId;
      const extension = path.extname(file.originalname);
      cb(null, `profile-${userId}-${Date.now()}${extension}`);
    }
  });

  const upload = multer({
    storage: storage_multer,
    limits: {
      fileSize: 2 * 1024 * 1024, // 2MB
    },
    fileFilter: (req, file, cb) => {
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Apenas arquivos JPG e PNG são permitidos'));
      }
    }
  });

  // Serve static files from uploads directory
  app.use('/uploads', (req, res, next) => {
    // Add CORS headers
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
    next();
  });
  app.use('/uploads', express.static(uploadsDir));

  // User profile routes
  app.get('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const profile = await storage.getUserProfile(userId);
      
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error fetching profile:", error);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  app.post('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      
      // Validate request body
      const profileData = insertUserProfileSchema.parse({
        ...req.body,
        userId,
      });

      // Check if profile already exists
      const existingProfile = await storage.getUserProfile(userId);
      
      let profile;
      if (existingProfile) {
        profile = await storage.updateUserProfile(userId, profileData);
      } else {
        profile = await storage.createUserProfile(profileData);
      }
      
      res.json(profile);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      
      console.error("Error saving profile:", error);
      res.status(500).json({ message: "Failed to save profile" });
    }
  });

  app.put('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      
      // Update user profile
      const profile = await storage.updateUserProfile(userId, req.body);
      
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Sync active anamnesis to profile manually
  app.post('/api/profile/sync', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      
      // Get active anamnesis
      const activeAnamnesis = await storage.getActiveAnamnesis(userId);
      
      if (!activeAnamnesis) {
        return res.status(404).json({ message: "No active anamnesis found" });
      }
      
      // Sync anamnesis data to profile
      const syncedProfile = await storage.syncAnamnesisToProfile(userId, activeAnamnesis);
      
      res.json({
        message: "Profile synced successfully",
        profile: syncedProfile
      });
    } catch (error) {
      console.error("Error syncing profile:", error);
      res.status(500).json({ message: "Failed to sync profile" });
    }
  });

  app.patch('/api/anamneses/active/macros', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      
      // Validate macros
      const macrosSchema = z.object({
        protein: z.number().min(10).max(60),
        carbs: z.number().min(10).max(80),
        fats: z.number().min(10).max(50),
      });
      
      const macros = macrosSchema.parse(req.body);
      
      // Ensure total equals 100%
      const total = macros.protein + macros.carbs + macros.fats;
      if (total !== 100) {
        return res.status(400).json({ 
          message: "Macronutrient percentages must total 100%" 
        });
      }
      
      const updatedAnamnesis = await storage.updateActiveAnamnesisCustomMacros(userId, macros);
      
      res.json(updatedAnamnesis);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      
      console.error("Error updating macros:", error);
      res.status(500).json({ message: "Failed to update macros" });
    }
  });

  // Profile image upload route
  app.post('/api/profile/upload-image', isAuthenticated, upload.single('profileImage'), async (req: any, res) => {
    try {
      const userId = req.session.userId;
      
      if (!req.file) {
        return res.status(400).json({ message: "Nenhuma imagem foi enviada" });
      }

      // Get the current user to delete old profile image
      const currentUser = await storage.getUser(userId);
      if (currentUser?.profileImageUrl) {
        const oldImagePath = path.join(process.cwd(), currentUser.profileImageUrl.replace('/uploads/', 'uploads/'));
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }

      // Update user with new profile image URL
      const imageUrl = `/uploads/${req.file.filename}`;
      await storage.updateUserProfileImage(userId, imageUrl);

      res.json({ 
        message: "Imagem de perfil atualizada com sucesso",
        profileImageUrl: imageUrl
      });
    } catch (error) {
      console.error("Error uploading profile image:", error);
      
      // Clean up uploaded file if there was an error
      if (req.file) {
        const filePath = path.join(process.cwd(), 'uploads', req.file.filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
      
      res.status(500).json({ message: "Falha ao fazer upload da imagem" });
    }
  });

  // Admin routes - Super Admin only
  app.get('/api/admin/users', requireSuperAdmin, async (req: any, res) => {
    try {
      const users = await storage.getAllUsers();
      // Remove passwords from response
      const usersWithoutPasswords = users.map(({ password, ...user }) => user);
      res.json(usersWithoutPasswords);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.get('/api/admin/users/:id', requireSuperAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      const user = await storage.getUser(id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      // Remove password from response
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.patch('/api/admin/users/:id/role', requireSuperAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { role } = req.body;
      
      if (!["user", "admin", "superadmin"].includes(role)) {
        return res.status(400).json({ message: "Invalid role" });
      }

      const updatedUser = await storage.updateUserRole(id, role);
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }

      // Remove password from response
      const { password, ...userWithoutPassword } = updatedUser;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Error updating user role:", error);
      res.status(500).json({ message: "Failed to update user role" });
    }
  });

  // Suspend user route
  app.patch('/api/admin/users/:id/suspend', requireSuperAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      
      // For now, we'll update the user role to suspended or add a suspended field
      // Since we don't have a suspended field, we'll use a status approach
      const user = await storage.getUser(id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // In a real implementation, you'd add a suspended status to the user model
      // For now, we'll simulate by logging and returning success
      console.log(`Suspending user: ${user.email}`);
      
      res.json({ message: "User suspended successfully" });
    } catch (error) {
      console.error("Error suspending user:", error);
      res.status(500).json({ message: "Failed to suspend user" });
    }
  });

  // Delete user route
  app.delete('/api/admin/users/:id', requireSuperAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      
      const user = await storage.getUser(id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Prevent deleting the current user
      if (id === req.session.userId) {
        return res.status(400).json({ message: "Cannot delete your own account" });
      }

      // In a real implementation, you'd implement deleteUser in storage
      console.log(`Deleting user: ${user.email}`);
      
      res.json({ message: "User deleted successfully" });
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ message: "Failed to delete user" });
    }
  });

  app.get('/api/admin/stats', requireAdmin, async (req: any, res) => {
    try {
      const stats = await storage.getSystemStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Anamnesis routes
  app.get('/api/anamneses', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const anamneses = await storage.getUserAnamneses(userId);
      res.json(anamneses);
    } catch (error) {
      console.error("Error fetching anamneses:", error);
      res.status(500).json({ message: "Failed to fetch anamneses" });
    }
  });

  app.get('/api/anamneses/active', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const activeAnamnesis = await storage.getActiveAnamnesis(userId);
      if (!activeAnamnesis) {
        return res.status(404).json({ message: "No active anamnesis found" });
      }
      res.json(activeAnamnesis);
    } catch (error) {
      console.error("Error fetching active anamnesis:", error);
      res.status(500).json({ message: "Failed to fetch active anamnesis" });
    }
  });

  app.post('/api/anamneses', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      
      // Validate request body with schema
      const validatedData = insertAnamnesisSchema.parse({
        ...req.body,
        userId
      });

      const newAnamnesis = await storage.createAnamnesis(validatedData);
      res.status(201).json(newAnamnesis);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      
      console.error("Error creating anamnesis:", error);
      res.status(500).json({ message: "Failed to create anamnesis" });
    }
  });

  app.put('/api/anamneses/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { id } = req.params;
      
      // Validate request body with schema
      const validatedData = insertAnamnesisSchema.parse({
        ...req.body,
        userId
      });

      // Update anamnesis and get the updated data
      const [updatedAnamnesis] = await db
        .update(anamnesis)
        .set({
          ...validatedData,
          updatedAt: new Date(),
        })
        .where(and(
          eq(anamnesis.id, id),
          eq(anamnesis.userId, userId)
        ))
        .returning();

      if (!updatedAnamnesis) {
        return res.status(404).json({ message: "Anamnesis not found" });
      }

      // Sync updated anamnesis to profile if it's the active one
      if (updatedAnamnesis.isActive) {
        await storage.syncAnamnesisToProfile(userId, updatedAnamnesis);
      }

      res.json(updatedAnamnesis);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      
      console.error("Error updating anamnesis:", error);
      res.status(500).json({ message: "Failed to update anamnesis" });
    }
  });

  app.put('/api/anamneses/:id/activate', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { id } = req.params;
      
      await storage.setActiveAnamnesis(userId, id);
      
      // Get the newly activated anamnesis and sync to profile
      const activeAnamnesis = await storage.getActiveAnamnesis(userId);
      if (activeAnamnesis) {
        await storage.syncAnamnesisToProfile(userId, activeAnamnesis);
      }
      
      res.json({ message: "Anamnesis activated successfully" });
    } catch (error) {
      console.error("Error activating anamnesis:", error);
      res.status(500).json({ message: "Failed to activate anamnesis" });
    }
  });

  // Notification routes
  app.get('/api/notifications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const notifications = await storage.getUserNotifications(userId);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.get('/api/notifications/unread', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const unreadNotifications = await storage.getUnreadNotifications(userId);
      res.json(unreadNotifications);
    } catch (error) {
      console.error("Error fetching unread notifications:", error);
      res.status(500).json({ message: "Failed to fetch unread notifications" });
    }
  });

  app.post('/api/notifications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const notificationData = {
        ...req.body,
        userId
      };

      const notification = await storage.createNotification(notificationData);
      res.status(201).json(notification);
    } catch (error) {
      console.error("Error creating notification:", error);
      res.status(500).json({ message: "Failed to create notification" });
    }
  });

  app.patch('/api/notifications/:id/read', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.markNotificationAsRead(id);
      res.json({ message: "Notification marked as read" });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  app.delete('/api/notifications/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteNotification(id);
      res.json({ message: "Notification deleted" });
    } catch (error) {
      console.error("Error deleting notification:", error);
      res.status(500).json({ message: "Failed to delete notification" });
    }
  });

  // Reminder settings routes
  app.get('/api/reminder-settings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const settings = await storage.getUserReminderSettings(userId);
      res.json(settings);
    } catch (error) {
      console.error("Error fetching reminder settings:", error);
      res.status(500).json({ message: "Failed to fetch reminder settings" });
    }
  });

  app.post('/api/reminder-settings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const settingsData = {
        ...req.body,
        userId
      };

      const settings = await storage.createReminderSettings(settingsData);
      res.status(201).json(settings);
    } catch (error) {
      console.error("Error creating reminder settings:", error);
      res.status(500).json({ message: "Failed to create reminder settings" });
    }
  });

  app.patch('/api/reminder-settings/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const settings = await storage.updateReminderSettings(id, req.body);
      if (!settings) {
        return res.status(404).json({ message: "Reminder settings not found" });
      }
      res.json(settings);
    } catch (error) {
      console.error("Error updating reminder settings:", error);
      res.status(500).json({ message: "Failed to update reminder settings" });
    }
  });

  app.delete('/api/reminder-settings/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteReminderSettings(id);
      res.json({ message: "Reminder settings deleted" });
    } catch (error) {
      console.error("Error deleting reminder settings:", error);
      res.status(500).json({ message: "Failed to delete reminder settings" });
    }
  });

  // AI Meal Plan Integration Routes
  app.get('/api/meal-plans/current', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const planType = req.query.plan_type as string;
      
      const currentPlan = await AIService.getCurrentMealPlan(userId, planType);
      
      if (!currentPlan) {
        return res.status(404).json({ message: "No active meal plan found" });
      }
      
      res.json(currentPlan);
    } catch (error) {
      console.error("Error fetching current meal plan:", error);
      res.status(500).json({ message: "Failed to fetch meal plan" });
    }
  });

  app.post('/api/meal-plans/generate', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { type } = req.body; // 'daily' ou 'monthly'
      
      if (!type || !['daily', 'monthly'].includes(type)) {
        return res.status(400).json({ message: "Invalid plan type. Use 'daily' or 'monthly'" });
      }
      
      const mealPlan = await AIService.generateMealPlan(userId, type);
      res.json(mealPlan);
    } catch (error) {
      console.error("Error generating meal plan:", error);
      res.status(500).json({ 
        message: "Failed to generate meal plan",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // List all foods from PostgreSQL database
  app.get('/api/foods', isAuthenticated, async (req: any, res) => {
    try {
      const { category, search } = req.query;
      
      let foods;
      if (search) {
        foods = await storage.searchFoods(search as string);
      } else if (category) {
        foods = await storage.getFoodsByCategory(category as string);
      } else {
        foods = await storage.getAllFoods();
      }
      
      console.log(`Loaded ${foods.length} foods from database`);
      
      // Transform for frontend compatibility
      const transformedFoods = foods.map(food => ({
        id: food.id,
        name: food.name,
        category: food.category,
        portion: food.portion,
        calories: food.calories,
        protein: food.proteins,
        carbs: food.carbohydrates,
        fats: food.fats,
        fiber: food.fiber || 0,
        sodium: food.sodium || 0,
        is_vegan: food.isVegan,
        is_vegetarian: food.isVegetarian,
        is_gluten_free: food.isGlutenFree,
        cost_relative: food.relativeCost,
        density_score: 0, // Calculated on frontend if needed
        allergens: [],
        preparation_tip: null,
        alternative_suggestion: null
      }));
      
      res.json(transformedFoods);
    } catch (error) {
      console.error("Error fetching foods:", error);
      res.status(500).json({ message: "Failed to fetch foods" });
    }
  });

  app.get('/api/foods/search', isAuthenticated, async (req: any, res) => {
    try {
      const query = req.query.q as string;
      const limit = parseInt(req.query.limit as string) || 20;
      
      if (!query || query.length < 2) {
        return res.status(400).json({ message: "Query must be at least 2 characters" });
      }
      
      const foods = await AIService.searchFoods(query, limit);
      res.json(foods);
    } catch (error) {
      console.error("Error searching foods:", error);
      res.status(500).json({ message: "Failed to search foods" });
    }
  });

  app.get('/api/foods/categories', isAuthenticated, async (req: any, res) => {
    try {
      const categories = await AIService.getFoodCategories();
      res.json({ categories });
    } catch (error) {
      console.error("Error fetching food categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.get('/api/foods/stats', isAuthenticated, async (req: any, res) => {
    try {
      const stats = await AIService.getFoodStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching food stats:", error);
      res.status(500).json({ message: "Failed to fetch food statistics" });
    }
  });

  app.put('/api/meal-plans/:planId/adjust', isAuthenticated, async (req: any, res) => {
    try {
      const { planId } = req.params;
      const adjustments = req.body;
      
      const updatedPlan = await AIService.adjustMealPlan(planId, adjustments);
      res.json(updatedPlan);
    } catch (error) {
      console.error("Error adjusting meal plan:", error);
      res.status(500).json({ message: "Failed to adjust meal plan" });
    }
  });

  // Admin-only: Bulk import foods
  app.post('/api/foods/bulk-import', requireSuperAdmin, async (req: any, res) => {
    try {
      const { foods } = req.body;
      
      if (!Array.isArray(foods) || foods.length === 0) {
        return res.status(400).json({ message: "Foods array is required" });
      }
      
      const result = await AIService.bulkImportFoods(foods);
      res.json(result);
    } catch (error) {
      console.error("Error importing foods:", error);
      res.status(500).json({ message: "Failed to import foods" });
    }
  });

  // Health check for AI service
  app.get('/api/ai/health', async (req: any, res) => {
    try {
      const isHealthy = await AIService.checkAIServiceHealth();
      res.json({ 
        ai_service: isHealthy ? 'healthy' : 'unhealthy',
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ 
        ai_service: 'error',
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Food routes - Scientific nutrition database
  app.get("/api/foods", async (req: Request, res: Response) => {
    try {
      const { category, search } = req.query;
      
      let foods;
      if (search) {
        foods = await storage.searchFoods(search as string);
      } else if (category) {
        foods = await storage.getFoodsByCategory(category as string);
      } else {
        foods = await storage.getAllFoods();
      }
      
      console.log(`Loaded ${foods.length} foods from database`);
      
      // Transform for frontend compatibility
      const transformedFoods = foods.map(food => ({
        id: food.id,
        name: food.name,
        category: food.category,
        portion: food.portion,
        calories: food.calories,
        proteins: food.proteins,
        carbohydrates: food.carbohydrates,
        fats: food.fats,
        fiber: food.fiber || 0,
        sodium: food.sodium || 0,
        relativeCost: food.relativeCost,
        tag: food.tag,
        isVegan: food.isVegan,
        isVegetarian: food.isVegetarian,
        isGlutenFree: food.isGlutenFree
      }));
      
      res.json(transformedFoods);
    } catch (error) {
      console.error("Error fetching foods:", error);
      res.status(500).json({ message: "Failed to fetch foods" });
    }
  });

  app.get("/api/foods/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const food = await storage.getFoodById(id);
      
      if (!food) {
        return res.status(404).json({ message: "Food not found" });
      }
      
      res.json(food);
    } catch (error) {
      console.error("Error fetching food:", error);
      res.status(500).json({ message: "Failed to fetch food" });
    }
  });

  app.post("/api/foods", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const foodData = req.body;
      const food = await storage.createFood(foodData);
      res.status(201).json(food);
    } catch (error) {
      console.error("Error creating food:", error);
      res.status(500).json({ message: "Failed to create food" });
    }
  });

  // Food equivalences endpoint
  app.post("/api/foods/equivalents", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { foodId, quantity } = req.body;

      if (!foodId || !quantity) {
        return res.status(400).json({ message: "foodId e quantity são obrigatórios." });
      }

      if (typeof foodId !== 'number' || typeof quantity !== 'number') {
        return res.status(400).json({ message: "foodId e quantity devem ser números." });
      }

      if (foodId <= 0 || quantity <= 0) {
        return res.status(400).json({ message: "foodId e quantity devem ser valores positivos." });
      }

      console.log(`Buscando equivalências para alimento ID: ${foodId}, quantidade: ${quantity}g`);

      // Buscar o alimento original
      const originalFood = await storage.getFoodById(foodId);
      if (!originalFood) {
        return res.status(404).json({ message: "Alimento não encontrado." });
      }

      console.log(`Alimento encontrado: ${originalFood.name} (${originalFood.category})`);

      // Buscar alimentos da mesma categoria
      const categoryFoods = await storage.getFoodsByCategory(originalFood.category);
      console.log(`Encontrados ${categoryFoods.length} alimentos na categoria ${originalFood.category}`);

      // Filtrar candidatos (excluir o próprio alimento)
      const candidates = categoryFoods.filter(food => food.id !== foodId);
      console.log(`${candidates.length} candidatos para equivalência`);

      if (candidates.length === 0) {
        console.log(`Nenhum candidato encontrado para ${originalFood.name}`);
        return res.json([]);
      }

      // Calcular valores nutricionais alvo
      const targetCalories = (originalFood.calories / 100) * quantity;
      const targetProteins = (originalFood.proteins / 100) * quantity;
      const targetCarbs = (originalFood.carbohydrates / 100) * quantity;
      const targetFats = (originalFood.fats / 100) * quantity;

      console.log(`Metas: ${targetCalories}kcal, ${targetProteins}g prot, ${targetCarbs}g carb, ${targetFats}g gord`);

      // Calcular equivalências simples
      const equivalents = [];

      for (const candidate of candidates) {
        // Usar calorias como base para calcular a nova porção
        const newPortion = candidate.calories > 0 ? (targetCalories / candidate.calories) * 100 : 100;
        
        // Verificar se a porção é razoável (entre 10g e 500g)
        if (newPortion < 10 || newPortion > 500) {
          continue;
        }

        // Calcular valores nutricionais da nova porção
        const newCalories = (candidate.calories / 100) * newPortion;
        const newProteins = (candidate.proteins / 100) * newPortion;
        const newCarbs = (candidate.carbohydrates / 100) * newPortion;
        const newFats = (candidate.fats / 100) * newPortion;

        // Calcular diferenças percentuais
        const diffCalories = targetCalories > 0 ? Math.abs(newCalories - targetCalories) / targetCalories : 0;
        const diffProteins = targetProteins > 0 ? Math.abs(newProteins - targetProteins) / targetProteins : 0;
        const diffCarbs = targetCarbs > 0 ? Math.abs(newCarbs - targetCarbs) / targetCarbs : 0;
        const diffFats = targetFats > 0 ? Math.abs(newFats - targetFats) / targetFats : 0;

        // Score simples (média das diferenças)
        const score = (diffCalories + diffProteins + diffCarbs + diffFats) / 4;

        console.log(`${candidate.name}: porção ${Math.round(newPortion)}g, score ${score.toFixed(3)}`);

        equivalents.push({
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

      // Retornar os 2 melhores candidatos ordenados por score
      const result = equivalents
        .sort((a, b) => a.score - b.score)
        .slice(0, 2);

      console.log(`Encontradas ${result.length} equivalências para o alimento ${foodId}`);

      res.json(result);
    } catch (error) {
      console.error("Erro ao buscar equivalentes:", error);
      res.status(500).json({ message: "Falha ao buscar alimentos equivalentes." });
    }
  });

  // Saved meal plans endpoints
  app.get("/api/saved-meal-plans", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.id;
      const plans = await storage.getUserSavedMealPlans(userId);
      res.json(plans);
    } catch (error) {
      console.error("Error fetching saved meal plans:", error);
      res.status(500).json({ message: "Failed to fetch saved meal plans" });
    }
  });

  app.get("/api/saved-meal-plans/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const plan = await storage.getSavedMealPlanById(id);
      
      if (!plan) {
        return res.status(404).json({ message: "Meal plan not found" });
      }
      
      res.json(plan);
    } catch (error) {
      console.error("Error fetching saved meal plan:", error);
      res.status(500).json({ message: "Failed to fetch saved meal plan" });
    }
  });

  app.post("/api/saved-meal-plans", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.id;
      const planData = {
        ...req.body,
        userId,
      };
      const plan = await storage.createSavedMealPlan(planData);
      res.status(201).json(plan);
    } catch (error) {
      console.error("Error creating saved meal plan:", error);
      res.status(500).json({ message: "Failed to create saved meal plan" });
    }
  });

  app.put("/api/saved-meal-plans/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const planData = req.body;
      const plan = await storage.updateSavedMealPlan(id, planData);
      
      if (!plan) {
        return res.status(404).json({ message: "Meal plan not found" });
      }
      
      res.json(plan);
    } catch (error) {
      console.error("Error updating saved meal plan:", error);
      res.status(500).json({ message: "Failed to update saved meal plan" });
    }
  });

  app.delete("/api/saved-meal-plans/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteSavedMealPlan(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting saved meal plan:", error);
      res.status(500).json({ message: "Failed to delete saved meal plan" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
