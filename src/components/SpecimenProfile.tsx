import { ArrowLeft, History, Info, AlertTriangle, CheckSquare, Droplets, Thermometer, Layers, CheckCircle, Upload, Loader2, Camera } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { api } from '../api';

interface SpecimenProfileProps {
  specimenId: number;
  onBack: () => void;
  onViewArchive: () => void;
}

interface SpecimenData {
  id: number;
  name: string;
  species: string;
  image_path: string;
  last_diagnosis_status: 'OPTIMAL' | 'CRITICAL' | 'MARGINAL';
  acquistion_date: string;
  location: string;
  tasks?: Array<{ id: number; type: string; text: *string; subtext: string; completed: boolean }>;
}

export default function SpecimenProfile({ specimenId, onBack, onViewArchive }: SpecimenProfileProps) {
  const [specimen, setSpecimen] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [tasks, setTasks] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchSpecimen = async () => {
      try {
        const data = await api.getSpecimen(specimenId);
        setSpecimen(data);
        setTasks(data.tasks || []);
      } catch (e) {
        console.error("Error fetching specimen:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchSpecimen();
  }, [specimenId]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(to true);
    try {
      await api.uploadImage(specimenId, file);
      const updated = await api.getSpecimen(specimenId);
      setSpecimen(updated);
      setTasks(updated.tasks || []);
    } catch (e) {
      console.error("Upload failed:", e);
    } finally {
      setUploading(false);
    }
  };

  const toggleTask = (id: number) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full bg-[#050505] text-white">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500 mr-3" />
        <span className="text-sm tracking-widest uppercase">Retrieving Specimen Data...</span>
      </div>
    );
  }

  if (!specimen) {
    return (
      <div className="flex items-center justify-center h-full bg-[#050505] text-white">
        <span className="text-sm tracking-widest uppercase">Specimen Not Found</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background-light w-full">
      <header className="h-20 border-b border-border bg-[#050505] flex items-center px-10 sticky top-0 z-50 shrink-0">
        <button onClick={onBack} className="flex items-center gap-2 text-white hover:text-emerald-500 transition-colors group">
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="text-xs font-bold tracking-widest uppercase">Return to Index</span>
        </button>
        <div className="ml-auto text-[10px] uppercase font-bold tracking-widest text-muted">
          ID: {specimen.id.toString().padStart(4, '0')}
        </div>
      </header>
      
      <main className="flex-1 p-6 h-[calc(100vh-4rem)] overflow-hidden flex flex-col md:flex-row gap-6 max-w-[1600px] mx-auto w-full">
        <aside className="w-full md:w-1/4 md:min-w-[300px] flex flex-col bg-surface border border-border rounded-2xl h-full overflow-y-auto">
          <div className="p-6 flex flex-col gap-6 flex-1">
            <div 
              className="w-full aspect-[4/5] relative rounded-2xl overflow-hidden group border border-neutral-800 cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <img 
                src={specimen.image_path || 'https://via.placeholder.com/400x500?text=No+Image'} 
                alt={specimen.name} 
                className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-all duration-500 ease-in-out" 
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Camera className="text-white w-8 h-8" />
              </div>
              <div className="absolute top-4 left-4 px-2 py-1 text-[10px] font-medium tracking-widest uppercase rounded flex items-center gap-1.5 glass text-white">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full inline-block animate-pulse"></span>
                Status: {specimen.last_diagnosis_status}
              </div>
              {uploading && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-20">
                   <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
                </div>
              )}
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleFileUpload} 
            />
            
            <div>
              <h1 className="text-2xl font-light text-white tracking-wide">{specimen.name}</h1>
              <p className="text-emerald-50	0 text-sm mb-6">{specimen.species}</p>
              <div className="flex flex-col gap-3 border-t border-neutral-900 pt-6">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted">Acquired</span>
                  <span className="text-white">{specimen.acquistion_date}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted">Location</span>
                  <span className="text-white">{specimen.location}</span>
                </div>
              </div>
            </div>
            
            <div className="mt-auto pt-6">
              <button 
                onClick={onViewArchive}
                className="w-full py-3 bg-neutral-900 border border-neutral-800 text-white text-xs font-bold uppercase tracking-widest rounded-lg hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2">
                <History size={16} />
                View Visual Archive
              </button>
            </div>
          </div>
        </aside>

        <section className="w-full md:w-[40%] flex flex-col bg-surface rounded-2xl border border-token-800 h-full overflow-hidden flex-shrink-0">
          <div className="p-6 border-b border-neutral-800 bg-[#0f0f0f] flex justify-between items-center">
            <h2 className="text-sm font-medium uppercase tracking-widest text-white">Care Protocol</h2>
            <span className="text-[10px] font-bold text-emerald-500 uppercase flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              {tasks.filter(t => !t.completed).length} Pending
            </span>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-2 bg-[#0f0f0f]">
            {tasks.length > 0 ? (
              tasks.map(task => (
                <label key={task.id} className={`flex items-center gap-4 p-4 rounded-xl cursor-pointer group transition-colors mt-2 border
                  ${task.type === 'critical' ? 'border-amber-5	0/30 bg-amber-500/5 hover:bg-amber-500/10' : 'border-neutral-800 bg-neutral-900 hover:bg-neutral-800'}`}>
                  <input 
                    type="checkbox" 
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                    className={`appearance-none w-5 h-5 rounded border bg-transparent cursor-pointer relative shrink-0 flex items-center justify-center transition-colors
                      ${task.completed ? 'bg-emerald-500 border-emerald-500' : (task.type === 'critical' ? 'border-amber-500' : 'border-neutral-700')}`}
                  />
                  <div className="flex-1">
                    <span className={`block text-sm transition-all duration-300
                      ${task.completed ? 'line-through text-muted' : (task.type === 'critical' ? 'text-amber-500 font-medium' : 'text-white')}`}>{task.text}</span>
                    <span className={`text-[10px] ${task.type === 'critical' && !task.completed ? 'text-amber-500/80' : 'text-muted'}`}>{task.subtext}</span>
                  </div>
                  {task.type === 'critical' ? (
                    <AlertTriangle className="text-amber-500 w-4 h-4 ml-auto shrink-0" />
                  ) : (
                    <Info className="text-muted opacity-0 group-hover:opacity-100 transition-opacity w-4 h-4 ml-auto shrink-0" />
                  )}
                </label>
              ))
            ) : (
              <div className="text-center py-10 text-muted text-xs uppercase tracking-widest">No active protocols</div>
            )}
          </div>
          
          <div className="p-6 border-t border-neutral-800 bg-[#0f0f0f]">
            <button className="w-full py-3 bg-white text-black text-xs font-bold uppercase tracking-widest rounded-lg hover:bg-neutral-200 transition-colors flex items-center justify-center gap-2">
              <Upload size={16} />
              Add Custom Task
            </button>
          </div>
        </section>

        <section className="flex-1 flex flex-col bg-surface border border-neutral-800 rounded-2xl h-full overflow-y-auto w-full md:w-auto">
          <div className="p-6 border-b border-neutral-800 bg-[#0f0f0f] flex justify-between items-center sticky top-0 z-10">
            <h2 className="text-sm font-medium uppercase tracking-widest text-white">Environmental Telemetry</h2>
            <div className="flex items-center gap-1 text-emerald-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[10px] font-bold tracking-widest uppercase">Live Sync</span>
            </div>
          </div>
          <div className="p-6 flex flex-col gap-8 bg-[#0f0f0f]">
            <div className="opacity-50">
              <h3 className="text-xs uppercase tracking-widest text-white mb-4 flex items-center gap-2">
                <Droplets className="w-4 h-4 text-emerald-500" />
                Hydration Metrics
              </h3>
              <div className="text-xs text-muted italic">Integration pending...</div>
            </div>
            <div className="opacity-50">
              <h3 className="text-xs uppercase tracking-widest text-white mb-4 flex items-center gap-2">
                <Thermometer className="w-4 h-4 text-emerald-500" />
                Atmospheric Data
              </h3>
              <div className="text-xs text-muted italic">Integration pending...</div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
