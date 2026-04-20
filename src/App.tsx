import { useState } from 'react';
import Sidebar from './components/Sidebar';
import GreenhouseIndex from './components/GreenhouseIndex';
import DiagnosticTerminal from './components/DiagnosticTerminal';
import SpecimenProfile from './components/SpecimenProfile';
import VisualArchive from './components/VisualArchive';

export type ViewState = 'index' | 'diagnostic' | { type: 'archive'; id: number } | { type: 'profile'; id: number };

export default function App() {
  const [currentView, setCurrentView] = useState<ViewState>('index');

  const navigate = (view: ViewState) => setCurrentView(view);

  if (currentView === 'diagnostic') {
    return <DiagnosticTerminal onBack={() => navigate('index')} />;
  }

  if (typeof currentView === 'object' && currentView.type === 'profile') {
    return (
      <SpecimenProfile 
        specimenId={currentView.id} 
        onBack={() => navigate('index')} 
        onViewArchive={() => navigate({ type: 'archive', id: currentView.id })} 
      />
    );
  }

  return (
    <div className="flex flex-row h-screen w-full bg-background-light overflow-hidden text-text">
       <Sidebar currentView={currentView} setCurrentView={navigate} />
       <div className="flex-1 flex flex-col overflow-hidden h-full">
          {currentView === 'index' && <GreenhouseIndex onNavigate={navigate} />}
          {typeof currentView === 'object' && currentView.type === 'archive' && (
            <VisualArchive specimenId={currentView.id} />
          )}
       </div>
    </div>
  );
}
