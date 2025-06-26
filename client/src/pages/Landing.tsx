import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Activity, Target, Users, Zap, Star, Sparkles, Gauge, BookOpen, Trophy, Menu, X } from "lucide-react";

export default function Landing() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    const observeElements = () => {
      const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      };

      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      }, observerOptions);

      document.querySelectorAll('.animate-on-scroll, .stagger-animation').forEach((el) => {
        observer.observe(el);
      });
    };

    window.addEventListener('scroll', handleScroll);
    observeElements();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <style>{`
        .font-montserrat { font-family: 'Montserrat', sans-serif; }
        .hero-bg {
          background-image: url('https://images.unsplash.com/photo-1649789261044-0c6a9fb528ff?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D');
          background-size: cover;
          background-position: center;
        }
        .animate-on-scroll {
          opacity: 0;
          transform: translateY(30px);
          transition: opacity 0.6s ease-out, transform 0.6s ease-out;
        }
        .animate-on-scroll.is-visible {
          opacity: 1;
          transform: translateY(0);
        }
        .stagger-animation > * {
          opacity: 0;
          transform: translateY(20px);
          transition: opacity 0.5s ease-out, transform 0.5s ease-out;
        }
        .stagger-animation.is-visible > * {
          opacity: 1;
          transform: translateY(0);
        }
        .stagger-animation.is-visible > *:nth-child(1) { transition-delay: 0.1s; }
        .stagger-animation.is-visible > *:nth-child(2) { transition-delay: 0.2s; }
        .stagger-animation.is-visible > *:nth-child(3) { transition-delay: 0.3s; }
        .stagger-animation.is-visible > *:nth-child(4) { transition-delay: 0.4s; }
        .stagger-animation.is-visible > *:nth-child(5) { transition-delay: 0.5s; }
        .stagger-animation.is-visible > *:nth-child(6) { transition-delay: 0.6s; }
        .card-glow {
          box-shadow: 0 0 5px 0px rgba(16, 185, 129, 0.10);
          transition: box-shadow 0.3s ease-in-out;
        }
        .card-glow:hover {
          box-shadow: 0 0 10px 2px rgba(16, 185, 129, 0.25);
        }
        .testimonial-card { min-height: 280px; }
      `}</style>

      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 py-4 px-6 md:px-12 ${isScrolled ? 'bg-gray-950/95 backdrop-blur-sm' : ''}`}>
        <div className="container mx-auto flex justify-between items-center">
          <a href="#" className="text-3xl font-montserrat font-bold text-emerald-400">
            MetaFit <span className="text-white">AI</span>
          </a>
          <div className="hidden md:flex items-center space-x-6 text-gray-200">
            <button onClick={() => scrollToSection('como-funciona')} className="hover:text-emerald-400 transition-colors">Como Funciona</button>
            <button onClick={() => scrollToSection('beneficios')} className="hover:text-emerald-400 transition-colors">Benefícios</button>
            <button onClick={() => scrollToSection('depoimentos')} className="hover:text-emerald-400 transition-colors">Depoimentos</button>
            <button onClick={() => scrollToSection('faq-section')} className="hover:text-emerald-400 transition-colors">FAQ</button>
          </div>
          <div className="hidden md:flex items-center space-x-4">
            <Button variant="outline" className="border-emerald-400 text-emerald-400 hover:bg-emerald-400 hover:text-gray-900" asChild>
              <a href="/api/login">Login</a>
            </Button>
            <Button className="bg-emerald-500 hover:bg-emerald-600" asChild>
              <a href="/api/login">Cadastre-se Grátis</a>
            </Button>
          </div>
          <div className="md:hidden">
            <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>
        {isMobileMenuOpen && (
          <div className="md:hidden mt-4 bg-gray-800 rounded-lg shadow-lg p-4">
            <button onClick={() => scrollToSection('como-funciona')} className="block py-2 px-4 text-sm hover:bg-gray-700 rounded transition-colors w-full text-left">Como Funciona</button>
            <button onClick={() => scrollToSection('beneficios')} className="block py-2 px-4 text-sm hover:bg-gray-700 rounded transition-colors w-full text-left">Benefícios</button>
            <button onClick={() => scrollToSection('depoimentos')} className="block py-2 px-4 text-sm hover:bg-gray-700 rounded transition-colors w-full text-left">Depoimentos</button>
            <button onClick={() => scrollToSection('faq-section')} className="block py-2 px-4 text-sm hover:bg-gray-700 rounded transition-colors w-full text-left">FAQ</button>
            <div className="mt-4 pt-4 border-t border-gray-700 space-y-2">
              <Button variant="outline" className="w-full border-emerald-400 text-emerald-400 hover:bg-emerald-400 hover:text-gray-900" asChild>
                <a href="/api/login">Login</a>
              </Button>
              <Button className="w-full bg-emerald-500 hover:bg-emerald-600" asChild>
                <a href="/api/login">Cadastre-se Grátis</a>
              </Button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="hero-bg min-h-screen flex items-center justify-center pt-24 md:pt-0 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-gray-900/80 via-gray-900/60 to-gray-900/90"></div>
        <div className="container mx-auto px-6 text-center relative z-10 animate-on-scroll">
          <h1 className="text-5xl md:text-7xl font-montserrat font-extrabold text-white leading-tight mb-6">
            MetaFit AI: Sua <span className="text-emerald-400">Transformação Inteligente</span> Começa Agora.
          </h1>
          <p className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto mb-10">
            Receba planos de dieta e treino 100% personalizados pela nossa IA avançada. Alcance seus objetivos de forma eficaz, inteligente e sustentável.
          </p>
          <Button size="lg" className="bg-emerald-500 text-white text-xl font-semibold px-10 py-4 hover:bg-emerald-600 transition-all duration-300 transform hover:scale-105 shadow-lg" asChild>
            <a href="/api/login">Comece Sua Transformação Agora</a>
          </Button>
          <p className="mt-6 text-sm text-gray-400">
            ✓ Cadastro gratuito ✓ Planos gerados em minutos ✓ Resultados comprovados
          </p>
        </div>
      </section>

      {/* Como Funciona */}
      <section id="como-funciona" className="py-20 bg-gray-900">
        <div className="container mx-auto px-6">
          <div className="animate-on-scroll">
            <h2 className="text-4xl font-montserrat font-bold text-center text-white mb-4">Sua Jornada Simplificada pela</h2>
            <h2 className="text-4xl font-montserrat font-bold text-center text-emerald-400 mb-16">Inteligência Artificial</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-10 stagger-animation">
            <Card className="bg-gray-800 border-gray-700 text-center transform hover:scale-105 transition-transform duration-300 card-glow">
              <CardContent className="p-8">
                <div className="flex justify-center mb-6">
                  <Target className="w-20 h-20 text-emerald-400" />
                </div>
                <h3 className="text-2xl font-semibold text-white mb-3">Conte-nos Sobre Você</h3>
                <p className="text-gray-300">Responda nossa anamnese inteligente. Detalhe seus objetivos, histórico, preferências e estilo de vida em poucos minutos.</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-800 border-gray-700 text-center transform hover:scale-105 transition-transform duration-300 card-glow">
              <CardContent className="p-8">
                <div className="flex justify-center mb-6">
                  <Gauge className="w-20 h-20 text-emerald-400" />
                </div>
                <h3 className="text-2xl font-semibold text-white mb-3">Receba Seus Planos Personalizados</h3>
                <p className="text-gray-300">Nossa IA analisa seus dados e cria um plano alimentar completo e um programa de treino totalmente adaptado para você.</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-800 border-gray-700 text-center transform hover:scale-105 transition-transform duration-300 card-glow">
              <CardContent className="p-8">
                <div className="flex justify-center mb-6">
                  <Activity className="w-20 h-20 text-emerald-400" />
                </div>
                <h3 className="text-2xl font-semibold text-white mb-3">Siga, Acompanhe e Evolua</h3>
                <p className="text-gray-300">Acesse seus planos, registre seu progresso, ganhe pontos e veja sua evolução. Nossa IA ajusta as estratégias conforme você avança!</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Para Quem */}
      <section id="para-quem" className="py-20 bg-gray-950">
        <div className="container mx-auto px-6">
          <div className="animate-on-scroll">
            <h2 className="text-4xl font-montserrat font-bold text-center text-white mb-16">Criado para Seus <span className="text-emerald-400">Objetivos Únicos</span></h2>
          </div>
          <div className="grid md:grid-cols-3 gap-10 stagger-animation">
            <Card className="bg-gray-800 border-gray-700 rounded-xl overflow-hidden group card-glow">
              <div className="overflow-hidden h-64">
                <img 
                  src="https://images.unsplash.com/photo-1571019613914-85f342c6a11e?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" 
                  alt="Pessoas comemorando sucesso no treino" 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-in-out"
                />
              </div>
              <CardContent className="p-8">
                <h3 className="text-2xl font-semibold text-white mb-3">Perca Peso de Verdade</h3>
                <p className="text-gray-300 mb-6">Nossa IA cria estratégias de emagrecimento sustentáveis, com dietas saborosas e treinos que queimam gordura.</p>
                <Button className="bg-emerald-500 hover:bg-emerald-600" asChild>
                  <a href="/api/login">Emagreça Agora →</a>
                </Button>
              </CardContent>
            </Card>
            <Card className="bg-gray-800 border-gray-700 rounded-xl overflow-hidden group card-glow">
              <div className="overflow-hidden h-64">
                <img 
                  src="https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" 
                  alt="Homem levantando peso com intensidade" 
                  className="w-full h-full object-cover group-hover:scale-110 group-hover:brightness-110 transition-all duration-500 ease-in-out"
                />
              </div>
              <CardContent className="p-8">
                <h3 className="text-2xl font-semibold text-white mb-3">Conquiste Massa Muscular</h3>
                <p className="text-gray-300 mb-6">Planos de hipertrofia com superávit calórico preciso e programas de treino com periodização inteligente.</p>
                <Button className="bg-emerald-500 hover:bg-emerald-600" asChild>
                  <a href="/api/login">Ganhe Músculos Agora →</a>
                </Button>
              </CardContent>
            </Card>
            <Card className="bg-gray-800 border-gray-700 rounded-xl overflow-hidden group card-glow">
              <div className="overflow-hidden h-64">
                <img 
                  src="https://images.unsplash.com/photo-1580997892007-69f89c8ce37f?q=80&w=2069&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" 
                  alt="Mulher meditando em ambiente tranquilo" 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-in-out"
                />
              </div>
              <CardContent className="p-8">
                <h3 className="text-2xl font-semibold text-white mb-3">Mantenha Sua Forma e Vitalidade</h3>
                <p className="text-gray-300 mb-6">Nossa IA te ajuda a manter sua composição corporal, otimizar sua energia e performance com planos equilibrados.</p>
                <Button className="bg-emerald-500 hover:bg-emerald-600" asChild>
                  <a href="/api/login">Otimize Sua Saúde →</a>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Benefícios */}
      <section id="beneficios" className="py-20 bg-gray-900">
        <div className="container mx-auto px-6">
          <div className="animate-on-scroll">
            <h2 className="text-4xl font-montserrat font-bold text-center text-white mb-16">Tudo o que Você Precisa para o Sucesso, <span className="text-emerald-400">Potencializado por IA</span></h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 stagger-animation">
            <Card className="bg-gray-800 border-gray-700 p-6 flex items-start space-x-4 card-glow">
              <div className="flex-shrink-0 bg-emerald-500/20 p-3 rounded-full">
                <Sparkles className="w-8 h-8 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-1">Dietas Ultra-Personalizadas</h3>
                <p className="text-gray-300 text-sm">Planos alimentares sob medida, considerando calorias, macros, restrições, e estratégias como Jejum e Cetogênica.</p>
              </div>
            </Card>
            <Card className="bg-gray-800 border-gray-700 p-6 flex items-start space-x-4 card-glow">
              <div className="flex-shrink-0 bg-emerald-500/20 p-3 rounded-full">
                <Zap className="w-8 h-8 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-1">Treinos Inteligentes e Adaptáveis</h3>
                <p className="text-gray-300 text-sm">Programas de musculação (básico ao avançado) com periodização, que se ajustam à sua evolução.</p>
              </div>
            </Card>
            <Card className="bg-gray-800 border-gray-700 p-6 flex items-start space-x-4 card-glow">
              <div className="flex-shrink-0 bg-emerald-500/20 p-3 rounded-full">
                <Activity className="w-8 h-8 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-1">Acompanhamento Detalhado</h3>
                <p className="text-gray-300 text-sm">Registre peso, medidas, fotos. Visualize sua jornada de transformação de forma clara e motivadora.</p>
              </div>
            </Card>
            <Card className="bg-gray-800 border-gray-700 p-6 flex items-start space-x-4 card-glow">
              <div className="flex-shrink-0 bg-emerald-500/20 p-3 rounded-full">
                <Gauge className="w-8 h-8 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-1">Dashboard com Insights da IA</h3>
                <p className="text-gray-300 text-sm">Seu painel com relatórios de desempenho e análises geradas pela IA sobre seu progresso.</p>
              </div>
            </Card>
            <Card className="bg-gray-800 border-gray-700 p-6 flex items-start space-x-4 card-glow">
              <div className="flex-shrink-0 bg-emerald-500/20 p-3 rounded-full">
                <Trophy className="w-8 h-8 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-1">Motive-se com Pontos</h3>
                <p className="text-gray-300 text-sm">Ganhe pontos ao completar treinos, seguir a dieta e atingir metas. Mantenha-se engajado!</p>
              </div>
            </Card>
            <Card className="bg-gray-800 border-gray-700 p-6 flex items-start space-x-4 card-glow">
              <div className="flex-shrink-0 bg-emerald-500/20 p-3 rounded-full">
                <BookOpen className="w-8 h-8 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-1">Base de Conhecimento</h3>
                <p className="text-gray-300 text-sm">Acesse informações sobre alimentos e vídeos demonstrativos de exercícios, tudo validado para seu aprendizado.</p>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Depoimentos */}
      <section id="depoimentos" className="py-20 bg-gray-950">
        <div className="container mx-auto px-6">
          <div className="animate-on-scroll">
            <h2 className="text-4xl font-montserrat font-bold text-center text-white mb-16">O que Nossos <span className="text-emerald-400">Usuários Dizem</span></h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8 stagger-animation">
            <Card className="bg-gray-800 border-gray-700 p-8 testimonial-card flex flex-col justify-between transform hover:scale-105 transition-transform duration-300 card-glow">
              <div>
                <p className="text-gray-300 mb-6 italic leading-relaxed">"Finalmente encontrei um sistema que entende minhas necessidades! Os planos da IA são fáceis de seguir e os resultados apareceram muito rápido. Recomendo demais!"</p>
              </div>
              <div className="flex items-center mt-auto">
                <img 
                  src="https://images.unsplash.com/photo-1599566150163-29194dcaad36?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=facearea&facepad=3&w=50&h=50&q=80" 
                  alt="Avatar de Joana S." 
                  className="w-14 h-14 rounded-full mr-4 border-2 border-emerald-400"
                />
                <div>
                  <p className="font-semibold text-white text-lg">Joana S.</p>
                  <p className="text-sm text-emerald-400">Perdeu 12kg</p>
                </div>
              </div>
            </Card>
            <Card className="bg-gray-800 border-gray-700 p-8 testimonial-card flex flex-col justify-between transform hover:scale-105 transition-transform duration-300 card-glow">
              <div>
                <p className="text-gray-300 mb-6 italic leading-relaxed">"A IA montou um treino perfeito para mim, mesmo com minhas limitações no joelho. Estou ganhando força e vendo meus músculos crescerem como nunca!"</p>
              </div>
              <div className="flex items-center mt-auto">
                <img 
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=facearea&facepad=3&w=50&h=50&q=80" 
                  alt="Avatar de Marcos R." 
                  className="w-14 h-14 rounded-full mr-4 border-2 border-emerald-400"
                />
                <div>
                  <p className="font-semibold text-white text-lg">Marcos R.</p>
                  <p className="text-sm text-emerald-400">Ganhou 5kg de Massa Magra</p>
                </div>
              </div>
            </Card>
            <Card className="bg-gray-800 border-gray-700 p-8 testimonial-card flex flex-col justify-between transform hover:scale-105 transition-transform duration-300 card-glow">
              <div>
                <p className="text-gray-300 mb-6 italic leading-relaxed">"Manter o peso e a energia era meu desafio. Com os planos inteligentes do MetaFit AI, me sinto ótimo e com total controle da minha saúde."</p>
              </div>
              <div className="flex items-center mt-auto">
                <img 
                  src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=facearea&facepad=3&w=50&h=50&q=80" 
                  alt="Avatar de Lúcia F." 
                  className="w-14 h-14 rounded-full mr-4 border-2 border-emerald-400"
                />
                <div>
                  <p className="font-semibold text-white text-lg">Lúcia F.</p>
                  <p className="text-sm text-emerald-400">Manutenção Corporal</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section id="cta-final" className="py-24 bg-gradient-to-r from-emerald-500 to-green-500 text-white">
        <div className="container mx-auto px-6 text-center animate-on-scroll">
          <h2 className="text-4xl md:text-5xl font-montserrat font-bold mb-6">Pronto para Desbloquear Sua <span className="text-gray-900">Melhor Versão?</span></h2>
          <p className="text-lg md:text-xl max-w-2xl mx-auto mb-10 text-emerald-50">
            Chega de adiar seus objetivos. Cadastre-se gratuitamente no MetaFit AI e deixe nossa inteligência artificial guiar você rumo a resultados extraordinários.
          </p>
          <Button size="lg" className="bg-gray-900 text-emerald-400 text-xl font-semibold px-12 py-4 hover:bg-gray-800 transition-all duration-300 transform hover:scale-105 shadow-lg" asChild>
            <a href="/api/login">Quero Começar Minha Evolução!</a>
          </Button>
          <p className="mt-6 text-sm text-emerald-100">
            <button onClick={() => scrollToSection('faq-section')} className="hover:underline">Ainda tenho dúvidas? Veja nosso FAQ</button>
          </p>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq-section" className="py-20 bg-gray-900">
        <div className="container mx-auto px-6">
          <div className="animate-on-scroll">
            <h2 className="text-4xl font-montserrat font-bold text-center text-white mb-16">Perguntas <span className="text-emerald-400">Frequentes</span></h2>
          </div>
          <div className="max-w-3xl mx-auto space-y-6 stagger-animation">
            <Card className="bg-gray-800 border-gray-700 card-glow">
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold text-white mb-2">Como a IA personaliza meu plano?</h3>
                <p className="text-gray-300">Nossa IA analisa seus dados pessoais, objetivos, restrições e preferências para criar planos únicos e eficazes especialmente para você.</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-800 border-gray-700 card-glow">
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold text-white mb-2">É realmente gratuito?</h3>
                <p className="text-gray-300">Sim! O cadastro e os recursos básicos são completamente gratuitos. Você pode acessar seus cálculos metabólicos e planos personalizados sem custo.</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-800 border-gray-700 card-glow">
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold text-white mb-2">Como posso acompanhar meu progresso?</h3>
                <p className="text-gray-300">Nossa plataforma oferece gráficos interativos, métricas detalhadas e relatórios que mostram sua evolução de forma clara e motivadora.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-950 text-gray-400 py-16">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-2xl font-montserrat font-bold text-emerald-400 mb-3">MetaFit <span className="text-white">AI</span></h3>
              <p className="text-sm mb-4">MetaFit AI: Seu Fitness, Inteligente.</p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Produto</h4>
              <ul className="space-y-2 text-sm">
                <li><button onClick={() => scrollToSection('como-funciona')} className="hover:text-emerald-400 transition-colors">Como Funciona</button></li>
                <li><button onClick={() => scrollToSection('beneficios')} className="hover:text-emerald-400 transition-colors">Benefícios</button></li>
                <li><button onClick={() => scrollToSection('depoimentos')} className="hover:text-emerald-400 transition-colors">Depoimentos</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Suporte</h4>
              <ul className="space-y-2 text-sm">
                <li><button onClick={() => scrollToSection('faq-section')} className="hover:text-emerald-400 transition-colors">FAQ</button></li>
                <li><a href="#" className="hover:text-emerald-400 transition-colors">Contato</a></li>
                <li><a href="#" className="hover:text-emerald-400 transition-colors">Ajuda</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-emerald-400 transition-colors">Privacidade</a></li>
                <li><a href="#" className="hover:text-emerald-400 transition-colors">Termos</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center">
            <p className="text-sm">&copy; 2025 MetaFit AI. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}