import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Send, Bot, User, Mic, MicOff } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export default function AiChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'model', content: string}[]>([
    { role: 'model', content: "Neural uplink established. I am your NeuroScan AI Doctor. How can I optimize your biology today?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input;
    setInput("");
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const chat = ai.chats.create({
        model: "gemini-3-flash-preview",
        config: {
          systemInstruction: "You are the NeuroScan AI Doctor, a futuristic medical assistant. You provide high-level wellness advice, biohacking tips, and health analysis with a professional, cybernetic tone. Always remind users you are an AI and they should consult human doctors for serious issues.",
        }
      });
      
      const response = await chat.sendMessage({ message: userMessage });
      setMessages(prev => [...prev, { role: 'model', content: response.text }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', content: "Uplink interrupted. Please stabilize connection." }]);
    }
    setLoading(false);
  };

  const toggleVoice = () => {
    setIsListening(!isListening);
    // Placeholder for actual voice API
    if (!isListening) {
      setTimeout(() => {
        setIsListening(false);
        setInput("Analyze my latest sleep data.");
      }, 2000);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-neon-cyan text-medical-bg rounded-full shadow-[0_0_20px_rgba(0,242,255,0.4)] flex items-center justify-center hover:scale-110 transition-transform z-50 overflow-hidden"
      >
        <div className="absolute inset-0 bg-white/20 animate-pulse" />
        <MessageSquare size={24} className="relative z-10" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed bottom-24 right-6 w-[400px] max-w-[calc(100vw-3rem)] h-[600px] glass-panel z-50 flex flex-col shadow-2xl border-neon-cyan/30"
          >
            <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded bg-neon-cyan/20 flex items-center justify-center text-neon-cyan border border-neon-cyan/30">
                  <Bot size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-bold font-mono tracking-widest uppercase">AI Doctor</h4>
                  <p className="text-[10px] text-neon-cyan font-mono animate-pulse">SYSTEM: ONLINE</p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-white/40 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar"
            >
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-3 rounded-lg text-xs leading-relaxed ${
                    msg.role === 'user' 
                    ? 'bg-neon-cyan text-medical-bg font-bold ml-4' 
                    : 'bg-white/5 border border-white/10 text-white/80 mr-4'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white/5 border border-white/10 p-3 rounded-lg">
                    <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 bg-neon-cyan/50 rounded-full animate-bounce" />
                      <div className="w-1.5 h-1.5 bg-neon-cyan/50 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <div className="w-1.5 h-1.5 bg-neon-cyan/50 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 bg-white/5 border-t border-white/10">
              <div className="flex gap-2">
                <button 
                  onClick={toggleVoice}
                  className={`p-2 rounded-lg border transition-colors ${
                    isListening 
                    ? 'bg-red-500/20 border-red-500 text-red-500 animate-pulse' 
                    : 'bg-white/5 border-white/10 text-white/40 hover:border-neon-cyan/50'
                  }`}
                >
                  {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                </button>
                <input 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Query system..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-neon-cyan/50"
                />
                <button 
                  onClick={sendMessage}
                  disabled={loading}
                  className="p-2 bg-neon-cyan text-medical-bg rounded-lg hover:scale-105 transition-all disabled:opacity-50"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
