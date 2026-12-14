import { useRef, useCallback } from 'react';
import type { PointerEvent as ReactPointerEvent, MouseEvent as ReactMouseEvent } from 'react';

interface UseLongPressOptions {
  onLongPress: () => void;
  duration?: number;
  onProgress?: (progress: number) => void;
}

// How far the finger may drift before the press counts as a scroll, not a hold.
const MOVE_TOLERANCE_PX = 10;

/**
 * Long press via Pointer Events (one code path for mouse, touch and pen).
 *
 * On phones the system's own long-press gesture (iOS haptic touch / text
 * callout, Android context menu) kicks in at ~400–500 ms and cancels the
 * touch before our 700 ms timer fires. We suppress the context menu and
 * tolerate small finger movement, so the hold can actually complete.
 */
export function useLongPress({ onLongPress, duration = 700, onProgress }: UseLongPressOptions) {
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const startPosRef = useRef<{ x: number; y: number } | null>(null);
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

  const cancel = useCallback(() => {
    clearTimers();
    startPosRef.current = null;
    if (!firedRef.current) {
      onProgress?.(0);
    }
  }, [clearTimers, onProgress]);

  const onPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      clearTimers();
      firedRef.current = false;
      startTimeRef.current = Date.now();
      startPosRef.current = { x: e.clientX, y: e.clientY };
      onProgress?.(0);

      if (onProgress) {
        rafRef.current = requestAnimationFrame(animateProgress);
      }

      timerRef.current = window.setTimeout(() => {
        firedRef.current = true;
        startPosRef.current = null;
        onProgress?.(1);
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          try { navigator.vibrate(15); } catch { /* not supported */ }
        }
        onLongPress();
        clearTimers();
      }, duration);
    },
    [onLongPress, duration, onProgress, animateProgress, clearTimers]
  );

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const start = startPosRef.current;
      if (!start) return;
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > MOVE_TOLERANCE_PX) {
        cancel();
      }
    },
    [cancel]
  );

  const onContextMenu = useCallback((e: ReactMouseEvent<HTMLElement>) => {
    e.preventDefault();
  }, []);

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: cancel,
    onPointerCancel: cancel,
    onPointerLeave: cancel,
    onContextMenu,
  };
}
