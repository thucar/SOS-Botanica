import { LayoutGrid, Microscope, FileText, Images, Settings, Activity, FlaskConical } from 'lucide-react';

export default function Sidebar({ currentView, setCurrentView }: { currentView: any, setCurrentView: (v: any) => void }) {
  const navItems = [
    { id: 'index', label: 'Greenhouse Index', icon: LayoutGrid },
    { id: 'diagnostic', label: 'Diagnostic Terminal', icon: Microscope },
    { id: 'profile', label: 'Specimen Profile', icon: FileText },
    { id: 'archive', label: 'Visual Archive', icon: Images },
  ];

  const isActive = (id: string) => {
    if (typeof currentView === 'string') return currentView === id;
    if (typeof currentView === 'object' && currentView.type === 'profile') {
      // We don't know which profile is active here without comparing IDs, 
      // but we can highlight the 'profile' nav item if the current view is a profile object.
      return id === 'profile';
    }
    return false;
  };

  return (
    <aside className="w-64 flex-shrink-0 bg-[#080808] border-r border-border flex flex-col h-full z-20 sticky top-0 px-6 py-6">
      <div className="flex items-center gap-3 mb-12">
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-neutral-700 to-neutral-400 flex items-center justify-center shrink-0">
          <FlaskConical className="text-white w-4 h-4" />
        </div>
        <div className="flex flex-col overflow-hidden">
          <span className="text-lg font-semibold tracking-tight text-white uppercase truncate">Botanical Lab</span>
        </div>
      </div>
      <nav className="flex-1 flex flex-col gap-3 overflow-y-auto">
        <div className="text-[10px] uppercase tracking-widest text-muted font-bold mb-2">Main Menu</div>
        {navItems.map(item => {
          const active = isActive(item.id);
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => {
                // If it's profile, we don't have an ID here, but the logic in App.tsx 
                // will handle the transition if we pass a dummy or something.
                // Actually, the Sidebar needs to know which ID to navigate to.
                // For now, let's just trigger the 'profile' type view.
                if (item.id === 'profile') {
                  // This is a limitation: Sidebar doesn't know which specimen to pick.
                  // In a real app, we'd pass the ID. For this step, we'll just 
                  // default to the last known or a placeholder to prevent crashes.
                  setCurrentView({ type: 'profile', id: 1 }); 
                } else {
                  setCurrentView(item.id);
                }
              }}
              className={`flex items-center gap-3 text-sm transition-colors text-left
                ${active 
                  ? 'text-white font-medium' 
                  : 'text-muted hover:text-white'
                }`}
            >
              <div className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 ${active ? 'border-white opacity-20 bg-white' : 'border-neutral-700'}`}>
                {active && <Icon size={12} className="text-black" />}
              </div>
              {item.label}
            </button>
          )
        })}
      </nav>
      <div className="pt-8">
        <div className="text-[10px] uppercase tracking-widest text-muted font-bold mb-3">Preferences</div>
        <div className="flex items-center gap-3 text-muted hover:text-white cursor-pointer transition-colors mb-4 text-sm">
          <div className="w-4 h-4 rounded-sm border border-neutral-700 flex items-center justify-center shrink-0"></div>
          Settings
        </div>
      </div>
      <div className="mt-auto p-4 glass rounded-xl">
        <div className="text-xs text-muted mb-2">System Status</div>
        <div className="flex items-center gap-2 text-sm font-medium text-white mb-3">
          <Activity size={16} className="text-emerald-500" />
          Online
        </div>
        <div className="w-full bg-neutral-800 h-1 mt-3 rounded-full overflow-hidden">
          <div className="bg-emerald-500 h-full w-full"></div>
        </div>
      </div>
    </aside>
  );
}
