import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { User, Notification } from '@/lib/store';
import {
  getCurrentUser, setCurrentUser as storeSetUser, logout as storeLogout,
  getNotifications, addNotification as storeAddNotif, markNotificationRead as storeMarkRead,
  seedData, uid
} from '@/lib/store';

interface AuthContextType {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
  notifications: Notification[];
  addNotification: (n: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void;
  markRead: (id: string) => void;
  refreshNotifications: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => { seedData(); setUser(getCurrentUser()); }, []);

  const refreshNotifications = useCallback(() => {
    if (!user) return;
    setNotifications(getNotifications().filter(n => n.userId === user.id).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  }, [user]);

  useEffect(() => { refreshNotifications(); }, [refreshNotifications]);

  const login = (u: User) => { storeSetUser(u); setUser(u); };
  const doLogout = () => { storeLogout(); setUser(null); setNotifications([]); };
  const addNotification = (n: Omit<Notification, 'id' | 'createdAt' | 'read'>) => {
    storeAddNotif({ ...n, id: uid(), createdAt: new Date().toISOString(), read: false });
    refreshNotifications();
  };
  const markRead = (id: string) => { storeMarkRead(id); refreshNotifications(); };

  return (
    <AuthContext.Provider value={{ user, login, logout: doLogout, notifications, addNotification, markRead, refreshNotifications }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
