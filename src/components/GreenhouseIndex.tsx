import { Plus, Microscope, Trees, AlertTriangle, Heart, ListChecks, Droplets, FlaskConical, Sun, Scissors } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { api } from '../api';

export default function GreenhouseIndex({ onNavigate }: { onNavigate: (view: any) => void }) {
  const [specimens, setSpecimens] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await api.getSpecimens();
        setSpecimens(data.map((s: any) => ({
          ...s,
          ActionIcon: Trees, // Fallback
          image: s.image_path || 'https://via.placeholder.com/40.0'
        })));
      } catch (e) {
        console.error("Failed to load specimens", e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) return <div className="p-10 text-white">Loading greenhouse feed...</div>;

  return (

      <header className="h-20 flex items-center justify-between px-10 bg-[#050505] border-b border-border flex-shrink-0 z-10 sticky top-0">
        <h1 className="text-xl font-light text-white tracking-wide">Botanical Lab / <span className="text-muted">Greenhouse Index</span></h1>
        <div className="flex items-center gap-4">
          <button className="px-5 py-2.5 bg-neutral-900 border border-neutral-800 rounded-lg text-white font-body text-xs font-bold uppercase tracking-widest hover:bg-neutral-800 transition-colors flex items-center gap-2">
            <Plus size={16} />
            New Specimen
          </button>
          <button 
            onClick={() => onNavigate('diagnostic')}
            className="px-5 py-2.5 bg-white text-black border border-transparent rounded-lg font-body text-xs font-bold uppercase tracking-widest hover:bg-neutral-200 transition-colors flex items-center gap-2">
            <Microscope size={16} />
            Run Diagnostics
          </button>
        </div>
      </header>
      
      <div className="flex-1 overflow-y-auto p-10 flex flex-col gap-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="stat-card p-6 rounded-2xl flex flex-col">
            <p className="text-xs text-muted uppercase tracking-widest mb-1">Total Specimens</p>
            <div className="flex items-end justify-between mt-auto pt-4">
              <p className="text-3xl font-light text-white">42</p>
              <Trees className="text-muted opacity-80" />
            </div>
            <div className="text-[10px] text-emerald-500 mt-2 font-medium">+3 since last month</div>
          </div>
          <div className="stat-card p-6 rounded-2xl flex flex-col">
            <p className="text-xs text-muted uppercase tracking-widest mb-1">Urgent Interventions</p>
            <div className="flex items-end justify-between mt-auto pt-4">
              <p className="text-3xl font-light text-white">3</p>
              <AlertTriangle className="text-amber-500 opacity-80" />
            </div>
            <div className="text-[10px] text-amber-500 mt-2 font-medium">Requires immediate action</div>
          </div>
          <div className="stat-card p-6 rounded-2xl flex flex-col">
            <p className="text-xs text-muted uppercase tracking-widest mb-1">Avg Health Score</p>
            <div className="flex items-end justify-between mt-auto pt-4">
              <p className="text-3xl font-light text-white">87%</p>
              <Heart className="text-emerald-500 opacity-80 fill-emerald-500" />
            </div>
            <div className="text-[10px] text-emerald-500 mt-2 font-medium">+2.4% vs last week</div>
          </div>
          <div className="stat-card p-6 rounded-2xl flex flex-col">
            <p className="text-xs text-muted uppercase tracking-widest mb-1">Pending Protocols</p>
            <div className="flex items-end justify-between mt-auto pt-4">
              <p className="text-3xl font-light text-white">12</p>
              <ListChecks className="text-muted opacity-80" />
            </div>
            <div className="text-[10px] text-muted mt-2 font-medium">Scheduled for today</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {specimens.map((specimen, idx) => (
            <motion.article 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              key={specimen.id}
              onClick={() => onNavigate({ type: 'profile', id: specimen.id })}
              className="stat-card rounded-2xl flex flex-col group cursor-pointer overflow-hidden transition-transform hover:-translate-y-1"
            >
              <div className="relative h-48 border-b border-border overflow-hidden bg-neutral-900">
                <img 
                  src={specimen.image} 
                  alt={specimen.name} 
                  className="w-full h-full object-cover opacity-80 transition-all duration-300 group-hover:opacity-100"
                />
                <div className={`absolute top-4 right-4 px-2 py-1 text-[10px] font-medium tracking-widest uppercase rounded flex items-center gap-1.5 glass text-white`}>
                  <span className={`w-1.5 h-1.5 rounded-full inline-block
                    ${specimen.status === 'OPTIMAL' ? 'bg-emerald-500' : ''}
                    ${specimen.status === 'CRITICAL' ? 'bg-amber-500 animate-pulse' : ''}
                    ${specimen.status === 'MARGINAL' ? 'bg-muted' : ''}
                  `} />
                  <span className="mt-0.5">{specimen.status}</span>
                </div>
              </div>
              <div className="p-6 flex flex-col gap-3 flex-1 justify-between">
                <div>
                  <h3 className="text-lg font-medium text-white tracking-wide">{specimen.name}</h3>
                  <p className="text-xs text-muted mt-1">{specimen.commonName}</p>
                </div>
                <div className="flex items-center gap-2 pt-4 border-t border-neutral-900 mt-2">
                  <specimen.ActionIcon className={`w-4 h-4 
                    ${specimen.status === 'CRITICAL' ? 'text-amber-500' : 'text-muted'}
                  `} />
                  <p className={`text-xs ${specimen.status === 'CRITICAL' ? 'text-amber-500 font-medium' : 'text-muted'}`}>
                    {specimen.actionText}
                  </p>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </div>
  );
}
