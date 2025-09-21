'use client';

import { useEffect } from 'react';

export default function GlobalErrorHandler() {
  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      if (event.error?.message?.includes('removeChild') || 
          event.error?.message?.includes('Node') ||
          event.error?.message?.includes('DOM')) {
        console.warn('DOM error caught and ignored:', event.error);
        event.preventDefault();
        event.stopPropagation();
        return false;
      }
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (event.reason?.message?.includes('removeChild') ||
          event.reason?.message?.includes('Node') ||
          event.reason?.message?.includes('DOM')) {
        console.warn('Promise rejection with DOM error caught and ignored:', event.reason);
        event.preventDefault();
        return false;
      }
    };

    // Override console.error to suppress DOM errors
    const originalConsoleError = console.error;
    console.error = (...args) => {
      const message = args.join(' ');
      if (message.includes('removeChild') || 
          message.includes('Node') ||
          message.includes('DOM')) {
        console.warn('Suppressed DOM error:', ...args);
        return;
      }
      originalConsoleError.apply(console, args);
    };

    window.addEventListener('error', handleError, true);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      window.removeEventListener('error', handleError, true);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      console.error = originalConsoleError;
    };
  }, []);

  return null;
}
