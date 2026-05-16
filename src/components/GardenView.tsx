import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, updateDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { 
  Plus, 
  Droplets, 
  Zap, 
  Leaf, 
  AlertCircle,
  Sparkles,
  Info,
  Maximize2,
  Box
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import PlantCard from './PlantCard';

interface GardenViewProps {
  garden: any;
  user: any;
}

export default function GardenView({ garden, user }: GardenViewProps) {
  const [plants, setPlants] = useState<any[]>([]);
  const [isAddingPlant, setIsAddingPlant] = useState(false);
  const [isPlacementMode, setIsPlacementMode] = useState(false);
  const [aiAdvice, setAiAdvice] = useState<any>(null);
  const [loadingAdvice, setLoadingAdvice] = useState(false);
  const [newPlant, setNewPlant] = useState({ species: '', nickname: '', waterFrequencyDays: 7 });

  useEffect(() => {
    const q = query(collection(db, `gardens/${garden.id}/plants`), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setPlants(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [garden.id, user.uid]);

  const handleAddPlant = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, `gardens/${garden.id}/plants`), {
        ...newPlant,
        userId: user.uid,
        gardenId: garden.id,
        status: 'Healthy',
        lastWatered: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setIsAddingPlant(false);
      setNewPlant({ species: '', nickname: '', waterFrequencyDays: 7 });
    } catch (err) {
      console.error("Error adding plant:", err);
    }
  };

  const getAIRecommendations = async () => {
    if (plants.length === 0) return;
    setLoadingAdvice(true);
    try {
      const res = await fetch('/api/recommendations/lighting', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          species: plants[0].species, // Just take the first one for context
          roomType: garden.roomType,
          ambientLight: garden.ambientLight || 'Medium'
        })
      });
      const data = await res.json();
      setAiAdvice(data);
    } catch (error) {
      console.error("Failed to get AI advice:", error);
    } finally {
      setLoadingAdvice(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 pb-12"
    >
      {/* Garden Header & Stats */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-mono text-neon-green border border-neon-green/30 px-2 py-0.5">
              {garden.roomType.toUpperCase()}
            </span>
            <span className="text-[10px] font-mono text-text-muted">LOCATION_ID: {garden.id.slice(0, 8)}</span>
          </div>
          <h2 className="text-3xl font-bold uppercase tracking-tight font-mono">{garden.name}</h2>
        </div>

        <div className="flex gap-4">
          <div className="tech-card min-w-[140px]">
            <p className="tech-label">Population</p>
            <p className="text-2xl font-mono">
              {plants.length.toString().padStart(2, '0')} <span className="text-xs opacity-50 uppercase">Units</span>
            </p>
          </div>
          <div className="tech-card min-w-[140px]">
            <p className="tech-label">Power_State</p>
            <p className="text-2xl font-mono text-neon-green uppercase tracking-wider">Nominal</p>
          </div>
        </div>
      </div>

      {/* AI Recommendation Engine */}
      <section className="tech-panel p-6 bg-neon-green/5 border-neon-green/20">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 flex items-center justify-center border border-neon-green text-neon-green text-lg">⚡</div>
             <div>
                <p className="tech-label !text-neon-green mb-0">AI Recommendation Engine</p>
                <p className="text-[10px] font-mono opacity-50 uppercase tracking-widest leading-none">Status: Neural_Buffer_Active</p>
             </div>
          </div>
          <button 
            onClick={getAIRecommendations}
            disabled={loadingAdvice || plants.length === 0}
            className="px-6 py-2 border border-neon-green text-neon-green text-[10px] font-bold uppercase tracking-widest hover:bg-neon-green hover:text-black transition-all disabled:opacity-30 flex items-center gap-2"
          >
            {loadingAdvice ? "ANALYZING..." : "Run_Optimization"}
          </button>
        </div>

        <AnimatePresence mode="wait">
          {aiAdvice ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 md:grid-cols-4 gap-4"
            >
              <div className="md:col-span-1">
                <div className="p-4 bg-black/40 border border-border-dark h-full">
                  <p className="tech-label">Analytical_Result</p>
                  <p className="text-xs leading-relaxed font-mono opacity-80 uppercase">{aiAdvice.advice}</p>
                </div>
              </div>
              <div className="p-4 bg-black/40 border border-border-dark">
                <p className="tech-label">Spectral_Flux</p>
                <div className="flex items-baseline gap-2 mb-2">
                   <p className="text-xl font-mono">{aiAdvice.idealLumens}</p>
                   <span className="text-[10px] opacity-50 uppercase">Lumens</span>
                </div>
                <div className="h-1 bg-border-dark w-full rounded-full overflow-hidden flex">
                   <div className="w-[40%] bg-red-500/50" />
                   <div className="w-[30%] bg-neon-green/50" />
                   <div className="w-[30%] bg-blue-500/50" />
                </div>
              </div>
              <div className="p-4 bg-black/40 border border-border-dark">
                <p className="tech-label">Photoperiod</p>
                <div className="flex items-baseline gap-2">
                   <p className="text-xl font-mono">{aiAdvice.photoperiod}</p>
                </div>
                <p className="text-[9px] font-mono opacity-40 uppercase mt-1">Recommended_Hours</p>
              </div>
              <div className="p-4 bg-black/40 border border-border-dark">
                <p className="tech-label">Placement_Protocol</p>
                <p className="text-[11px] font-mono opacity-80 uppercase leading-snug">{aiAdvice.placementAdvice}</p>
              </div>
            </motion.div>
          ) : (
             <div className="py-4 border border-dashed border-border-dark text-center font-mono text-[10px] text-text-muted opacity-40">
                // WAITING_FOR_DATA_INPUT...
             </div>
          )}
        </AnimatePresence>
      </section>

      {/* Plants Grid / Placement Simulator */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-border-dark pb-3 px-4">
          <div className="flex items-center gap-3">
            <p className="tech-label !mb-0">Organic_Unit_Telemetry</p>
          </div>
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setIsPlacementMode(!isPlacementMode)}
              className={cn(
                "flex items-center gap-2 text-[10px] font-mono transition-colors uppercase tracking-widest",
                isPlacementMode ? "text-neon-green" : "text-text-muted hover:text-text-bright"
              )}
            >
              <Box className="w-3.5 h-3.5" />
              {isPlacementMode ? "Standard_View" : "Mapping_Simulation"}
            </button>
            <button 
              onClick={() => setIsAddingPlant(true)}
              className="flex items-center gap-2 text-[10px] font-bold text-neon-green uppercase tracking-widest transition-opacity hover:opacity-70"
            >
              <Plus className="w-3.5 h-3.5" />
              Integrate_Unit
            </button>
          </div>
        </div>

        {isPlacementMode ? (
          <div className="p-8 tech-panel blueprint-grid aspect-square max-w-2xl mx-auto flex items-center justify-center">
            <div className="grid grid-cols-8 grid-rows-8 gap-1 w-full h-full opacity-60">
               {plants.map((plant, idx) => (
                <motion.div 
                  key={plant.id}
                  drag
                  dragConstraints={{ left: -300, right: 300, top: -300, bottom: 300 }}
                  className="w-16 h-16 bg-neon-green/10 border border-neon-green/30 flex flex-col items-center justify-center cursor-move group relative"
                >
                  <Leaf className="w-5 h-5 text-neon-green" />
                  <span className="absolute -bottom-5 text-[8px] font-mono uppercase bg-black px-1 border border-border-dark">{plant.nickname}</span>
                </motion.div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {plants.map(plant => (
              <PlantCard key={plant.id} plant={plant} gardenId={garden.id} />
            ))}
            <button 
              onClick={() => setIsAddingPlant(true)}
              className="tech-card border-dashed flex flex-col items-center justify-center gap-4 text-text-muted hover:text-neon-green transition-all min-h-[180px] group"
            >
              <Plus className="w-8 h-8 opacity-20 group-hover:opacity-100 group-hover:scale-110 transition-all" />
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] opacity-50">Initialize_New_Unit</span>
            </button>
          </div>
        )}
      </div>

      {/* Add Plant Modal */}
       <AnimatePresence>
        {isAddingPlant && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
             <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddingPlant(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative w-full max-w-md bg-[#0C0C0C] border border-white/10 rounded-3xl p-8 shadow-2xl"
            >
              <h3 className="text-2xl font-bold mb-6 italic">MODULE: UNIT_INTEGRATION</h3>
              <form onSubmit={handleAddPlant} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest ml-2">Species_ID</label>
                  <input 
                    type="text" 
                    required
                    value={newPlant.species}
                    onChange={e => setNewPlant({...newPlant, species: e.target.value})}
                    placeholder="e.g. Monstera Deliciosa"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 focus:outline-none focus:border-neon-green/50 transition-all font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest ml-2">Unit_Designation</label>
                  <input 
                    type="text" 
                    required
                    value={newPlant.nickname}
                    onChange={e => setNewPlant({...newPlant, nickname: e.target.value})}
                    placeholder="e.g. Monty"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 focus:outline-none focus:border-neon-green/50 transition-all font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest ml-2">Hydro_Frequency (Days)</label>
                  <input 
                    type="number" 
                    value={newPlant.waterFrequencyDays}
                    onChange={e => setNewPlant({...newPlant, waterFrequencyDays: parseInt(e.target.value)})}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 focus:outline-none focus:border-neon-green/50 transition-all font-mono"
                  />
                </div>
                
                <div className="flex gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={() => setIsAddingPlant(false)}
                    className="flex-1 py-3 text-sm font-semibold rounded-2xl hover:bg-white/5 transition-colors"
                  >
                    ABORT
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 bg-neon-green text-black font-bold rounded-2xl glow-border transition-all"
                  >
                    INTEGRATE
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
