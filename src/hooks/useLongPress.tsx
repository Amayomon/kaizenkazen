import { useRef, useCallback } from 'react';

interface UseLongPressOptions {
  onLongPress: () => void;
  duration?: number;
  onProgress?: (progress: number) => void;
}

export function useLongPress({ onLongPress, duration = 700, onProgress }: UseLongPressOptions) {
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const firedRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const animateProgress = useCallback(() => {
    const elapsed = Date.now() - startTimeRef.current;
    const progress = Math.min(elapsed / duration, 1);
    onProgress?.(progress);

    if (progress < 1) {
      rafRef.current = requestAnimationFrame(animateProgress);
    }
  }, [duration, onProgress]);

  const start = useCallback(() => {
    firedRef.current = false;
    startTimeRef.current = Date.now();
    onProgress?.(0);

    if (onProgress) {
      rafRef.current = requestAnimationFrame(animateProgress);
    }

    timerRef.current = window.setTimeout(() => {
      firedRef.current = true;
      onProgress?.(1);
      onLongPress();
      clearTimers();
    }, duration);
  }, [onLongPress, duration, onProgress, animateProgress, clearTimers]);

  const cancel = useCallback(() => {
    clearTimers();
    if (!firedRef.current) {
      onProgress?.(0);
    }
  }, [clearTimers, onProgress]);

  return {
    onMouseDown: start,
    onMouseUp: cancel,
    onMouseLeave: cancel,
    onTouchStart: start,
    onTouchEnd: cancel,
    onTouchCancel: cancel,
  };
}
