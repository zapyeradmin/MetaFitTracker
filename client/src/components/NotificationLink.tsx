import { useState } from "react";
import { Bell, BellRing } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useNotifications } from "@/hooks/useNotifications";
import NotificationCenter from "./NotificationCenter";
import { motion } from "framer-motion";

interface NotificationLinkProps {
  open?: boolean;
}

export default function NotificationLink({ open = true }: NotificationLinkProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const { unreadCount } = useNotifications();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowNotifications(true);
  };

  return (
    <>
      <div 
        onClick={handleClick}
        className="flex items-center gap-3 group/sidebar py-3 px-3 rounded-lg hover:bg-emerald-500/10 transition-all duration-200 cursor-pointer border border-transparent hover:border-emerald-500/20"
      >
        <div className="relative">
          {unreadCount > 0 ? (
            <motion.div
              animate={{ 
                rotate: [0, 15, -15, 0],
                scale: [1, 1.1, 1]
              }}
              transition={{ 
                duration: 0.6, 
                repeat: Infinity, 
                repeatDelay: 2,
                ease: "easeInOut"
              }}
              className="relative"
            >
              <BellRing className="h-6 w-6 flex-shrink-0 text-emerald-400 group-hover/sidebar:text-emerald-300 transition-colors drop-shadow-lg" />
              {/* Pulse effect */}
              <motion.div
                animate={{ 
                  scale: [1, 1.4, 1],
                  opacity: [0.7, 0, 0.7]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="absolute inset-0 rounded-full bg-emerald-400/30"
              />
            </motion.div>
          ) : (
            <Bell className="h-6 w-6 flex-shrink-0 text-emerald-400 group-hover/sidebar:text-emerald-300 transition-colors" />
          )}
          
          {unreadCount > 0 && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ 
                scale: 1, 
                opacity: 1,
              }}
              transition={{ 
                type: "spring", 
                stiffness: 400, 
                damping: 25,
                delay: 0.1
              }}
              className="absolute -top-2 -right-2"
            >
              <motion.div
                animate={{ 
                  scale: [1, 1.2, 1],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <Badge 
                  className="h-5 w-5 p-0 flex items-center justify-center bg-gradient-to-r from-emerald-500 via-emerald-400 to-teal-500 text-white text-xs font-bold border-2 border-slate-900 shadow-xl rounded-full animate-pulse"
                >
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Badge>
              </motion.div>
            </motion.div>
          )}
        </div>
        
        <motion.span
          animate={{
            display: open ? "inline-block" : "none",
            opacity: open ? 1 : 0,
          }}
          className="text-slate-200 group-hover/sidebar:text-emerald-300 text-base group-hover/sidebar:translate-x-1 transition duration-200 whitespace-pre inline-block !p-0 !m-0 font-semibold"
        >
          Notificações
        </motion.span>
      </div>

      <NotificationCenter 
        isOpen={showNotifications} 
        onClose={() => setShowNotifications(false)} 
      />
    </>
  );
}