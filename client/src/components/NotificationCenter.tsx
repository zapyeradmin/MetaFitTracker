import { useState } from "react";
import { Bell, X, Check, Clock, Utensils, Droplet, Dumbbell, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useNotifications } from "@/hooks/useNotifications";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

const notificationIcons = {
  meal: Utensils,
  water: Droplet,
  workout: Dumbbell,
  progress: TrendingUp,
  custom: Bell,
};

const notificationColors = {
  meal: "text-orange-400",
  water: "text-blue-400",
  workout: "text-purple-400",
  progress: "text-emerald-400",
  custom: "text-gray-400",
};

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationCenter({ isOpen, onClose }: NotificationCenterProps) {
  const { notifications, unreadCount, markAsRead, deleteNotification, isMarkingAsRead, isDeleting } = useNotifications();

  if (!isOpen) return null;

  const handleMarkAsRead = (notificationId: string) => {
    markAsRead(notificationId);
  };

  const handleDelete = (notificationId: string) => {
    deleteNotification(notificationId);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm flex items-start justify-center pt-16">
      <div className="w-full max-w-md mx-4 bg-slate-900/95 backdrop-blur-xl border border-emerald-500/20 rounded-2xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-500/20 to-teal-500/20">
              <Bell className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Notificações</h2>
              {unreadCount > 0 && (
                <p className="text-sm text-slate-400">{unreadCount} não lida{unreadCount !== 1 ? 's' : ''}</p>
              )}
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Notifications List */}
        <ScrollArea className="max-h-96">
          {notifications.length === 0 ? (
            <div className="p-8 text-center">
              <Bell className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400">Nenhuma notificação</p>
            </div>
          ) : (
            <div className="p-2">
              {notifications.map((notification) => {
                const IconComponent = notificationIcons[notification.type as keyof typeof notificationIcons] || Bell;
                const iconColor = notificationColors[notification.type as keyof typeof notificationColors] || "text-gray-400";
                
                return (
                  <div
                    key={notification.id}
                    className={`p-4 rounded-xl border mb-2 transition-all duration-200 ${
                      notification.isRead 
                        ? 'bg-slate-800/50 border-slate-700/50' 
                        : 'bg-slate-800/80 border-emerald-500/30 shadow-lg'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg bg-slate-700/50 ${iconColor}`}>
                        <IconComponent className="w-4 h-4" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-medium text-white text-sm leading-tight">
                            {notification.title}
                          </h3>
                          {!notification.isRead && (
                            <Badge className="bg-emerald-500/20 text-emerald-400 text-xs">
                              Nova
                            </Badge>
                          )}
                        </div>
                        
                        <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                          {notification.message}
                        </p>
                        
                        <div className="flex items-center justify-between mt-3">
                          <span className="text-xs text-slate-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDistanceToNow(new Date(notification.scheduledFor), { 
                              addSuffix: true, 
                              locale: ptBR 
                            })}
                          </span>
                          
                          <div className="flex items-center gap-1">
                            {!notification.isRead && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleMarkAsRead(notification.id)}
                                disabled={isMarkingAsRead}
                                className="h-7 px-2 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10"
                              >
                                <Check className="w-3 h-3" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(notification.id)}
                              disabled={isDeleting}
                              className="h-7 px-2 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                            >
                              <X className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  );
}