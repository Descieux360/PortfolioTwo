import { useEffect, useState } from 'react';

// Persists the user's preference for the ambient background particle field.
// Defaults to enabled unless the user has explicitly turned it off.
export function useParticles() {
  const [particlesEnabled, setParticlesEnabled] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.localStorage.getItem('particles') !== 'off';
  });

  useEffect(() => {
    window.localStorage.setItem('particles', particlesEnabled ? 'on' : 'off');
  }, [particlesEnabled]);

  const toggleParticles = () => setParticlesEnabled((enabled) => !enabled);

  return [particlesEnabled, toggleParticles];
}
