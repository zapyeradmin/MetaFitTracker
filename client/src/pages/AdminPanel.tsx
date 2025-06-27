import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Users, UserCheck, BarChart3, Shield, MoreHorizontal, Eye, Edit, UserX, Trash2, Crown, UserCog } from "lucide-react";

export default function AdminPanel() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch all users
  const { data: users = [], isLoading: usersLoading } = useQuery({
    queryKey: ["/api/admin/users"],
    retry: false,
  });

  // Fetch system stats
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/admin/stats"],
    retry: false,
  });

  // Update user role mutation
  const updateRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      const res = await apiRequest("PATCH", `/api/admin/users/${userId}/role`, { role });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({
        title: "Role atualizado",
        description: "O role do usuário foi atualizado com sucesso.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao atualizar role",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case "superadmin":
        return "destructive";
      case "admin":
        return "default";
      default:
        return "secondary";
    }
  };

  const handleRoleChange = (userId: string, newRole: string) => {
    updateRoleMutation.mutate({ userId, role: newRole });
  };

  if (usersLoading || statsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 flex items-center justify-center relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-gradient-radial from-emerald-500/10 via-transparent to-transparent"></div>
        <div className="absolute top-20 left-20 w-72 h-72 bg-emerald-500/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-emerald-600/5 rounded-full blur-3xl"></div>
        
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-radial from-emerald-500/10 via-transparent to-transparent"></div>
      <div className="absolute top-20 left-20 w-72 h-72 bg-emerald-500/5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-emerald-600/5 rounded-full blur-3xl"></div>
      
      <div className="relative z-10 p-6">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between backdrop-blur-sm bg-slate-900/20 rounded-2xl p-6 border border-emerald-500/20">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-emerald-200 bg-clip-text text-transparent">
                Painel Administrativo
              </h1>
              <p className="text-slate-300 mt-2">Gerencie usuários e visualize estatísticas do sistema</p>
            </div>
            <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500">
              <Shield className="w-8 h-8 text-white" />
            </div>
          </div>

          {/* Stats Cards */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="backdrop-blur-sm bg-slate-900/40 border-emerald-500/20 hover:border-emerald-500/40 transition-all duration-300">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-slate-300">Total de Usuários</CardTitle>
                  <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20">
                    <Users className="h-4 w-4 text-blue-400" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">{stats.totalUsers}</div>
                </CardContent>
              </Card>

              <Card className="backdrop-blur-sm bg-slate-900/40 border-emerald-500/20 hover:border-emerald-500/40 transition-all duration-300">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-slate-300">Perfis Completos</CardTitle>
                  <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-500/20 to-teal-500/20">
                    <UserCheck className="h-4 w-4 text-emerald-400" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">{stats.totalProfiles}</div>
                  <p className="text-xs text-slate-400">
                    {stats.profileCompletionRate}% de conclusão
                  </p>
                </CardContent>
              </Card>

              <Card className="backdrop-blur-sm bg-slate-900/40 border-emerald-500/20 hover:border-emerald-500/40 transition-all duration-300">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-slate-300">Administradores</CardTitle>
                  <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500/20 to-violet-500/20">
                    <Shield className="h-4 w-4 text-purple-400" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">
                    {(stats.usersByRole.admin || 0) + (stats.usersByRole.superadmin || 0)}
                  </div>
                </CardContent>
              </Card>

              <Card className="backdrop-blur-sm bg-slate-900/40 border-emerald-500/20 hover:border-emerald-500/40 transition-all duration-300">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-slate-300">Usuários Ativos</CardTitle>
                  <div className="p-2 rounded-lg bg-gradient-to-br from-green-500/20 to-emerald-500/20">
                    <BarChart3 className="h-4 w-4 text-green-400" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">
                    {stats.usersByRole.user || 0}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Users Table */}
          <Card className="backdrop-blur-sm bg-slate-900/40 border-emerald-500/20">
            <CardHeader>
              <CardTitle className="text-xl font-semibold text-white">Gerenciamento de Usuários</CardTitle>
              <p className="text-slate-400">Visualize, edite, suspenda ou exclua usuários</p>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-700">
                      <th className="text-left py-3 px-4 text-slate-300 font-medium">Usuário</th>
                      <th className="text-left py-3 px-4 text-slate-300 font-medium">Email</th>
                      <th className="text-left py-3 px-4 text-slate-300 font-medium">Role</th>
                      <th className="text-left py-3 px-4 text-slate-300 font-medium">Data de Criação</th>
                      <th className="text-center py-3 px-4 text-slate-300 font-medium">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Array.isArray(users) && users.map((user: any) => (
                      <tr key={user.id} className="border-b border-slate-800 hover:bg-slate-800/30 transition-colors">
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
                              <span className="text-white font-medium text-sm">
                                {user.firstName?.charAt(0) || user.email.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <p className="text-white font-medium">
                                {user.firstName && user.lastName 
                                  ? `${user.firstName} ${user.lastName}`
                                  : user.email.split('@')[0]
                                }
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-slate-300">{user.email}</td>
                        <td className="py-4 px-4">
                          <Badge variant={getRoleBadgeVariant(user.role)} className="capitalize">
                            {user.role === 'superadmin' && <Crown className="w-3 h-3 mr-1" />}
                            {user.role}
                          </Badge>
                        </td>
                        <td className="py-4 px-4 text-slate-400">
                          {new Date(user.createdAt).toLocaleDateString('pt-BR')}
                        </td>
                        <td className="py-4 px-4 text-center">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-8 w-8 p-0 hover:bg-emerald-500/20 hover:text-emerald-400"
                              >
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent 
                              align="end" 
                              className="w-48 bg-slate-800 border-slate-700"
                            >
                              <DropdownMenuItem className="hover:bg-emerald-500/20 hover:text-emerald-400 cursor-pointer">
                                <Eye className="mr-2 h-4 w-4" />
                                Visualizar
                              </DropdownMenuItem>
                              <DropdownMenuItem className="hover:bg-blue-500/20 hover:text-blue-400 cursor-pointer">
                                <Edit className="mr-2 h-4 w-4" />
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={() => handleRoleChange(user.id, user.role === 'admin' ? 'user' : 'admin')}
                                className="hover:bg-purple-500/20 hover:text-purple-400 cursor-pointer"
                              >
                                <UserCog className="mr-2 h-4 w-4" />
                                {user.role === 'admin' ? 'Remover Admin' : 'Tornar Admin'}
                              </DropdownMenuItem>
                              <DropdownMenuItem className="hover:bg-orange-500/20 hover:text-orange-400 cursor-pointer">
                                <UserX className="mr-2 h-4 w-4" />
                                Suspender
                              </DropdownMenuItem>
                              <DropdownMenuItem className="hover:bg-red-500/20 hover:text-red-400 cursor-pointer">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Excluir
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}