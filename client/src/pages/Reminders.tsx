import { useState, useEffect } from "react";
import { Bell, Clock, Plus, Trash2, Utensils, Droplet, Dumbbell, TrendingUp, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useReminderSettings } from "@/hooks/useReminderSettings";
import { useNotificationManager } from "@/hooks/useNotificationManager";
import DashboardLayout from "@/components/DashboardLayout";

const reminderTypes = [
  {
    type: "meal",
    label: "Refeições",
    icon: Utensils,
    color: "text-orange-400",
    bgColor: "bg-orange-500/20",
    description: "Lembretes para suas refeições do dia"
  },
  {
    type: "water",
    label: "Hidratação",
    icon: Droplet,
    color: "text-blue-400",
    bgColor: "bg-blue-500/20",
    description: "Lembretes para beber água"
  },
  {
    type: "workout",
    label: "Exercícios",
    icon: Dumbbell,
    color: "text-purple-400",
    bgColor: "bg-purple-500/20",
    description: "Lembretes para treinar"
  },
  {
    type: "progress",
    label: "Progresso",
    icon: TrendingUp,
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/20",
    description: "Lembretes para acompanhar progresso"
  }
];

const frequencyOptions = [
  { value: "daily", label: "Diário" },
  { value: "weekly", label: "Semanal" },
  { value: "custom", label: "Personalizado" }
];

