import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Droplets,
  Flame,
  History,
  Plus,
  Sparkles,
  Trash2,
  Utensils,
} from 'lucide-react';
import { QUICK_FOOD_PRESETS } from '../data/seed';
import {
  DietPreference,
  FoodLogEntry,
  MacroTargets,
  MealCategory,
  Recipe,
  WaterLogEntry,
} from '../types';
import { getFormattedDate, getTodayKey, shiftDateKey } from '../utils/storage';

interface TrackerViewProps {
  targets: MacroTargets;
  dietPreference: DietPreference;
  selectedDate: string;
  onChangeDate: (date: string) => void;
  allFoodLogs: FoodLogEntry[];
  dayFoods: FoodLogEntry[];
  dayWater: WaterLogEntry[];
  recipes: Recipe[];
  onAddFood: (entry: Omit<FoodLogEntry, 'id' | 'date' | 'time'>, date?: string) => void;
  onDeleteFood: (id: string) => void;
  onCopyYesterdayMeals: () => void;
  onAddWater: (amountMl: number, date?: string) => void;
  onDeleteWater: (id: string) => void;
  onLogRecipe: (recipe: Recipe, servings?: number, date?: string) => void;
}

const CATEGORIES: { id: MealCategory; label: string }[] = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'snack', label: 'Snack' },
];

const SERVING_MULTIPLIERS = [0.5, 1, 1.5, 2];

