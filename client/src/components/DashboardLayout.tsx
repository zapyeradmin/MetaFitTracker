import { useState } from "react";
import { Sidebar, SidebarBody, SidebarLink } from "@/components/ui/sidebar";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { 
  LayoutDashboard, 
  User, 
  Settings, 
  LogOut, 
  Shield,
  Utensils,
  BarChart3,
  Database,
  Bell
} from "lucide-react";
import { motion } from "framer-motion";
import logoExpanded from "@assets/logo-metafit-ai_1750995020911.png";
import logoCollapsed from "@assets/logo-recolhida_1750995020912.png";
import NotificationBell from "./NotificationBell";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await fetch('/api/logout', {
        method: 'POST',
        credentials: 'include',
      });
      // Redirecionar para a Landing Page após logout
      window.location.href = '/landing';
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const links = [
    {
      label: "Dashboard",
      href: "/",
      icon: <LayoutDashboard className="h-5 w-5 flex-shrink-0" />,
    },
    {
      label: "Meta Dados",
      href: "/meta-dados",
      icon: <Database className="h-5 w-5 flex-shrink-0" />,
    },
    {
      label: "Nutrição",
      href: "/nutrition",
      icon: <Utensils className="h-5 w-5 flex-shrink-0" />,
    },
    {
      label: "Lembretes",
      href: "/reminders",
      icon: <Bell className="h-5 w-5 flex-shrink-0" />,
    },
    {
      label: "Relatórios",
      href: "/reports",
      icon: <BarChart3 className="h-5 w-5 flex-shrink-0" />,
    },
    {
      label: "Configurações",
      href: "/settings",
      icon: <Settings className="h-5 w-5 flex-shrink-0" />,
    },
  ];

  return (
    <div className="bg-slate-950 w-full min-h-screen">
      <Sidebar open={open} setOpen={setOpen}>
        <SidebarBody className="justify-between gap-10">
          <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
            {open ? <Logo /> : <LogoIcon />}
            <div className="mt-8 flex flex-col gap-2">
              {links.map((link, idx) => (
                <SidebarLink key={idx} link={link} />
              ))}
            </div>
          </div>
          <div className="border-t border-emerald-500/20 pt-4">
            <div className="mb-4">
              <SidebarLink
                link={{
                  label: user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user?.email?.split('@')[0] || 'Usuário',
                  href: "/profile",
                  icon: user?.profileImageUrl ? (
                    <img
                      src={user.profileImageUrl}
                      className="h-7 w-7 min-w-[28px] min-h-[28px] flex-shrink-0 rounded-full object-cover border-2 border-emerald-400"
                      alt="Profile"
                    />
                  ) : (
                    <div className="h-7 w-7 min-w-[28px] min-h-[28px] flex-shrink-0 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
                      <User className="h-4 w-4 text-white" />
                    </div>
                  ),
                }}
              />
            </div>
            
            {/* Admin Panel - Only visible to admins */}
            {(user?.role === 'admin' || user?.role === 'superadmin') && (
              <div className="mb-4">
                <SidebarLink
                  link={{
                    label: "Admin Panel",
                    href: "/admin",
                    icon: <Shield className="h-5 w-5 flex-shrink-0 text-orange-400" />,
                  }}
                />
              </div>
            )}
            
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 group/sidebar py-3 px-3 rounded-lg hover:bg-red-500/10 transition-all duration-200 cursor-pointer border border-transparent hover:border-red-500/20 w-full"
            >
              <LogOut className="h-5 w-5 flex-shrink-0 text-red-400 group-hover/sidebar:text-red-300 transition-colors" />
              <motion.span
                animate={{
                  display: open ? "inline-block" : "none",
                  opacity: open ? 1 : 0,
                }}
                className="text-slate-200 group-hover/sidebar:text-red-300 text-sm group-hover/sidebar:translate-x-1 transition duration-200 whitespace-pre inline-block !p-0 !m-0 font-medium"
              >
                Sair
              </motion.span>
            </button>
          </div>
        </SidebarBody>
      </Sidebar>
      
      {/* Top Header with Notification Bell */}
      <div 
        className={`fixed top-0 right-0 z-40 bg-slate-950/95 backdrop-blur-sm border-b border-emerald-500/20 transition-all duration-300 ${
          open ? 'md:left-[280px]' : 'md:left-[70px]'
        } left-0`}
      >
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-semibold text-white">MetaFit</h2>
          </div>
          <div className="flex items-center gap-4">
            <NotificationBell />
            <div className="flex items-center gap-2">
              {user?.profileImageUrl ? (
                <img
                  src={user.profileImageUrl}
                  className="h-8 w-8 rounded-full object-cover border-2 border-emerald-400"
                  alt="Profile"
                />
              ) : (
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
                  <User className="h-4 w-4 text-white" />
                </div>
              )}
              <span className="text-sm text-slate-300 hidden sm:block">
                {user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user?.email?.split('@')[0] || 'Usuário'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content with dynamic margin for fixed sidebar and header */}
      <div 
        className={`min-h-screen transition-all duration-300 ml-0 pt-20 md:pt-20 ${
          open ? 'md:ml-[280px]' : 'md:ml-[70px]'
        }`}
      >
        <div className="w-full overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}

export const Logo = () => {
  return (
    <div className="font-normal flex items-center justify-center text-sm py-3 relative z-20">
      <img 
        src={logoExpanded} 
        alt="MetaFit AI" 
        className="h-12 w-auto object-contain"
      />
    </div>
  );
};

export const LogoIcon = () => {
  return (
    <div className="font-normal flex items-center justify-center text-sm py-3 relative z-20">
      <img 
        src={logoCollapsed} 
        alt="MetaFit" 
        className="h-10 w-10 object-contain"
      />
    </div>
  );
};