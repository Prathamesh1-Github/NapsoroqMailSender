import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import LandingPage from './components/LandingPage';

const App: React.FC = () => {
  const [view, setView] = useState<'dashboard' | 'landing'>('dashboard');
  const [currentTrackingId, setCurrentTrackingId] = useState<string>('');

  useEffect(() => {
    // Check for query parameter 'id' on initial load to route to Landing Page
    // This allows the email link (http://localhost:5173/?id=...) to work
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (id) {
      setCurrentTrackingId(id);
      setView('landing');
    }
  }, []);

  const navigateToLanding = (trackingId: string) => {
    setCurrentTrackingId(trackingId);
    setView('landing');
  };

  const navigateToDashboard = () => {
    // Clear URL params when going back to dashboard
    window.history.pushState({}, '', window.location.pathname);
    setView('dashboard');
  };

  return (
    <div className="antialiased">
      {view === 'dashboard' ? (
        <Dashboard onNavigateToLanding={navigateToLanding} />
      ) : (
        <LandingPage 
          trackingId={currentTrackingId} 
          onBack={navigateToDashboard} 
        />
      )}
    </div>
  );
};

export default App;