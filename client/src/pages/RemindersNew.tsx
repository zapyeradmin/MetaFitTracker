import { useState } from "react";
import { Plus, Bell, Clock, Calendar, Target, Utensils, Droplets, Dumbbell, TrendingUp, Settings, Edit, Trash2 } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useReminderSettings } from "@/hooks/useReminderSettings";
import { useNotificationManager } from "@/hooks/useNotificationManager";

interface ReminderType {
  type: string;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
}

const reminderTypes: ReminderType[] = [
  {
    type: 'meal',
    label: 'Refeições',
    description: 'Lembretes para suas refeições diárias',
    icon: Utensils,
    color: 'text-emerald-400',
    bgColor: 'bg-emerald-500/20'
  },
  {
    type: 'water',
    label: 'Hidratação',
    description: 'Lembretes para beber água',
    icon: Droplets,
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/20'
  },
  {
    type: 'workout',
    label: 'Exercícios',
    description: 'Lembretes para treinar',
    icon: Dumbbell,
    color: 'text-orange-400',
    bgColor: 'bg-orange-500/20'
  },
  {
    type: 'progress',
    label: 'Progresso',
    description: 'Lembretes para acompanhar evolução',
    icon: TrendingUp,
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/20'
  },
];

const frequencyOptions = [
  { value: 'daily', label: 'Diariamente' },
  { value: 'weekly', label: 'Semanalmente' },
];

