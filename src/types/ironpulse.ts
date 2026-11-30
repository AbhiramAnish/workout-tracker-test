export type NavTab = 'today-log' | 'ppl-schedule' | 'weekly-history' | 'macros-fuel' | 'config';

export type SplitType = 'PUSH' | 'PULL' | 'LEGS' | 'REST';

export type MeatTypeKey = 'chicken' | 'beef' | 'salmon';

export type PrepState = 'cooked' | 'raw';

export type CadenceRule = 'weekly-fixed' | 'rolling-ppl-r';

export type RestModality = 'active-mobility' | 'pure-deload' | 'zone-2';

export interface ExerciseSet {
  id: string;
  setNumber: number;
  previousWeightKg: number;
  previousReps: number | string;
  weightDisplay: string;
  weightKg: number;
  repsDisplay: string;
  reps: number;
  isDropSet?: boolean;
  completed: boolean;
}

export interface WorkoutExercise {
  id: string;
  name: string;
  targetMuscle: string;
  restSeconds: number;
  dropSetBadge?: string;
  sets: ExerciseSet[];
}

export interface FuelSequenceEntry {
  id: string;
  time: string;
  description: string;
  proteinGrams: number;
}

export interface FuelState {
  wholeEggs: number;
  eggWhites: number;
  chickenGrams: number;
  chickenPrep: PrepState;
  beefGrams: number;
  salmonGrams: number;
  wheyProteinGrams: number;
  sequence: FuelSequenceEntry[];
}

export interface RoutineExercise {
  id: string;
  name: string;
  prescription: string;
  restSeconds: number;
}

export interface SplitRoutine {
  id: string;
  code: string;
  name: string;
  focus: string;
  estMinutes: number;
  isPrimary?: boolean;
  exercises: RoutineExercise[];
}

export interface WeeklyCadenceDay {
  id: string;
  dayShort: string;
  dateNum: number;
  defaultWorkout: string;
  splitType: SplitType;
  isRest: boolean;
  isToday?: boolean;
  completed?: boolean;
}

export interface HistoryDayRecord {
  day: number;
  monthKey: 'oct-2024' | 'sep-2024';
  dayShort: string;
  split: SplitType;
  title: string;
  badge: 'COMPLETED' | 'RECOVERY' | 'IN PROGRESS' | 'SCHEDULED';
  durationMin: number;
  totalSets: number;
  exercises: Array<{ name: string; summary: string }>;
  totalProtein: number;
  targetProtein: number;
  eggsCount: number;
  meatGrams: number;
  fuelItems: Array<{ label: string; icon: string; accent: 'primary' | 'secondary' }>;
}

export interface AthleteConfig {
  athleteName: string;
  targetProteinGrams: number;
  bodyweightKg: number;
  weightUnit: 'kg' | 'lbs';
  defaultRestSeconds: number;
  activeSplitName: string;
  activeSplitSummary: string;
  cadenceRule: CadenceRule;
  restModality: RestModality;
  keepHighProteinOnRest: boolean;
  biometricAutoDeload: boolean;
}
