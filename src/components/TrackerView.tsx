import React, { useState } from 'react';
import { Droplets, Flame, Plus, Trash2, Utensils } from 'lucide-react';
import {
  FoodLogEntry,
  MacroTargets,
  MealCategory,
  WaterLogEntry,
} from '../types';
import { QUICK_FOOD_PRESETS } from '../data/seed';

interface TrackerViewProps {
  targets: MacroTargets;
  todayFoods: FoodLogEntry[];
  todayWater: WaterLogEntry[];
  onAddFood: (entry: Omit<FoodLogEntry, 'id' | 'date' | 'time'>) => void;
  onDeleteFood: (id: string) => void;
  onAddWater: (amountMl: number) => void;
  onDeleteWater: (id: string) => void;
}

const CATEGORIES: { id: MealCategory; label: string }[] = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'snack', label: 'Snack' },
];

export const TrackerView: React.FC<TrackerViewProps> = ({
  targets,
  todayFoods,
  todayWater,
  onAddFood,
  onDeleteFood,
  onAddWater,
  onDeleteWater,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<MealCategory>('lunch');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [customWater, setCustomWater] = useState('350');

  const totals = todayFoods.reduce(
    (acc, f) => ({
      calories: acc.calories + f.calories,
      protein: acc.protein + f.protein,
      carbs: acc.carbs + f.carbs,
      fat: acc.fat + f.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
  const waterTotal = todayWater.reduce((sum, w) => sum + w.amountMl, 0);
  const waterPct = Math.min(100, Math.round((waterTotal / targets.waterMl) * 100));

  const handleSubmitFood = (e: React.FormEvent) => {
    e.preventDefault();
    const calNum = Math.max(0, Number(calories) || 0);
    if (!name.trim() || calNum <= 0) return;

    onAddFood({
      name: name.trim(),
      category,
      calories: calNum,
      protein: Math.max(0, Number(protein) || 0),
      carbs: Math.max(0, Number(carbs) || 0),
      fat: Math.max(0, Number(fat) || 0),
    });

    setName('');
    setCalories('');
    setProtein('');
    setCarbs('');
    setFat('');
  };

  const handleCustomWater = (e: React.FormEvent) => {
    e.preventDefault();
    const ml = Math.max(50, Math.min(3000, Number(customWater) || 0));
    if (ml > 0) onAddWater(ml);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-stone-900">
          Daily Calorie & Water Tracker
        </h1>
        <p className="text-sm text-stone-500 mt-1">
          Log every meal, snack, and glass of water to stay on target.
        </p>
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Food Log Form + List */}
        <div className="lg:col-span-8 space-y-5">
          {/* Add Meal Form */}
          <form
            onSubmit={handleSubmitFood}
            className="bg-white rounded-3xl border border-stone-200/80 p-6 space-y-4"
          >
            <h2 className="font-display font-bold text-lg text-stone-900 flex items-center gap-2">
              <Utensils className="w-4.5 h-4.5 text-emerald-600" /> Log a Meal or Food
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
                  placeholder="e.g. Grilled chicken salad"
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

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="text-xs text-stone-400">
                Tip: Use quick-add presets below for common gym foods.
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Entry
              </button>
            </div>
          </form>

          {/* Quick-Add Presets */}
          <div className="bg-white rounded-3xl border border-stone-200/80 p-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-3">
              Quick-Add Common Foods
            </h3>
            <div className="flex flex-wrap gap-2">
              {QUICK_FOOD_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => onAddFood(preset)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-100 hover:bg-emerald-50 hover:text-emerald-800 border border-transparent hover:border-emerald-200 text-xs font-medium text-stone-700 transition-all cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>{preset.name}</span>
                  <span className="text-stone-400">({preset.calories})</span>
                </button>
              ))}
            </div>
          </div>

          {/* Today's Food List by Category */}
          <div className="space-y-3">
            {CATEGORIES.map((cat) => {
              const items = todayFoods.filter((f) => f.category === cat.id);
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
                      Nothing logged for {cat.label.toLowerCase()} yet.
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
                  onClick={() => onAddWater(ml)}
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
                Today&apos;s Entries ({todayWater.length})
              </div>
              {todayWater.length === 0 ? (
                <p className="text-xs text-stone-400">No water logged yet today.</p>
              ) : (
                <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                  {todayWater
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
