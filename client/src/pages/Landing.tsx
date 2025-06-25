import { Dumbbell, Calculator, PieChart, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen relative">
      {/* Hero Background with Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-dark-bg/80 to-secondary/20">
        <img 
          src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=2070&h=1380" 
          alt="Modern fitness gym environment" 
          className="w-full h-full object-cover opacity-30"
        />
      </div>
      
      {/* Navigation */}
      <nav className="relative z-10 p-6">
        <div className="flex justify-between items-center max-w-7xl mx-auto">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 gradient-primary rounded-lg flex items-center justify-center">
              <Dumbbell className="text-white text-xl" />
            </div>
            <h1 className="text-2xl font-bold font-[Poppins]">MetaFit</h1>
          </div>
          <div className="hidden md:flex space-x-6">
            <a href="#" className="text-text-secondary hover:text-white transition-colors">Recursos</a>
            <a href="#" className="text-text-secondary hover:text-white transition-colors">Sobre</a>
            <a href="#" className="text-text-secondary hover:text-white transition-colors">Contato</a>
          </div>
        </div>
      </nav>
      
      {/* Hero Section */}
      <div className="relative z-10 flex items-center justify-center min-h-screen px-6 -mt-20">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-bold font-[Poppins] mb-6 bg-gradient-to-r from-white via-secondary to-primary bg-clip-text text-transparent">
            Transforme Seu Corpo
          </h1>
          <p className="text-xl md:text-2xl text-text-secondary mb-8 max-w-2xl mx-auto">
            Planos nutricionais personalizados baseados em ciência. Alcance seus objetivos com precisão.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              onClick={handleLogin}
              className="btn-primary px-8 py-4 rounded-full font-semibold text-lg transition-all duration-300 hover:scale-105 hover:shadow-lg"
            >
              Comece Agora - Grátis
            </Button>
            <Button 
              onClick={handleLogin}
              variant="outline"
              className="px-8 py-4 rounded-full border-white/20 text-white hover:bg-white/10 transition-all duration-300"
            >
              Já tenho conta
            </Button>
          </div>
          
          {/* Feature Cards */}
          <div className="grid md:grid-cols-3 gap-6 mt-16">
            <div className="glass-card rounded-2xl p-6 hover:transform hover:scale-105 transition-all duration-300">
              <div className="w-12 h-12 gradient-primary rounded-lg flex items-center justify-center mb-4 mx-auto">
                <Calculator className="text-white" />
              </div>
              <h3 className="font-semibold font-[Poppins] text-lg mb-2">Cálculos Precisos</h3>
              <p className="text-text-secondary text-sm">TMB, GET e macronutrientes calculados com base científica</p>
            </div>
            <div className="glass-card rounded-2xl p-6 hover:transform hover:scale-105 transition-all duration-300">
              <div className="w-12 h-12 gradient-primary rounded-lg flex items-center justify-center mb-4 mx-auto">
                <PieChart className="text-white" />
              </div>
              <h3 className="font-semibold font-[Poppins] text-lg mb-2">Dashboard Completo</h3>
              <p className="text-text-secondary text-sm">Visualize seu progresso com gráficos interativos</p>
            </div>
            <div className="glass-card rounded-2xl p-6 hover:transform hover:scale-105 transition-all duration-300">
              <div className="w-12 h-12 gradient-primary rounded-lg flex items-center justify-center mb-4 mx-auto">
                <Smartphone className="text-white" />
              </div>
              <h3 className="font-semibold font-[Poppins] text-lg mb-2">100% Responsivo</h3>
              <p className="text-text-secondary text-sm">Acesse de qualquer dispositivo, a qualquer hora</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
