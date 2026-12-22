import React, { useMemo, useState } from 'react';
import {
  Award,
  Droplets,
  Flame,
  Plus,
  Scale,
  Target,
  Trash2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  FoodLogEntry,
  MacroTargets,
  UserProfile,
  WaterLogEntry,
  WeightLogEntry,
  WorkoutLogsByDate,
} from '../types';
import {
  getLastNDates,
  getShortDayLabel,
  getTodayKey,
  shiftDateKey,
} from '../utils/storage';

interface ProgressViewProps {
  profile: UserProfile;
  targets: MacroTargets;
  foodLogs: FoodLogEntry[];
  waterLogs: WaterLogEntry[];
  weightLogs: WeightLogEntry[];
  workoutLogs: WorkoutLogsByDate;
  completedByDate: Record<string, string[]>;
  onAddWeight: (weightKg: number, note?: string) => void;
  onDeleteWeight: (id: string) => void;
  onUpdateTargetWeight: (targetKg: number | null) => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  profile,
  targets,
  foodLogs,
  waterLogs,
  weightLogs,
  workoutLogs,
  completedByDate,
  onAddWeight,
  onDeleteWeight,
  onUpdateTargetWeight,
}) => {
  const today = getTodayKey();
  const [weightInput, setWeightInput] = useState(String(profile.weightKg));
  const [noteInput, setNoteInput] = useState('');
  const [targetInput, setTargetInput] = useState(
    profile.targetWeightKg ? String(profile.targetWeightKg) : ''
  );
  const [chartMetric, setChartMetric] = useState<'calories' | 'protein' | 'water'>('calories');

  // Sort weight entries chronologically
  const sortedWeights = useMemo(
    () =>
      [...weightLogs].sort((a, b) => a.date.localeCompare(b.date)),
    [weightLogs]
  );

  const currentWeight =
    sortedWeights.length > 0
      ? sortedWeights[sortedWeights.length - 1].weightKg
      : profile.weightKg;
  const startWeight =
    sortedWeights.length > 0 ? sortedWeights[0].weightKg : profile.weightKg;
  const weightDelta = Number((currentWeight - startWeight).toFixed(1));

  const bmi = useMemo(() => {
    const hM = profile.heightCm / 100;
    if (hM <= 0) return 0;
    return Number((currentWeight / (hM * hM)).toFixed(1));
  }, [currentWeight, profile.heightCm]);

  const bmiLabel =
    bmi < 18.5
      ? 'Underweight'
      : bmi < 25
      ? 'Healthy'
      : bmi < 30
      ? 'Overweight'
      : 'Obese';

  // Compute active streak (consecutive days ending today or yesterday with any food, water, or workout)
  const { streakDays, totalWorkoutDays } = useMemo(() => {
    const activeDates = new Set<string>();
    foodLogs.forEach((f) => activeDates.add(f.date));
    waterLogs.forEach((w) => activeDates.add(w.date));
    Object.entries(completedByDate).forEach(([d, ids]) => {
      if (ids.length > 0) activeDates.add(d);
    });
    Object.entries(workoutLogs).forEach(([d, exMap]) => {
      const hasDone = Object.values(exMap).some((sets) =>
        sets.some((s) => s.completed)
      );
      if (hasDone) activeDates.add(d);
    });

    let streak = 0;
    let cursor = activeDates.has(today) ? today : shiftDateKey(today, -1);
    while (activeDates.has(cursor) && streak < 365) {
      streak++;
      cursor = shiftDateKey(cursor, -1);
    }

    const workoutDays = new Set<string>();
    Object.entries(completedByDate).forEach(([d, ids]) => {
      if (ids.length > 0) workoutDays.add(d);
    });
    Object.entries(workoutLogs).forEach(([d, exMap]) => {
      if (Object.values(exMap).some((sets) => sets.some((s) => s.completed))) {
        workoutDays.add(d);
      }
    });

    return { streakDays: streak, totalWorkoutDays: workoutDays.size };
  }, [foodLogs, waterLogs, completedByDate, workoutLogs, today]);

  // Last 7 days daily breakdown
  const last7Days = useMemo(() => {
    const keys = getLastNDates(7, today);
    return keys.map((date) => {
      const dayFoods = foodLogs.filter((f) => f.date === date);
      const dayWater = waterLogs.filter((w) => w.date === date);
      const calories = dayFoods.reduce((s, f) => s + f.calories, 0);
      const protein = dayFoods.reduce((s, f) => s + f.protein, 0);
      const waterMl = dayWater.reduce((s, w) => s + w.amountMl, 0);
      return {
        date,
        label: date === today ? 'Today' : getShortDayLabel(date),
        calories,
        protein,
        waterMl,
      };
    });
  }, [foodLogs, waterLogs, today]);

  const metricConfig = {
    calories: {
      title: '7-Day Calorie Intake',
      unit: 'kcal',
      target: targets.calories,
      barColor: 'bg-emerald-500',
      getValue: (d: (typeof last7Days)[number]) => d.calories,
      format: (v: number) => `${v}`,
    },
    protein: {
      title: '7-Day Protein Intake',
      unit: 'g',
      target: targets.protein,
      barColor: 'bg-amber-500',
      getValue: (d: (typeof last7Days)[number]) => d.protein,
      format: (v: number) => `${v}g`,
    },
    water: {
      title: '7-Day Hydration',
      unit: 'L',
      target: targets.waterMl,
      barColor: 'bg-sky-500',
      getValue: (d: (typeof last7Days)[number]) => d.waterMl,
      format: (v: number) => `${(v / 1000).toFixed(1)}L`,
    },
  }[chartMetric];

  const maxChartVal = Math.max(
    metricConfig.target * 1.15,
    ...last7Days.map((d) => metricConfig.getValue(d)),
    1
  );

  const avg7Day = Math.round(
    last7Days.reduce((s, d) => s + metricConfig.getValue(d), 0) / 7
  );

  const handleWeightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(weightInput);
    if (!Number.isFinite(val) || val < 30 || val > 250) return;
    onAddWeight(Number(val.toFixed(1)), noteInput.trim() || undefined);
    setNoteInput('');
  };

  const handleTargetSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetInput.trim()) {
      onUpdateTargetWeight(null);
      return;
    }
    const val = Number(targetInput);
    if (Number.isFinite(val) && val >= 30 && val <= 250) {
      onUpdateTargetWeight(Number(val.toFixed(1)));
    }
  };

  // Weight SVG Chart geometry
  const weightChartData = sortedWeights.slice(-12);
  const svgW = 520;
  const svgH = 180;
  const padX = 36;
  const padY = 22;

  const weightPoints = useMemo(() => {
    if (weightChartData.length === 0) return null;
    const values = weightChartData.map((w) => w.weightKg);
    if (profile.targetWeightKg) values.push(profile.targetWeightKg);
    const minW = Math.min(...values) - 1.5;
    const maxW = Math.max(...values) + 1.5;
    const span = Math.max(1, maxW - minW);

    const toY = (w: number) =>
      svgH - padY - ((w - minW) / span) * (svgH - padY * 2);

    const pts = weightChartData.map((entry, idx) => {
      const x =
        weightChartData.length === 1
          ? svgW / 2
          : padX + (idx / (weightChartData.length - 1)) * (svgW - padX * 2);
      return {
        x,
        y: toY(entry.weightKg),
        entry,
      };
    });

    const targetY = profile.targetWeightKg ? toY(profile.targetWeightKg) : null;
    return { pts, targetY, minW, maxW };
  }, [weightChartData, profile.targetWeightKg]);

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-stone-900">
          Progress & Analytics
        </h1>
        <p className="text-sm text-stone-500 mt-1">
          Track your weight trend, 7-day nutrition consistency, and daily fitness streak.
        </p>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-gradient-to-br from-stone-900 to-emerald-950 text-white rounded-3xl p-5">
          <div className="text-xs text-emerald-300 font-semibold flex items-center gap-1.5">
            <Flame className="w-4 h-4" /> Active Streak
          </div>
          <div className="font-display font-bold text-3xl mt-2">
            {streakDays}{' '}
            <span className="text-sm font-normal text-stone-300">
              {streakDays === 1 ? 'day' : 'days'}
            </span>
          </div>
          <div className="text-[11px] text-stone-400 mt-1">
            Keep logging daily to build momentum
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-stone-200/80 p-5">
          <div className="text-xs text-stone-500 font-semibold flex items-center gap-1.5">
            <Scale className="w-4 h-4 text-emerald-600" /> Current Weight
          </div>
          <div className="font-display font-bold text-3xl text-stone-900 mt-2">
            {currentWeight} <span className="text-sm font-normal text-stone-400">kg</span>
          </div>
          <div className="text-[11px] mt-1 flex items-center gap-1 font-medium">
            {weightDelta === 0 ? (
              <span className="text-stone-400">No change yet</span>
            ) : weightDelta < 0 ? (
              <span className="text-emerald-700 inline-flex items-center gap-0.5">
                <TrendingDown className="w-3.5 h-3.5" /> {weightDelta} kg since start
              </span>
            ) : (
              <span className="text-amber-700 inline-flex items-center gap-0.5">
                <TrendingUp className="w-3.5 h-3.5" /> +{weightDelta} kg since start
              </span>
            )}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-stone-200/80 p-5">
          <div className="text-xs text-stone-500 font-semibold flex items-center gap-1.5">
            <Target className="w-4 h-4 text-sky-600" /> BMI Index
          </div>
          <div className="font-display font-bold text-3xl text-stone-900 mt-2">
            {bmi}
          </div>
          <div className="text-[11px] mt-1">
            <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 font-semibold">
              {bmiLabel}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-stone-200/80 p-5">
          <div className="text-xs text-stone-500 font-semibold flex items-center gap-1.5">
            <Award className="w-4 h-4 text-amber-500" /> Gym Sessions
          </div>
          <div className="font-display font-bold text-3xl text-stone-900 mt-2">
            {totalWorkoutDays}
          </div>
          <div className="text-[11px] text-stone-400 mt-1">
            Total training days logged
          </div>
        </div>
      </div>

      {/* 7-Day Nutrition & Hydration Chart */}
      <section className="bg-white rounded-3xl border border-stone-200/80 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-lg text-stone-900">
              {metricConfig.title}
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              7-day average:{' '}
              <strong className="text-stone-800">
                {metricConfig.format(avg7Day)}{' '}
                {chartMetric === 'calories' ? 'kcal' : ''}
              </strong>{' '}
              • Daily target:{' '}
              <strong className="text-stone-800">
                {metricConfig.format(metricConfig.target)}{' '}
                {chartMetric === 'calories' ? 'kcal' : ''}
              </strong>
            </p>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-stone-100 self-start sm:self-auto">
            {(
              [
                { id: 'calories', label: 'Calories', icon: Flame },
                { id: 'protein', label: 'Protein', icon: Award },
                { id: 'water', label: 'Water', icon: Droplets },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setChartMetric(id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  chartMetric === id
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {label}
              </button>
            ))}
          </div>
        </div>

        {/* Bar Chart */}
        <div className="relative pt-6 pb-2">
          {/* Target reference line */}
          <div
            className="absolute left-0 right-0 border-t border-dashed border-stone-300 pointer-events-none flex justify-end"
            style={{
              bottom: `${Math.min(
                92,
                Math.round((metricConfig.target / maxChartVal) * 100)
              )}%`,
            }}
          >
            <span className="text-[10px] font-semibold text-stone-400 bg-white px-1.5 -mt-2">
              Target
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-44 relative z-10">
            {last7Days.map((day) => {
              const val = metricConfig.getValue(day);
              const heightPct = Math.max(
                val > 0 ? 6 : 2,
                Math.min(100, Math.round((val / maxChartVal) * 100))
              );
              const hitTarget = val >= metricConfig.target * 0.9;
              return (
                <div
                  key={day.date}
                  className="flex flex-col items-center justify-end h-full gap-1.5"
                >
                  <span className="text-[10px] sm:text-xs font-semibold text-stone-600 tabular-nums">
                    {val > 0 ? metricConfig.format(val) : '—'}
                  </span>
                  <div className="w-full max-w-[44px] flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-xl transition-all duration-500 ${
                        val === 0
                          ? 'bg-stone-100'
                          : hitTarget
                          ? metricConfig.barColor
                          : `${metricConfig.barColor} opacity-65`
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span
                    className={`text-[11px] font-medium ${
                      day.date === today ? 'text-emerald-700 font-bold' : 'text-stone-500'
                    }`}
                  >
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Body Weight Log & Trend */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart & History */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-200/80 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-lg text-stone-900">
                Weight Progress Trend
              </h2>
              <p className="text-xs text-stone-500">
                {profile.targetWeightKg
                  ? `Goal weight: ${profile.targetWeightKg} kg (${Math.abs(
                      Number((currentWeight - profile.targetWeightKg).toFixed(1))
                    )} kg to go)`
                  : 'Set a target weight on the right to see your goal line.'}
              </p>
            </div>
          </div>

          {weightPoints ? (
            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-44 overflow-visible"
              >
                {/* Target dashed line */}
                {weightPoints.targetY !== null && (
                  <g>
                    <line
                      x1={padX}
                      x2={svgW - padX}
                      y1={weightPoints.targetY}
                      y2={weightPoints.targetY}
                      stroke="#10b981"
                      strokeDasharray="5 5"
                      strokeWidth="1.5"
                    />
                    <text
                      x={svgW - padX}
                      y={weightPoints.targetY - 6}
                      textAnchor="end"
                      className="fill-emerald-700 text-[10px] font-semibold"
                    >
                      Goal {profile.targetWeightKg} kg
                    </text>
                  </g>
                )}

                {/* Connecting path */}
                {weightPoints.pts.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#1c1917"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={weightPoints.pts.map((p) => `${p.x},${p.y}`).join(' ')}
                  />
                )}

                {/* Points */}
                {weightPoints.pts.map((p) => (
                  <g key={p.entry.id}>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r="5"
                      className="fill-emerald-500 stroke-white"
                      strokeWidth="2"
                    />
                    <text
                      x={p.x}
                      y={p.y - 10}
                      textAnchor="middle"
                      className="fill-stone-800 text-[10px] font-bold"
                    >
                      {p.entry.weightKg}
                    </text>
                    <text
                      x={p.x}
                      y={svgH - 4}
                      textAnchor="middle"
                      className="fill-stone-400 text-[9px]"
                    >
                      {p.entry.date.slice(5)}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          ) : (
            <div className="rounded-2xl bg-stone-50 border border-dashed border-stone-200 p-8 text-center">
              <Scale className="w-8 h-8 text-stone-300 mx-auto mb-2" />
              <div className="text-sm font-semibold text-stone-700">
                No weight check-ins yet
              </div>
              <p className="text-xs text-stone-500 mt-1">
                Log your first weigh-in to start plotting your progress curve.
              </p>
            </div>
          )}

          {/* Weight History List */}
          {sortedWeights.length > 0 && (
            <div className="border-t border-stone-100 pt-4 space-y-2 max-h-52 overflow-y-auto pr-1">
              {sortedWeights
                .slice()
                .reverse()
                .map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-stone-50 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-bold text-stone-900">
                        {entry.weightKg} kg
                      </span>
                      <span className="text-stone-400 ml-2">{entry.date}</span>
                      {entry.note && (
                        <span className="text-stone-500 ml-2 truncate">
                          — {entry.note}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => onDeleteWeight(entry.id)}
                      className="text-stone-400 hover:text-rose-600 cursor-pointer shrink-0"
                      aria-label="Delete weight entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Log Weight + Target Weight Forms */}
        <div className="lg:col-span-5 space-y-5">
          <form
            onSubmit={handleWeightSubmit}
            className="bg-white rounded-3xl border border-stone-200/80 p-6 space-y-4"
          >
            <h3 className="font-display font-bold text-base text-stone-900 flex items-center gap-2">
              <Scale className="w-4.5 h-4.5 text-emerald-600" /> Log Today&apos;s Weight
            </h3>
            <div>
              <label className="text-xs font-medium text-stone-600 block mb-1">
                Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                min={30}
                max={250}
                required
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-stone-600 block mb-1">
                Note (optional)
              </label>
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="e.g. Morning fasted weigh-in"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              />
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-stone-900 hover:bg-emerald-600 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Save Weigh-In
            </button>
          </form>

          <form
            onSubmit={handleTargetSave}
            className="bg-white rounded-3xl border border-stone-200/80 p-6 space-y-3"
          >
            <h3 className="font-display font-bold text-base text-stone-900 flex items-center gap-2">
              <Target className="w-4.5 h-4.5 text-emerald-600" /> Target Goal Weight
            </h3>
            <div className="flex gap-2">
              <input
                type="number"
                step="0.1"
                min={30}
                max={250}
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
                placeholder="e.g. 72.0 kg"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
              >
                Set Goal
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
};
