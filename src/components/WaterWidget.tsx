import React from 'react';
import { motion } from 'motion/react';
import { Droplets, Plus } from 'lucide-react';
import { collection, doc, setDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface WaterWidgetProps {
  amount: number;
}

export default function WaterWidget({ amount }: WaterWidgetProps) {
  const target = 3000; // 3L
  const percentage = (amount / target) * 100;

  return (
    <div className="bento-card h-full bg-gradient-to-br from-blue-600/20 to-transparent border-neon-blue/20">
      <span className="text-xs uppercase tracking-[0.2em] text-white/50 font-mono mb-4">Hydration Index</span>
      
      <div className="flex-1 flex flex-col justify-end">
        <div className="flex items-end gap-1.5 mb-2">
          {[1, 2, 3, 4, 5].map((idx) => {
            const isFilled = amount >= (target / 5) * idx;
            return (
              <motion.div 
                key={idx}
                initial={{ height: 0 }}
                animate={{ height: '3rem' }}
                className={`flex-1 rounded-sm transition-colors ${isFilled ? 'bg-neon-blue' : 'bg-neon-blue/20'}`}
              />
            );
          })}
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold font-mono">{ (amount / 1000).toFixed(1) }</span>
          <span className="text-sm font-normal opacity-50 underline font-mono">L</span>
        </div>
      </div>

       <div className="flex gap-2 mt-4">
        {[250, 500].map((ml) => (
          <button 
            key={ml}
            className="flex-1 text-[10px] bg-white/5 hover:bg-neon-blue hover:text-white border border-white/5 transition-all font-bold py-1.5 rounded-lg opacity-60 hover:opacity-100 font-mono"
          >
            +{ml}
          </button>
        ))}
      </div>
    </div>
  );
}
