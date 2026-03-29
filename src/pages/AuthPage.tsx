import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { getUserByEmail, addUser, uid, getCompanies } from '@/lib/store';
import type { UserRole } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const AuthPage = () => {
  const { login } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('employee');
  const [employeeId, setEmployeeId] = useState('');
  const [error, setError] = useState('');

  const roles: { value: UserRole; label: string; desc: string; icon: string }[] = [
    { value: 'admin', label: 'Admin', desc: 'Full system control', icon: '🛡️' },
    { value: 'manager', label: 'Manager', desc: 'Team oversight & final review', icon: '📊' },
    { value: 'approver', label: 'Approver', desc: 'Review & approve expenses', icon: '✅' },
    { value: 'employee', label: 'Employee', desc: 'Submit & track expenses', icon: '👤' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isSignUp) {
      if (!name || !email || !password || !employeeId) { setError('All fields are required'); return; }
      if (getUserByEmail(email)) { setError('Email already registered'); return; }
      const companies = getCompanies();
      const companyId = companies[0]?.id || '';
      const newUser = { id: uid(), name, email, password, role, companyId, employeeId, createdAt: new Date().toISOString() };
      addUser(newUser);
      login(newUser);
    } else {
      if (!email || !password) { setError('Email and password required'); return; }
      const user = getUserByEmail(email);
      if (!user || user.password !== password) { setError('Invalid credentials'); return; }
      login(user);
    }
  };

  return (
    <div className="min-h-screen flex gradient-dark relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'linear-gradient(hsl(172 66% 40%) 1px, transparent 1px), linear-gradient(90deg, hsl(172 66% 40%) 1px, transparent 1px)', backgroundSize: '80px 80px' }} />
      <motion.div className="absolute top-20 -right-32 w-[500px] h-[500px] rounded-full opacity-10" style={{ background: 'radial-gradient(circle, hsl(172 66% 40%), transparent)' }}
        animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 5, repeat: Infinity }} />

      {/* Left branding */}
      <div className="hidden lg:flex flex-1 flex-col justify-center px-16 relative z-10">
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
          <div className="w-16 h-16 rounded-xl gradient-primary flex items-center justify-center mb-8 shadow-lg" style={{ boxShadow: '0 0 40px hsl(172 66% 40% / 0.3)' }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M7 17l-4-4 4-4" /><path d="M17 7l4 4-4 4" /><path d="M7 13h10" /></svg>
          </div>
          <h1 className="text-4xl font-bold font-display mb-3" style={{ color: 'hsl(0 0% 95%)' }}>
            Push<span className="text-gradient-primary">-</span>Pull System
          </h1>
          <p className="text-lg max-w-md" style={{ color: 'hsl(220 10% 55%)' }}>
            Intelligent reimbursement management with multi-level approvals, OCR verification, and real-time analytics.
          </p>
          <div className="mt-10 flex gap-6">
            {[{ n: '99.9%', l: 'Uptime' }, { n: '₹2Cr+', l: 'Processed' }, { n: '500+', l: 'Companies' }].map(s => (
              <div key={s.l}>
                <div className="text-2xl font-bold font-display text-gradient-primary">{s.n}</div>
                <div className="text-sm" style={{ color: 'hsl(220 10% 50%)' }}>{s.l}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center p-6 relative z-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
          className="w-full max-w-md bg-card rounded-2xl border border-border p-8 shadow-2xl">
          <h2 className="text-2xl font-bold font-display text-card-foreground mb-1">
            {isSignUp ? 'Create Account' : 'Welcome Back'}
          </h2>
          <p className="text-sm text-muted-foreground mb-6">
            {isSignUp ? 'Register to get started' : 'Sign in to your account'}
          </p>

          {error && <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <>
                <div>
                  <Label className="text-card-foreground">Full Name</Label>
                  <Input value={name} onChange={e => setName(e.target.value)} placeholder="John Doe" className="mt-1" />
                </div>
                <div>
                  <Label className="text-card-foreground">Employee ID</Label>
                  <Input value={employeeId} onChange={e => setEmployeeId(e.target.value)} placeholder="EMP-001" className="mt-1" />
                </div>
              </>
            )}
            <div>
              <Label className="text-card-foreground">Email</Label>
              <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" className="mt-1" />
            </div>
            <div>
              <Label className="text-card-foreground">Password</Label>
              <Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" className="mt-1" />
            </div>

            {isSignUp && (
              <div>
                <Label className="text-card-foreground mb-2 block">Select Role</Label>
                <div className="grid grid-cols-2 gap-2">
                  {roles.map(r => (
                    <button key={r.value} type="button" onClick={() => setRole(r.value)}
                      className={`p-3 rounded-lg border text-left transition-all text-sm ${role === r.value ? 'border-primary bg-primary/10 shadow-sm' : 'border-border hover:border-primary/30'}`}>
                      <div className="text-lg mb-0.5">{r.icon}</div>
                      <div className="font-medium text-card-foreground">{r.label}</div>
                      <div className="text-xs text-muted-foreground">{r.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <Button type="submit" className="w-full gradient-primary text-primary-foreground font-semibold h-11">
              {isSignUp ? 'Create Account' : 'Sign In'}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-muted-foreground">
            {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button onClick={() => { setIsSignUp(!isSignUp); setError(''); }} className="text-primary font-medium hover:underline">
              {isSignUp ? 'Sign In' : 'Sign Up'}
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default AuthPage;
