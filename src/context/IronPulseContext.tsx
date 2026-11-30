import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import type {
  AthleteConfig,
  FuelState,
  HistoryDayRecord,
  MeatTypeKey,
  NavTab,
  PrepState,
  RoutineExercise,
  SplitRoutine,
  WeeklyCadenceDay,
  WorkoutExercise,
} from '../types/ironpulse';

const STORAGE_KEY = 'ironpulse_state_v1';

const INITIAL_EXERCISES: WorkoutExercise[] = [
  {
    id: 'ex-1',
    name: 'Barbell Incline Bench Press',
    targetMuscle: 'Upper Chest',
    restSeconds: 90,
    sets: [
      {
        id: 'ex-1-s1',
        setNumber: 1,
        previousWeightKg: 80,
        previousReps: 10,
        weightDisplay: '82.5',
        weightKg: 82.5,
        repsDisplay: '10',
        reps: 10,
        completed: true,
      },
      {
        id: 'ex-1-s2',
        setNumber: 2,
        previousWeightKg: 80,
        previousReps: 10,
        weightDisplay: '82.5',
        weightKg: 82.5,
        repsDisplay: '9',
        reps: 9,
        completed: true,
      },
      {
        id: 'ex-1-s3',
        setNumber: 3,
        previousWeightKg: 80,
        previousReps: 8,
        weightDisplay: '82.5',
        weightKg: 82.5,
        repsDisplay: '8',
        reps: 8,
        completed: false,
      },
      {
        id: 'ex-1-s4',
        setNumber: 4,
        previousWeightKg: 75,
        previousReps: 10,
        weightDisplay: '75.0',
        weightKg: 75,
        repsDisplay: '10',
        reps: 10,
        completed: false,
      },
    ],
  },
  {
    id: 'ex-2',
    name: 'Standing DB Overhead Press',
    targetMuscle: 'Shoulders',
    restSeconds: 75,
    sets: [
      {
        id: 'ex-2-s1',
        setNumber: 1,
        previousWeightKg: 26,
        previousReps: 10,
        weightDisplay: '28.0',
        weightKg: 28,
        repsDisplay: '10',
        reps: 10,
        completed: false,
      },
      {
        id: 'ex-2-s2',
        setNumber: 2,
        previousWeightKg: 26,
        previousReps: 9,
        weightDisplay: '28.0',
        weightKg: 28,
        repsDisplay: '8',
        reps: 8,
        completed: false,
      },
      {
        id: 'ex-2-s3',
        setNumber: 3,
        previousWeightKg: 24,
        previousReps: 12,
        weightDisplay: '26.0',
        weightKg: 26,
        repsDisplay: '10',
        reps: 10,
        completed: false,
      },
    ],
  },
  {
    id: 'ex-3',
    name: 'Incline DB Lateral Raises',
    targetMuscle: 'Lateral Delts',
    restSeconds: 60,
    dropSetBadge: 'Drop-Set Set 3',
    sets: [
      {
        id: 'ex-3-s1',
        setNumber: 1,
        previousWeightKg: 12.5,
        previousReps: 15,
        weightDisplay: '12.5',
        weightKg: 12.5,
        repsDisplay: '15',
        reps: 15,
        completed: false,
      },
      {
        id: 'ex-3-s2',
        setNumber: 2,
        previousWeightKg: 12.5,
        previousReps: 14,
        weightDisplay: '12.5',
        weightKg: 12.5,
        repsDisplay: '14',
        reps: 14,
        completed: false,
      },
      {
        id: 'ex-3-s3',
        setNumber: 3,
        previousWeightKg: 10,
        previousReps: '12+8',
        weightDisplay: '12.5 -> 8',
        weightKg: 12.5,
        repsDisplay: '12+10',
        reps: 22,
        isDropSet: true,
        completed: false,
      },
    ],
  },
];

const INITIAL_FUEL: FuelState = {
  wholeEggs: 6,
  eggWhites: 4,
  chickenGrams: 350,
  chickenPrep: 'cooked',
  beefGrams: 150,
  salmonGrams: 0,
  wheyProteinGrams: 12,
  sequence: [
    {
      id: 'seq-1',
      time: '08:30 AM',
      description: '4 Whole Eggs + 4 Whites',
      proteinGrams: 38,
    },
    {
      id: 'seq-2',
      time: '01:15 PM',
      description: '350g Chicken Breast & Jasmine Rice',
      proteinGrams: 108,
    },
  ],
};

