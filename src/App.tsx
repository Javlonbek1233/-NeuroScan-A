import React, { useEffect, useState } from 'react';
import { auth, signInWithGoogle } from './lib/firebase';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, Beaker, Brain, Droplets, Moon, User as UserIcon, LogOut, ChevronRight, Sparkles } from 'lucide-react';
import Dashboard from './components/Dashboard';
import AiChat from './components/AiChat';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-medical-bg">
        <motion.div
          animate={{ rotate: 360, scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-neon-cyan"
        >
          <Activity size={48} />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen selection:bg-neon-cyan/30">
      <div className="scan-line" />
      
      {!user ? (
        <LandingPage onSignIn={signInWithGoogle} />
      ) : (
        <main className="max-w-[1400px] mx-auto px-6 py-10 min-h-screen flex flex-col">
          <header className="flex justify-between items-center mb-10 h-14">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-neon-cyan to-blue-600 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.3)] border border-white/10">
                <Brain className="text-white" size={28} />
              </div>
              <div className="flex flex-col">
                <span className="text-3xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-neon-cyan font-mono leading-none">
                  NEUROSCAN <span className="font-light">AI</span>
                </span>
                <div className="flex gap-3 text-[10px] font-bold uppercase tracking-[0.3em] text-white/30 font-mono mt-1">
                  <span>V3.2.1</span>
                  <span className="text-neon-cyan/50">•</span>
                  <span>Neural Mesh: Active</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="hidden lg:flex gap-6 text-[10px] font-bold uppercase tracking-[0.2em] text-neon-cyan/60 font-mono">
                <span>Core Analytics: 100%</span>
                <span>Latency: 12ms</span>
              </div>
              
              <div className="flex items-center gap-3 bg-white/5 border border-white/10 p-1.5 pr-4 rounded-2xl">
                <div className="w-9 h-9 rounded-xl border border-neon-cyan/30 bg-white/5 overflow-hidden p-0.5">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="Profile" className="w-full h-full rounded-lg object-cover" />
                  ) : (
                    <div className="w-full h-full rounded-lg bg-neon-cyan/20 flex items-center justify-center text-neon-cyan font-mono font-bold">
                      {user.displayName?.charAt(0)}
                    </div>
                  )}
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-white/90">{user.displayName}</span>
                  <button 
                    onClick={() => signOut(auth)}
                    className="text-[9px] uppercase tracking-widest text-white/30 hover:text-red-400 transition-colors text-left"
                  >
                    Terminate Session
                  </button>
                </div>
              </div>
            </div>
          </header>

          <Dashboard user={user} />
          
          <footer className="mt-auto pt-10 flex justify-between items-center text-[10px] uppercase tracking-[0.3em] text-white/10 font-mono">
            <div className="flex gap-8">
              <span>Bio-Signature: Julian_S_0x</span>
              <span>Hardware: NeuroLink G5</span>
            </div>
            <div className="flex gap-8">
              <span>Encryption: Quantum-2048</span>
              <span>Sync: Real-time</span>
            </div>
          </footer>
          
          <AiChat />
        </main>
      )}
    </div>
  );
}

function LandingPage({ onSignIn }: { onSignIn: () => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-radial-gradient(circle at 50% 50%, #00f2ff10, transparent 70%)" />
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-neon-cyan/5 rounded-full blur-[100px]" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-neon-blue/5 rounded-full blur-[100px]" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center z-10 max-w-2xl px-6"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-neon-cyan/10 border border-neon-cyan/20 text-neon-cyan text-xs font-mono mb-8">
          <Sparkles size={14} />
          <span>ADVANCED HEALTH INTELLIGENCE</span>
        </div>
        
        <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-6 font-mono leading-none">
          NEURO<span className="text-neon-cyan">SCAN</span>
        </h1>
        <p className="text-lg text-white/60 mb-10 leading-relaxed max-w-lg mx-auto">
          Synchronize your biological data with our advanced AI interface. 
          Real-time diagnostics, mood analysis, and neural wellness optimization.
        </p>

        <button
          onClick={onSignIn}
          className="group relative flex items-center gap-3 mx-auto px-8 py-4 bg-neon-cyan text-medical-bg font-bold rounded-lg overflow-hidden hover:scale-105 transition-transform"
        >
          <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500 ease-in-out" />
          <UserIcon size={20} />
          <span>ESTABLISH UPLINK</span>
          <ChevronRight size={20} />
        </button>

        <div className="mt-24 grid grid-cols-3 gap-8 border-t border-white/10 pt-8">
          {[
            { icon: Droplets, label: 'Hydration' },
            { icon: Moon, label: 'Sleep' },
            { icon: Activity, label: 'Vitals' }
          ].map((item, i) => (
            <div key={i} className="flex flex-col items-center gap-2 opaicty-50">
              <item.icon size={20} className="text-neon-cyan" />
              <span className="text-[10px] uppercase tracking-widest text-white/40">{item.label}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