export default function Reminders() {
  const { reminderSettings, createSettings, updateSettings, deleteSettings, getSettingsByType, isLoading } = useReminderSettings();
  
  const [newReminderType, setNewReminderType] = useState<string>("");
  const [newTimes, setNewTimes] = useState<string[]>([""]);
  const [newFrequency, setNewFrequency] = useState<string>("daily");
  const [newCustomMessage, setNewCustomMessage] = useState<string>("");
  const [showAddForm, setShowAddForm] = useState(false);

  const handleAddTime = () => {
    setNewTimes([...newTimes, ""]);
  };

  const handleTimeChange = (index: number, value: string) => {
    const updatedTimes = [...newTimes];
    updatedTimes[index] = value;
    setNewTimes(updatedTimes);
  };

  const handleRemoveTime = (index: number) => {
    setNewTimes(newTimes.filter((_, i) => i !== index));
  };

  const handleCreateReminder = () => {
    if (!newReminderType || newTimes.filter(t => t).length === 0) return;

    const validTimes = newTimes.filter(time => time.trim() !== "");
    
    createSettings({
      type: newReminderType,
      isEnabled: true,
      frequency: newFrequency,
      times: validTimes,
      customMessage: newCustomMessage || undefined,
    });

    // Reset form
    setNewReminderType("");
    setNewTimes([""]);
    setNewFrequency("daily");
    setNewCustomMessage("");
    setShowAddForm(false);
  };

  const handleToggleReminder = (settingsId: string, isEnabled: boolean) => {
    updateSettings({ id: settingsId, isEnabled });
  };

  const handleDeleteReminder = (settingsId: string) => {
    deleteSettings(settingsId);
  };

  const getDefaultMessage = (type: string) => {
    const messages = {
      meal: "Hora de comer! Não esqueça de registrar sua refeição.",
      water: "Lembre-se de beber água para manter-se hidratado!",
      workout: "Hora do treino! Vamos manter a consistência.",
      progress: "Que tal registrar seu progresso hoje?"
    };
    return messages[type as keyof typeof messages] || "Lembrete MetaFit";
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(16,185,129,0.1),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(16,185,129,0.05),transparent_50%)]" />
        
        <div className="relative z-10 p-4 sm:p-6">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 sm:mb-8">
              <div className="mb-4 sm:mb-0">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-[Poppins] bg-gradient-to-r from-white to-emerald-200 bg-clip-text text-transparent">
                  Lembretes e Notificações
                </h1>
                <p className="text-slate-300 mt-2 text-base sm:text-lg">Configure seus lembretes personalizados para manter seus hábitos em dia</p>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 shadow-lg">
                <Bell className="w-8 h-8 text-white" />
              </div>
            </div>

            {/* Add New Reminder Button */}
            <div className="flex justify-end mb-6 sm:mb-8">
              <Button
                onClick={() => setShowAddForm(!showAddForm)}
                className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg hover:shadow-xl transition-all duration-200 px-6 py-3"
              >
                <Plus className="w-4 h-4 mr-2" />
                Novo Lembrete
              </Button>
            </div>

            {/* Add Reminder Form */}
            {showAddForm && (
              <Card className="glass-card border-emerald-400/20 backdrop-blur-xl bg-slate-900/40 mb-6 sm:mb-8 shadow-xl">
                <CardHeader className="p-4 sm:p-6">
                  <CardTitle className="text-xl sm:text-2xl font-bold font-[Poppins] text-white">Criar Novo Lembrete</CardTitle>
                  <CardDescription className="text-slate-300 text-base">
                    Configure um novo lembrete personalizado para manter seus hábitos
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-4 sm:p-6 space-y-4 sm:space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                    <div>
                      <Label className="text-slate-300">Tipo de Lembrete</Label>
                      <Select value={newReminderType} onValueChange={setNewReminderType}>
                        <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                          <SelectValue placeholder="Selecione um tipo" />
                        </SelectTrigger>
                        <SelectContent>
                          {reminderTypes.map((type) => (
                            <SelectItem key={type.type} value={type.type}>
                              <div className="flex items-center gap-2">
                                <type.icon className={`w-4 h-4 ${type.color}`} />
                                {type.label}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="text-slate-300">Frequência</Label>
                      <Select value={newFrequency} onValueChange={setNewFrequency}>
                        <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {frequencyOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label className="text-slate-300 mb-2 block">Horários</Label>
                    {newTimes.map((time, index) => (
                      <div key={index} className="flex gap-2 mb-2">
                        <Input
                          type="time"
                          value={time}
                          onChange={(e) => handleTimeChange(index, e.target.value)}
                          className="bg-slate-800 border-slate-700 text-white"
                        />
                        {newTimes.length > 1 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveTime(index)}
                            className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleAddTime}
                      className="text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Adicionar Horário
                    </Button>
                  </div>

                  <div>
                    <Label className="text-slate-300">Mensagem Personalizada (Opcional)</Label>
                    <Textarea
                      value={newCustomMessage}
                      onChange={(e) => setNewCustomMessage(e.target.value)}
                      placeholder={newReminderType ? getDefaultMessage(newReminderType) : "Digite uma mensagem personalizada..."}
                      className="bg-slate-800 border-slate-700 text-white resize-none"
                      rows={3}
                    />
                  </div>

                  <div className="flex gap-2 pt-4">
                    <Button
                      onClick={handleCreateReminder}
                      disabled={!newReminderType || newTimes.filter(t => t).length === 0}
                      className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white"
                    >
                      Criar Lembrete
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => setShowAddForm(false)}
                      className="text-slate-400 hover:text-white hover:bg-slate-800"
                    >
                      Cancelar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Reminders Grid */}
            <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
              {reminderTypes.map((type) => {
                const settings = getSettingsByType(type.type);
                const IconComponent = type.icon;
                
                return (
                  <Card key={type.type} className="glass-card border-emerald-400/20 backdrop-blur-xl bg-slate-900/40 hover:border-emerald-500/40 transition-all duration-300 shadow-lg hover:shadow-xl">
                    <CardHeader className="p-4 sm:p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`p-3 rounded-xl ${type.bgColor} shadow-lg`}>
                            <IconComponent className={`w-6 h-6 ${type.color}`} />
                          </div>
                          <div>
                            <CardTitle className="text-lg font-bold font-[Poppins] text-white">{type.label}</CardTitle>
                            <CardDescription className="text-slate-400 text-sm">
                              {type.description}
                            </CardDescription>
                          </div>
                        </div>
                        {settings && (
                          <Switch
                            checked={settings.isEnabled}
                            onCheckedChange={(checked) => handleToggleReminder(settings.id, checked)}
                            className="data-[state=checked]:bg-emerald-500"
                          />
                        )}
                      </div>
                    </CardHeader>
                    
                    {settings && (
                      <CardContent className="p-4 sm:p-6 pt-0">
                        <div className="space-y-4">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-emerald-400" />
                            <span className="text-sm text-slate-300 font-medium">
                              {frequencyOptions.find(f => f.value === settings.frequency)?.label}
                            </span>
                          </div>
                          
                          <div className="flex flex-wrap gap-2">
                            {(settings.times as string[]).map((time, index) => (
                              <Badge key={index} className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-1">
                                {time}
                              </Badge>
                            ))}
                          </div>

                          {settings.customMessage && (
                            <div className="bg-slate-800/50 rounded-lg p-3 border-l-4 border-emerald-500">
                              <p className="text-sm text-slate-300 italic">
                                "{settings.customMessage}"
                              </p>
                            </div>
                          )}

                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteReminder(settings.id)}
                            className="text-red-400 hover:text-red-300 hover:bg-red-500/10 w-full mt-4 border border-red-500/20 hover:border-red-500/40 transition-all duration-200"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Remover Lembrete
                          </Button>
                        </div>
                      </CardContent>
                    )}

                    {!settings && (
                      <CardContent className="p-4 sm:p-6 pt-0">
                        <div className="text-center py-6">
                          <p className="text-slate-400 text-sm mb-4">
                            Nenhum lembrete configurado
                          </p>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setShowAddForm(true)}
                            className="text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 border border-emerald-500/20 hover:border-emerald-500/40 transition-all duration-200"
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            Configurar
                          </Button>
                        </div>
                      </CardContent>
                    )}
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}