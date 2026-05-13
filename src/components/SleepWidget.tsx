import React from 'react';
import { motion } from 'motion/react';
import { Moon, Clock } from 'lucide-react';

interface SleepWidgetProps {
  minutes: number;
}

export default function SleepWidget({ minutes }: SleepWidgetProps) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  const percentage = (minutes / (8 * 60)) * 100; // Based on 8h target

  return (
    <div className="bento-card h-full bg-gradient-to-t from-[#0A1118] to-[#15202B] border-white/5">
      <div className="flex justify-between items-start mb-6">
        <span className="text-xs uppercase tracking-[0.2em] text-white/50 font-mono">Sleep Analysis</span>
        <Moon className="text-neon-blue" size={20} />
      </div>

      <div className="flex-1">
        <div className="text-4xl font-bold mb-1 font-mono tracking-tighter">{hours}h {remainingMinutes}m</div>
        <p className="text-xs text-neon-blue/60 mb-8 font-mono italic">Deep Sleep: 2h 15m</p>
        
        <div className="space-y-4">
          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(percentage, 100)}%` }}
              className="h-full bg-neon-blue"
            />
          </div>
          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: "45%" }}
              className="h-full bg-purple-500"
            />
          </div>
        </div>
      </div>

      <div className="mt-8">
        <div className="p-3 bg-white/5 rounded-2xl border border-white/5 text-[10px] text-white/60 leading-tight font-mono italic">
          AI Suggestion: Sleep 20 mins earlier tonight for optimal REM calibration.
        </div>
      </div>
    </div>
  );
}
