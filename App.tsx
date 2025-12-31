
import React, { useState, useEffect, useCallback } from 'react';
import Background from './components/Background';
import InputScreen from './components/InputScreen';
import WishingScreen from './components/WishingScreen';

const App: React.FC = () => {
  const [userName, setUserName] = useState<string | null>(null);
  const [showWish, setShowWish] = useState<boolean>(false);

  useEffect(() => {
    // Check for URL parameters
    const params = new URLSearchParams(window.location.search);
    const nameFromUrl = params.get('n');
    if (nameFromUrl) {
      setUserName(decodeURIComponent(nameFromUrl));
      setShowWish(true);
    }
  }, []);

  const handleStartMagic = useCallback((name: string) => {
    setUserName(name);
    setShowWish(true);
    
    // Attempt to update URL for sharing, but wrap in try-catch
    // because some environments (like blob: or sandboxed iframes) 
    // restrict history.pushState.
    try {
      const searchParams = new URLSearchParams(window.location.search);
      searchParams.set('n', name);
      const newRelativePathQuery = window.location.pathname + '?' + searchParams.toString();
      window.history.pushState({ path: newRelativePathQuery }, '', newRelativePathQuery);
    } catch (e) {
      console.warn("URL update failed (likely due to environment restrictions):", e);
    }
  }, []);

  const handleReset = useCallback(() => {
    setUserName(null);
    setShowWish(false);
    
    // Attempt to reset URL, wrap in try-catch for stability
    try {
      const baseUrl = window.location.pathname;
      window.history.pushState({ path: baseUrl }, '', baseUrl);
    } catch (e) {
      console.warn("URL reset failed:", e);
    }
  }, []);

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4">
      <Background />
      
      <main className="z-10 w-full max-w-lg">
        {!showWish ? (
          <InputScreen onMagic={handleStartMagic} />
        ) : (
          <WishingScreen name={userName || ''} onReset={handleReset} />
        )}
      </main>

      <footer className="absolute bottom-4 left-0 right-0 text-center text-xs text-white/40 pointer-events-none">
        &copy; 2025 New Year Wishes Magic
      </footer>
    </div>
  );
};

export default App;
