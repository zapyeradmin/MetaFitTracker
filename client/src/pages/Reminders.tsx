import { useState, useEffect } from "react";
import { Bell, Clock, Plus, Trash2, Utensils, Droplet, Dumbbell, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useReminderSettings } from "@/hooks/useReminderSettings";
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
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950/30">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-gradient-radial from-emerald-500/10 via-transparent to-transparent"></div>
        <div className="absolute top-20 left-20 w-72 h-72 bg-emerald-500/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-emerald-600/5 rounded-full blur-3xl"></div>
        
        <div className="relative z-10 p-6">
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Header */}
            <div className="backdrop-blur-sm bg-slate-900/20 rounded-2xl p-6 border border-emerald-500/20">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-emerald-200 bg-clip-text text-transparent">
                    Lembretes e Notificações
                  </h1>
                  <p className="text-slate-300 mt-2">Configure seus lembretes personalizados para manter seus hábitos em dia</p>
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500">
                  <Bell className="w-8 h-8 text-white" />
                </div>
              </div>
            </div>

            {/* Add New Reminder Button */}
            <div className="flex justify-end">
              <Button
                onClick={() => setShowAddForm(!showAddForm)}
                className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white"
              >
                <Plus className="w-4 h-4 mr-2" />
                Novo Lembrete
              </Button>
            </div>

            {/* Add Reminder Form */}
            {showAddForm && (
              <Card className="backdrop-blur-sm bg-slate-900/40 border-emerald-500/20">
                <CardHeader>
                  <CardTitle className="text-white">Criar Novo Lembrete</CardTitle>
                  <CardDescription className="text-slate-300">
                    Configure um novo lembrete personalizado
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

            {/* Existing Reminders */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {reminderTypes.map((type) => {
                const settings = getSettingsByType(type.type);
                const IconComponent = type.icon;
                
                return (
                  <Card key={type.type} className="backdrop-blur-sm bg-slate-900/40 border-emerald-500/20 hover:border-emerald-500/40 transition-all duration-300">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${type.bgColor}`}>
                            <IconComponent className={`w-5 h-5 ${type.color}`} />
                          </div>
                          <div>
                            <CardTitle className="text-white">{type.label}</CardTitle>
                            <CardDescription className="text-slate-400">
                              {type.description}
                            </CardDescription>
                          </div>
                        </div>
                        {settings && (
                          <Switch
                            checked={settings.isEnabled}
                            onCheckedChange={(checked) => handleToggleReminder(settings.id, checked)}
                          />
                        )}
                      </div>
                    </CardHeader>
                    
                    {settings && (
                      <CardContent>
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-slate-400" />
                            <span className="text-sm text-slate-300">
                              {frequencyOptions.find(f => f.value === settings.frequency)?.label}
                            </span>
                          </div>
                          
                          <div className="flex flex-wrap gap-1">
                            {(settings.times as string[]).map((time, index) => (
                              <Badge key={index} variant="secondary" className="bg-slate-700 text-slate-200">
                                {time}
                              </Badge>
                            ))}
                          </div>

                          {settings.customMessage && (
                            <p className="text-sm text-slate-300 italic border-l-2 border-emerald-500/50 pl-3">
                              "{settings.customMessage}"
                            </p>
                          )}

                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteReminder(settings.id)}
                            className="text-red-400 hover:text-red-300 hover:bg-red-500/10 w-full mt-3"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Remover Lembrete
                          </Button>
                        </div>
                      </CardContent>
                    )}

                    {!settings && (
                      <CardContent>
                        <p className="text-slate-400 text-sm text-center py-4">
                          Nenhum lembrete configurado
                        </p>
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