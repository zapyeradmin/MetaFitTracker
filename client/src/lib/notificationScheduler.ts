import { useNotifications } from "@/hooks/useNotifications";

export interface ScheduledNotification {
  type: 'meal' | 'water' | 'workout' | 'progress' | 'custom';
  title: string;
  message: string;
  scheduledFor: Date;
}

// Predefined notification templates
export const notificationTemplates = {
  meal: {
    breakfast: {
      title: "Hora do Café da Manhã",
      message: "Comece o dia com uma refeição nutritiva! Lembre-se de incluir proteínas e carboidratos.",
    },
    lunch: {
      title: "Hora do Almoço",
      message: "Recarregue suas energias com uma refeição balanceada. Não esqueça dos vegetais!",
    },
    dinner: {
      title: "Hora do Jantar",
      message: "Finalize o dia com uma refeição leve e nutritiva. Priorize proteínas magras.",
    },
    snack: {
      title: "Hora do Lanche",
      message: "Que tal um lanche saudável? Uma fruta ou oleaginosas são ótimas opções.",
    },
  },
  water: {
    morning: {
      title: "Hidratação Matinal",
      message: "Beba um copo de água para começar o dia hidratado!",
    },
    regular: {
      title: "Lembre-se de Beber Água",
      message: "Mantenha-se hidratado! Seu corpo precisa de água constantemente.",
    },
    workout: {
      title: "Hidratação Pré-Treino",
      message: "Beba água antes do treino para melhor performance!",
    },
  },
  workout: {
    morning: {
      title: "Hora do Treino Matinal",
      message: "Comece o dia com energia! Seu treino matinal te espera.",
    },
    afternoon: {
      title: "Treino da Tarde",
      message: "Hora de movimentar o corpo! Vamos treinar?",
    },
    evening: {
      title: "Treino Noturno",
      message: "Finalize o dia com um bom treino. Seu corpo agradece!",
    },
  },
  progress: {
    weekly: {
      title: "Registro de Progresso",
      message: "Como foi sua semana? Registre seu peso e medidas para acompanhar sua evolução.",
    },
    monthly: {
      title: "Avaliação Mensal",
      message: "Um mês se passou! Que tal avaliar seu progresso e ajustar suas metas?",
    },
  },
};

export class NotificationScheduler {
  private static instance: NotificationScheduler;
  private timers: Map<string, NodeJS.Timeout> = new Map();

  static getInstance(): NotificationScheduler {
    if (!NotificationScheduler.instance) {
      NotificationScheduler.instance = new NotificationScheduler();
    }
    return NotificationScheduler.instance;
  }

  // Schedule a notification based on reminder settings
  scheduleFromSettings(settings: {
    id: string;
    type: string;
    times: string[];
    frequency: string;
    customMessage?: string;
    isEnabled: boolean;
  }) {
    if (!settings.isEnabled) {
      this.cancelNotification(settings.id);
      return;
    }

    settings.times.forEach((time, index) => {
      const timerId = `${settings.id}-${index}`;
      this.scheduleRecurringNotification(timerId, {
        type: settings.type as any,
        time: time,
        frequency: settings.frequency,
        customMessage: settings.customMessage,
      });
    });
  }

  // Schedule a recurring notification
  private scheduleRecurringNotification(
    id: string, 
    config: { 
      type: string; 
      time: string; 
      frequency: string; 
      customMessage?: string; 
    }
  ) {
    const { type, time, frequency, customMessage } = config;
    
    // Calculate next occurrence
    const nextOccurrence = this.calculateNextOccurrence(time, frequency);
    
    if (!nextOccurrence) return;

    const delay = nextOccurrence.getTime() - Date.now();
    
    if (delay > 0) {
      const timer = setTimeout(async () => {
        await this.triggerNotification(type, customMessage);
        // Reschedule for next occurrence
        this.scheduleRecurringNotification(id, config);
      }, delay);

      this.timers.set(id, timer);
    }
  }

  // Calculate the next occurrence of a notification
  private calculateNextOccurrence(time: string, frequency: string): Date | null {
    const [hours, minutes] = time.split(':').map(Number);
    const now = new Date();
    const next = new Date();
    
    next.setHours(hours, minutes, 0, 0);
    
    // If the time has already passed today, schedule for tomorrow
    if (next <= now) {
      next.setDate(next.getDate() + 1);
    }
    
    switch (frequency) {
      case 'daily':
        return next;
      case 'weekly':
        // Schedule for the same day next week
        next.setDate(next.getDate() + 7);
        return next;
      default:
        return next;
    }
  }

  // Trigger a notification (in a real app, this would show a browser notification)
  private async triggerNotification(type: string, customMessage?: string) {
    const template = this.getNotificationTemplate(type);
    
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(template.title, {
        body: customMessage || template.message,
        icon: '/favicon.png',
        badge: '/favicon.png',
      });
    }
    
    // Also create a notification in the app database
    await this.createAppNotification(type, template.title, customMessage || template.message);
  }

  // Create a notification within the app
  private async createAppNotification(type: string, title: string, message: string) {
    try {
      const response = await fetch('/api/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type,
          title,
          message,
          scheduledFor: new Date().toISOString(),
        }),
      });
      
      if (!response.ok) {
        console.error('Failed to create notification');
        return;
      }

      // Import queryClient dynamically to invalidate cache
      const { queryClient } = await import('@/lib/queryClient');
      
      // Invalidate notification queries to update UI
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread"] });
      
    } catch (error) {
      console.error('Error creating notification:', error);
    }
  }

  // Get notification template based on type and time
  private getNotificationTemplate(type: string) {
    const hour = new Date().getHours();
    
    switch (type) {
      case 'meal':
        if (hour < 10) return notificationTemplates.meal.breakfast;
        if (hour < 15) return notificationTemplates.meal.lunch;
        if (hour < 19) return notificationTemplates.meal.snack;
        return notificationTemplates.meal.dinner;
      
      case 'water':
        if (hour < 9) return notificationTemplates.water.morning;
        return notificationTemplates.water.regular;
      
      case 'workout':
        if (hour < 12) return notificationTemplates.workout.morning;
        if (hour < 18) return notificationTemplates.workout.afternoon;
        return notificationTemplates.workout.evening;
      
      case 'progress':
        return notificationTemplates.progress.weekly;
      
      default:
        return {
          title: "Lembrete MetaFit",
          message: "Não esqueça de cuidar da sua saúde!",
        };
    }
  }

  // Cancel a specific notification
  cancelNotification(id: string) {
    const timer = this.timers.get(id);
    if (timer) {
      clearTimeout(timer);
      this.timers.delete(id);
    }
  }

  // Cancel all notifications
  cancelAllNotifications() {
    this.timers.forEach(timer => clearTimeout(timer));
    this.timers.clear();
  }

  // Request notification permission
  static async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.log('This browser does not support notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission === 'denied') {
      return false;
    }

    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }
}

// Export singleton instance
export const notificationScheduler = NotificationScheduler.getInstance();