export const TrackerView: React.FC<TrackerViewProps> = ({
  targets,
  dietPreference,
  selectedDate,
  onChangeDate,
  allFoodLogs,
  dayFoods,
  dayWater,
  recipes,
  onAddFood,
  onDeleteFood,
  onCopyYesterdayMeals,
  onAddWater,
  onDeleteWater,
  onLogRecipe,
}) => {
  const today = getTodayKey();
  const isToday = selectedDate === today;
  const yesterday = shiftDateKey(today, -1);
  const hasYesterdayMeals = useMemo(
    () => allFoodLogs.some((f) => f.date === yesterday),
    [allFoodLogs, yesterday]
  );

  const [name, setName] = useState('');
  const [category, setCategory] = useState<MealCategory>('lunch');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [customWater, setCustomWater] = useState('350');
  const [servingMult, setServingMult] = useState<number>(1);

  const totals = dayFoods.reduce(
    (acc, f) => ({
      calories: acc.calories + f.calories,
      protein: acc.protein + f.protein,
      carbs: acc.carbs + f.carbs,
      fat: acc.fat + f.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
  const waterTotal = dayWater.reduce((sum, w) => sum + w.amountMl, 0);
  const waterPct = Math.min(100, Math.round((waterTotal / targets.waterMl) * 100));
  const calRemaining = Math.max(0, targets.calories - totals.calories);

  // Recent unique foods from user's history
  const recentFoods = useMemo(() => {
    const seen = new Set<string>();
    const list: FoodLogEntry[] = [];
    for (let i = allFoodLogs.length - 1; i >= 0; i--) {
      const f = allFoodLogs[i];
      const key = f.name.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(f);
        if (list.length >= 6) break;
      }
    }
    return list;
  }, [allFoodLogs]);

  // Filter quick presets by user diet preference
  const quickPresets = useMemo(() => {
    return QUICK_FOOD_PRESETS.filter((p) => {
      if (dietPreference === 'veg') return p.diet === 'veg';
      return true;
    });
  }, [dietPreference]);

  // Smart "Fits Remaining Calories" recipes
  const fittingRecipes = useMemo(() => {
    if (calRemaining < 150) return [];
    return recipes
      .filter((r) => {
        if (dietPreference === 'veg' && r.diet !== 'veg') return false;
        if (dietPreference === 'non-veg' && r.diet !== 'non-veg') return false;
        return r.calories <= calRemaining + 40;
      })
      .sort((a, b) => b.protein - a.protein)
      .slice(0, 3);
  }, [recipes, dietPreference, calRemaining]);

  const handleSubmitFood = (e: React.FormEvent) => {
    e.preventDefault();
    const calNum = Math.max(0, Number(calories) || 0);
    if (!name.trim() || calNum <= 0) return;

    onAddFood(
      {
        name: name.trim(),
        category,
        calories: calNum,
        protein: Math.max(0, Number(protein) || 0),
        carbs: Math.max(0, Number(carbs) || 0),
        fat: Math.max(0, Number(fat) || 0),
      },
      selectedDate
    );

    setName('');
    setCalories('');
    setProtein('');
    setCarbs('');
    setFat('');
  };

  const handleQuickAdd = (item: {
    name: string;
    category: MealCategory;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  }) => {
    const multLabel = servingMult === 1 ? '' : ` (${servingMult}×)`;
    onAddFood(
      {
        name: `${item.name}${multLabel}`,
        category: item.category,
        calories: Math.round(item.calories * servingMult),
        protein: Math.round(item.protein * servingMult),
        carbs: Math.round(item.carbs * servingMult),
        fat: Math.round(item.fat * servingMult),
      },
      selectedDate
    );
  };

  const handleCustomWater = (e: React.FormEvent) => {
    e.preventDefault();
    const ml = Math.max(50, Math.min(3000, Number(customWater) || 0));
    if (ml > 0) onAddWater(ml, selectedDate);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header + Date Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-stone-900">
            Smart Calorie &amp; Water Tracker
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Switch days, re-log recent foods with serving multipliers, and see meals that fit your remaining budget.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex items-center bg-white border border-stone-200 rounded-2xl p-1 shadow-xs">
            <button
              type="button"
              onClick={() => onChangeDate(shiftDateKey(selectedDate, -1))}
              className="p-2 rounded-xl hover:bg-stone-100 text-stone-600 cursor-pointer"
              aria-label="Previous day"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeDate(today)}
              className="px-3 py-1 text-xs font-semibold text-stone-900 min-w-[120px] text-center cursor-pointer"
            >
              {isToday ? 'Today' : getFormattedDate(selectedDate)}
            </button>
            <button
              type="button"
              disabled={isToday}
              onClick={() => onChangeDate(shiftDateKey(selectedDate, 1))}
              className="p-2 rounded-xl hover:bg-stone-100 text-stone-600 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              aria-label="Next day"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          {isToday && hasYesterdayMeals && (
            <button
              type="button"
              onClick={onCopyYesterdayMeals}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-900 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors cursor-pointer"
              title="Copy all meals logged yesterday into today"
            >
              <Copy className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Copy Yesterday</span>
            </button>
          )}
        </div>
      </div>

      {/* Totals Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-white rounded-2xl border border-stone-200/80 p-4">
          <div className="text-xs font-medium text-stone-500 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-emerald-600" /> Calories
          </div>
          <div className="font-display font-bold text-xl text-stone-900 mt-1">
            {totals.calories}{' '}
            <span className="text-xs font-normal text-stone-400">/ {targets.calories}</span>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200/80 p-4">
          <div className="text-xs font-medium text-stone-500">Protein</div>
          <div className="font-display font-bold text-xl text-emerald-700 mt-1">
            {totals.protein}g{' '}
            <span className="text-xs font-normal text-stone-400">/ {targets.protein}g</span>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200/80 p-4">
          <div className="text-xs font-medium text-stone-500">Carbs</div>
          <div className="font-display font-bold text-xl text-amber-600 mt-1">
            {totals.carbs}g{' '}
            <span className="text-xs font-normal text-stone-400">/ {targets.carbs}g</span>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200/80 p-4">
          <div className="text-xs font-medium text-stone-500">Fat</div>
          <div className="font-display font-bold text-xl text-sky-600 mt-1">
            {totals.fat}g{' '}
            <span className="text-xs font-normal text-stone-400">/ {targets.fat}g</span>
          </div>
        </div>
        <div className="col-span-2 lg:col-span-1 bg-sky-50 rounded-2xl border border-sky-200 p-4">
          <div className="text-xs font-medium text-sky-700 flex items-center gap-1">
            <Droplets className="w-3.5 h-3.5" /> Water
          </div>
          <div className="font-display font-bold text-xl text-sky-900 mt-1">
            {(waterTotal / 1000).toFixed(2)}L{' '}
            <span className="text-xs font-normal text-sky-600">
              / {(targets.waterMl / 1000).toFixed(2)}L
            </span>
          </div>
        </div>
      </div>

      {/* Smart "Fits Remaining Calories" Picks */}
      {fittingRecipes.length > 0 && (
        <div className="bg-emerald-50/70 rounded-3xl border border-emerald-200/80 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-emerald-900">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span className="font-display font-bold text-sm">
                Meals That Fit Your Remaining {calRemaining} kcal
              </span>
            </div>
            <span className="text-[11px] font-medium text-emerald-700">
              High-protein matches for your diet
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {fittingRecipes.map((r) => (
              <div
                key={r.id}
                className="bg-white rounded-2xl border border-emerald-200/60 p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-stone-900 truncate">
                    {r.name}
                  </div>
                  <div className="text-[11px] text-stone-500 mt-0.5">
                    {r.calories} kcal • <span className="text-emerald-700 font-semibold">{r.protein}g P</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onLogRecipe(r, 1, selectedDate)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" /> Log
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Food Log Form + Recents + Presets + List */}
        <div className="lg:col-span-8 space-y-5">
          {/* Quick-Add & Recent Foods with Serving Multiplier */}
          <div className="bg-white rounded-3xl border border-stone-200/80 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                1-Tap Quick Add
              </h3>
              <div className="inline-flex items-center gap-1 bg-stone-100 p-1 rounded-xl">
                <span className="text-[10px] font-semibold text-stone-500 px-1.5">
                  Serving:
                </span>
                {SERVING_MULTIPLIERS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setServingMult(m)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      servingMult === m
                        ? 'bg-stone-900 text-white'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {m}×
                  </button>
                ))}
              </div>
            </div>

            {recentFoods.length > 0 && (
              <div>
                <div className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1 mb-2">
                  <History className="w-3.5 h-3.5" /> Recent Foods
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentFoods.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleQuickAdd(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-600 hover:text-white border border-emerald-200 text-xs font-medium text-emerald-900 transition-all cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span className="max-w-[180px] truncate">{item.name}</span>
                      <span className="opacity-70">
                        ({Math.round(item.calories * servingMult)})
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="text-[11px] font-semibold text-stone-400 mb-2">
                Everyday Staples
              </div>
              <div className="flex flex-wrap gap-2">
                {quickPresets.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => handleQuickAdd(preset)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-100 hover:bg-emerald-50 hover:text-emerald-800 border border-transparent hover:border-emerald-200 text-xs font-medium text-stone-700 transition-all cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{preset.name}</span>
                    <span className="text-stone-400">
                      ({Math.round(preset.calories * servingMult)})
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Add Custom Meal Form */}
          <form
            onSubmit={handleSubmitFood}
            className="bg-white rounded-3xl border border-stone-200/80 p-6 space-y-4"
          >
            <h2 className="font-display font-bold text-lg text-stone-900 flex items-center gap-2">
              <Utensils className="w-4.5 h-4.5 text-emerald-600" /> Log Custom Meal or Food
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-stone-600 block mb-1">
                  Food Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Grilled paneer salad"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-stone-600 block mb-1">
                  Meal Type
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as MealCategory)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-xs font-medium text-stone-600 block mb-1">
                  Calories *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={calories}
                  onChange={(e) => setCalories(e.target.value)}
                  placeholder="450"
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-stone-600 block mb-1">
                  Protein (g)
                </label>
                <input
                  type="number"
                  min={0}
                  value={protein}
                  onChange={(e) => setProtein(e.target.value)}
                  placeholder="35"
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-stone-600 block mb-1">
                  Carbs (g)
                </label>
                <input
                  type="number"
                  min={0}
                  value={carbs}
                  onChange={(e) => setCarbs(e.target.value)}
                  placeholder="40"
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-stone-600 block mb-1">
                  Fat (g)
                </label>
                <input
                  type="number"
                  min={0}
                  value={fat}
                  onChange={(e) => setFat(e.target.value)}
                  placeholder="12"
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Entry
              </button>
            </div>
          </form>

          {/* Day's Food List by Category */}
          <div className="space-y-3">
            {CATEGORIES.map((cat) => {
              const items = dayFoods.filter((f) => f.category === cat.id);
              const catCalories = items.reduce((s, f) => s + f.calories, 0);
              return (
                <div
                  key={cat.id}
                  className="bg-white rounded-2xl border border-stone-200/80 p-4"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-display font-bold text-sm text-stone-900">
                      {cat.label}
                    </h3>
                    <span className="text-xs font-semibold text-stone-500">
                      {catCalories} kcal
                    </span>
                  </div>
                  {items.length === 0 ? (
                    <p className="text-xs text-stone-400 py-1">
                      Nothing logged for {cat.label.toLowerCase()} on this day.
                    </p>
                  ) : (
                    <div className="divide-y divide-stone-100">
                      {items.map((item) => (
                        <div
                          key={item.id}
                          className="py-2.5 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-stone-900 truncate">
                              {item.name}
                            </div>
                            <div className="text-xs text-stone-500">
                              {item.time} • P {item.protein}g • C {item.carbs}g • F {item.fat}g
                            </div>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-sm font-bold text-stone-900">
                              {item.calories} kcal
                            </span>
                            <button
                              onClick={() => onDeleteFood(item.id)}
                              className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                              aria-label="Remove entry"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Water Tracker */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white rounded-3xl border border-stone-200/80 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-stone-900 flex items-center gap-2">
                <Droplets className="w-5 h-5 text-sky-500" /> Water Log
              </h2>
              <span className="text-xs font-semibold text-sky-700 bg-sky-50 px-2.5 py-1 rounded-full">
                {waterPct}%
              </span>
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-2">
                <span className="font-display font-bold text-3xl text-stone-900">
                  {waterTotal} ml
                </span>
                <span className="text-xs text-stone-500">goal {targets.waterMl} ml</span>
              </div>
              <div className="h-3.5 bg-sky-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky-500 to-cyan-500 rounded-full transition-all duration-500"
                  style={{ width: `${waterPct}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[250, 500, 750].map((ml) => (
                <button
                  key={ml}
                  onClick={() => onAddWater(ml, selectedDate)}
                  className="py-2.5 rounded-xl bg-sky-50 hover:bg-sky-500 hover:text-white border border-sky-200 text-sky-800 text-xs font-semibold transition-colors cursor-pointer"
                >
                  + {ml} ml
                </button>
              ))}
            </div>

            <form onSubmit={handleCustomWater} className="flex gap-2">
              <input
                type="number"
                min={50}
                max={3000}
                value={customWater}
                onChange={(e) => setCustomWater(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer"
              >
                Add ml
              </button>
            </form>

            <div className="border-t border-stone-100 pt-4">
              <div className="text-xs font-semibold text-stone-500 mb-2">
                Entries ({dayWater.length})
              </div>
              {dayWater.length === 0 ? (
                <p className="text-xs text-stone-400">No water logged on this day.</p>
              ) : (
                <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                  {dayWater
                    .slice()
                    .reverse()
                    .map((w) => (
                      <div
                        key={w.id}
                        className="flex items-center justify-between px-3 py-2 rounded-xl bg-stone-50 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-stone-900">+{w.amountMl} ml</span>
                          <span className="text-stone-400 ml-2">{w.time}</span>
                        </div>
                        <button
                          onClick={() => onDeleteWater(w.id)}
                          className="text-stone-400 hover:text-rose-600 cursor-pointer"
                          aria-label="Remove water log"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
