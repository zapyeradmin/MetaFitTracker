import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

import { useLocation } from "wouter";
import { 
  User, 
  Edit3, 
  Save,
  X,
  Calendar,
  Ruler,
  Weight,
  Target,
  Activity,
  MapPin,
  Mail,
  Shield,
  Camera
} from "lucide-react";
import ProfileImageUpload from "@/components/ProfileImageUpload";
import { apiRequest } from "@/lib/queryClient";
import { calculateAge } from "@/lib/calculations";
import type { UserProfile } from "@shared/schema";

export default function Profile() {
  const { user } = useAuth();

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<any>({});

  // Fetch user profile (basic user info only)
  const { data: profile, isLoading: profileLoading } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
    retry: false,
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: Partial<UserProfile>) => {
      const res = await apiRequest("PUT", "/api/profile", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      setIsEditing(false);
      setEditData({});
      toast({
        title: "Perfil Atualizado",
        description: "Suas informações foram atualizadas com sucesso.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao Atualizar",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleEdit = () => {
    setEditData(profile || {});
    setIsEditing(true);
  };

  const handleSave = () => {
    updateProfileMutation.mutate(editData);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditData({});
  };

  const handleInputChange = (field: string, value: any) => {
    setEditData((prev: any) => ({ ...prev, [field]: value }));
  };

  if (profileLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 flex items-center justify-center">
        <Card className="glass-card border-emerald-400/20 backdrop-blur-xl bg-slate-900/40 p-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white mb-4">Perfil não encontrado</h2>
            <p className="text-slate-400 mb-6">Complete sua anamnese para criar seu perfil.</p>
            <Button
              onClick={() => setLocation('/anamnesis')}
              className="bg-emerald-500 hover:bg-emerald-600 text-white"
            >
              Completar Anamnese
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const age = calculateAge(profile.birthDate);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(16,185,129,0.1),transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(16,185,129,0.05),transparent_50%)]" />

      <div className="relative z-10 p-6">
        <div className="w-full">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold font-[Poppins] bg-gradient-to-r from-white to-emerald-200 bg-clip-text text-transparent">
                Meu Perfil
              </h1>
              <p className="text-slate-300 mt-2 text-lg">Gerencie suas informações pessoais</p>
            </div>
            <div className="flex items-center space-x-3">
              {!isEditing ? (
                <Button
                  onClick={handleEdit}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white"
                >
                  <Edit3 className="h-4 w-4 mr-2" />
                  Editar Perfil
                </Button>
              ) : (
                <div className="flex space-x-2">
                  <Button
                    onClick={handleSave}
                    disabled={updateProfileMutation.isPending}
                    className="bg-emerald-500 hover:bg-emerald-600 text-white"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {updateProfileMutation.isPending ? 'Salvando...' : 'Salvar'}
                  </Button>
                  <Button
                    onClick={handleCancel}
                    variant="outline"
                    className="border-slate-600 text-slate-300 hover:bg-slate-800"
                  >
                    <X className="h-4 w-4 mr-2" />
                    Cancelar
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Profile Image and Basic Info */}
            <Card className="glass-card border-emerald-400/20 backdrop-blur-xl bg-slate-900/40 lg:col-span-1">
              <CardContent className="p-8 text-center">
                <ProfileImageUpload 
                  currentImageUrl={user?.profileImageUrl} 
                  onImageUpdate={(imageUrl) => {
                    queryClient.setQueryData(["/api/auth/user"], (oldData: any) => ({
                      ...oldData,
                      profileImageUrl: imageUrl
                    }));
                  }}
                />
                
                <div className="mt-6">
                  <h2 className="text-2xl font-bold text-white mb-2">{profile.fullName}</h2>
                  <div className="flex items-center justify-center text-slate-400 mb-2">
                    <Mail className="h-4 w-4 mr-2" />
                    {user?.email}
                  </div>
                  {user?.role && user.role !== 'user' && (
                    <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-400/30">
                      <Shield className="h-3 w-3 mr-1" />
                      {user.role === 'superadmin' ? 'Super Admin' : 'Admin'}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Personal Information */}
            <Card className="glass-card border-emerald-400/20 backdrop-blur-xl bg-slate-900/40 lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <User className="h-5 w-5 mr-2 text-emerald-400" />
                  Informações Pessoais
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label className="text-slate-300 mb-2 block">Nome Completo</Label>
                    {isEditing ? (
                      <Input
                        value={editData.fullName || ''}
                        onChange={(e) => handleInputChange('fullName', e.target.value)}
                        className="bg-slate-800/50 border-slate-600 text-white"
                      />
                    ) : (
                      <p className="text-white text-lg">{profile.fullName}</p>
                    )}
                  </div>

                  <div>
                    <Label className="text-slate-300 mb-2 block flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      Data de Nascimento
                    </Label>
                    {isEditing ? (
                      <Input
                        type="date"
                        value={editData.birthDate || ''}
                        onChange={(e) => handleInputChange('birthDate', e.target.value)}
                        className="bg-slate-800/50 border-slate-600 text-white"
                      />
                    ) : (
                      <p className="text-white text-lg">
                        {new Date(profile.birthDate).toLocaleDateString('pt-BR')} ({age} anos)
                      </p>
                    )}
                  </div>

                  <div>
                    <Label className="text-slate-300 mb-2 block">Gênero</Label>
                    {isEditing ? (
                      <select
                        value={editData.gender || ''}
                        onChange={(e) => handleInputChange('gender', e.target.value)}
                        className="w-full p-2 bg-slate-800/50 border border-slate-600 text-white rounded-md"
                      >
                        <option value="masculino">Masculino</option>
                        <option value="feminino">Feminino</option>
                      </select>
                    ) : (
                      <p className="text-white text-lg capitalize">{profile.gender}</p>
                    )}
                  </div>

                  <div>
                    <Label className="text-slate-300 mb-2 block flex items-center">
                      <Ruler className="h-4 w-4 mr-1" />
                      Altura
                    </Label>
                    {isEditing ? (
                      <Input
                        type="number"
                        value={editData.height || ''}
                        onChange={(e) => handleInputChange('height', parseInt(e.target.value))}
                        className="bg-slate-800/50 border-slate-600 text-white"
                        placeholder="cm"
                      />
                    ) : (
                      <p className="text-white text-lg">{profile.height} cm</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Physical Data */}
            <Card className="glass-card border-emerald-400/20 backdrop-blur-xl bg-slate-900/40 lg:col-span-1">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Weight className="h-5 w-5 mr-2 text-emerald-400" />
                  Dados Físicos
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div>
                  <Label className="text-slate-300 mb-2 block">Peso Atual</Label>
                  {isEditing ? (
                    <Input
                      type="number"
                      step="0.1"
                      value={editData.currentWeight || ''}
                      onChange={(e) => handleInputChange('currentWeight', parseFloat(e.target.value))}
                      className="bg-slate-800/50 border-slate-600 text-white"
                      placeholder="kg"
                    />
                  ) : (
                    <p className="text-white text-lg">{profile.currentWeight || 'Não definido'} kg</p>
                  )}
                </div>

                <div>
                  <Label className="text-slate-300 mb-2 block flex items-center">
                    <Target className="h-4 w-4 mr-1" />
                    Peso Meta
                  </Label>
                  {isEditing ? (
                    <Input
                      type="number"
                      step="0.1"
                      value={editData.goalWeight || ''}
                      onChange={(e) => handleInputChange('goalWeight', parseFloat(e.target.value))}
                      className="bg-slate-800/50 border-slate-600 text-white"
                      placeholder="kg"
                    />
                  ) : (
                    <p className="text-white text-lg">{profile.goalWeight || 'Não definido'} kg</p>
                  )}
                </div>

                <div>
                  <Label className="text-slate-300 mb-2 block">Objetivo</Label>
                  {isEditing ? (
                    <select
                      value={editData.objective || ''}
                      onChange={(e) => handleInputChange('objective', e.target.value)}
                      className="w-full p-2 bg-slate-800/50 border border-slate-600 text-white rounded-md"
                    >
                      <option value="emagrecimento">Emagrecimento</option>
                      <option value="hipertrofia">Hipertrofia</option>
                      <option value="manutencao">Manutenção</option>
                    </select>
                  ) : (
                    <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-400/30 capitalize">
                      {profile.objective || 'Não definido'}
                    </Badge>
                  )}
                </div>

                <div>
                  <Label className="text-slate-300 mb-2 block flex items-center">
                    <Activity className="h-4 w-4 mr-1" />
                    Intensidade
                  </Label>
                  {isEditing ? (
                    <select
                      value={editData.intensity || ''}
                      onChange={(e) => handleInputChange('intensity', e.target.value)}
                      className="w-full p-2 bg-slate-800/50 border border-slate-600 text-white rounded-md"
                    >
                      <option value="baixa">Baixa</option>
                      <option value="moderada">Moderada</option>
                      <option value="alta">Alta</option>
                    </select>
                  ) : (
                    <p className="text-white text-lg capitalize">{profile.intensity || 'Não definido'}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Location Information */}
            <Card className="glass-card border-emerald-400/20 backdrop-blur-xl bg-slate-900/40 lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <MapPin className="h-5 w-5 mr-2 text-emerald-400" />
                  Localização
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <Label className="text-slate-300 mb-2 block">País</Label>
                    <p className="text-white text-lg">{profile.country}</p>
                  </div>

                  <div>
                    <Label className="text-slate-300 mb-2 block">Estado</Label>
                    <p className="text-white text-lg">{profile.state}</p>
                  </div>

                  <div>
                    <Label className="text-slate-300 mb-2 block">Cidade</Label>
                    <p className="text-white text-lg">{profile.city}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact & Health Information */}
            <Card className="glass-card border-emerald-400/20 backdrop-blur-xl bg-slate-900/40 lg:col-span-3">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <User className="h-5 w-5 mr-2 text-emerald-400" />
                  Informações de Contato e Saúde
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div>
                    <Label className="text-slate-300 mb-2 block">Telefone</Label>
                    <p className="text-white text-lg">{profile.phone || 'Não informado'}</p>
                  </div>

                  <div>
                    <Label className="text-slate-300 mb-2 block">Refeições por Dia</Label>
                    <p className="text-white text-lg">{profile.mealsPerDay || 'Não definido'}</p>
                  </div>

                  <div>
                    <Label className="text-slate-300 mb-2 block">Fator de Atividade</Label>
                    <p className="text-white text-lg">{profile.activityFactor || 'Não definido'}</p>
                  </div>

                  <div>
                    <Label className="text-slate-300 mb-2 block">Restrições Alimentares</Label>
                    <p className="text-white text-lg">{profile.dietaryRestrictions || 'Nenhuma'}</p>
                  </div>

                  <div>
                    <Label className="text-slate-300 mb-2 block">Alergias</Label>
                    <p className="text-white text-lg">{profile.allergies || 'Nenhuma'}</p>
                  </div>

                  <div>
                    <Label className="text-slate-300 mb-2 block">Aversões Alimentares</Label>
                    <p className="text-white text-lg">{profile.foodAversions || 'Nenhuma'}</p>
                  </div>

                  <div className="md:col-span-2 lg:col-span-3">
                    <Label className="text-slate-300 mb-2 block">Condições Médicas</Label>
                    <p className="text-white text-lg">{profile.medicalConditions || 'Nenhuma'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}