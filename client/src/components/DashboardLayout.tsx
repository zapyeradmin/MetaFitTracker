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
  Bell,
  Menu,
  X
} from "lucide-react";
import { motion } from "framer-motion";
import logoExpanded from "@assets/logo-metafit-ai_1750995020911.png";
import logoCollapsed from "@assets/logo-recolhida_1750995020912.png";
import adminIcon from "@assets/admin_1751003650047.png";
import NotificationLink from "./NotificationLink";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [open, setOpen] = useState(true);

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
      icon: <LayoutDashboard className="h-6 w-6 flex-shrink-0" />,
    },
    {
      label: "Meta Dados",
      href: "/meta-dados",
      icon: <Database className="h-6 w-6 flex-shrink-0" />,
    },
    {
      label: "Nutrição",
      href: "/nutrition",
      icon: <Utensils className="h-6 w-6 flex-shrink-0" />,
    },
    {
      label: "Lembretes",
      href: "/reminders",
      icon: <Bell className="h-6 w-6 flex-shrink-0" />,
    },
    {
      label: "Relatórios",
      href: "/reports",
      icon: <BarChart3 className="h-6 w-6 flex-shrink-0" />,
    },
    {
      label: "Configurações",
      href: "/settings",
      icon: <Settings className="h-6 w-6 flex-shrink-0" />,
    },
  ];

  return (
    <div className="bg-slate-950 w-full min-h-screen">
      <Sidebar open={open} setOpen={setOpen}>
        <SidebarBody className="justify-between gap-10">
          <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
            {/* Header with Logo and Toggle Button */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex-1">
                {open && <Logo />}
              </div>
              <button
                onClick={() => setOpen(!open)}
                className="flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 hover:border-emerald-500/40 transition-all duration-200 text-emerald-400 hover:text-emerald-300 ml-[0px] mr-[0px] mt-[15px] mb-[15px]"
              >
                {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
            
            <div className="flex flex-col gap-2">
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
                      className="h-8 w-8 min-w-[32px] min-h-[32px] flex-shrink-0 rounded-full object-cover border-2 border-emerald-400"
                      alt="Profile"
                    />
                  ) : (
                    <div className="h-8 w-8 min-w-[32px] min-h-[32px] flex-shrink-0 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
                      <User className="h-5 w-5 text-white" />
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
                    icon: (
                      <img
                        src={adminIcon}
                        className="h-6 w-6 flex-shrink-0 filter brightness-0 saturate-100 invert"
                        style={{ filter: 'brightness(0) saturate(100%) invert(60%) sepia(70%) saturate(2400%) hue-rotate(120deg) brightness(95%) contrast(85%)' }}
                        alt="Admin"
                      />
                    ),
                  }}
                />
              </div>
            )}
            
            {/* Notifications */}
            <div className="mb-4">
              <NotificationLink open={open} />
            </div>
            
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 group/sidebar py-3 px-3 rounded-lg hover:bg-red-500/10 transition-all duration-200 cursor-pointer border border-transparent hover:border-red-500/20 w-full"
            >
              <LogOut className="h-6 w-6 flex-shrink-0 text-red-400 group-hover/sidebar:text-red-300 transition-colors" />
              <motion.span
                animate={{
                  display: open ? "inline-block" : "none",
                  opacity: open ? 1 : 0,
                }}
                className="text-slate-200 group-hover/sidebar:text-red-300 text-base group-hover/sidebar:translate-x-1 transition duration-200 whitespace-pre inline-block !p-0 !m-0 font-semibold"
              >
                Sair
              </motion.span>
            </button>
          </div>
        </SidebarBody>
      </Sidebar>
      {/* Main Content with dynamic margin for fixed sidebar */}
      <div 
        className={`min-h-screen transition-all duration-300 ml-0 pt-16 md:pt-0 ${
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