const INITIAL_CADENCE: WeeklyCadenceDay[] = [
  { id: 'mon', dayShort: 'MON', dateNum: 21, defaultWorkout: 'PUSH A', splitType: 'PUSH', isRest: false, completed: true },
  { id: 'tue', dayShort: 'TUE', dateNum: 22, defaultWorkout: 'PULL A', splitType: 'PULL', isRest: false, completed: true },
  { id: 'wed', dayShort: 'WED', dateNum: 23, defaultWorkout: 'LEGS A', splitType: 'LEGS', isRest: false, completed: true },
  { id: 'thu', dayShort: 'THU', dateNum: 24, defaultWorkout: 'PUSH B', splitType: 'PUSH', isRest: false, isToday: true },
  { id: 'fri', dayShort: 'FRI', dateNum: 25, defaultWorkout: 'PULL B', splitType: 'PULL', isRest: false },
  { id: 'sat', dayShort: 'SAT', dateNum: 26, defaultWorkout: 'LEGS B', splitType: 'LEGS', isRest: false },
  { id: 'sun', dayShort: 'SUN', dateNum: 27, defaultWorkout: 'PUSH A', splitType: 'REST', isRest: true },
];

const INITIAL_ROUTINES: SplitRoutine[] = [
  {
    id: 'routine-push',
    code: 'P',
    name: 'Push Protocol A',
    focus: 'Chest Focus',
    estMinutes: 52,
    isPrimary: true,
    exercises: [
      { id: 'rp-1', name: 'Incline Dumbbell Press', prescription: '4 Sets × 8-10 Reps · RPE 8.5', restSeconds: 90 },
      { id: 'rp-2', name: 'Standing Barbell OHP', prescription: '3 Sets × 6-8 Reps · Heavy Load', restSeconds: 120 },
      { id: 'rp-3', name: 'Dumbbell Lateral Raises', prescription: '4 Sets × 15-20 Reps · Drop set on 4th', restSeconds: 60 },
      { id: 'rp-4', name: 'Overhead Cable Skull Crushers', prescription: '4 Sets × 12 Reps · Strict Stretch', restSeconds: 75 },
    ],
  },
  {
    id: 'routine-pull',
    code: 'P',
    name: 'Pull Protocol A',
    focus: 'Lats & Biceps',
    estMinutes: 48,
    exercises: [
      { id: 'rpl-1', name: 'Conventional Barbell Deadlift', prescription: '3 Sets × 5 Reps · Strength Bias', restSeconds: 180 },
      { id: 'rpl-2', name: 'Neutral-Grip Weighted Pull-Ups', prescription: '4 Sets × 6-8 Reps', restSeconds: 120 },
      { id: 'rpl-3', name: 'Chest-Supported T-Bar Row', prescription: '3 Sets × 10-12 Reps · Full Squeeze', restSeconds: 90 },
      { id: 'rpl-4', name: 'Incline Dumbbell Bicep Curls', prescription: '4 Sets × 10-12 Reps · 3s Eccentric', restSeconds: 60 },
    ],
  },
  {
    id: 'routine-legs',
    code: 'L',
    name: 'Legs Protocol A',
    focus: 'Quads & Calves',
    estMinutes: 55,
    exercises: [
      { id: 'rl-1', name: 'Barbell High-Bar Back Squat', prescription: '4 Sets × 6 Reps · Heavy Target', restSeconds: 150 },
      { id: 'rl-2', name: 'Romanian Dumbbell Deadlifts', prescription: '4 Sets × 10 Reps · Deep Stretch', restSeconds: 90 },
      { id: 'rl-3', name: 'Bulgarian Split Squats', prescription: '4 Sets × 8 Reps / Leg', restSeconds: 90 },
      { id: 'rl-4', name: 'Standing Single-Leg Calf Raise', prescription: '4 Sets × 15 Reps · 2s Peak Hold', restSeconds: 45 },
    ],
  },
];

