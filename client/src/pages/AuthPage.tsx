import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, Lock, Eye, EyeOff, ArrowRight, User, Loader2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, registerSchema, type LoginData, type RegisterData } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import metafitLogo from "@assets/logo-metafit-ai_1751006854755.png";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);
  const [rememberMe, setRememberMe] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user, isLoading: authLoading } = useAuth();
  const [location, setLocation] = useLocation();

  // Redirect if already authenticated
  useEffect(() => {
    if (!authLoading && user) {
      setLocation("/");
    }
  }, [authLoading, user, setLocation]);

  const loginForm = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const registerForm = useForm<RegisterData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      firstName: "",
      lastName: "",
    },
  });

  const loginMutation = useMutation({
    mutationFn: async (data: LoginData) => {
      const res = await apiRequest("POST", "/api/login", data);
      return await res.json();
    },
    onSuccess: async (user) => {
      queryClient.setQueryData(["/api/auth/user"], user);
      
      // Verificar se o usuário tem anamnesis ativa
      try {
        const anamnesisRes = await apiRequest("GET", "/api/anamneses/active");
        const activeAnamnesis = await anamnesisRes.json();
        
        if (activeAnamnesis && activeAnamnesis.id) {
          // Usuário tem anamnesis ativa - redirecionar para Dashboard
          setLocation("/");
          toast({
            title: "Login realizado com sucesso",
            description: `Bem-vindo de volta, ${user.firstName}!`,
          });
        } else {
          // Usuário não tem anamnesis ativa - redirecionar para anamnesis
          setLocation("/anamnesis");
          toast({
            title: "Complete sua anamnesis",
            description: "Vamos finalizar seu cadastro com algumas informações importantes.",
          });
        }
      } catch (error) {
        // Erro ao buscar anamnesis - redirecionar para anamnesis por segurança
        setLocation("/anamnesis");
        toast({
          title: "Login realizado com sucesso",
          description: `Bem-vindo, ${user.firstName}! Vamos completar sua anamnesis.`,
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Erro no login",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: RegisterData) => {
      const res = await apiRequest("POST", "/api/register", data);
      return await res.json();
    },
    onSuccess: (user) => {
      queryClient.setQueryData(["/api/auth/user"], user);
      // Novos usuários sempre devem completar a anamnesis
      setLocation("/anamnesis");
      toast({
        title: "Cadastro realizado com sucesso",
        description: `Bem-vindo ao MetaFit, ${user.firstName}! Vamos completar sua anamnesis.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro no cadastro",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onLoginSubmit = (data: LoginData) => {
    loginMutation.mutate(data);
  };

  const onRegisterSubmit = (data: RegisterData) => {
    registerMutation.mutate(data);
  };

  const isLoading = loginMutation.isPending || registerMutation.isPending;

  return (
    <div className="min-h-screen w-screen bg-gray-950 relative overflow-hidden flex items-center justify-center">
      <style>{`
        .glass-card {
          background: rgba(255, 255, 255, 0.02);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .input-glow:focus-within {
          box-shadow: 0 0 0 1px rgba(16, 185, 129, 0.3);
        }
      `}</style>

      {/* Background gradient effect */}
      <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/20 via-emerald-700/30 to-gray-950" />
      
      {/* Subtle noise texture overlay */}
      <div className="absolute inset-0 opacity-[0.03] mix-blend-soft-light" 
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          backgroundSize: '200px 200px'
        }}
      />

      {/* Animated background elements */}
      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-[120vh] h-[60vh] rounded-b-[50%] bg-emerald-400/10 blur-[80px]" />
      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-[90vh] h-[90vh] rounded-t-full bg-emerald-400/15 blur-[60px] animate-pulse" />
      
      <div className="absolute left-1/4 top-1/4 w-96 h-96 bg-white/5 rounded-full blur-[100px] animate-pulse opacity-40" />
      <div className="absolute right-1/4 bottom-1/4 w-96 h-96 bg-white/5 rounded-full blur-[100px] animate-pulse delay-1000 opacity-40" />

      <div className="w-full max-w-md relative z-10">
        <Card className="glass-card border-emerald-500/20 shadow-2xl overflow-hidden">
          <CardContent className="p-8">
            {/* Logo and header */}
            <div className="text-center space-y-4 mb-8">
              <div className="mx-auto flex justify-center">
                <img 
                  src={metafitLogo} 
                  alt="MetaFit AI" 
                  className="h-16 w-auto object-contain"
                />
              </div>

              <h1 className="text-2xl font-bold text-white">
                {isLogin ? "Bem-vindo de volta" : "Crie sua conta"}
              </h1>
              
              <p className="text-gray-400 text-sm">
                {isLogin ? "Entre na sua conta MetaFit AI" : "Comece sua jornada fitness"}
              </p>
            </div>

            {/* Login Form */}
            {isLogin ? (
              <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                <div className="space-y-4">
                  {/* Email input */}
                  <div className={`relative input-glow rounded-lg ${focusedInput === "email" ? 'ring-1 ring-emerald-400/50' : ''}`}>
                    <div className="relative flex items-center">
                      <Mail className={`absolute left-3 w-4 h-4 transition-colors duration-300 ${
                        focusedInput === "email" ? 'text-emerald-400' : 'text-gray-500'
                      }`} />
                      
                      <Input
                        {...loginForm.register("email")}
                        type="email"
                        placeholder="Email"
                        onFocus={() => setFocusedInput("email")}
                        onBlur={() => setFocusedInput(null)}
                        className="w-full bg-white/5 border-transparent focus:border-emerald-400/30 text-white placeholder:text-gray-400 h-12 pl-10 pr-3 focus:bg-white/10 transition-all duration-300"
                      />
                    </div>
                  </div>

                  {/* Password input */}
                  <div className={`relative input-glow rounded-lg ${focusedInput === "password" ? 'ring-1 ring-emerald-400/50' : ''}`}>
                    <div className="relative flex items-center">
                      <Lock className={`absolute left-3 w-4 h-4 transition-colors duration-300 ${
                        focusedInput === "password" ? 'text-emerald-400' : 'text-gray-500'
                      }`} />
                      
                      <Input
                        {...loginForm.register("password")}
                        type={showPassword ? "text" : "password"}
                        placeholder="Senha"
                        onFocus={() => setFocusedInput("password")}
                        onBlur={() => setFocusedInput(null)}
                        className="w-full bg-white/5 border-transparent focus:border-emerald-400/30 text-white placeholder:text-gray-400 h-12 pl-10 pr-10 focus:bg-white/10 transition-all duration-300"
                      />
                      
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 text-gray-500 hover:text-emerald-400 transition-colors duration-300"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Remember me & Forgot password */}
                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center space-x-2">
                    <input
                      id="remember-me"
                      type="checkbox"
                      checked={rememberMe}
                      onChange={() => setRememberMe(!rememberMe)}
                      className="h-4 w-4 rounded border border-gray-600 bg-white/5 checked:bg-emerald-500 checked:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-400/30"
                    />
                    <label htmlFor="remember-me" className="text-sm text-gray-400 hover:text-white transition-colors">
                      Lembrar de mim
                    </label>
                  </div>
                  
                  <button
                    type="button"
                    className="text-sm text-gray-400 hover:text-emerald-400 transition-colors"
                  >
                    Esqueceu a senha?
                  </button>
                </div>

                {/* Sign in button */}
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold h-12 rounded-lg transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed mt-6"
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Entrando...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2">
                      Entrar
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  )}
                </Button>
              </form>
            ) : (
              /* Register Form */
              <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
                <div className="space-y-4">
                  {/* First Name and Last Name */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className={`relative input-glow rounded-lg ${focusedInput === "firstName" ? 'ring-1 ring-emerald-400/50' : ''}`}>
                      <div className="relative flex items-center">
                        <User className={`absolute left-3 w-4 h-4 transition-colors duration-300 ${
                          focusedInput === "firstName" ? 'text-emerald-400' : 'text-gray-500'
                        }`} />
                        
                        <Input
                          {...registerForm.register("firstName")}
                          type="text"
                          placeholder="Nome"
                          onFocus={() => setFocusedInput("firstName")}
                          onBlur={() => setFocusedInput(null)}
                          className="w-full bg-white/5 border-transparent focus:border-emerald-400/30 text-white placeholder:text-gray-400 h-12 pl-10 pr-3 focus:bg-white/10 transition-all duration-300"
                        />
                      </div>
                    </div>

                    <div className={`relative input-glow rounded-lg ${focusedInput === "lastName" ? 'ring-1 ring-emerald-400/50' : ''}`}>
                      <Input
                        {...registerForm.register("lastName")}
                        type="text"
                        placeholder="Sobrenome"
                        onFocus={() => setFocusedInput("lastName")}
                        onBlur={() => setFocusedInput(null)}
                        className="w-full bg-white/5 border-transparent focus:border-emerald-400/30 text-white placeholder:text-gray-400 h-12 px-3 focus:bg-white/10 transition-all duration-300"
                      />
                    </div>
                  </div>

                  {/* Email input */}
                  <div className={`relative input-glow rounded-lg ${focusedInput === "email" ? 'ring-1 ring-emerald-400/50' : ''}`}>
                    <div className="relative flex items-center">
                      <Mail className={`absolute left-3 w-4 h-4 transition-colors duration-300 ${
                        focusedInput === "email" ? 'text-emerald-400' : 'text-gray-500'
                      }`} />
                      
                      <Input
                        {...registerForm.register("email")}
                        type="email"
                        placeholder="Email"
                        onFocus={() => setFocusedInput("email")}
                        onBlur={() => setFocusedInput(null)}
                        className="w-full bg-white/5 border-transparent focus:border-emerald-400/30 text-white placeholder:text-gray-400 h-12 pl-10 pr-3 focus:bg-white/10 transition-all duration-300"
                      />
                    </div>
                  </div>

                  {/* Password input */}
                  <div className={`relative input-glow rounded-lg ${focusedInput === "password" ? 'ring-1 ring-emerald-400/50' : ''}`}>
                    <div className="relative flex items-center">
                      <Lock className={`absolute left-3 w-4 h-4 transition-colors duration-300 ${
                        focusedInput === "password" ? 'text-emerald-400' : 'text-gray-500'
                      }`} />
                      
                      <Input
                        {...registerForm.register("password")}
                        type={showPassword ? "text" : "password"}
                        placeholder="Senha (mínimo 6 caracteres)"
                        onFocus={() => setFocusedInput("password")}
                        onBlur={() => setFocusedInput(null)}
                        className="w-full bg-white/5 border-transparent focus:border-emerald-400/30 text-white placeholder:text-gray-400 h-12 pl-10 pr-10 focus:bg-white/10 transition-all duration-300"
                      />
                      
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 text-gray-500 hover:text-emerald-400 transition-colors duration-300"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Register button */}
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold h-12 rounded-lg transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed mt-6"
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Criando conta...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2">
                      Criar conta
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  )}
                </Button>
              </form>
            )}

            {/* Toggle between login and register */}
            <div className="mt-6 text-center">
              <div className="relative mb-4 flex items-center">
                <div className="flex-grow border-t border-white/10"></div>
                <span className="mx-4 text-sm text-gray-500">ou</span>
                <div className="flex-grow border-t border-white/10"></div>
              </div>

              <button
                onClick={() => {
                  setIsLogin(!isLogin);
                  setFocusedInput(null);
                  loginForm.reset();
                  registerForm.reset();
                }}
                className="text-sm text-gray-400 hover:text-emerald-400 transition-colors duration-300"
              >
                {isLogin ? "Não tem uma conta? Cadastre-se" : "Já tem uma conta? Faça login"}
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}