export type GoalType = 'loss' | 'maintain' | 'gain';

export type DietPreference = 'veg' | 'non-veg' | 'both';

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export type Gender = 'male' | 'female' | 'other';

export type ActivityLevel =
  | 'sedentary'
  | 'light'
  | 'moderate'
  | 'active'
  | 'athlete';

export type MealCategory = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type TabId =
  | 'dashboard'
  | 'tracker'
  | 'meals'
  | 'workouts'
  | 'progress'
  | 'squad'
  | 'scanner'
  | 'profile';

export interface UserProfile {
  name: string;
  age: number;
  weightKg: number;
  targetWeightKg: number | null;
  heightCm: number;
  gender: Gender;
  activityLevel: ActivityLevel;
  experienceLevel: ExperienceLevel;
  dietPreference: DietPreference;
  goal: GoalType;
  onboardingCompleted: boolean;
  customCalorieTarget: number | null;
  customWaterTargetMl: number | null;
  visionProvider: 'demo' | 'gemini' | 'openai';
  visionApiKey: string;
}

export interface MacroTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  waterMl: number;
  bmr: number;
  tdee: number;
}

export interface FoodLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  name: string;
  category: MealCategory;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  time: string;
  recipeId?: string;
}

export interface WaterLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  amountMl: number;
  time: string;
}

export interface CompletedExercise {
  date: string; // YYYY-MM-DD
  exerciseId: string;
  setsCompleted: number;
}

export interface SetLogEntry {
  setNumber: number;
  weightKg: number;
  reps: number;
  completed: boolean;
}

export type WorkoutLogsByDate = Record<string, Record<string, SetLogEntry[]>>;

export interface WeightLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
  note?: string;
}

export interface GroceryItem {
  id: string;
  item: string;
  amount: string;
  recipeName: string;
  checked: boolean;
}

export interface SquadMemberStats {
  email: string;
  name: string;
  goal: GoalType;
  avatarColor: string;
  caloriesEaten: number;
  caloriesTarget: number;
  proteinEaten: number;
  proteinTarget: number;
  waterMl: number;
  waterTargetMl: number;
  workoutDone: number;
  workoutTotal: number;
  streakDays: number;
  lastUpdated: string;
  isBot?: boolean;
}

export interface SquadMessage {
  id: string;
  senderEmail: string;
  senderName: string;
  text: string;
  timestamp: string;
  type: 'text' | 'nudge' | 'progress' | 'system';
  progressSnapshot?: {
    caloriesEaten: number;
    caloriesTarget: number;
    proteinEaten: number;
    waterMl: number;
    waterTargetMl: number;
    workoutDone: number;
    workoutTotal: number;
  };
}

export interface Squad {
  id: string;
  code: string;
  name: string;
  weeklyChallenge: string;
  createdAt: string;
  members: SquadMemberStats[];
  messages: SquadMessage[];
}

export interface Recipe {
  id: string;
  name: string;
  category: MealCategory;
  diet: 'veg' | 'non-veg';
  goalFit: GoalType[];
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  difficulty: 'Easy' | 'Medium' | 'Advanced';
  mealPrepFriendly: boolean;
  tags: string[];
  description: string;
  ingredients: { item: string; amount: string }[];
  steps: string[];
  prepTip: string;
  accent: string;
}

export interface GymExercise {
  id: string;
  name: string;
  muscleGroup: 'Chest' | 'Back' | 'Legs' | 'Shoulders' | 'Arms' | 'Core' | 'Cardio';
  equipment: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  sets: number;
  reps: string;
  restSeconds: number;
  description: string;
  instructions: string[];
  formTips: string[];
  commonMistakes: string[];
}

export interface WorkoutDay {
  id: string;
  label: string;
  focus: string;
  durationMin: number;
  exerciseIds: string[];
}

export interface WorkoutSplit {
  id: string;
  name: string;
  level: string;
  experienceFit: ExperienceLevel[];
  daysPerWeek: number;
  summary: string;
  goalFit: GoalType[];
  days: WorkoutDay[];
}

export interface GymMachine {
  id: string;
  name: string;
  aliases: string[];
  category: 'Chest' | 'Back' | 'Legs' | 'Shoulders' | 'Arms' | 'Core' | 'Cardio';
  targetMuscles: string[];
  secondaryMuscles: string[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  overview: string;
  setupSteps: string[];
  howToSteps: string[];
  breathingCue: string;
  commonMistakes: string[];
  recommendedSetsReps: string;
  safetyTip: string;
  keywords: string[];
  sampleLabel: string;
  sampleBg: string;
}

export interface MachineScanResult {
  id: string;
  timestamp: string;
  machineId?: string;
  machineName: string;
  confidence: number;
  source: 'ai' | 'demo' | 'manual';
  imageDataUrl?: string;
  category?: string;
  targetMuscles?: string[];
  overview?: string;
  setupSteps?: string[];
  howToSteps?: string[];
  breathingCue?: string;
  commonMistakes?: string[];
  recommendedSetsReps?: string;
  safetyTip?: string;
}
