import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  Dumbbell,
  Play,
  Plus,
  RotateCcw,
  Square,
  Trash2,
} from 'lucide-react';
import { EXERCISES, WORKOUT_SPLITS } from '../data/workouts';
import { GymExercise, SetLogEntry, TabId, WorkoutLogsByDate } from '../types';
import { getTodayKey } from '../utils/storage';

interface WorkoutsViewProps {
  recommendedSplitId: string;
  completedExerciseIds: string[];
  workoutLogs: WorkoutLogsByDate;
  onUpdateExerciseSets: (exerciseId: string, sets: SetLogEntry[]) => void;
  onToggleExercise: (exerciseId: string) => void;
  onNavigate: (tab: TabId) => void;
}

function parseDefaultReps(repsText: string): number {
  const m = repsText.match(/\d+/);
  return m ? Number(m[0]) : 10;
}

function playRestBeep(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 880;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.18);
  } catch {
    // ignore audio errors
  }
}

export const WorkoutsView: React.FC<WorkoutsViewProps> = ({
  recommendedSplitId,
  completedExerciseIds,
  workoutLogs,
  onUpdateExerciseSets,
  onToggleExercise,
  onNavigate,
}) => {
  const today = getTodayKey();
  const [selectedSplitId, setSelectedSplitId] = useState(recommendedSplitId);
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [autoRest, setAutoRest] = useState(true);

  useEffect(() => {
    setSelectedSplitId(recommendedSplitId);
    setSelectedDayIdx(0);
  }, [recommendedSplitId]);

  const split = WORKOUT_SPLITS.find((s) => s.id === selectedSplitId) ?? WORKOUT_SPLITS[0];
  const day = split.days[selectedDayIdx] ?? split.days[0];

  // Rest timer state
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const prevTimerRef = useRef(0);

  useEffect(() => {
    if (prevTimerRef.current > 0 && timerSeconds === 0 && timerRunning) {
      playRestBeep();
      setTimerRunning(false);
    }
    prevTimerRef.current = timerSeconds;
  }, [timerSeconds, timerRunning]);

  useEffect(() => {
    if (!timerRunning || timerSeconds <= 0) return;
    const id = window.setInterval(() => {
      setTimerSeconds((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timerSeconds]);

  const startRest = (seconds: number) => {
    if (seconds <= 0) return;
    setTimerSeconds(seconds);
    setTimerRunning(true);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const dayExercises = day.exerciseIds
    .map((id) => EXERCISES.find((ex) => ex.id === id))
    .filter((ex): ex is GymExercise => Boolean(ex));

  // Compute previous session sets and best historical weight (PR) per exercise
  const exerciseHistory = useMemo(() => {
    const pastDates = Object.keys(workoutLogs)
      .filter((d) => d < today)
      .sort()
      .reverse();

    const map: Record<
      string,
      {
        prevSets: SetLogEntry[];
        bestPastWeight: number;
        bestPastVolume: number;
      }
    > = {};

    for (const ex of EXERCISES) {
      let prevSets: SetLogEntry[] = [];
      let bestPastWeight = 0;
      let bestPastVolume = 0;

      for (const d of pastDates) {
        const sets = workoutLogs[d]?.[ex.id];
        if (sets && sets.length > 0) {
          if (prevSets.length === 0) prevSets = sets;
          for (const s of sets) {
            if (s.completed) {
              if (s.weightKg > bestPastWeight) bestPastWeight = s.weightKg;
              const vol = s.weightKg * s.reps;
              if (vol > bestPastVolume) bestPastVolume = vol;
            }
          }
        }
      }
      map[ex.id] = { prevSets, bestPastWeight, bestPastVolume };
    }
    return map;
  }, [workoutLogs, today]);

  const getSetsForExercise = (ex: GymExercise): SetLogEntry[] => {
    const todaySets = workoutLogs[today]?.[ex.id];
    if (todaySets && todaySets.length > 0) return todaySets;

    const prev = exerciseHistory[ex.id]?.prevSets ?? [];
    const defaultReps = parseDefaultReps(ex.reps);
    return Array.from({ length: ex.sets }, (_, i) => ({
      setNumber: i + 1,
      weightKg: prev[i]?.weightKg ?? 0,
      reps: prev[i]?.reps ?? defaultReps,
      completed: false,
    }));
  };

  const handleSetChange = (
    ex: GymExercise,
    idx: number,
    patch: Partial<SetLogEntry>
  ) => {
    const current = getSetsForExercise(ex);
    const updated = current.map((s, i) => (i === idx ? { ...s, ...patch } : s));
    onUpdateExerciseSets(ex.id, updated);

    if (patch.completed === true && autoRest && ex.restSeconds > 0) {
      startRest(ex.restSeconds);
    }
  };

  const handleAddSet = (ex: GymExercise) => {
    const current = getSetsForExercise(ex);
    const last = current[current.length - 1];
    const next: SetLogEntry = {
      setNumber: current.length + 1,
      weightKg: last?.weightKg ?? 0,
      reps: last?.reps ?? parseDefaultReps(ex.reps),
      completed: false,
    };
    onUpdateExerciseSets(ex.id, [...current, next]);
  };

  const handleRemoveSet = (ex: GymExercise, idx: number) => {
    const current = getSetsForExercise(ex);
    if (current.length <= 1) return;
    const updated = current
      .filter((_, i) => i !== idx)
      .map((s, i) => ({ ...s, setNumber: i + 1 }));
    onUpdateExerciseSets(ex.id, updated);
  };

  const doneCount = dayExercises.filter((ex) => {
    const sets = workoutLogs[today]?.[ex.id];
    const allSetsDone = sets && sets.length > 0 && sets.every((s) => s.completed);
    return allSetsDone || completedExerciseIds.includes(ex.id);
  }).length;

  const totalVolumeToday = useMemo(() => {
    let total = 0;
    for (const ex of dayExercises) {
      const sets = workoutLogs[today]?.[ex.id] ?? [];
      for (const s of sets) {
        if (s.completed) total += s.weightKg * s.reps;
      }
    }
    return Math.round(total);
  }, [dayExercises, workoutLogs, today]);

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-stone-900">
            Gym Workout Logger
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Log weight &amp; reps set-by-set, track Personal Records, and auto-start your rest timer.
          </p>
        </div>
        <button
          onClick={() => onNavigate('scanner')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer self-start sm:self-auto"
        >
          <Camera className="w-4 h-4" /> Unsure about a machine? Scan it
        </button>
      </div>

      {/* Split Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {WORKOUT_SPLITS.map((item) => {
          const active = item.id === split.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setSelectedSplitId(item.id);
                setSelectedDayIdx(0);
              }}
              className={`text-left p-5 rounded-3xl border transition-all cursor-pointer ${
                active
                  ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                  : 'bg-white text-stone-900 border-stone-200/80 hover:border-stone-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      active ? 'bg-emerald-500/20 text-emerald-300' : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {item.level}
                  </span>
                  {item.id === recommendedSplitId && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        active
                          ? 'bg-emerald-500 text-stone-950'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      Recommended
                    </span>
                  )}
                </div>
                <span className={`text-xs shrink-0 ${active ? 'text-stone-300' : 'text-stone-500'}`}>
                  {item.daysPerWeek} days/wk
                </span>
              </div>
              <div className="font-display font-bold text-base">{item.name}</div>
              <p className={`text-xs mt-1 leading-relaxed ${active ? 'text-stone-300' : 'text-stone-500'}`}>
                {item.summary}
              </p>
            </button>
          );
        })}
      </div>

      {/* Day Tabs + Rest Timer */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white rounded-2xl border border-stone-200/80 p-4">
        <div className="flex flex-wrap gap-2">
          {split.days.map((d, idx) => (
            <button
              key={d.id}
              onClick={() => setSelectedDayIdx(idx)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                selectedDayIdx === idx
                  ? 'bg-emerald-600 text-white'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>

        {/* Built-in Rest Timer */}
        <div className="flex flex-wrap items-center gap-2 bg-stone-50 px-3 py-2 rounded-xl border border-stone-200/80 self-start lg:self-auto">
          <Clock className={`w-4 h-4 ${timerRunning ? 'text-emerald-600 animate-pulse' : 'text-stone-500'}`} />
          <span className="font-display font-bold text-sm tabular-nums w-12">
            {formatTimer(timerSeconds)}
          </span>
          {[45, 60, 90, 120].map((s) => (
            <button
              key={s}
              onClick={() => startRest(s)}
              className="px-2 py-1 rounded-lg bg-white hover:bg-emerald-50 border border-stone-200 text-[11px] font-semibold text-stone-700 cursor-pointer"
            >
              {s}s
            </button>
          ))}
          {timerRunning ? (
            <button
              onClick={() => setTimerRunning(false)}
              className="p-1.5 rounded-lg bg-stone-900 text-white cursor-pointer"
              aria-label="Pause timer"
            >
              <Square className="w-3 h-3" />
            </button>
          ) : timerSeconds > 0 ? (
            <button
              onClick={() => setTimerRunning(true)}
              className="p-1.5 rounded-lg bg-emerald-600 text-white cursor-pointer"
              aria-label="Resume timer"
            >
              <Play className="w-3 h-3" />
            </button>
          ) : null}
          {timerSeconds > 0 && (
            <button
              onClick={() => {
                setTimerRunning(false);
                setTimerSeconds(0);
              }}
              className="p-1.5 rounded-lg text-stone-500 hover:text-stone-800 cursor-pointer"
              aria-label="Reset timer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          <label className="ml-1 inline-flex items-center gap-1 text-[11px] font-medium text-stone-500 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={autoRest}
              onChange={(e) => setAutoRest(e.target.checked)}
              className="rounded border-stone-300 text-emerald-600 focus:ring-emerald-500"
            />
            Auto
          </label>
        </div>
      </div>

      {/* Day Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div>
          <h2 className="font-display font-bold text-xl text-stone-900">{day.label}</h2>
          <p className="text-sm text-stone-500">
            {day.focus} • Approx. {day.durationMin} minutes
          </p>
        </div>
        <div className="flex items-center gap-2">
          {totalVolumeToday > 0 && (
            <span className="text-xs font-semibold text-stone-700 bg-white border border-stone-200 px-3 py-1 rounded-full">
              Volume: {totalVolumeToday.toLocaleString()} kg
            </span>
          )}
          <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
            {doneCount} / {dayExercises.length} done
          </span>
        </div>
      </div>

      {/* Exercise Cards with Set-by-Set Logger */}
      <div className="space-y-3">
        {dayExercises.map((ex, index) => {
          const sets = getSetsForExercise(ex);
          const completedSetsCount = sets.filter((s) => s.completed).length;
          const allSetsDone = sets.length > 0 && completedSetsCount === sets.length;
          const isDone = allSetsDone || completedExerciseIds.includes(ex.id);
          const isExpanded = expandedId === ex.id;

          const hist = exerciseHistory[ex.id];
          const todayBestWeight = Math.max(
            0,
            ...sets.filter((s) => s.completed).map((s) => s.weightKg)
          );
          const isNewPR =
            todayBestWeight > 0 &&
            (hist?.bestPastWeight ?? 0) > 0 &&
            todayBestWeight > (hist?.bestPastWeight ?? 0);
          const bestOverall = Math.max(todayBestWeight, hist?.bestPastWeight ?? 0);

          return (
            <div
              key={ex.id}
              className={`bg-white rounded-2xl border transition-all overflow-hidden ${
                isDone ? 'border-emerald-200 bg-emerald-50/25' : 'border-stone-200/80'
              }`}
            >
              <div className="p-4 sm:p-5 flex items-start sm:items-center gap-4">
                <button
                  onClick={() => onToggleExercise(ex.id)}
                  className="mt-0.5 sm:mt-0 text-emerald-600 cursor-pointer shrink-0"
                  aria-label="Mark exercise complete"
                >
                  {isDone ? (
                    <CheckCircle2 className="w-6 h-6" />
                  ) : (
                    <Circle className="w-6 h-6 text-stone-300 hover:text-emerald-500" />
                  )}
                </button>

                <div
                  className="flex-1 min-w-0 cursor-pointer"
                  onClick={() => setExpandedId(isExpanded ? null : ex.id)}
                >
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-stone-400">0{index + 1}</span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-700">
                      {ex.muscleGroup}
                    </span>
                    <span className="text-[11px] text-stone-500">{ex.equipment}</span>
                    {isNewPR && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                        <Award className="w-3 h-3" /> New PR! {todayBestWeight} kg
                      </span>
                    )}
                    {!isNewPR && bestOverall > 0 && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">
                        Best: {bestOverall} kg
                      </span>
                    )}
                  </div>
                  <h3
                    className={`font-display font-bold text-base ${
                      isDone ? 'text-stone-500' : 'text-stone-900'
                    }`}
                  >
                    {ex.name}
                  </h3>
                  <div className="text-xs text-stone-600 mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Dumbbell className="w-3.5 h-3.5 text-emerald-600" />
                      {completedSetsCount}/{sets.length} sets • Target {ex.reps}
                    </span>
                    {ex.restSeconds > 0 && <span>Rest {ex.restSeconds}s</span>}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : ex.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-900 hover:text-white text-xs font-semibold text-stone-700 transition-colors cursor-pointer"
                  >
                    <span>{isExpanded ? 'Hide' : 'Log Sets'}</span>
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-stone-100 space-y-5">
                  {/* Set-by-Set Logger Table */}
                  <div className="space-y-2">
                    <div className="grid grid-cols-12 gap-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                      <div className="col-span-2">Set</div>
                      <div className="col-span-3 hidden sm:block">Prev</div>
                      <div className="col-span-4 sm:col-span-3">Weight (kg)</div>
                      <div className="col-span-3 sm:col-span-2">Reps</div>
                      <div className="col-span-3 sm:col-span-2 text-right">Done</div>
                    </div>

                    {sets.map((s, sIdx) => {
                      const prevSet = hist?.prevSets?.[sIdx];
                      return (
                        <div
                          key={s.setNumber}
                          className={`grid grid-cols-12 gap-2 items-center px-2 py-2 rounded-xl border transition-colors ${
                            s.completed
                              ? 'bg-emerald-50/70 border-emerald-200'
                              : 'bg-stone-50 border-stone-200/70'
                          }`}
                        >
                          <div className="col-span-2 font-display font-bold text-xs text-stone-700">
                            #{s.setNumber}
                          </div>
                          <div className="col-span-3 hidden sm:block text-xs text-stone-400">
                            {prevSet ? `${prevSet.weightKg}kg × ${prevSet.reps}` : '—'}
                          </div>
                          <div className="col-span-4 sm:col-span-3">
                            <input
                              type="number"
                              min={0}
                              step="0.5"
                              value={s.weightKg}
                              onChange={(e) =>
                                handleSetChange(ex, sIdx, {
                                  weightKg: Math.max(0, Number(e.target.value) || 0),
                                })
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-xs font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                          </div>
                          <div className="col-span-3 sm:col-span-2">
                            <input
                              type="number"
                              min={0}
                              value={s.reps}
                              onChange={(e) =>
                                handleSetChange(ex, sIdx, {
                                  reps: Math.max(0, Number(e.target.value) || 0),
                                })
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-xs font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                          </div>
                          <div className="col-span-3 sm:col-span-2 flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                handleSetChange(ex, sIdx, { completed: !s.completed })
                              }
                              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                s.completed
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-white border border-stone-200 text-stone-400 hover:border-emerald-500 hover:text-emerald-600'
                              }`}
                              aria-label="Toggle set completed"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            {sets.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveSet(ex, sIdx)}
                                className="p-1.5 rounded-lg text-stone-300 hover:text-rose-500 cursor-pointer"
                                aria-label="Remove set"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => handleAddSet(ex)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-semibold text-stone-700 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Set
                    </button>
                  </div>

                  {/* Form Instructions & Tips */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-stone-100 text-sm">
                    <div>
                      <h4 className="font-semibold text-stone-900 text-xs uppercase tracking-wider mb-2">
                        How to Perform
                      </h4>
                      <ol className="space-y-1.5 text-xs text-stone-600">
                        {ex.instructions.map((step, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="font-bold text-emerald-700">{i + 1}.</span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                    <div className="space-y-2.5">
                      <div className="rounded-xl bg-emerald-50 border border-emerald-200/70 p-3">
                        <h4 className="text-xs font-semibold text-emerald-800 mb-1">Pro Form Tips</h4>
                        <ul className="text-xs text-emerald-900/90 space-y-1 list-disc list-inside">
                          {ex.formTips.map((tip, i) => (
                            <li key={i}>{tip}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-xl bg-amber-50 border border-amber-200/70 p-3">
                        <h4 className="text-xs font-semibold text-amber-800 mb-1 flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" /> Avoid These Mistakes
                        </h4>
                        <ul className="text-xs text-amber-900/90 space-y-1 list-disc list-inside">
                          {ex.commonMistakes.map((m, i) => (
                            <li key={i}>{m}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
