import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogIn, Leaf, Cpu, Zap, Droplets } from 'lucide-react';
import { signInWithGoogle } from '../lib/firebase';

export default function Auth() {
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error("Login failed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-bg-dark relative overflow-hidden font-mono">
      {/* Background Grid Overlay */}
      <div className="absolute inset-0 opacity-10 pointer-events-none blueprint-grid" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="z-10 text-center max-w-md w-full p-12 border border-border-dark bg-[#0F1113] shadow-2xl relative"
      >
        <div className="absolute -top-1 -left-1 w-4 h-4 border-l-2 border-t-2 border-neon-green" />
        <div className="absolute -bottom-1 -right-1 w-4 h-4 border-r-2 border-b-2 border-neon-green" />

        <div className="flex items-center justify-center mb-8">
          <div className="w-16 h-16 border-2 border-neon-green flex items-center justify-center text-neon-green">
            <Leaf className="w-10 h-10" />
          </div>
        </div>
        
        <h1 className="text-4xl font-black tracking-[0.3em] mb-2 text-text-bright glow-text italic">
          GREEN<span className="text-neon-green">ROOM</span>
        </h1>
        <div className="h-px w-full bg-border-dark my-6" />
        
        <p className="text-[10px] text-text-muted uppercase tracking-[0.2em] mb-12 leading-relaxed">
          Operational_System // v2.4.0
          <br />
          Authorizing_User_Uplink...
        </p>

        <motion.button
          whileHover={{ x: 5 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleLogin}
          disabled={loading}
          className="group relative w-full flex items-center justify-center gap-4 px-8 py-4 border border-neon-green text-neon-green font-bold uppercase tracking-[0.3em] transition-all hover:bg-neon-green hover:text-black disabled:opacity-50"
        >
          <LogIn className="w-5 h-5" />
          {loading ? "Establishing..." : "Initialize_OS"}
        </motion.button>

        <div className="mt-12 grid grid-cols-3 gap-4 border-t border-border-dark pt-8">
          <div className="flex flex-col items-center gap-1">
            <span className="w-1 h-4 bg-neon-green/20" />
            <span className="text-[8px] text-text-muted">CORE_L1</span>
          </div>
          <div className="flex flex-col items-center gap-1">
             <span className="w-1 h-4 bg-neon-green/40" />
            <span className="text-[8px] text-text-muted">AUTH_M3</span>
          </div>
          <div className="flex flex-col items-center gap-1">
             <span className="w-1 h-4 bg-neon-green/60" />
            <span className="text-[8px] text-text-muted">SYNC_O2</span>
          </div>
        </div>
      </motion.div>

      {/* Decorative scanline */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,0,0.06))] bg-[length:100%_2px,3px_100%] z-50 opacity-20" />
    </div>
  );
}
