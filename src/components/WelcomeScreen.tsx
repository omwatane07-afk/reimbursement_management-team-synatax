import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface WelcomeScreenProps {
  onComplete: () => void;
}

const WelcomeScreen = ({ onComplete }: WelcomeScreenProps) => {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 600);
    const t2 = setTimeout(() => setPhase(2), 1800);
    const t3 = setTimeout(() => setPhase(3), 3000);
    const t4 = setTimeout(() => onComplete(), 4200);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden gradient-dark">
      {/* Animated background circles */}
      <motion.div className="absolute w-[600px] h-[600px] rounded-full opacity-20" style={{ background: 'radial-gradient(circle, hsl(172 66% 40% / 0.4), transparent)' }}
        animate={{ scale: [1, 1.3, 1], x: [0, 50, 0], y: [0, -30, 0] }} transition={{ duration: 4, repeat: Infinity }} />
      <motion.div className="absolute w-[400px] h-[400px] rounded-full opacity-15" style={{ background: 'radial-gradient(circle, hsl(38 92% 55% / 0.3), transparent)' }}
        animate={{ scale: [1.2, 1, 1.2], x: [0, -40, 0], y: [0, 40, 0] }} transition={{ duration: 3, repeat: Infinity, delay: 0.5 }} />

      {/* Grid lines */}
      <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'linear-gradient(hsl(172 66% 40%) 1px, transparent 1px), linear-gradient(90deg, hsl(172 66% 40%) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />

      <div className="relative text-center z-10">
        {/* Logo icon */}
        <motion.div initial={{ scale: 0, rotate: -180 }} animate={phase >= 0 ? { scale: 1, rotate: 0 } : {}} transition={{ type: 'spring', damping: 15, stiffness: 100 }}
          className="mx-auto mb-8 w-24 h-24 rounded-2xl gradient-primary flex items-center justify-center shadow-lg" style={{ boxShadow: '0 0 60px hsl(172 66% 40% / 0.4)' }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M7 17l-4-4 4-4" /><path d="M17 7l4 4-4 4" /><path d="M7 13h10" />
          </svg>
        </motion.div>

        {/* Title */}
        <motion.h1 initial={{ opacity: 0, y: 30 }} animate={phase >= 1 ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.7 }}
          className="text-5xl md:text-7xl font-bold font-display tracking-tight mb-4">
          <span className="text-gradient-primary">Push</span>
          <span style={{ color: 'hsl(0 0% 90%)' }}>-</span>
          <span className="text-gradient-primary">Pull</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p initial={{ opacity: 0, y: 20 }} animate={phase >= 2 ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }}
          className="text-lg md:text-xl font-body max-w-md mx-auto" style={{ color: 'hsl(220 10% 60%)' }}>
          Smart Reimbursement Management System
        </motion.p>

        {/* Tagline */}
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={phase >= 3 ? { opacity: 1, scale: 1 } : {}} transition={{ duration: 0.5 }}
          className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium" style={{ background: 'hsl(172 66% 40% / 0.15)', color: 'hsl(172 66% 60%)' }}>
          <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: 'hsl(172 66% 50%)' }} />
          Initializing system...
        </motion.div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
