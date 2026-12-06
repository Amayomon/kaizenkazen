export type BreathTechniqueId = 'box' | '478' | 'resonance' | 'sigh';
export type BreathStepKind = 'in' | 'in2' | 'hold' | 'out';

export interface BreathStep {
  kind: BreathStepKind;
  seconds: number;
  /** Velikost kruhu na konci kroku (1 = plný nádech). */
  scale: number;
}

export interface BreathTechnique {
  id: BreathTechniqueId;
  pattern: string;
  steps: BreathStep[];
}

const IN = 1;
const OUT = 0.55;

export const BREATH_TECHNIQUES: BreathTechnique[] = [
  {
    id: 'box',
    pattern: '4 · 4 · 4 · 4',
    steps: [
      { kind: 'in', seconds: 4, scale: IN },
      { kind: 'hold', seconds: 4, scale: IN },
      { kind: 'out', seconds: 4, scale: OUT },
      { kind: 'hold', seconds: 4, scale: OUT },
    ],
  },
  {
    id: '478',
    pattern: '4 · 7 · 8',
    steps: [
      { kind: 'in', seconds: 4, scale: IN },
      { kind: 'hold', seconds: 7, scale: IN },
      { kind: 'out', seconds: 8, scale: OUT },
    ],
  },
  {
    id: 'resonance',
    pattern: '5,5 · 5,5',
    steps: [
      { kind: 'in', seconds: 5.5, scale: IN },
      { kind: 'out', seconds: 5.5, scale: OUT },
    ],
  },
  {
    id: 'sigh',
    pattern: '2 + 1 · 6',
    steps: [
      { kind: 'in', seconds: 2, scale: 0.9 },
      { kind: 'in2', seconds: 1, scale: 1.05 },
      { kind: 'out', seconds: 6, scale: OUT },
    ],
  },
];

export const BREATH_DURATIONS = [1, 3, 5, 10] as const;

export function getTechnique(id: BreathTechniqueId): BreathTechnique {
  return BREATH_TECHNIQUES.find((t) => t.id === id) ?? BREATH_TECHNIQUES[0];
}

/** Počet stoických citátů o klidu mysli (klíče breath.quote1… v překladech). */
export const BREATH_QUOTE_COUNT = 6;

const PREFS_KEY = 'kaizen.breathPrefs';

export interface BreathPrefs {
  sound: boolean;
  vibration: boolean;
}

export function readBreathPrefs(): BreathPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) return { sound: true, vibration: false, ...JSON.parse(raw) };
  } catch { /* ignore */ }
  return { sound: true, vibration: false };
}

export function writeBreathPrefs(prefs: BreathPrefs) {
  try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch { /* ignore */ }
}
