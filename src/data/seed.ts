import { FoodLogEntry, UserProfile, WaterLogEntry } from '../types';
import { getTodayKey } from '../utils/storage';

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Alex',
  age: 26,
  weightKg: 76,
  heightCm: 178,
  gender: 'male',
  activityLevel: 'moderate',
  experienceLevel: 'intermediate',
  dietPreference: 'both',
  goal: 'maintain',
  onboardingCompleted: false,
  customCalorieTarget: null,
  customWaterTargetMl: null,
  visionProvider: 'demo',
  visionApiKey: '',
};

export const DEMO_EMAIL = 'alex@fitaman.app';

export function createSeedFoodLogs(): FoodLogEntry[] {
  const today = getTodayKey();
  return [
    {
      id: 'seed-food-1',
      date: today,
      name: 'Protein Berry Greek Yogurt Bowl',
      category: 'breakfast',
      calories: 340,
      protein: 32,
      carbs: 34,
      fat: 7,
      time: '08:15 AM',
      recipeId: 'rec-greek-yogurt-bowl',
    },
    {
      id: 'seed-food-2',
      date: today,
      name: 'Lemon Herb Chicken & Quinoa Bowl',
      category: 'lunch',
      calories: 485,
      protein: 46,
      carbs: 44,
      fat: 13,
      time: '01:05 PM',
      recipeId: 'rec-chicken-rice-bowl',
    },
  ];
}

export function createSeedWaterLogs(): WaterLogEntry[] {
  const today = getTodayKey();
  return [
    { id: 'seed-water-1', date: today, amountMl: 500, time: '07:45 AM' },
    { id: 'seed-water-2', date: today, amountMl: 500, time: '10:30 AM' },
    { id: 'seed-water-3', date: today, amountMl: 500, time: '01:20 PM' },
  ];
}

export const QUICK_FOOD_PRESETS = [
  { name: '2 Boiled Eggs & Toast', category: 'breakfast' as const, calories: 270, protein: 16, carbs: 22, fat: 12 },
  { name: 'Whey Protein Shake (Water)', category: 'snack' as const, calories: 130, protein: 25, carbs: 3, fat: 2 },
  { name: 'Grilled Chicken Breast (150g)', category: 'lunch' as const, calories: 248, protein: 46, carbs: 0, fat: 5 },
  { name: 'Cooked Jasmine Rice (1 cup)', category: 'lunch' as const, calories: 205, protein: 4, carbs: 45, fat: 0 },
  { name: 'Banana (Medium)', category: 'snack' as const, calories: 105, protein: 1, carbs: 27, fat: 0 },
  { name: 'Handful of Almonds (30g)', category: 'snack' as const, calories: 175, protein: 6, carbs: 6, fat: 15 },
  { name: 'Peanut Butter (2 tbsp)', category: 'snack' as const, calories: 190, protein: 8, carbs: 7, fat: 16 },
  { name: 'Oatmeal with Milk (1 bowl)', category: 'breakfast' as const, calories: 320, protein: 13, carbs: 49, fat: 8 },
];
