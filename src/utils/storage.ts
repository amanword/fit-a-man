import {
  ActivityLevel,
  DietPreference,
  ExperienceLevel,
  GoalType,
  MacroTargets,
  UserProfile,
  WorkoutSplit,
} from '../types';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const d = new Date(`${dateKey}T12:00:00`);
  d.setDate(d.getDate() + deltaDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getLastNDates(n: number, endDateKey?: string): string[] {
  const end = endDateKey ?? getTodayKey();
  const keys: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    keys.push(shiftDateKey(end, -i));
  }
  return keys;
}

export function getShortDayLabel(dateKey: string): string {
  const d = new Date(`${dateKey}T12:00:00`);
  return d.toLocaleDateString(undefined, { weekday: 'short' });
}

export function getCurrentTimeLabel(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function getFormattedDate(dateStr?: string): string {
  const d = dateStr ? new Date(`${dateStr}T12:00:00`) : new Date();
  return d.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  athlete: 1.9,
};

export const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: 'Sedentary (desk job, minimal exercise)',
  light: 'Light (1–3 gym days/week)',
  moderate: 'Moderate (3–5 gym days/week)',
  active: 'Active (6–7 hard training days/week)',
  athlete: 'Athlete (twice daily / physical job)',
};

export const DIET_META: Record<
  DietPreference,
  { label: string; short: string; description: string }
> = {
  veg: {
    label: 'Vegetarian (Veg)',
    short: 'Veg',
    description: 'Plant & dairy protein meals only (paneer, tofu, lentils, oats, Greek yogurt).',
  },
  'non-veg': {
    label: 'Non-Vegetarian',
    short: 'Non-Veg',
    description: 'Includes lean meats, poultry, fish, and eggs alongside balanced sides.',
  },
  both: {
    label: 'Both (Veg & Non-Veg)',
    short: 'Veg + Non-Veg',
    description: 'Full access to both vegetarian and non-vegetarian high-protein recipes.',
  },
};

export const EXPERIENCE_META: Record<
  ExperienceLevel,
  { label: string; description: string }
> = {
  beginner: {
    label: 'Beginner',
    description: 'New to the gym or returning after a break — guided machines & clear form.',
  },
  intermediate: {
    label: 'Intermediate',
    description: 'Comfortable with free weights & machines, training 3–5 days/week.',
  },
  advanced: {
    label: 'Advanced',
    description: 'Experienced lifter focused on progressive overload and structured splits.',
  },
};

export function pickRecommendedSplit(
  splits: WorkoutSplit[],
  goal: GoalType,
  experience: ExperienceLevel
): WorkoutSplit {
  if (experience === 'beginner') {
    if (goal === 'loss') {
      return splits.find((s) => s.id === 'split-fat-loss') ?? splits[0];
    }
    return splits.find((s) => s.id === 'split-beginner') ?? splits[0];
  }
  if (goal === 'loss') {
    return splits.find((s) => s.id === 'split-fat-loss') ?? splits[0];
  }
  return (
    splits.find(
      (s) => s.goalFit.includes(goal) && s.experienceFit.includes(experience)
    ) ?? splits[0]
  );
}

export const GOAL_META: Record<
  GoalType,
  { label: string; short: string; delta: number; badge: string; description: string }
> = {
  loss: {
    label: 'Weight Loss',
    short: 'Cut',
    delta: -450,
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    description: 'High-protein calorie deficit to shed fat while preserving muscle.',
  },
  maintain: {
    label: 'Maintenance',
    short: 'Maintain',
    delta: 0,
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    description: 'Balanced intake to stay lean, energized, and strong.',
  },
  gain: {
    label: 'Weight Gain',
    short: 'Bulk',
    delta: 400,
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    description: 'Clean calorie surplus to fuel muscle growth and strength.',
  },
};

export function calculateMacroTargets(profile: UserProfile): MacroTargets {
  // Mifflin-St Jeor equation
  const base = 10 * profile.weightKg + 6.25 * profile.heightCm - 5 * profile.age;
  const bmr =
    profile.gender === 'male'
      ? base + 5
      : profile.gender === 'female'
      ? base - 161
      : base - 78;

  const tdee = Math.round(bmr * ACTIVITY_MULTIPLIERS[profile.activityLevel]);
  const rawTarget = tdee + GOAL_META[profile.goal].delta;
  const calories = profile.customCalorieTarget ?? Math.max(1200, Math.round(rawTarget / 10) * 10);

  // Protein: higher on cut/maintain to retain muscle
  const proteinPerKg = profile.goal === 'loss' ? 2.1 : profile.goal === 'gain' ? 1.85 : 1.8;
  const protein = Math.round(profile.weightKg * proteinPerKg);

  // Fat: 25% of calories
  const fat = Math.round((calories * 0.25) / 9);

  // Carbs: remaining calories
  const carbs = Math.max(50, Math.round((calories - protein * 4 - fat * 9) / 4));

  // Water: ~35 ml per kg + extra for activity
  const baseWater = profile.weightKg * 35;
  const activityBonus =
    profile.activityLevel === 'sedentary'
      ? 0
      : profile.activityLevel === 'light'
      ? 250
      : profile.activityLevel === 'moderate'
      ? 500
      : 750;
  const waterMl =
    profile.customWaterTargetMl ?? Math.round((baseWater + activityBonus) / 250) * 250;

  return {
    calories,
    protein,
    carbs,
    fat,
    waterMl,
    bmr: Math.round(bmr),
    tdee,
  };
}

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
