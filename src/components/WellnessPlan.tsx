import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Loader2, ChevronRight, Brain, Zap, Moon } from 'lucide-react';
import { generateWellnessPlan } from '../services/geminiService';

interface WellnessPlanProps {
  mood: string;
  activity: number;
}

export default function WellnessPlan({ mood, activity }: WellnessPlanProps) {
  const [plan, setPlan] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const generatePlan = async () => {
    setLoading(true);
    const result = await generateWellnessPlan(mood, activity);
    setPlan(result);
    setLoading(false);
  };

  return (
    <div className="bento-card h-full bg-gradient-to-br from-neon-cyan/5 to-purple-500/5 min-h-[300px]">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Sparkles className="text-neon-cyan" size={20} />
          <h3 className="font-mono font-bold text-xs uppercase tracking-widest text-white/60">Neural Wellness Protocol</h3>
        </div>
      </div>

      {!plan ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <p className="text-white/40 text-sm mb-6 max-w-xs mx-auto italic font-mono">
            Synchronize biological sensors to generate current optimization protocol.
          </p>
          <button
            onClick={generatePlan}
            disabled={loading}
            className="px-8 py-3 bg-neon-cyan text-medical-bg font-bold rounded-xl hover:scale-105 transition-all flex items-center gap-2 disabled:opacity-50 font-mono text-sm tracking-widest"
          >
            {loading ? <Loader2 className="animate-spin" /> : <Zap size={18} />}
            <span>GENERATE PROTOCOL</span>
          </button>
        </div>
      ) : (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {plan.split('\n').filter(line => line.trim()).map((line, i) => {
                 if (line.startsWith('#')) {
                   return <h4 key={i} className="col-span-full text-neon-cyan font-bold mt-4 mb-2 uppercase tracking-[0.2em] font-mono text-xs">{line.replace(/#/g, '')}</h4>;
                 }
                 if (line.trim().startsWith('-')) {
                    return (
                      <div key={i} className="flex items-start gap-3 p-3 bg-white/5 border border-white/5 rounded-2xl">
                        <ChevronRight size={14} className="text-neon-cyan shrink-0 mt-0.5" />
                        <span className="text-xs leading-relaxed text-white/70">{line.replace('-', '')}</span>
                      </div>
                    );
                 }
                 return null;
               })}
            </div>
            <button
              onClick={() => setPlan(null)}
              className="text-[10px] text-white/30 uppercase tracking-[0.2em] hover:text-neon-cyan transition-colors font-mono mt-4"
            >
              Recalibrate Dataset
            </button>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
