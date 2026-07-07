import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar.tsx';
import { Header } from './components/Header.tsx';
import { DashboardView } from './views/DashboardView.tsx';
import { IngestionView } from './views/IngestionView.tsx';
import { ChatView } from './views/ChatView.tsx';
import { LoginView } from './views/LoginView.tsx';
import { getLocalUser } from './lib/localStore.ts';

export type ViewType = 'dashboard' | 'ingest' | 'chat';

function App() {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    setUser(getLocalUser());
  }, []);

  if (!user) {
    return <LoginView onLogin={() => setUser(getLocalUser())} />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background text-gray-100">
      <Sidebar currentView={currentView} setCurrentView={setCurrentView} />
      
      <div className="flex-1 flex flex-col min-w-0">
        <Header user={user} onLogout={() => setUser(null)} />
        
        <main className="flex-1 overflow-y-auto p-6 relative">
          <div className="max-w-7xl mx-auto h-full">
            {currentView === 'dashboard' && <DashboardView />}
            {currentView === 'ingest' && <IngestionView />}
            {currentView === 'chat' && <ChatView />}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
