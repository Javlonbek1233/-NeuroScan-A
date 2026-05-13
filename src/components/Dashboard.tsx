import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { collection, query, where, onSnapshot, orderBy, limit, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { motion } from 'motion/react';
import { Droplets, Moon, Brain, Activity, Zap, TrendingUp, AlertCircle, Sparkles } from 'lucide-react';
import { generateHealthTips } from '../services/geminiService';
import SleepWidget from './SleepWidget';
import WaterWidget from './WaterWidget';
import MoodWidget from './MoodWidget';
import ActivityWidget from './ActivityWidget';
import WellnessPlan from './WellnessPlan';

interface DashboardProps {
  user: User;
}

export default function Dashboard({ user }: DashboardProps) {
  const [metrics, setMetrics] = useState<any>(null);
  const [moodLogs, setMoodLogs] = useState<any[]>([]);
  const [aiTips, setAiTips] = useState<string>("");
  const [loadingTips, setLoadingTips] = useState(false);

  useEffect(() => {
    // Listen for health metrics
    const metricsRef = collection(db, `users/${user.uid}/healthMetrics`);
    const q = query(metricsRef, orderBy('date', 'desc'), limit(1));
    
    const unsubscribeMetrics = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        setMetrics(snapshot.docs[0].data());
      } else {
        // Sample seed data for new users
        setMetrics({
          steps: 4500,
          sleepMinutes: 420,
          waterIntakeMl: 1200,
          heartRateAvg: 72,
          date: new Date().toISOString().split('T')[0]
        });
      }
    });

    // Listen for mood logs
    const moodRef = collection(db, `users/${user.uid}/moodLogs`);
    const moodQ = query(moodRef, orderBy('timestamp', 'desc'), limit(5));
    const unsubscribeMood = onSnapshot(moodQ, (snapshot) => {
      setMoodLogs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubscribeMetrics();
      unsubscribeMood();
    };
  }, [user.uid]);

  const fetchAiTips = async () => {
    if (!metrics) return;
    setLoadingTips(true);
    const tips = await generateHealthTips(metrics);
    setAiTips(tips);
    setLoadingTips(false);
  };

  useEffect(() => {
    if (metrics && !aiTips) {
      fetchAiTips();
    }
  }, [metrics]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-4 gap-4 pb-20 auto-rows-fr">
      {/* Main Insight Card */}
      <div className="lg:col-span-2 lg:row-span-2 bg-gradient-to-br from-cyan-900/20 to-blue-900/10 border border-neon-cyan/20 rounded-3xl p-8 relative overflow-hidden backdrop-blur-md">
        <div className="absolute top-0 right-0 p-4">
          <span className="px-3 py-1 bg-neon-cyan text-black text-[10px] font-bold rounded-full uppercase">AI Insight</span>
        </div>
        <div className="absolute -bottom-10 -right-10 opacity-5 group-hover:opacity-10 transition-opacity">
          <Zap size={200} className="text-neon-cyan" />
        </div>
        
        <h2 className="text-3xl font-light mb-4">Daily Health <span className="font-bold">Integrity</span></h2>
        <p className="text-white/60 text-sm mb-8 max-w-sm leading-relaxed">
          Your biometric patterns indicate a slight efficiency spike in neural synchronization. 
          {aiTips ? ` Predictive analysis: ${aiTips.split('.')[0]}.` : ""}
        </p>
        
        <div className="flex items-end gap-1.5 h-32 mb-4 w-full">
          {[40, 60, 50, 80, 95, 40, 30].map((h, i) => (
            <motion.div 
              key={i}
              initial={{ height: 0 }}
              animate={{ height: `${h}%` }}
              transition={{ delay: i * 0.1, duration: 1 }}
              className={`flex-1 rounded-t-lg ${i === 4 ? 'bg-neon-cyan shadow-[0_0_20px_rgba(34,211,238,0.4)]' : 'bg-neon-cyan/20'}`}
            />
          ))}
        </div>
        <div className="flex justify-between text-[10px] text-white/30 uppercase tracking-widest font-mono">
          <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
        </div>
      </div>

      {/* Daily Health Score Circle */}
      <div className="lg:col-span-1 lg:row-span-2 bento-card items-center justify-center bg-white/5 border border-white/10 rounded-3xl">
        <div className="relative w-40 h-40 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90">
            <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-white/5" />
            <motion.circle 
              cx="50" 
              cy="50" 
              r="45" 
              stroke="currentColor" 
              strokeWidth="6" 
              fill="transparent" 
              strokeLinecap="round"
              initial={{ strokeDasharray: "0 283" }}
              animate={{ strokeDasharray: `${(metrics?.healthScore || 85) * 2.83} 283` }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="text-neon-cyan drop-shadow-[0_0_10px_rgba(34,211,238,0.6)]"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-6xl font-bold font-mono tracking-tighter">{metrics?.healthScore || 85}</span>
            <span className="text-[10px] uppercase text-neon-cyan tracking-[0.2em] font-mono mt-1">Score</span>
          </div>
        </div>
        <div className="mt-8 text-center">
          <p className="text-xs text-white/40 font-mono">+12% BIOMETRIC VELOCITY</p>
        </div>
      </div>

      {/* Mood Analysis */}
      <div className="lg:col-span-1 lg:row-span-1">
        <MoodWidget logs={moodLogs} userId={user.uid} />
      </div>

      {/* Water Intake */}
      <div className="lg:col-span-1 lg:row-span-1">
        <WaterWidget amount={metrics?.waterIntakeMl || 0} />
      </div>

      {/* Fitness Statistics */}
      <div className="lg:col-span-2 lg:row-span-1">
        <ActivityWidget steps={metrics?.steps || 0} />
      </div>

      {/* Sleep Analysis */}
      <div className="lg:col-span-1 lg:row-span-2">
        <SleepWidget minutes={metrics?.sleepMinutes || 0} />
      </div>

      {/* Protocols / Reminders */}
      <div className="lg:col-span-1 lg:row-span-2 bento-card bg-neon-cyan/5 border-neon-cyan/20">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-2.5 h-2.5 rounded-full bg-neon-cyan shadow-[0_0_10px_rgba(34,211,238,1)]"></div>
          <span className="text-xs uppercase font-bold tracking-widest text-neon-cyan font-mono">Protocols</span>
        </div>
        <ul className="space-y-6">
          {[
            { label: 'Neural Recalibration', time: '08:00 AM', status: 'Completed' },
            { label: 'Cortex Meditation', time: '02:30 PM', status: 'Scheduled' },
            { label: 'Posture Realignment', time: '05:00 PM', status: 'Pending' }
          ].map((item, i) => (
            <li key={i} className={`flex gap-4 ${i === 2 ? 'opacity-40' : ''}`}>
              <div className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 ${i === 2 ? 'border-white/10' : 'border-neon-cyan/30'}`}>
                {i < 2 && <div className="w-2.5 h-2.5 bg-neon-cyan rounded-sm"></div>}
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold">{item.label}</span>
                <span className="text-[9px] text-white/40 uppercase font-mono mt-1">{item.time} • {item.status}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* AI Doctor / Chat Widget Wrapper */}
      <div className="lg:col-span-2 lg:row-span-1 bento-card bg-white/5 border-white/10 flex-row items-center gap-6 overflow-hidden">
        <div className="w-16 h-16 rounded-full bg-gradient-to-r from-neon-cyan to-blue-500 flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(34,211,238,0.3)]">
          <div className="w-14 h-14 rounded-full bg-[#050A0F] flex items-center justify-center overflow-hidden">
            <Brain className="text-neon-cyan" size={24} />
          </div>
        </div>
        <div className="flex-1">
          <h4 className="text-sm font-bold text-neon-cyan font-mono uppercase tracking-widest mb-1">A.V.A Neural Interface</h4>
          <p className="text-xs text-white/50 italic font-mono leading-tight">
            "Based on your HR variability, I suggest a 5-minute breathing exercise before your next meeting."
          </p>
        </div>
        <button 
          className="px-4 py-2 bg-white/10 hover:bg-neon-cyan hover:text-medical-bg border border-white/10 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all font-mono shrink-0"
          onClick={() => {}} // This is handled by a fixed button normally, but we can put a prompt here
        >
          Initialize
        </button>
      </div>

      {/* Wellness Plan Bottom Card */}
      <div className="lg:col-span-4 lg:row-span-1">
        <WellnessPlan 
          mood={moodLogs[0]?.moodLabel || "Neutral"} 
          activity={metrics?.steps || 0} 
        />
      </div>
    </div>
  );
}
