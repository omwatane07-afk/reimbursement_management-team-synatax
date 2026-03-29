import { useState, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import WelcomeScreen from '@/components/WelcomeScreen';
import AuthPage from '@/pages/AuthPage';
import AdminDashboard from '@/pages/AdminDashboard';
import EmployeeDashboard from '@/pages/EmployeeDashboard';
import ApproverDashboard from '@/pages/ApproverDashboard';
import ManagerDashboard from '@/pages/ManagerDashboard';

const Index = () => {
  const { user } = useAuth();
  const [showWelcome, setShowWelcome] = useState(true);

  const handleWelcomeComplete = useCallback(() => setShowWelcome(false), []);

  if (showWelcome) return <WelcomeScreen onComplete={handleWelcomeComplete} />;
  if (!user) return <AuthPage />;

  switch (user.role) {
    case 'admin': return <AdminDashboard />;
    case 'manager': return <ManagerDashboard />;
    case 'approver': return <ApproverDashboard />;
    case 'employee': return <EmployeeDashboard />;
    default: return <AuthPage />;
  }
};

export default Index;