export default function RemindersNew() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<string>('meal');
  const [activeTab, setActiveTab] = useState<string>('meal');
  
  // Form states
  const [newReminderType, setNewReminderType] = useState('meal');
  const [newFrequency, setNewFrequency] = useState('daily');
  const [newTimes, setNewTimes] = useState<string[]>(['08:00']);
  const [newCustomMessage, setNewCustomMessage] = useState('');
  const [newTimeInput, setNewTimeInput] = useState('');

  const { reminderSettings, createSettings, updateSettings, deleteSettings, isCreating, isUpdating, isDeleting } = useReminderSettings();
  useNotificationManager();

  const getSettingsByType = (type: string) => {
    return reminderSettings?.find(setting => setting.type === type);
  };

  const handleCreateReminder = () => {
    if (newTimes.length === 0) return;

    const reminderData = {
      type: newReminderType,
      frequency: newFrequency,
      times: newTimes,
      customMessage: newCustomMessage || undefined,
      isEnabled: true,
    };

    createReminderMutation.mutate(reminderData, {
      onSuccess: () => {
        setIsModalOpen(false);
        resetForm();
      }
    });
  };

  const resetForm = () => {
    setNewReminderType('meal');
    setNewFrequency('daily');
    setNewTimes(['08:00']);
    setNewCustomMessage('');
    setNewTimeInput('');
  };

  const handleAddTime = () => {
    if (newTimeInput && !newTimes.includes(newTimeInput)) {
      setNewTimes([...newTimes, newTimeInput]);
      setNewTimeInput('');
    }
  };

  const handleRemoveTime = (timeToRemove: string) => {
    setNewTimes(newTimes.filter(time => time !== timeToRemove));
  };

  const handleToggleReminder = (settingsId: string, enabled: boolean) => {
    updateReminderMutation.mutate({
      settingsId,
      updates: { isEnabled: enabled }
    });
  };

  const handleDeleteReminder = (settingsId: string) => {
    deleteReminderMutation.mutate(settingsId);
  };

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(':');
    return `${hours}:${minutes}`;
  };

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
                  Centro de Lembretes
                </h1>
                <p className="text-slate-300 mt-2 text-base sm:text-lg">Configure e gerencie seus lembretes personalizados</p>
              </div>
              <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 shadow-lg">
                <Bell className="w-8 h-8 text-white" />
              </div>
            </div>

            {/* Action Button */}
            <div className="flex justify-center mb-6 sm:mb-8">
              <Button
                onClick={() => setIsModalOpen(true)}
                className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg hover:shadow-xl transition-all duration-200 px-8 py-3 text-lg"
              >
                <Plus className="w-5 h-5 mr-2" />
                Novo Lembrete
              </Button>
            </div>

            {/* Reminder Categories Grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {reminderTypes.map((type) => {
                const settings = getSettingsByType(type.type);
                const IconComponent = type.icon;
                
                return (
                  <Card key={type.type} className="glass-card border-emerald-400/20 backdrop-blur-xl bg-slate-900/40 hover:border-emerald-500/40 transition-all duration-300 shadow-lg hover:shadow-xl group">
                    <CardHeader className="p-4 sm:p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className={`p-3 rounded-xl ${type.bgColor} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                          <IconComponent className={`w-6 h-6 ${type.color}`} />
                        </div>
                        {settings && (
                          <Switch
                            checked={settings.isEnabled}
                            onCheckedChange={(checked) => handleToggleReminder(settings.id, checked)}
                            className="data-[state=checked]:bg-emerald-500"
                          />
                        )}
                      </div>
                      
                      <div>
                        <CardTitle className="text-lg font-bold font-[Poppins] text-white">{type.label}</CardTitle>
                        <CardDescription className="text-slate-400 text-sm mt-1">
                          {type.description}
                        </CardDescription>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="p-4 sm:p-6 pt-0">
                      {settings ? (
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-emerald-400" />
                            <span className="text-sm text-slate-300 font-medium">
                              {frequencyOptions.find(f => f.value === settings.frequency)?.label}
                            </span>
                          </div>
                          
                          <div className="flex flex-wrap gap-2">
                            {(settings.times as string[]).slice(0, 3).map((time, index) => (
                              <Badge key={index} className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-1 text-xs">
                                {formatTime(time)}
                              </Badge>
                            ))}
                            {(settings.times as string[]).length > 3 && (
                              <Badge className="bg-slate-700 text-slate-300 border border-slate-600 px-2 py-1 text-xs">
                                +{(settings.times as string[]).length - 3}
                              </Badge>
                            )}
                          </div>

                          <div className="flex gap-2 pt-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedType(type.type);
                                setActiveTab(type.type);
                                setIsModalOpen(true);
                              }}
                              className="text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 flex-1"
                            >
                              <Edit className="w-4 h-4 mr-1" />
                              Editar
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteReminder(settings.id)}
                              className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-4">
                          <p className="text-slate-400 text-sm mb-3">
                            Nenhum lembrete configurado
                          </p>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedType(type.type);
                              setActiveTab(type.type);
                              setIsModalOpen(true);
                            }}
                            className="text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 border border-emerald-500/20 hover:border-emerald-500/40 transition-all duration-200"
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            Configurar
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Modal with Tabs */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-slate-900 border-emerald-500/20">
                <DialogHeader>
                  <DialogTitle className="text-xl font-bold font-[Poppins] text-white">
                    Configurar Lembretes
                  </DialogTitle>
                  <DialogDescription className="text-slate-300">
                    Escolha o tipo de lembrete e configure os horários
                  </DialogDescription>
                </DialogHeader>

                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="grid w-full grid-cols-4 bg-slate-800 border border-slate-700">
                    {reminderTypes.map((type) => {
                      const IconComponent = type.icon;
                      return (
                        <TabsTrigger 
                          key={type.type} 
                          value={type.type}
                          className="data-[state=active]:bg-emerald-500 data-[state=active]:text-white flex flex-col items-center gap-1 py-3"
                          onClick={() => setNewReminderType(type.type)}
                        >
                          <IconComponent className="w-4 h-4" />
                          <span className="text-xs hidden sm:inline">{type.label}</span>
                        </TabsTrigger>
                      );
                    })}
                  </TabsList>

                  {reminderTypes.map((type) => (
                    <TabsContent key={type.type} value={type.type} className="space-y-6 mt-6">
                      <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
                        <div className="flex items-center gap-3 mb-3">
                          <div className={`p-2 rounded-lg ${type.bgColor}`}>
                            <type.icon className={`w-5 h-5 ${type.color}`} />
                          </div>
                          <div>
                            <h3 className="font-semibold text-white">{type.label}</h3>
                            <p className="text-sm text-slate-400">{type.description}</p>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-slate-300 mb-2 block">Frequência</Label>
                          <Select value={newFrequency} onValueChange={setNewFrequency}>
                            <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-800 border-slate-700">
                              {frequencyOptions.map((option) => (
                                <SelectItem key={option.value} value={option.value} className="text-white">
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label className="text-slate-300 mb-2 block">Adicionar Horário</Label>
                          <div className="flex gap-2">
                            <Input
                              type="time"
                              value={newTimeInput}
                              onChange={(e) => setNewTimeInput(e.target.value)}
                              className="bg-slate-800 border-slate-700 text-white"
                            />
                            <Button
                              type="button"
                              onClick={handleAddTime}
                              variant="outline"
                              className="border-emerald-500 text-emerald-400 hover:bg-emerald-500/10"
                            >
                              <Plus className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>

                      {newTimes.length > 0 && (
                        <div>
                          <Label className="text-slate-300 mb-2 block">Horários Configurados</Label>
                          <div className="flex flex-wrap gap-2">
                            {newTimes.map((time, index) => (
                              <Badge
                                key={index}
                                className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-1 flex items-center gap-2"
                              >
                                <Clock className="w-3 h-3" />
                                {formatTime(time)}
                                <button
                                  onClick={() => handleRemoveTime(time)}
                                  className="text-emerald-300 hover:text-white"
                                >
                                  ×
                                </button>
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      <div>
                        <Label className="text-slate-300 mb-2 block">Mensagem Personalizada (opcional)</Label>
                        <Textarea
                          value={newCustomMessage}
                          onChange={(e) => setNewCustomMessage(e.target.value)}
                          placeholder="Digite uma mensagem personalizada para este lembrete..."
                          className="bg-slate-800 border-slate-700 text-white resize-none"
                          rows={3}
                        />
                      </div>

                      <div className="flex gap-3 pt-4">
                        <Button
                          onClick={() => setIsModalOpen(false)}
                          variant="outline"
                          className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-800"
                        >
                          Cancelar
                        </Button>
                        <Button
                          onClick={handleCreateReminder}
                          disabled={newTimes.length === 0 || createReminderMutation.isPending}
                          className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white"
                        >
                          {createReminderMutation.isPending ? 'Salvando...' : 'Salvar Lembrete'}
                        </Button>
                      </div>
                    </TabsContent>
                  ))}
                </Tabs>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}