import React, { useState, useEffect } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, logout } from '../lib/firebase';
import { 
  Plus, 
  Settings, 
  LogOut, 
  LayoutDashboard, 
  Sprout, 
  Droplets, 
  Zap, 
  Search,
  Bell,
  MoreVertical,
  Maximize2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import GardenView from './GardenView';
import { cn } from '../lib/utils';

interface DashboardProps {
  user: FirebaseUser;
}

export default function Dashboard({ user }: DashboardProps) {
  const [gardens, setGardens] = useState<any[]>([]);
  const [selectedGardenId, setSelectedGardenId] = useState<string | null>(null);
  const [isAddingGarden, setIsAddingGarden] = useState(false);
  const [newGarden, setNewGarden] = useState({ name: '', roomType: 'Living Room' });

  useEffect(() => {
    const q = query(collection(db, 'gardens'), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const g = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setGardens(g);
      if (g.length > 0 && !selectedGardenId) {
        setSelectedGardenId(g[0].id);
      }
    });
    return () => unsubscribe();
  }, [user.uid]);

  const handleAddGarden = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'gardens'), {
        ...newGarden,
        userId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setIsAddingGarden(false);
      setNewGarden({ name: '', roomType: 'Living Room' });
    } catch (err) {
      console.error("Error adding garden:", err);
    }
  };

  const activeGarden = gardens.find(g => g.id === selectedGardenId);

  return (
    <div className="flex h-screen bg-bg-dark overflow-hidden text-text-bright font-sans border border-border-dark">
      {/* Sidebar Navigation */}
      <aside className="w-[220px] border-r border-border-dark bg-[#0F1113] flex flex-col">
        <div className="h-[60px] flex items-center px-6 border-b border-border-dark shrink-0">
          <div className="flex items-center gap-2">
            <h2 className="font-mono font-black text-neon-green text-sm tracking-[0.2em]">
              GR_OS.v2.4
            </h2>
          </div>
        </div>

        <nav className="flex-1 py-6 space-y-1 overflow-y-auto">
          <div className="px-6 mb-4">
             <p className="tech-label opacity-40">Main_Modules</p>
          </div>
          
          <button 
            className="flex items-center gap-3 w-full px-6 py-3 text-[11px] uppercase tracking-wider text-neon-green bg-neon-green/5 border-l-2 border-neon-green"
          >
            <LayoutDashboard className="w-4 h-4" />
            Control Center
          </button>
          
          <div className="pt-6">
            <div className="flex items-center justify-between px-6 mb-4">
              <p className="tech-label opacity-40">Zones</p>
              <button 
                onClick={() => setIsAddingGarden(true)}
                className="p-1 hover:text-neon-green transition-colors text-text-muted"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
            
            <div className="space-y-0.5">
              {gardens.map(garden => (
                <button
                  key={garden.id}
                  onClick={() => setSelectedGardenId(garden.id)}
                  className={cn(
                    "flex items-center gap-3 w-full px-6 py-2.5 transition-all text-[11px] uppercase tracking-widest group",
                    selectedGardenId === garden.id 
                      ? "text-neon-green bg-neon-green/5 border-l-2 border-neon-green" 
                      : "text-text-muted hover:text-text-bright hover:bg-white/5"
                  )}
                >
                  {garden.name}
                </button>
              ))}
            </div>
          </div>
        </nav>

        <div className="p-4 border-t border-border-dark">
          <button 
            onClick={logout}
            className="flex items-center gap-3 w-full px-2 py-2 text-[10px] font-mono text-text-muted hover:text-red-400 transition-colors uppercase"
          >
            <LogOut className="w-3.5 h-3.5" />
            Shutdown_GR
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-bg-dark">
        {/* Top Header */}
        <header className="h-[60px] border-b border-border-dark flex items-center justify-between px-8 bg-[#0F1113] shrink-0">
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-3 px-3 py-1 bg-white/5 border border-border-dark font-mono text-[9px] text-text-muted">
              <div className="w-1.5 h-1.5 rounded-full bg-neon-green glow-border" />
              NETWORK: UPLINK_STABLE
            </div>
          </div>

          <div className="flex items-center gap-8">
            <div className="sys-status flex gap-6 font-mono text-[10px] text-text-muted uppercase">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-neon-green rounded-full" />
                Hardware: Nominal
              </div>
              <div>Local_Time: {new Date().toLocaleTimeString()}</div>
            </div>
            
            <div className="flex items-center gap-3 pl-8 border-l border-border-dark">
              <div className="text-right">
                <p className="text-[10px] font-bold text-text-bright uppercase">{user.displayName}</p>
                <p className="text-[10px] text-text-muted font-mono">SYS_ROOT</p>
              </div>
              <img 
                src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} 
                className="w-8 h-8 rounded-none border border-border-dark grayscale hover:grayscale-0 transition-all cursor-pointer" 
                alt="Profile"
              />
            </div>
          </div>
        </header>

        {/* View Port */}
        <div className="flex-1 p-6 overflow-y-auto blueprint-grid">
          <AnimatePresence mode="wait">
            {activeGarden ? (
              <GardenView key={activeGarden.id} garden={activeGarden} user={user} />
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full flex flex-col items-center justify-center text-center p-12"
              >
                <div className="max-w-md w-full border border-dashed border-border-dark p-12 bg-panel-bg">
                  <p className="tech-label mb-6 text-center">No_Environment_Detected</p>
                  <button 
                    onClick={() => setIsAddingGarden(true)}
                    className="w-full py-4 border border-neon-green text-neon-green font-mono text-xs uppercase hover:bg-neon-green hover:text-black transition-all"
                  >
                    Deploy_Environment_Module
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* New Garden Modal */}
      <AnimatePresence>
        {isAddingGarden && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
             <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddingGarden(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative w-full max-w-md bg-[#0C0C0C] border border-white/10 rounded-3xl p-8 shadow-2xl"
            >
              <h3 className="text-2xl font-bold mb-6 italic">MODULE: GARDEN_INIT</h3>
              <form onSubmit={handleAddGarden} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest ml-2">Garden_Name</label>
                  <input 
                    type="text" 
                    required
                    value={newGarden.name}
                    onChange={e => setNewGarden({...newGarden, name: e.target.value})}
                    placeholder="e.g. Zen Sanctuary"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 focus:outline-none focus:border-neon-green/50 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest ml-2">Room_Type</label>
                  <select 
                    value={newGarden.roomType}
                    onChange={e => setNewGarden({...newGarden, roomType: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 focus:outline-none focus:border-neon-green/50 transition-all appearance-none"
                  >
                    {["Living Room", "Bedroom", "Kitchen", "Office", "Basement"].map(opt => (
                      <option key={opt} value={opt} className="bg-[#0C0C0C]">{opt}</option>
                    ))}
                  </select>
                </div>
                
                <div className="flex gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={() => setIsAddingGarden(false)}
                    className="flex-1 py-3 text-sm font-semibold rounded-2xl hover:bg-white/5 transition-colors"
                  >
                    CANCEL
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 bg-neon-green text-black font-bold rounded-2xl glow-border transition-all"
                  >
                    INITIALIZE
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
