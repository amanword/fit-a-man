import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  Dumbbell,
  Play,
  RotateCcw,
  Square,
} from 'lucide-react';
import { EXERCISES, WORKOUT_SPLITS } from '../data/workouts';
import { TabId } from '../types';

interface WorkoutsViewProps {
  recommendedSplitId: string;
  completedExerciseIds: string[];
  onToggleExercise: (exerciseId: string) => void;
  onNavigate: (tab: TabId) => void;
}

export const WorkoutsView: React.FC<WorkoutsViewProps> = ({
  recommendedSplitId,
  completedExerciseIds,
  onToggleExercise,
  onNavigate,
}) => {
  const [selectedSplitId, setSelectedSplitId] = useState(recommendedSplitId);
  useEffect(() => {
    setSelectedSplitId(recommendedSplitId);
    setSelectedDayIdx(0);
  }, [recommendedSplitId]);
  const split = WORKOUT_SPLITS.find((s) => s.id === selectedSplitId) ?? WORKOUT_SPLITS[0];
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const day = split.days[selectedDayIdx] ?? split.days[0];
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Rest timer state
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning || timerSeconds <= 0) {
      if (timerSeconds === 0 && timerRunning) setTimerRunning(false);
      return;
    }
    const id = window.setInterval(() => {
      setTimerSeconds((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timerSeconds]);

  const startRest = (seconds: number) => {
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
    .filter((ex): ex is NonNullable<typeof ex> => Boolean(ex));

  const doneCount = dayExercises.filter((ex) => completedExerciseIds.includes(ex.id)).length;

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-stone-900">
            Gym Workout Guide
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Structured splits with step-by-step form instructions, checklists, and rest timer.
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
        <div className="flex items-center gap-2 bg-stone-50 px-3 py-2 rounded-xl border border-stone-200/80 self-start lg:self-auto">
          <Clock className="w-4 h-4 text-emerald-600" />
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
        </div>
      </div>

      {/* Day Header */}
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className="font-display font-bold text-xl text-stone-900">{day.label}</h2>
          <p className="text-sm text-stone-500">
            {day.focus} • Approx. {day.durationMin} minutes
          </p>
        </div>
        <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
          {doneCount} / {dayExercises.length} done today
        </span>
      </div>

      {/* Exercise Cards */}
      <div className="space-y-3">
        {dayExercises.map((ex, index) => {
          const isDone = completedExerciseIds.includes(ex.id);
          const isExpanded = expandedId === ex.id;
          return (
            <div
              key={ex.id}
              className={`bg-white rounded-2xl border transition-all overflow-hidden ${
                isDone ? 'border-emerald-200 bg-emerald-50/30' : 'border-stone-200/80'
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
                  </div>
                  <h3
                    className={`font-display font-bold text-base ${
                      isDone ? 'line-through text-stone-400' : 'text-stone-900'
                    }`}
                  >
                    {ex.name}
                  </h3>
                  <div className="text-xs text-stone-600 mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Dumbbell className="w-3.5 h-3.5 text-emerald-600" />
                      {ex.sets} sets × {ex.reps}
                    </span>
                    {ex.restSeconds > 0 && (
                      <span>Rest {ex.restSeconds}s</span>
                    )}
                    <span className="text-stone-400">{ex.difficulty}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {ex.restSeconds > 0 && (
                    <button
                      onClick={() => startRest(ex.restSeconds)}
                      className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-emerald-600 hover:text-white text-xs font-semibold text-stone-700 transition-colors cursor-pointer"
                    >
                      <Clock className="w-3.5 h-3.5" /> Rest
                    </button>
                  )}
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : ex.id)}
                    className="p-2 rounded-xl hover:bg-stone-100 text-stone-500 cursor-pointer"
                    aria-label="Toggle instructions"
                  >
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="px-5 pb-5 pt-1 border-t border-stone-100 grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
                  <div>
                    <h4 className="font-semibold text-stone-900 mb-2">How to Perform</h4>
                    <ol className="space-y-2 text-xs text-stone-600">
                      {ex.instructions.map((step, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="font-bold text-emerald-700">{i + 1}.</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                  <div className="space-y-3">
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
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