const INITIAL_HISTORY: Record<number, HistoryDayRecord> = {
  14: {
    day: 14,
    monthKey: 'oct-2024',
    dayShort: 'MON',
    split: 'PUSH',
    title: 'MON, OCT 14 — PUSH A',
    badge: 'COMPLETED',
    durationMin: 54,
    totalSets: 15,
    exercises: [
      { name: 'Barbell Incline Bench', summary: '4×10 @ 80kg' },
      { name: 'Standing DB OHP', summary: '3×10 @ 26kg' },
      { name: 'Weighted Dips', summary: '4×12 @ +10kg' },
      { name: 'Incline DB Lateral Raises', summary: '4×15 @ 12.5kg' },
    ],
    totalProtein: 206,
    targetProtein: 200,
    eggsCount: 8,
    meatGrams: 500,
    fuelItems: [
      { label: '8 Whole Eggs', icon: 'egg', accent: 'secondary' },
      { label: '350g Chicken Breast', icon: 'restaurant', accent: 'primary' },
      { label: '150g Beef 90/10', icon: 'skillet', accent: 'secondary' },
    ],
  },
  15: {
    day: 15,
    monthKey: 'oct-2024',
    dayShort: 'TUE',
    split: 'PULL',
    title: 'TUE, OCT 15 — PULL A',
    badge: 'COMPLETED',
    durationMin: 56,
    totalSets: 14,
    exercises: [
      { name: 'Barbell Bent-Over Row', summary: '4×8 @ 87.5kg' },
      { name: 'Weighted Pull-Ups', summary: '4×8 @ +12.5kg' },
      { name: 'Cable Face Pulls', summary: '3×15 @ 22.5kg' },
      { name: 'Incline DB Curls', summary: '3×12 @ 15kg' },
    ],
    totalProtein: 202,
    targetProtein: 200,
    eggsCount: 6,
    meatGrams: 550,
    fuelItems: [
      { label: '6 Whole Eggs', icon: 'egg', accent: 'secondary' },
      { label: '400g Chicken Breast', icon: 'restaurant', accent: 'primary' },
      { label: '150g Sirloin Steak', icon: 'skillet', accent: 'secondary' },
    ],
  },
  16: {
    day: 16,
    monthKey: 'oct-2024',
    dayShort: 'WED',
    split: 'LEGS',
    title: 'WED, OCT 16 — LEGS A',
    badge: 'COMPLETED',
    durationMin: 61,
    totalSets: 16,
    exercises: [
      { name: 'High-Bar Back Squat', summary: '4×6 @ 125kg' },
      { name: 'Romanian Deadlifts', summary: '4×10 @ 100kg' },
      { name: 'Bulgarian Split Squats', summary: '4×8 @ 24kg' },
      { name: 'Standing Calf Raise', summary: '4×15 @ 60kg' },
    ],
    totalProtein: 188,
    targetProtein: 200,
    eggsCount: 6,
    meatGrams: 450,
    fuelItems: [
      { label: '6 Whole Eggs', icon: 'egg', accent: 'secondary' },
      { label: '300g Chicken Breast', icon: 'restaurant', accent: 'primary' },
      { label: '150g Ground Beef', icon: 'skillet', accent: 'secondary' },
    ],
  },
  17: {
    day: 17,
    monthKey: 'oct-2024',
    dayShort: 'THU',
    split: 'REST',
    title: 'THU, OCT 17 — ACTIVE RECOVERY',
    badge: 'RECOVERY',
    durationMin: 35,
    totalSets: 0,
    exercises: [
      { name: 'Thoracic Mobility Flow', summary: '15 min' },
      { name: 'Zone 2 Incline Walk', summary: '20 min' },
    ],
    totalProtein: 192,
    targetProtein: 200,
    eggsCount: 8,
    meatGrams: 400,
    fuelItems: [
      { label: '8 Whole Eggs', icon: 'egg', accent: 'secondary' },
      { label: '400g Ground Beef 90/10', icon: 'skillet', accent: 'secondary' },
    ],
  },
  18: {
    day: 18,
    monthKey: 'oct-2024',
    dayShort: 'FRI',
    split: 'PUSH',
    title: 'FRI, OCT 18 — PUSH B',
    badge: 'COMPLETED',
    durationMin: 50,
    totalSets: 14,
    exercises: [
      { name: 'Flat Barbell Bench Press', summary: '4×6 @ 95kg' },
      { name: 'Arnold Dumbbell Press', summary: '4×10 @ 24kg' },
      { name: 'Cable Chest Flyes', summary: '3×14 @ 17.5kg' },
      { name: 'Tricep Rope Pushdown', summary: '3×12 @ 30kg' },
    ],
    totalProtein: 210,
    targetProtein: 200,
    eggsCount: 8,
    meatGrams: 525,
    fuelItems: [
      { label: '8 Whole Eggs', icon: 'egg', accent: 'secondary' },
      { label: '375g Chicken Breast', icon: 'restaurant', accent: 'primary' },
      { label: '150g Atlantic Salmon', icon: 'skillet', accent: 'secondary' },
    ],
  },
  19: {
    day: 19,
    monthKey: 'oct-2024',
    dayShort: 'SAT',
    split: 'PULL',
    title: 'SAT, OCT 19 — PULL B',
    badge: 'COMPLETED',
    durationMin: 52,
    totalSets: 14,
    exercises: [
      { name: 'Chest-Supported T-Bar Row', summary: '4×10 @ 70kg' },
      { name: 'Lat Pulldown Wide Grip', summary: '4×10 @ 75kg' },
      { name: 'Rear Delt Machine Fly', summary: '3×15 @ 45kg' },
      { name: 'Hammer Curls', summary: '3×12 @ 18kg' },
    ],
    totalProtein: 201,
    targetProtein: 200,
    eggsCount: 6,
    meatGrams: 550,
    fuelItems: [
      { label: '6 Whole Eggs + 2 Whites', icon: 'egg', accent: 'secondary' },
      { label: '350g Chicken Breast', icon: 'restaurant', accent: 'primary' },
      { label: '200g Lean Beef', icon: 'skillet', accent: 'secondary' },
    ],
  },
  20: {
    day: 20,
    monthKey: 'oct-2024',
    dayShort: 'SUN',
    split: 'REST',
    title: 'SUN, OCT 20 — REST DAY',
    badge: 'RECOVERY',
    durationMin: 50,
    totalSets: 0,
    exercises: [
      { name: 'Thoracic & Hip Mobility', summary: '20 min' },
      { name: 'Zone 2 Incline Walk', summary: '30 min' },
    ],
    totalProtein: 185,
    targetProtein: 200,
    eggsCount: 6,
    meatGrams: 300,
    fuelItems: [
      { label: '6 Whole Eggs', icon: 'egg', accent: 'secondary' },
      { label: '300g Ground Beef 90/10', icon: 'skillet', accent: 'secondary' },
    ],
  },
  21: {
    day: 21,
    monthKey: 'oct-2024',
    dayShort: 'MON',
    split: 'PUSH',
    title: 'MON, OCT 21 — PUSH A',
    badge: 'COMPLETED',
    durationMin: 53,
    totalSets: 15,
    exercises: [
      { name: 'Incline Barbell Bench', summary: '4×6 @ 85kg' },
      { name: 'Seated DB Shoulder Press', summary: '4×10 @ 28kg' },
      { name: 'Weighted Dips', summary: '3×10 @ +10kg' },
      { name: 'Cable Lateral Raises', summary: '4×15 @ 10kg' },
    ],
    totalProtein: 204,
    targetProtein: 200,
    eggsCount: 8,
    meatGrams: 450,
    fuelItems: [
      { label: '8 Whole Eggs', icon: 'egg', accent: 'secondary' },
      { label: '250g Ribeye Steak', icon: 'skillet', accent: 'secondary' },
      { label: '200g Chicken Breast', icon: 'restaurant', accent: 'primary' },
    ],
  },
  22: {
    day: 22,
    monthKey: 'oct-2024',
    dayShort: 'TUE',
    split: 'PULL',
    title: 'TUE, OCT 22 — PULL PROTOCOL A',
    badge: 'COMPLETED',
    durationMin: 58,
    totalSets: 14,
    exercises: [
      { name: 'Barbell Bent-Over Row', summary: '4×8 @ 90kg' },
      { name: 'Weighted Pull-Ups', summary: '4×8 @ +15kg' },
      { name: 'Cable Face Pulls', summary: '3×15 @ 25kg' },
      { name: 'Incline DB Curls', summary: '3×12 @ 16kg' },
    ],
    totalProtein: 198,
    targetProtein: 200,
    eggsCount: 6,
    meatGrams: 550,
    fuelItems: [
      { label: '6 Whole Eggs + 2 Whites', icon: 'egg', accent: 'secondary' },
      { label: '350g Chicken Breast', icon: 'restaurant', accent: 'primary' },
      { label: '200g Beef 90/10', icon: 'skillet', accent: 'secondary' },
    ],
  },
  23: {
    day: 23,
    monthKey: 'oct-2024',
    dayShort: 'WED',
    split: 'LEGS',
    title: 'WED, OCT 23 — LEGS A',
    badge: 'COMPLETED',
    durationMin: 62,
    totalSets: 16,
    exercises: [
      { name: 'Barbell High-Bar Squat', summary: '4×6 @ 130kg' },
      { name: 'Romanian DB Deadlifts', summary: '4×10 @ 36kg' },
      { name: 'Bulgarian Split Squats', summary: '4×8 @ 26kg' },
      { name: 'Single-Leg Calf Raise', summary: '4×15 @ 65kg' },
    ],
    totalProtein: 202,
    targetProtein: 200,
    eggsCount: 8,
    meatGrams: 500,
    fuelItems: [
      { label: '8 Whole Eggs', icon: 'egg', accent: 'secondary' },
      { label: '350g Chicken Breast', icon: 'restaurant', accent: 'primary' },
      { label: '150g Lean Beef', icon: 'skillet', accent: 'secondary' },
    ],
  },
};

