import React from 'react';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Droplets,
  Dumbbell,
  Flame,
  Plus,
  UtensilsCrossed,
} from 'lucide-react';
import {
  DietPreference,
  FoodLogEntry,
  GoalType,
  MacroTargets,
  Recipe,
  TabId,
  WaterLogEntry,
  WorkoutSplit,
} from '../types';
import { DIET_META, GOAL_META } from '../utils/storage';

interface DashboardViewProps {
  goal: GoalType;
  dietPreference: DietPreference;
  targets: MacroTargets;
  todayFoods: FoodLogEntry[];
  todayWater: WaterLogEntry[];
  suggestedRecipes: Recipe[];
  recommendedSplit: WorkoutSplit;
  completedExerciseIds: string[];
  onAddWater: (amountMl: number) => void;
  onLogRecipe: (recipe: Recipe) => void;
  onNavigate: (tab: TabId) => void;
  onSelectRecipe: (recipe: Recipe) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  goal,
  dietPreference,
  targets,
  todayFoods,
  todayWater,
  suggestedRecipes,
  recommendedSplit,
  completedExerciseIds,
  onAddWater,
  onLogRecipe,
  onNavigate,
  onSelectRecipe,
}) => {
  const caloriesEaten = todayFoods.reduce((sum, item) => sum + item.calories, 0);
  const proteinEaten = todayFoods.reduce((sum, item) => sum + item.protein, 0);
  const carbsEaten = todayFoods.reduce((sum, item) => sum + item.carbs, 0);
  const fatEaten = todayFoods.reduce((sum, item) => sum + item.fat, 0);
  const waterDrank = todayWater.reduce((sum, item) => sum + item.amountMl, 0);

  const calRemaining = Math.max(0, targets.calories - caloriesEaten);
  const calPct = Math.min(100, Math.round((caloriesEaten / targets.calories) * 100));
  const waterPct = Math.min(100, Math.round((waterDrank / targets.waterMl) * 100));

  const ringRadius = 56;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * (1 - calPct / 100);

  const todayWorkout = recommendedSplit.days[0];
  const workoutCompletedCount = todayWorkout.exerciseIds.filter((id) =>
    completedExerciseIds.includes(id)
  ).length;

  const macroBars = [
    { label: 'Protein', current: proteinEaten, target: targets.protein, color: 'bg-emerald-500' },
    { label: 'Carbs', current: carbsEaten, target: targets.carbs, color: 'bg-amber-500' },
    { label: 'Fat', current: fatEaten, target: targets.fat, color: 'bg-sky-500' },
  ];

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Hero Summary Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Daily Calorie Ring Card */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-200/80 p-6 shadow-xs flex flex-col sm:flex-row items-center gap-6">
          <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
            <svg className="w-36 h-36 -rotate-90" viewBox="0 0 140 140">
              <circle
                cx="70"
                cy="70"
                r={ringRadius}
                fill="none"
                stroke="#f5f5f4"
                strokeWidth="12"
              />
              <circle
                cx="70"
                cy="70"
                r={ringRadius}
                fill="none"
                stroke={caloriesEaten > targets.calories ? '#f59e0b' : '#10b981'}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringDashOffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-display font-bold text-2xl text-stone-900">
                {caloriesEaten}
              </span>
              <span className="text-[11px] font-medium text-stone-500">
                / {targets.calories} kcal
              </span>
            </div>
          </div>

          <div className="flex-1 w-full space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full mb-1.5">
                  <Flame className="w-3.5 h-3.5" />
                  {GOAL_META[goal].label} Plan
                </div>
                <h1 className="font-display font-bold text-2xl text-stone-900">
                  {caloriesEaten <= targets.calories
                    ? `${calRemaining} kcal left today`
                    : `${caloriesEaten - targets.calories} kcal over target`}
                </h1>
              </div>
              <button
                onClick={() => onNavigate('tracker')}
                className="text-xs font-semibold text-stone-600 hover:text-stone-900 inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                Log <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {macroBars.map((m) => {
                const pct = Math.min(100, Math.round((m.current / Math.max(1, m.target)) * 100));
                return (
                  <div key={m.label} className="space-y-1.5">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="font-medium text-stone-600">{m.label}</span>
                      <span className="font-semibold text-stone-900">{m.current}g</span>
                    </div>
                    <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${m.color} transition-all duration-500`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="text-[11px] text-stone-400">of {m.target}g</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Water Intake Quick Card */}
        <div className="lg:col-span-5 bg-gradient-to-br from-sky-500 to-cyan-600 text-white rounded-3xl p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/20 px-2.5 py-1 rounded-full mb-2">
                <Droplets className="w-3.5 h-3.5" />
                Hydration
              </div>
              <div className="font-display font-bold text-3xl">
                {(waterDrank / 1000).toFixed(2)} L
              </div>
              <div className="text-xs text-sky-100 mt-0.5">
                Goal: {(targets.waterMl / 1000).toFixed(2)} L ({waterPct}%)
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-sky-100">Glasses</div>
              <div className="font-display font-bold text-xl">
                {Math.round(waterDrank / 250)} / {Math.round(targets.waterMl / 250)}
              </div>
            </div>
          </div>

          <div className="mt-4">
            <div className="h-2.5 bg-white/25 rounded-full overflow-hidden mb-4">
              <div
                className="h-full bg-white rounded-full transition-all duration-500"
                style={{ width: `${waterPct}%` }}
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[250, 500, 750].map((ml) => (
                <button
                  key={ml}
                  onClick={() => onAddWater(ml)}
                  className="py-2 rounded-xl bg-white/20 hover:bg-white/30 active:scale-[0.98] text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> {ml}ml
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Action Highlights: Today's Workout + Machine Scanner */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white rounded-3xl border border-stone-200/80 p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 bg-stone-100 px-2.5 py-1 rounded-full mb-2">
                <Dumbbell className="w-3.5 h-3.5" />
                Today&apos;s Gym Focus
              </div>
              <h2 className="font-display font-bold text-xl text-stone-900">
                {todayWorkout.label}
              </h2>
              <p className="text-sm text-stone-500 mt-1">
                {todayWorkout.focus} • ~{todayWorkout.durationMin} min • {recommendedSplit.name}
              </p>
            </div>
            <div className="text-right shrink-0">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {workoutCompletedCount}/{todayWorkout.exerciseIds.length}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('workouts')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Open Workout Plan <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="bg-gradient-to-br from-stone-900 via-stone-800 to-emerald-950 text-white rounded-3xl p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 bg-emerald-500/20 px-2.5 py-1 rounded-full mb-2">
              <Camera className="w-3.5 h-3.5" />
              Gym Machine Identifier
            </div>
            <h2 className="font-display font-bold text-xl">
              Not sure how to use a machine?
            </h2>
            <p className="text-sm text-stone-300 mt-1">
              Snap or upload a photo of any gym machine to instantly see its name, target muscles, setup steps, and proper form.
            </p>
          </div>
          <div>
            <button
              onClick={() => onNavigate('scanner')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 text-sm font-semibold transition-colors cursor-pointer"
            >
              <Camera className="w-4 h-4" /> Scan a Machine
            </button>
          </div>
        </div>
      </section>

      {/* Recommended Meals For Your Goal */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-xl text-stone-900 flex items-center gap-2">
              <UtensilsCrossed className="w-5 h-5 text-emerald-600" />
              What to Eat Today ({GOAL_META[goal].label} • {DIET_META[dietPreference].short})
            </h2>
            <p className="text-sm text-stone-500">
              Curated meal prep ideas matched to your daily target of {targets.calories} kcal.
            </p>
          </div>
          <button
            onClick={() => onNavigate('meals')}
            className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1 cursor-pointer"
          >
            All recipes <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {suggestedRecipes.slice(0, 3).map((recipe) => (
            <div
              key={recipe.id}
              className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden flex flex-col hover:border-stone-300 transition-colors"
            >
              <div className={`h-2.5 bg-gradient-to-r ${recipe.accent}`} />
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wide text-stone-500 mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span>{recipe.category}</span>
                    <span
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                        recipe.diet === 'veg'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          recipe.diet === 'veg' ? 'bg-emerald-600' : 'bg-rose-600'
                        }`}
                      />
                      {recipe.diet === 'veg' ? 'Veg' : 'Non-Veg'}
                    </span>
                  </div>
                  <span>{recipe.prepMinutes + recipe.cookMinutes} min</span>
                </div>
                <h3
                  onClick={() => onSelectRecipe(recipe)}
                  className="font-display font-bold text-base text-stone-900 hover:text-emerald-700 cursor-pointer"
                >
                  {recipe.name}
                </h3>
                <p className="text-xs text-stone-500 mt-1.5 line-clamp-2 flex-1">
                  {recipe.description}
                </p>

                <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                  <div className="text-xs">
                    <span className="font-bold text-stone-900">{recipe.calories}</span>{' '}
                    <span className="text-stone-500">kcal</span>
                    <span className="mx-1.5 text-stone-300">•</span>
                    <span className="font-semibold text-emerald-700">{recipe.protein}g P</span>
                  </div>
                  <button
                    onClick={() => onLogRecipe(recipe)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-emerald-600 hover:text-white text-stone-800 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Log
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
