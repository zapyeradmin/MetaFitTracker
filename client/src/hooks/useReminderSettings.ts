import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { ReminderSettings, InsertReminderSettings } from "@shared/schema";

export function useReminderSettings() {
  const { toast } = useToast();

  // Fetch reminder settings
  const { data: reminderSettings = [], isLoading, error } = useQuery<ReminderSettings[]>({
    queryKey: ["/api/reminder-settings"],
    retry: false,
  });

  // Create reminder settings mutation
  const createSettingsMutation = useMutation({
    mutationFn: async (settingsData: Omit<InsertReminderSettings, 'userId'>) => {
      const res = await apiRequest("POST", "/api/reminder-settings", settingsData);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reminder-settings"] });
      toast({
        title: "Sucesso",
        description: "Configuração de lembrete salva",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Update reminder settings mutation
  const updateSettingsMutation = useMutation({
    mutationFn: async ({ id, ...settingsData }: { id: string } & Partial<InsertReminderSettings>) => {
      const res = await apiRequest("PATCH", `/api/reminder-settings/${id}`, settingsData);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reminder-settings"] });
      toast({
        title: "Sucesso",
        description: "Configuração atualizada",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Delete reminder settings mutation
  const deleteSettingsMutation = useMutation({
    mutationFn: async (settingsId: string) => {
      const res = await apiRequest("DELETE", `/api/reminder-settings/${settingsId}`);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reminder-settings"] });
      toast({
        title: "Sucesso",
        description: "Configuração removida",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Helper function to get settings by type
  const getSettingsByType = (type: string) => {
    return reminderSettings.find(setting => setting.type === type);
  };

  return {
    reminderSettings,
    isLoading,
    error,
    createSettings: createSettingsMutation.mutate,
    updateSettings: updateSettingsMutation.mutate,
    deleteSettings: deleteSettingsMutation.mutate,
    getSettingsByType,
    isCreating: createSettingsMutation.isPending,
    isUpdating: updateSettingsMutation.isPending,
    isDeleting: deleteSettingsMutation.isPending,
  };
}