const INITIAL_CONFIG: AthleteConfig = {
  athleteName: 'Alex Mercer',
  targetProteinGrams: 200,
  bodyweightKg: 82.5,
  weightUnit: 'kg',
  defaultRestSeconds: 90,
  activeSplitName: 'PPL × Arnold Hybrid',
  activeSplitSummary: 'Push · Pull · Legs · Push · Pull · Legs · Rest',
  cadenceRule: 'weekly-fixed',
  restModality: 'active-mobility',
  keepHighProteinOnRest: true,
  biometricAutoDeload: true,
};

interface IronPulseContextValue {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  config: AthleteConfig;
  updateConfig: (patch: Partial<AthleteConfig>) => void;
  fuel: FuelState;
  adjustWholeEggs: (delta: number) => void;
  adjustEggWhites: (delta: number) => void;
  setChickenPrep: (prep: PrepState) => void;
  adjustMeatGrams: (key: MeatTypeKey, delta: number) => void;
  setMeatGrams: (key: MeatTypeKey, grams: number) => void;
  addQuickFuelPreset: (label: string, meatKey: MeatTypeKey, gramsDelta: number, proteinDelta: number) => void;
  addFuelSequenceEntry: (description: string, proteinGrams: number) => void;
  proteinStats: {
    eggProtein: number;
    chickenProtein: number;
    beefProtein: number;
    salmonProtein: number;
    meatProtein: number;
    wheyProtein: number;
    totalProtein: number;
    totalMeatGrams: number;
    totalEggs: number;
    eggFat: number;
    eggCalories: number;
    targetPercent: number;
    remainingGrams: number;
  };
  exercises: WorkoutExercise[];
  toggleSetComplete: (exerciseId: string, setId: string) => void;
  updateSetField: (exerciseId: string, setId: string, field: 'weightDisplay' | 'repsDisplay', value: string) => void;
  addSetToExercise: (exerciseId: string) => void;
  deleteSetFromExercise: (exerciseId: string, setId: string) => void;
  addWorkoutExercise: (name: string, targetMuscle: string, restSeconds: number) => void;
  restSeconds: number;
  restActive: boolean;
  addRestTime: (secs: number) => void;
  skipRestTime: () => void;
  startRestTimer: (secs: number) => void;
  sessionElapsedMin: number;
  todayFinished: boolean;
  finishTodayWorkout: () => void;
  cadenceDays: WeeklyCadenceDay[];
  toggleCadenceDayRest: (dayId: string) => void;
  shiftRestDay: () => void;
  routines: SplitRoutine[];
  addExerciseToRoutine: (routineId: string, exercise: Omit<RoutineExercise, 'id'>) => void;
  swapRoutineExercise: (routineId: string, exerciseId: string, newName: string) => void;
  addNewSplitRoutine: (name: string, focus: string) => void;
  historyRecords: Record<number, HistoryDayRecord>;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  resetAllData: () => void;
}

