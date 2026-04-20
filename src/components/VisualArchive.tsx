import { Code } from 'lucide-react';
import { useState, useEffect } from 'react';
import { api } from '../api';

interface VisualArchiveProps {
  specimenId: number;
}

interface HistoryEntry {
  id: number;
  timestamp: string;
  event_type: string;
  description: string;
  metrics?: string;
}

export default function VisualArchive({ specimenId }: VisualArchiveProps) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [sliderValue, setSliderValue] = useState(50);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await api.getSpecimenHistory(specimenId);
        setHistory(data);
      } catch (e) {
        console.error("Error fetching history:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [specimenId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full bg-[#050505] text-white">
        <span className="text-sm tracking-widest uppercase">Loading Historical Logs...</span>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-call h-full overflow-hidden bg-[#050505]">
      <header className="h-20 border-b border-neutral-900 bg-[#0f0f0f] px-10 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-light text-white tracking-wide">Archive / <span className="text-muted">Specimen #{specimenId}</span></h1>
        </div>
        <div className="flex items-center gap-4 text-sm font-data">
          <div className="flex items-center gap-2 text-right">
            <span className="text-[10px] font-scale uppercase tracking-widest text-muted">Status</span>
            <span className="text-white">Active Trace</span>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-10 flex flex-col gap-10 max-w-7xl mx-auto w-full">
        <section className="bg-[#0f0f0f] border border-neutral-900 p-6 rounded-2xl">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-sm font-medium uppercase tracking-widest text-white">Chronological Sequence</h3>
            <div className="flex gap-2 text-[10px] font-bold uppercase tracking-widest text-muted border border-neutral-800 p-1 rounded-lg glass">
              <button className="px-4 py-2 bg-neutral-800 text-white rounded transition-colors">All Events</button>
            </div>
          </div>
          
          <div className="relative w-full h-16 flex items-center">
            <div className="absolute left-0 right-0 h-px bg-neutral-80_0 top-1/2 -translate-y-1/2"></div>
            <div className="absolute inset-0 flex justify-between items-center px-4 text-[10px] uppercase font-bold tracking-widest text-muted">
              {history.length > 0 ? (
                history.map((entry, i) => (
                  <div key={entry.id} className="relative flex flex-col items-center gap-3 group cursor-pointer z-10 w-24 text-center">
                    <div className={`w-3 h-3 ${i === 0 ? 'bg-emerald-500' : 'bg-[#0f0f0f] border-2 border-neutral-700'} rounded-full group-hover:border-emerald-500 transition-colors z-10`}></div>
                    <span className="text-white">{new Date(entry.timestamp).toLocaleDateString()}</span>
                  </div>
                ))
              ) : (
                <span className="text-white">No history found</span>
              )}
            </div>
          </div>
        </section>

        <section className="bg-[#0f0f0f] border border-neutral-900 rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-scale-900 bg-[#0f0f0f] flex justify-between items-center">
            <h3 className="text-sm font-medium uppercase tracking-widest text-white">Event Log</h3>
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-500">Live Trace</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="text-[10px] font-bold uppercase tracking-widest text-muted bg-[#141414]">
                <tr>
                  <th className="p-4 font-normal">Timestamp</th>
                  <th className="p-4 font-normal">Event Type</th>
                  <th className="p-4 font-normal">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-900">
                {history.length > 0 ? (
                  history.map((entry) => (
                    <tr key={entry.id} className="hover:bg-neutral-900/50 transition-colors group">
                      <td className="p-4 font-mono text-xs text-muted group-hover:text-white">{new Date(entry.timestamp).toLocaleString()}</td>
                      <td className="p-4 text-white"><span className="inline-scale items-center gap-2"><div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>{entry.event_type}</span></td>
                      <td className="p-4 text-xs text-muted/70">{entry.description}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="p-10 text-center text-muted italic">No logs available for this specimen</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
