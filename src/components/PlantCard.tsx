import { 
  Droplets, 
  Trash2, 
  History, 
  Settings,
  AlertTriangle
} from 'lucide-react';
import { doc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { motion } from 'motion/react';
import { differenceInDays, formatDistanceToNow } from 'date-fns';
import { cn } from '../lib/utils';

interface PlantCardProps {
  plant: any;
  gardenId: string;
}

export default function PlantCard({ plant, gardenId }: PlantCardProps) {
  const lastWateredDate = plant.lastWatered?.toDate() || new Date();
  const daysSinceWatered = differenceInDays(new Date(), lastWateredDate);
  const percentHydration = Math.max(0, 100 - (daysSinceWatered / plant.waterFrequencyDays) * 100);
  const isThirsty = percentHydration < 20;

  const handleWater = async () => {
    try {
      const plantRef = doc(db, `gardens/${gardenId}/plants`, plant.id);
      await updateDoc(plantRef, {
        lastWatered: serverTimestamp(),
        updatedAt: serverTimestamp(),
        status: 'Healthy'
      });
    } catch (err) {
      console.error("Watering error:", err);
    }
  };

  const handleDelete = async () => {
    if (confirm(`Unit self-destruct initiated. Permanently decommission ${plant.nickname}?`)) {
      try {
        await deleteDoc(doc(db, `gardens/${gardenId}/plants`, plant.id));
      } catch (err) {
        console.error("Deletion error:", err);
      }
    }
  };

  return (
    <motion.div 
      layout
      className="tech-panel p-6 group"
    >
      <div className="relative z-10 space-y-4">
        <div className="flex justify-between items-start">
          <div className="flex flex-col gap-1">
            <div className={cn(
              "w-2 h-2 rounded-full",
              isThirsty ? "bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.6)]" : "bg-neon-green shadow-[0_0_8px_rgba(0,255,65,0.6)]"
            )} />
            <p className={cn(
              "text-[9px] font-mono tracking-widest",
              isThirsty ? "text-red-500" : "text-neon-green"
            )}>
              {isThirsty ? "U_STRESS: HIGH" : "U_SYSTEM: NOMINAL"}
            </p>
          </div>

          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button 
              onClick={handleDelete}
              className="p-1.5 hover:bg-red-500/10 rounded-sm text-text-muted hover:text-red-500 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div>
          <h4 className="text-lg font-bold font-mono tracking-tight uppercase">{plant.nickname}</h4>
          <p className="tech-label !mb-0 opacity-50">
            CID: {plant.species}
          </p>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between tech-label !mb-1">
            <span>Hydro_Content</span>
            <span className={cn(isThirsty && "text-red-500")}>{Math.round(percentHydration)}%</span>
          </div>
          <div className="h-1 bg-border-dark w-full overflow-hidden flex">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${percentHydration}%` }}
              className={cn(
                "h-full transition-all duration-1000",
                isThirsty ? "bg-red-500" : "bg-neon-green"
              )}
            />
          </div>
        </div>

        <div className="pt-2 flex flex-col gap-4">
          <div className="flex justify-between items-center bg-black/20 p-2 border border-border-dark">
            <div className="flex flex-col">
               <span className="text-[8px] font-mono text-text-muted uppercase">Last_Uplink</span>
               <span className="text-[10px] font-mono font-medium">
                {formatDistanceToNow(lastWateredDate, { addSuffix: true }).toUpperCase()}
              </span>
            </div>
            <Droplets className={cn("w-4 h-4", isThirsty ? "text-red-500" : "text-neon-green")} />
          </div>

          <button 
            onClick={handleWater}
            className={cn(
              "w-full py-2.5 text-[10px] font-bold font-mono uppercase tracking-[0.2em] transition-all border",
              isThirsty 
                ? "bg-red-500/10 border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                : "border-border-dark text-text-muted hover:border-neon-green hover:text-neon-green"
            )}
          >
            Engage_Irrigation
          </button>
        </div>
      </div>

      <div className="absolute -right-4 -top-4 w-12 h-12 border-r border-t border-border-dark opacity-20 pointer-events-none" />
      <div className="absolute -left-4 -bottom-4 w-12 h-12 border-l border-b border-border-dark opacity-20 pointer-events-none" />
    </motion.div>
  );
}
