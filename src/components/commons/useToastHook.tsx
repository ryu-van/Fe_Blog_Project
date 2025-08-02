import { useState, useCallback, useEffect } from 'react';

export type ToastType = 'info' | 'success' | 'error' | 'warning';

export interface ToastData {
  type: ToastType;
  message: string;
}

export const useToast = (duration: number = 3000) => {
  const [toast, setToast] = useState<ToastData | null>(null);

  const showToast = useCallback((type: ToastType, message: string) => {
    setToast({ type, message });
  }, []);

  const hideToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, duration);
      
      return () => clearTimeout(timer);
    }
  }, [toast, duration]);

  return {
    toast,
    showToast,
    hideToast
  };
};