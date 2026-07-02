import { createContext, useContext, useState, useCallback } from 'react';

const OverlayContext = createContext();

export function OverlayProvider({ children }) {
  const [activeOverlay, setActiveOverlay] = useState(null);

  const requestOpen = useCallback((id) => {
    setActiveOverlay(prev => prev === id ? null : id);
    return true;
  }, []);

  const requestClose = useCallback(() => {
    setActiveOverlay(null);
  }, []);

  const isOpen = useCallback((id) => activeOverlay === id, [activeOverlay]);

  return (
    <OverlayContext.Provider value={{ activeOverlay, requestOpen, requestClose, isOpen }}>
      {children}
    </OverlayContext.Provider>
  );
}

export const useOverlay = () => useContext(OverlayContext);
