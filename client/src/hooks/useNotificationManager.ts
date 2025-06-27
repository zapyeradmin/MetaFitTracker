import { useEffect } from "react";
import { useReminderSettings } from "./useReminderSettings";
import { notificationScheduler, NotificationScheduler } from "@/lib/notificationScheduler";

export function useNotificationManager() {
  const { reminderSettings, isLoading } = useReminderSettings();

  // Initialize notification permissions on first load
  useEffect(() => {
    NotificationScheduler.requestPermission();
  }, []);

  // Schedule notifications based on reminder settings
  useEffect(() => {
    if (!isLoading && reminderSettings.length > 0) {
      // Cancel existing notifications
      notificationScheduler.cancelAllNotifications();
      
      // Schedule new notifications based on current settings
      reminderSettings.forEach(settings => {
        if (settings.isEnabled) {
          notificationScheduler.scheduleFromSettings({
            id: settings.id,
            type: settings.type,
            times: settings.times as string[],
            frequency: settings.frequency,
            customMessage: settings.customMessage || undefined,
            isEnabled: settings.isEnabled,
          });
        }
      });
    }
  }, [reminderSettings, isLoading]);

  return {
    isReady: !isLoading,
    hasReminders: reminderSettings.length > 0,
  };
}