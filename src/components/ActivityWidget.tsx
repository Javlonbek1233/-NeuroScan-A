import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Activity, Zap, Heart, RefreshCw } from 'lucide-react';

interface ActivityWidgetProps {
  steps: number;
}

export default function ActivityWidget({ steps: initialSteps }: ActivityWidgetProps) {
  const [steps, setSteps] = useState(initialSteps);
  const [isSyncing, setIsSyncing] = useState(false);
  const target = 10000;
  const percentage = (steps / target) * 100;

  const syncDevice = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setSteps(prev => prev + Math.floor(Math.random() * 500) + 100);
      setIsSyncing(false);
    }, 1500);
  };

  return (
    <div className="bento-card h-full bg-white/5 border-white/10 group">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs uppercase tracking-[0.2em] text-white/50 font-mono">Energy Expenditure</span>
        <button 
          onClick={syncDevice}
          disabled={isSyncing}
          className="p-1.5 rounded-lg border border-emerald-400/30 text-emerald-400 hover:bg-emerald-400 hover:text-medical-bg transition-colors"
        >
          <RefreshCw size={12} className={isSyncing ? 'animate-spin' : ''} />
        </button>
      </div>

      <div className="flex items-center justify-between gap-6">
        <div className="flex flex-col">
          <div className="text-4xl font-bold font-mono tracking-tighter">
            {steps.toLocaleString()} <span className="text-lg font-light opacity-30 font-sans">kcal</span>
          </div>
          <p className="text-[10px] text-white/30 uppercase tracking-[0.2em] font-mono mt-1">Daily Burn Cycle</p>
        </div>

        <div className="flex gap-8 border-l border-white/10 pl-8 shrink-0">
          <div className="text-center">
            <div className="text-neon-cyan font-bold font-mono text-lg">12.4k</div>
            <div className="text-[9px] uppercase text-white/30 font-mono tracking-widest">Steps</div>
          </div>
          <div className="text-center">
            <div className="text-neon-blue font-bold font-mono text-lg">42m</div>
            <div className="text-[9px] uppercase text-white/30 font-mono tracking-widest">Active</div>
          </div>
        </div>
      </div>

      <div className="mt-auto pt-6 flex items-center justify-between border-t border-white/5">
        <div className="flex items-center gap-2">
           <Heart size={14} className="text-red-500 animate-pulse" />
           <span className="text-xs font-mono font-bold">72 <span className="text-[10px] font-normal opacity-40">BPM</span></span>
        </div>
        <div className="h-1 flex-1 mx-4 bg-white/5 rounded-full overflow-hidden">
          <div className="h-full bg-emerald-500 w-[65%]" />
        </div>
        <span className="text-[10px] font-mono text-white/30 uppercase">Peak Flow</span>
      </div>
    </div>
  );
}
