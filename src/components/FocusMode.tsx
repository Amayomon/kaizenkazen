import { useState, useEffect, useRef, useCallback } from 'react';
import { Pause, Play, Square } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFocusSession } from '@/hooks/useFocusSession';
import { useLanguage } from '@/i18n/LanguageContext';

interface FocusModeProps {
  taskText: string;
  onFinish: () => void;
  defaultMinutes?: number;
}

export function FocusMode({ taskText, onFinish, defaultMinutes = 45 }: FocusModeProps) {
  const totalSeconds = defaultMinutes * 60;
  const [remainingSeconds, setRemainingSeconds] = useState(totalSeconds);
  const [isPaused, setIsPaused] = useState(false);
  const startedAtRef = useRef(new Date());
  const { saveFocusSession } = useFocusSession();
  const { t } = useLanguage();

  useEffect(() => {
    if (isPaused || remainingSeconds <= 0) return;

    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isPaused, remainingSeconds]);

  // Auto-finish when timer reaches 0
  useEffect(() => {
    if (remainingSeconds === 0) {
      handleFinish(true);
    }
  }, [remainingSeconds]);

  const handleFinish = useCallback((completed: boolean) => {
    const elapsed = totalSeconds - remainingSeconds;
    saveFocusSession.mutate({
      taskText,
      startedAt: startedAtRef.current,
      durationSeconds: elapsed,
      plannedDurationSeconds: totalSeconds,
      completed,
    });
    onFinish();
  }, [remainingSeconds, totalSeconds, taskText, onFinish, saveFocusSession]);

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const progress = ((totalSeconds - remainingSeconds) / totalSeconds) * 100;

  // SVG progress ring
  const size = 240;
  const strokeWidth = 4;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="fixed inset-0 z-[100] bg-background flex flex-col items-center justify-center fade-in">
      {/* Task title */}
      <p className="text-sm text-muted-foreground/60 mb-8 max-w-xs text-center truncate px-4">
        {taskText}
      </p>

      {/* Timer ring */}
      <div className="relative inline-flex items-center justify-center mb-10">
        <svg width={size} height={size} className="progress-ring">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="hsl(var(--muted) / 0.15)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-linear"
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="text-5xl font-light tracking-wider text-foreground tabular-nums">
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-6">
        <button
          onClick={() => setIsPaused(!isPaused)}
          className={cn(
            'w-14 h-14 rounded-full flex items-center justify-center transition-all',
            'border border-border/50 hover:border-primary/30',
            'text-muted-foreground hover:text-foreground'
          )}
        >
          {isPaused ? <Play size={22} /> : <Pause size={22} />}
        </button>

        <button
          onClick={() => handleFinish(false)}
          className={cn(
            'w-14 h-14 rounded-full flex items-center justify-center transition-all',
            'bg-primary/10 border border-primary/20 hover:bg-primary/20',
            'text-primary'
          )}
        >
          <Square size={18} fill="currentColor" />
        </button>
      </div>

      {/* Subtle label */}
      <p className="text-xs text-muted-foreground/40 mt-8">
        {isPaused ? t('focus.paused') : t('focus.running')}
      </p>
    </div>
  );
}
