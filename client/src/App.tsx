import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useEffect } from "react";
import Landing from "@/pages/Landing";
import AuthPage from "@/pages/AuthPage";
import Anamnesis from "@/pages/Anamnesis";
import Dashboard from "@/pages/Dashboard";
import AdminPanel from "@/pages/AdminPanel";
import Profile from "@/pages/Profile";
import MetaDados from "@/pages/MetaDados";
import NotFound from "@/pages/not-found";
import DashboardLayout from "@/components/DashboardLayout";

function AuthenticatedRouter() {
  const { hasProfile, isLoading: profileLoading } = useProfile();
  const [, setLocation] = useLocation();

  // Redirect authenticated users without profile to anamnesis
  useEffect(() => {
    if (!profileLoading && !hasProfile) {
      setLocation("/anamnesis");
    }
  }, [profileLoading, hasProfile, setLocation]);

  if (profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <Switch>
      <Route path="/anamnesis" component={Anamnesis} />
      <Route path="/profile">
        <DashboardLayout>
          <Profile />
        </DashboardLayout>
      </Route>
      <Route path="/admin">
        <DashboardLayout>
          <AdminPanel />
        </DashboardLayout>
      </Route>
      <Route path="/meta-dados">
        <DashboardLayout>
          <MetaDados />
        </DashboardLayout>
      </Route>
      <Route path="/">
        <DashboardLayout>
          <Dashboard />
        </DashboardLayout>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function Router() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Switch>
        <Route path="/" component={Landing} />
        <Route path="/landing" component={Landing} />
        <Route path="/auth" component={AuthPage} />
        <Route component={NotFound} />
      </Switch>
    );
  }

  return <AuthenticatedRouter />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
