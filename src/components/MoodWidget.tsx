import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Brain, Send, Smile, Meh, Frown, Sparkles } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface MoodWidgetProps {
  logs: any[];
  userId: string;
}

export default function MoodWidget({ logs, userId }: MoodWidgetProps) {
  const [note, setNote] = useState("");
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const moods = [
    { icon: Frown, score: 1, label: "Critical", color: "text-red-400", emoji: "😫" },
    { icon: Meh, score: 3, label: "Neutral", color: "text-yellow-400", emoji: "😐" },
    { icon: Smile, score: 5, label: "Balanced", color: "text-neon-cyan", emoji: "🧘‍♂️" }
  ];

  const currentMood = logs[0] ? moods.find(m => m.score === logs[0].moodScore) || moods[1] : moods[1];

  const submitLog = async () => {
    if (selectedMood === null || submitting) return;
    setSubmitting(true);
    try {
      await addDoc(collection(db, `users/${userId}/moodLogs`), {
        userId,
        moodScore: selectedMood,
        moodLabel: moods.find(m => m.score === selectedMood)?.label,
        notes: note,
        timestamp: serverTimestamp()
      });
      setNote("");
      setSelectedMood(null);
    } catch (e) {
      console.error(e);
    }
    setSubmitting(false);
  };

  return (
    <div className="bento-card h-full bg-[#1A2229] border-white/5">
      <div className="flex justify-between items-start mb-4">
        <span className="text-xs uppercase tracking-[0.2em] text-white/50 font-mono">Neural State</span>
        <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.5)]"></div>
      </div>

      <div className="flex items-center gap-4 mb-6">
        <div className="text-4xl">{currentMood.emoji}</div>
        <div>
          <h3 className="font-bold text-lg font-mono leading-tight">{currentMood.label}</h3>
          <p className="text-[10px] text-white/30 uppercase tracking-widest font-mono">Alpha Frequency: Stable</p>
        </div>
      </div>

      <div className="mt-auto space-y-4">
        <div className="flex gap-2">
          {moods.map((m) => (
            <button
              key={m.score}
              onClick={() => setSelectedMood(m.score)}
              className={`flex-1 p-2 rounded-xl border transition-all ${
                selectedMood === m.score 
                ? 'bg-white/10 border-white/20 scale-95' 
                : 'bg-white/5 border-transparent opacity-40 hover:opacity-100'
              }`}
            >
              <m.icon className={m.color} size={18} />
            </button>
          ))}
        </div>
        
        {selectedMood && (
           <div className="relative">
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Inject telemetry..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-[10px] focus:outline-none focus:border-neon-cyan/50 font-mono mb-2"
            />
            <button 
              onClick={submitLog}
              className="w-full py-1.5 bg-neon-cyan text-medical-bg rounded-lg text-[10px] font-bold uppercase tracking-widest"
            >
              Sync Log
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
