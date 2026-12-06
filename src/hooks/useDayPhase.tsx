import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import {
  DEFAULT_PHASE_TIMES,
  getAutoPhase,
  isValidPhaseTimes,
  type DayPhase,
  type PhaseTimes,
} from '@/lib/dayPhase';

const CACHE_KEY = 'kaizen.phaseTimes';

// Poslední známé časy z localStorage — aby se po načtení hned ukázala správná fáze.
function readCachedTimes(): PhaseTimes {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return DEFAULT_PHASE_TIMES;
    const parsed = JSON.parse(raw) as PhaseTimes;
    return isValidPhaseTimes(parsed) ? parsed : DEFAULT_PHASE_TIMES;
  } catch {
    return DEFAULT_PHASE_TIMES;
  }
}

function writeCachedTimes(times: PhaseTimes) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(times)); } catch { /* ignore */ }
}

/** Časy fází uložené v databázi (sdílené mezi telefonem a PC). */
export function usePhaseTimes() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const key = ['day-phase-settings', user?.id];

  const query = useQuery({
    queryKey: key,
    queryFn: async (): Promise<PhaseTimes> => {
      if (!user) return DEFAULT_PHASE_TIMES;
      const { data, error } = await supabase
        .from('day_phase_settings')
        .select('morning_start, day_start, evening_start')
        .eq('user_id', user.id)
        .maybeSingle();
      // Chybějící tabulka nebo řádek → výchozí časy, aplikace funguje dál.
      if (error || !data) return DEFAULT_PHASE_TIMES;
      const times = { morning: data.morning_start, day: data.day_start, evening: data.evening_start };
      return isValidPhaseTimes(times) ? times : DEFAULT_PHASE_TIMES;
    },
    enabled: !!user,
    retry: false,
    placeholderData: readCachedTimes,
  });

  useEffect(() => {
    if (query.data && !query.isPlaceholderData) writeCachedTimes(query.data);
  }, [query.data, query.isPlaceholderData]);

  const save = useMutation({
    mutationFn: async (times: PhaseTimes) => {
      if (!user) throw new Error('Not authenticated');
      if (!isValidPhaseTimes(times)) throw new Error('Invalid phase times');
      const { error } = await supabase.from('day_phase_settings').upsert(
        {
          user_id: user.id,
          morning_start: times.morning,
          day_start: times.day,
          evening_start: times.evening,
        },
        { onConflict: 'user_id' },
      );
      if (error) throw error;
      return times;
    },
    onSuccess: (times) => {
      writeCachedTimes(times);
      queryClient.setQueryData(key, times);
    },
  });

  return { times: query.data ?? DEFAULT_PHASE_TIMES, isLoading: query.isLoading, save };
}

interface DayPhaseContextValue {
  phase: DayPhase;
  setPhase: (phase: DayPhase) => void;
  times: PhaseTimes;
}

const DayPhaseContext = createContext<DayPhaseContextValue | null>(null);

/** Sdílená fáze dne pro horní lištu (PC) i stránku Dnes. */
export function DayPhaseProvider({ children }: { children: ReactNode }) {
  const { times } = usePhaseTimes();
  const [autoPhase, setAutoPhase] = useState<DayPhase>(() => getAutoPhase(new Date(), times));
  const [manualPhase, setManualPhase] = useState<DayPhase | null>(null);

  useEffect(() => {
    const tick = () => {
      const next = getAutoPhase(new Date(), times);
      setAutoPhase((prev) => {
        // Ruční volba platí jen do začátku další fáze.
        if (prev !== next) setManualPhase(null);
        return next;
      });
    };
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [times]);

  const value = useMemo(
    () => ({ phase: manualPhase ?? autoPhase, setPhase: setManualPhase, times }),
    [manualPhase, autoPhase, times],
  );

  return <DayPhaseContext.Provider value={value}>{children}</DayPhaseContext.Provider>;
}

export function useDayPhase(): DayPhaseContextValue {
  const ctx = useContext(DayPhaseContext);
  if (!ctx) throw new Error('useDayPhase must be used within DayPhaseProvider');
  return ctx;
}