const IronPulseContext = createContext<IronPulseContextValue | null>(null);

interface PersistedState {
  config: AthleteConfig;
  fuel: FuelState;
  exercises: WorkoutExercise[];
  cadenceDays: WeeklyCadenceDay[];
  routines: SplitRoutine[];
  historyRecords: Record<number, HistoryDayRecord>;
  todayFinished: boolean;
}

function loadPersistedState(): PersistedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedState;
  } catch {
    return null;
  }
}

export const IronPulseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const saved = useMemo(() => loadPersistedState(), []);

  const [activeTab, setActiveTab] = useState<NavTab>('today-log');
  const [config, setConfig] = useState<AthleteConfig>(saved?.config ?? INITIAL_CONFIG);
  const [fuel, setFuel] = useState<FuelState>(saved?.fuel ?? INITIAL_FUEL);
  const [exercises, setExercises] = useState<WorkoutExercise[]>(saved?.exercises ?? INITIAL_EXERCISES);
  const [cadenceDays, setCadenceDays] = useState<WeeklyCadenceDay[]>(saved?.cadenceDays ?? INITIAL_CADENCE);
  const [routines, setRoutines] = useState<SplitRoutine[]>(saved?.routines ?? INITIAL_ROUTINES);
  const [historyRecords, setHistoryRecords] = useState<Record<number, HistoryDayRecord>>(
    saved?.historyRecords ?? INITIAL_HISTORY
  );
  const [todayFinished, setTodayFinished] = useState<boolean>(saved?.todayFinished ?? false);

  const [restSeconds, setRestSeconds] = useState<number>(74);
  const [restActive, setRestActive] = useState<boolean>(true);
  const [sessionElapsedMin, setSessionElapsedMin] = useState<number>(42);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Persist core state
  useEffect(() => {
    try {
      const payload: PersistedState = {
        config,
        fuel,
        exercises,
        cadenceDays,
        routines,
        historyRecords,
        todayFinished,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [config, fuel, exercises, cadenceDays, routines, historyRecords, todayFinished]);

  // Rest countdown ticker
  useEffect(() => {
    if (!restActive || restSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setRestSeconds((prev) => {
        if (prev <= 1) {
          setRestActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [restActive, restSeconds]);

  // Elapsed workout timer (increments every 60s when not finished)
  useEffect(() => {
    if (todayFinished) return;
    const timer = window.setInterval(() => {
      setSessionElapsedMin((m) => m + 1);
    }, 60000);
    return () => window.clearInterval(timer);
  }, [todayFinished]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const id = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(id);
  }, [toastMessage]);

  const updateConfig = (patch: Partial<AthleteConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const adjustWholeEggs = (delta: number) => {
    setFuel((prev) => ({
      ...prev,
      wholeEggs: Math.max(0, Math.min(30, prev.wholeEggs + delta)),
    }));
  };

  const adjustEggWhites = (delta: number) => {
    setFuel((prev) => ({
      ...prev,
      eggWhites: Math.max(0, Math.min(30, prev.eggWhites + delta)),
    }));
  };

  const setChickenPrep = (prep: PrepState) => {
    setFuel((prev) => ({ ...prev, chickenPrep: prep }));
  };

  const adjustMeatGrams = (key: MeatTypeKey, delta: number) => {
    setFuel((prev) => {
      if (key === 'chicken') {
        return { ...prev, chickenGrams: Math.max(0, prev.chickenGrams + delta) };
      }
      if (key === 'beef') {
        return { ...prev, beefGrams: Math.max(0, prev.beefGrams + delta) };
      }
      return { ...prev, salmonGrams: Math.max(0, prev.salmonGrams + delta) };
    });
  };

  const setMeatGrams = (key: MeatTypeKey, grams: number) => {
    const safe = Math.max(0, grams);
    setFuel((prev) => {
      if (key === 'chicken') return { ...prev, chickenGrams: safe };
      if (key === 'beef') return { ...prev, beefGrams: safe };
      return { ...prev, salmonGrams: safe };
    });
  };

  const addFuelSequenceEntry = (description: string, proteinGrams: number) => {
    const now = new Date();
    const hours = now.getHours();
    const mins = now.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const h12 = hours % 12 || 12;
    const timeStr = `${String(h12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${ampm}`;
    setFuel((prev) => ({
      ...prev,
      sequence: [
        { id: `seq-${Date.now()}`, time: timeStr, description, proteinGrams },
        ...prev.sequence,
      ],
    }));
  };

  const addQuickFuelPreset = (
    label: string,
    meatKey: MeatTypeKey,
    gramsDelta: number,
    proteinDelta: number
  ) => {
    if (gramsDelta > 0) {
      adjustMeatGrams(meatKey, gramsDelta);
    } else {
      setFuel((prev) => ({
        ...prev,
        wheyProteinGrams: prev.wheyProteinGrams + proteinDelta,
      }));
    }
    addFuelSequenceEntry(label, proteinDelta);
    showToast(`Added ${label} (+${proteinDelta}g Pro)`);
  };

  const proteinStats = useMemo(() => {
    const eggProtein = Math.round(fuel.wholeEggs * 6 + fuel.eggWhites * 3.6);
    const chickenDensity = fuel.chickenPrep === 'cooked' ? 0.31 : 0.23;
    const chickenProtein = Math.round(fuel.chickenGrams * chickenDensity);
    const beefProtein = Math.round(fuel.beefGrams * 0.26);
    const salmonProtein = Math.round(fuel.salmonGrams * 0.24);
    const meatProtein = chickenProtein + beefProtein + salmonProtein;
    const wheyProtein = fuel.wheyProteinGrams;
    const totalProtein = eggProtein + meatProtein + wheyProtein;
    const totalMeatGrams = fuel.chickenGrams + fuel.beefGrams + fuel.salmonGrams;
    const totalEggs = fuel.wholeEggs;
    const eggFat = Math.round(fuel.wholeEggs * 5);
    const eggCalories = Math.round(fuel.wholeEggs * 70 + fuel.eggWhites * 17);
    const targetPercent = Math.min(
      100,
      Math.round((totalProtein / Math.max(1, config.targetProteinGrams)) * 100)
    );
    const remainingGrams = Math.max(0, config.targetProteinGrams - totalProtein);
    return {
      eggProtein,
      chickenProtein,
      beefProtein,
      salmonProtein,
      meatProtein,
      wheyProtein,
      totalProtein,
      totalMeatGrams,
      totalEggs,
      eggFat,
      eggCalories,
      targetPercent,
      remainingGrams,
    };
  }, [fuel, config.targetProteinGrams]);

  const toggleSetComplete = (exerciseId: string, setId: string) => {
    let restToStart: number | null = null;
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s) => {
            if (s.id !== setId) return s;
            const nextDone = !s.completed;
            if (nextDone) restToStart = ex.restSeconds;
            return { ...s, completed: nextDone };
          }),
        };
      })
    );
    if (restToStart !== null) {
      setRestSeconds(restToStart);
      setRestActive(true);
    }
  };

  const updateSetField = (
    exerciseId: string,
    setId: string,
    field: 'weightDisplay' | 'repsDisplay',
    value: string
  ) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s) => {
            if (s.id !== setId) return s;
            const num = parseFloat(value);
            if (field === 'weightDisplay') {
              return { ...s, weightDisplay: value, weightKg: Number.isNaN(num) ? s.weightKg : num };
            }
            return { ...s, repsDisplay: value, reps: Number.isNaN(num) ? s.reps : num };
          }),
        };
      })
    );
  };

  const addSetToExercise = (exerciseId: string) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        const last = ex.sets[ex.sets.length - 1];
        const nextNum = ex.sets.length + 1;
        return {
          ...ex,
          sets: [
            ...ex.sets,
            {
              id: `${exerciseId}-s${Date.now()}`,
              setNumber: nextNum,
              previousWeightKg: last ? last.weightKg : 20,
              previousReps: last ? last.reps : 10,
              weightDisplay: last ? last.weightDisplay : '20.0',
              weightKg: last ? last.weightKg : 20,
              repsDisplay: last ? last.repsDisplay : '10',
              reps: last ? last.reps : 10,
              completed: false,
            },
          ],
        };
      })
    );
  };

  const deleteSetFromExercise = (exerciseId: string, setId: string) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        const targetIndex = ex.sets.findIndex((s) => s.id === setId);
        // Never allow deleting any of the first 3 sets
        if (targetIndex < 3 || ex.sets.length <= 3) return ex;
        const remaining = ex.sets
          .filter((s) => s.id !== setId)
          .map((s, idx) => ({ ...s, setNumber: idx + 1 }));
        return { ...ex, sets: remaining };
      })
    );
  };

  const addWorkoutExercise = (name: string, targetMuscle: string, restSec: number) => {
    const newId = `ex-${Date.now()}`;
    setExercises((prev) => [
      ...prev,
      {
        id: newId,
        name,
        targetMuscle,
        restSeconds: restSec,
        sets: [
          {
            id: `${newId}-s1`,
            setNumber: 1,
            previousWeightKg: 40,
            previousReps: 10,
            weightDisplay: '40.0',
            weightKg: 40,
            repsDisplay: '10',
            reps: 10,
            completed: false,
          },
          {
            id: `${newId}-s2`,
            setNumber: 2,
            previousWeightKg: 40,
            previousReps: 10,
            weightDisplay: '40.0',
            weightKg: 40,
            repsDisplay: '10',
            reps: 10,
            completed: false,
          },
          {
            id: `${newId}-s3`,
            setNumber: 3,
            previousWeightKg: 40,
            previousReps: 10,
            weightDisplay: '40.0',
            weightKg: 40,
            repsDisplay: '10',
            reps: 10,
            completed: false,
          },
        ],
      },
    ]);
    showToast(`Added ${name} to today's log`);
  };

  const addRestTime = (secs: number) => {
    setRestSeconds((prev) => prev + secs);
    setRestActive(true);
  };

  const skipRestTime = () => {
    setRestSeconds(0);
    setRestActive(false);
  };

  const startRestTimer = (secs: number) => {
    setRestSeconds(secs);
    setRestActive(true);
  };

  const finishTodayWorkout = () => {
    setTodayFinished(true);
    setRestActive(false);
    setRestSeconds(0);

    const completedSetsCount = exercises.reduce(
      (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
      0
    );

    const todayRecord: HistoryDayRecord = {
      day: 24,
      monthKey: 'oct-2024',
      dayShort: 'THU',
      split: 'PUSH',
      title: 'THU, OCT 24 — PUSH A (LOGGED)',
      badge: 'COMPLETED',
      durationMin: sessionElapsedMin,
      totalSets: completedSetsCount || exercises.reduce((acc, ex) => acc + ex.sets.length, 0),
      exercises: exercises.map((ex) => {
        const doneSets = ex.sets.filter((s) => s.completed);
        const sampleSet = doneSets[0] ?? ex.sets[0];
        return {
          name: ex.name,
          summary: `${doneSets.length || ex.sets.length}×${sampleSet?.repsDisplay ?? 10} @ ${
            sampleSet?.weightDisplay ?? '0'
          }${config.weightUnit}`,
        };
      }),
      totalProtein: proteinStats.totalProtein,
      targetProtein: config.targetProteinGrams,
      eggsCount: fuel.wholeEggs,
      meatGrams: proteinStats.totalMeatGrams,
      fuelItems: [
        { label: `${fuel.wholeEggs} Whole + ${fuel.eggWhites} Whites`, icon: 'egg', accent: 'secondary' },
        ...(fuel.chickenGrams > 0
          ? [{ label: `${fuel.chickenGrams}g Chicken Breast`, icon: 'restaurant', accent: 'primary' as const }]
          : []),
        ...(fuel.beefGrams > 0
          ? [{ label: `${fuel.beefGrams}g Beef 90/10`, icon: 'skillet', accent: 'secondary' as const }]
          : []),
        ...(fuel.salmonGrams > 0
          ? [{ label: `${fuel.salmonGrams}g Steak / Fish`, icon: 'set_meal', accent: 'primary' as const }]
          : []),
      ],
    };

    setHistoryRecords((prev) => ({ ...prev, 24: todayRecord }));
    setCadenceDays((prev) =>
      prev.map((d) => (d.isToday ? { ...d, completed: true } : d))
    );
    showToast('Push A Workout & Fuel Synced to History!');
  };

  const toggleCadenceDayRest = (dayId: string) => {
    setCadenceDays((prev) =>
      prev.map((day) => {
        if (day.id !== dayId) return day;
        const nextRest = !day.isRest;
        const defaultType = day.defaultWorkout.startsWith('PULL')
          ? 'PULL'
          : day.defaultWorkout.startsWith('LEGS')
          ? 'LEGS'
          : 'PUSH';
        return {
          ...day,
          isRest: nextRest,
          splitType: nextRest ? 'REST' : defaultType,
        };
      })
    );
  };

  const shiftRestDay = () => {
    setCadenceDays((prev) => {
      const currentRestIdx = prev.findIndex((d) => d.isRest);
      const nextRestIdx = currentRestIdx === -1 ? 6 : (currentRestIdx + 1) % prev.length;
      return prev.map((d, idx) => {
        const isRest = idx === nextRestIdx;
        const defaultType = d.defaultWorkout.startsWith('PULL')
          ? 'PULL'
          : d.defaultWorkout.startsWith('LEGS')
          ? 'LEGS'
          : 'PUSH';
        return {
          ...d,
          isRest,
          splitType: isRest ? 'REST' : defaultType,
        };
      });
    });
    showToast('Rest day shifted in weekly cadence');
  };

  const addExerciseToRoutine = (routineId: string, exercise: Omit<RoutineExercise, 'id'>) => {
    setRoutines((prev) =>
      prev.map((r) =>
        r.id === routineId
          ? {
              ...r,
              estMinutes: r.estMinutes + 10,
              exercises: [...r.exercises, { ...exercise, id: `re-${Date.now()}` }],
            }
          : r
      )
    );
    showToast(`Added ${exercise.name}`);
  };

  const swapRoutineExercise = (routineId: string, exerciseId: string, newName: string) => {
    setRoutines((prev) =>
      prev.map((r) =>
        r.id === routineId
          ? {
              ...r,
              exercises: r.exercises.map((ex) =>
                ex.id === exerciseId ? { ...ex, name: newName } : ex
              ),
            }
          : r
      )
    );
    showToast(`Swapped movement to ${newName}`);
  };

  const addNewSplitRoutine = (name: string, focus: string) => {
    const code = name.trim().charAt(0).toUpperCase() || 'C';
    setRoutines((prev) => [
      ...prev,
      {
        id: `routine-${Date.now()}`,
        code,
        name,
        focus,
        estMinutes: 45,
        exercises: [
          {
            id: `re-${Date.now()}`,
            name: 'Primary Compound Movement',
            prescription: '4 Sets × 8-10 Reps · RPE 8',
            restSeconds: 90,
          },
        ],
      },
    ]);
    showToast(`Created split: ${name}`);
  };

  const resetAllData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setConfig(INITIAL_CONFIG);
    setFuel(INITIAL_FUEL);
    setExercises(INITIAL_EXERCISES);
    setCadenceDays(INITIAL_CADENCE);
    setRoutines(INITIAL_ROUTINES);
    setHistoryRecords(INITIAL_HISTORY);
    setTodayFinished(false);
    setRestSeconds(74);
    setRestActive(true);
    setSessionElapsedMin(42);
    showToast('Reset to default IronPulse baseline');
  };

  return (
    <IronPulseContext.Provider
      value={{
        activeTab,
        setActiveTab,
        config,
        updateConfig,
        fuel,
        adjustWholeEggs,
        adjustEggWhites,
        setChickenPrep,
        adjustMeatGrams,
        setMeatGrams,
        addQuickFuelPreset,
        addFuelSequenceEntry,
        proteinStats,
        exercises,
        toggleSetComplete,
        updateSetField,
        addSetToExercise,
        deleteSetFromExercise,
        addWorkoutExercise,
        restSeconds,
        restActive,
        addRestTime,
        skipRestTime,
        startRestTimer,
        sessionElapsedMin,
        todayFinished,
        finishTodayWorkout,
        cadenceDays,
        toggleCadenceDayRest,
        shiftRestDay,
        routines,
        addExerciseToRoutine,
        swapRoutineExercise,
        addNewSplitRoutine,
        historyRecords,
        toastMessage,
        showToast,
        resetAllData,
      }}
    >
      {children}
    </IronPulseContext.Provider>
  );
};

export function useIronPulse() {
  const ctx = useContext(IronPulseContext);
  if (!ctx) throw new Error('useIronPulse must be used inside IronPulseProvider');
  return ctx;
}
