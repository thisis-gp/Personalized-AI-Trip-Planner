import { useEffect, useRef } from 'react';

export function useSafeEffect(effect: () => void | (() => void), deps: React.DependencyList) {
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    
    const cleanup = effect();
    
    return () => {
      isMountedRef.current = false;
      if (cleanup) {
        try {
          cleanup();
        } catch (error) {
          console.warn('Cleanup error (safe to ignore):', error);
        }
      }
    };
  }, deps);

  return isMountedRef.current;
}
