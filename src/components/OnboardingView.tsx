import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Droplets,
  Dumbbell,
  Flame,
  Leaf,
  Ruler,
  Sparkles,
  Target,
  UtensilsCrossed,
} from 'lucide-react';
import { WORKOUT_SPLITS } from '../data/workouts';
import {
  ActivityLevel,
  DietPreference,
  ExperienceLevel,
  Gender,
  GoalType,
  UserProfile,
} from '../types';
import {
  ACTIVITY_LABELS,
  DIET_META,
  EXPERIENCE_META,
  GOAL_META,
  calculateMacroTargets,
  pickRecommendedSplit,
} from '../utils/storage';

interface OnboardingViewProps {
  profile: UserProfile;
  onComplete: (updatedProfile: UserProfile) => void;
}

const TOTAL_STEPS = 5;

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  profile,
  onComplete,
}) => {
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<UserProfile>({
    ...profile,
    customCalorieTarget: null,
    customWaterTargetMl: null,
  });

  const targets = useMemo(() => calculateMacroTargets(draft), [draft]);
  const recommendedSplit = useMemo(
    () => pickRecommendedSplit(WORKOUT_SPLITS, draft.goal, draft.experienceLevel),
    [draft.goal, draft.experienceLevel]
  );

  const update = <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const canContinue = () => {
    if (step === 2) {
      return (
        draft.age >= 14 &&
        draft.age <= 95 &&
        draft.heightCm >= 120 &&
        draft.heightCm <= 230 &&
        draft.weightKg >= 35 &&
        draft.weightKg <= 250
      );
    }
    return true;
  };

  const handleNext = () => {
    if (step < TOTAL_STEPS) {
      setStep((s) => s + 1);
    } else {
      onComplete({ ...draft, onboardingCompleted: true });
    }
  };

  const handleBack = () => {
    if (step > 1) setStep((s) => s - 1);
  };

  const progressPct = Math.round((step / TOTAL_STEPS) * 100);
  const STEP_LABELS = [
    'Fitness Goal',
    'Body Details',
    'Activity & Gym Level',
    'Veg / Non-Veg Diet',
    'Your Custom Plan',
  ];

  return (
    <div className="min-h-screen w-full bg-white grid grid-cols-1 lg:grid-cols-12 animate-fade-in-up">
      {/* Desktop Left Progress Sidebar */}
      <aside className="hidden lg:flex lg:col-span-4 xl:col-span-4 bg-gradient-to-br from-stone-950 via-stone-900 to-emerald-950 text-white p-10 xl:p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-stone-950 font-display font-bold text-base">
              FA
            </div>
            <div>
              <div className="font-display font-bold text-lg leading-none">Fit-A-Man</div>
              <div className="text-xs text-emerald-300/90 mt-1">Personalized Setup</div>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="font-display font-bold text-2xl leading-snug">
              Let&apos;s tailor your fitness plan, {draft.name || 'friend'}
            </h2>
            <p className="text-xs text-stone-300 leading-relaxed">
              Answer 5 quick questions so we can calculate your exact calories, water goal, Veg/Non-Veg meals, and gym routine.
            </p>
          </div>

          <ol className="space-y-3 pt-2">
            {STEP_LABELS.map((label, idx) => {
              const stepNum = idx + 1;
              const isDone = step > stepNum;
              const isCurrent = step === stepNum;
              return (
                <li key={label} className="flex items-center gap-3 text-sm">
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      isDone
                        ? 'bg-emerald-500 text-stone-950'
                        : isCurrent
                        ? 'bg-white text-stone-950'
                        : 'bg-white/10 text-stone-400'
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="w-4 h-4" /> : stepNum}
                  </span>
                  <span
                    className={
                      isCurrent
                        ? 'font-semibold text-white'
                        : isDone
                        ? 'text-emerald-300'
                        : 'text-stone-400'
                    }
                  >
                    {label}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="relative z-10 text-xs text-stone-400">
          Step {step} of {TOTAL_STEPS} • {progressPct}% complete
        </div>
      </aside>

      {/* Main Question Area */}
      <div className="lg:col-span-8 xl:col-span-8 flex flex-col justify-between min-h-screen bg-stone-50/50">
        {/* Mobile Top Progress Header */}
        <div className="lg:hidden px-5 pt-5 pb-4 bg-white border-b border-stone-100">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-display font-bold text-sm">
                FA
              </div>
              <div>
                <div className="font-display font-bold text-sm text-stone-900">
                  Personalize Fit-A-Man
                </div>
                <div className="text-xs text-stone-500">
                  Question {step} of {TOTAL_STEPS}
                </div>
              </div>
            </div>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
              {progressPct}%
            </span>
          </div>
          <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Step Content */}
        <div className="flex-1 flex flex-col justify-center p-5 sm:p-8 lg:p-14 xl:p-16">
          <div className="w-full max-w-2xl mx-auto flex flex-col justify-between">
          {/* STEP 1: Goal */}
          {step === 1 && (
            <div className="space-y-5 animate-fade-in-up">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full mb-2">
                  <Target className="w-3.5 h-3.5" /> Step 1 • Fitness Goal
                </div>
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-stone-900">
                  What&apos;s your primary fitness goal?
                </h1>
                <p className="text-sm text-stone-500 mt-1">
                  We&apos;ll tailor your daily calories, meal suggestions, and gym workouts around this.
                </p>
              </div>

              <div className="space-y-3">
                {(['loss', 'maintain', 'gain'] as GoalType[]).map((g) => {
                  const active = draft.goal === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => update('goal', g)}
                      className={`w-full text-left p-4 sm:p-5 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between gap-4 ${
                        active
                          ? 'border-emerald-600 bg-emerald-50/50 shadow-xs'
                          : 'border-stone-200 hover:border-stone-300 bg-white'
                      }`}
                    >
                      <div>
                        <div className="font-display font-bold text-base text-stone-900">
                          {GOAL_META[g].label}
                        </div>
                        <div className="text-xs text-stone-500 mt-0.5">
                          {GOAL_META[g].description}
                        </div>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          active
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-stone-300'
                        }`}
                      >
                        {active && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: Body Metrics */}
          {step === 2 && (
            <div className="space-y-5 animate-fade-in-up">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full mb-2">
                  <Ruler className="w-3.5 h-3.5" /> Step 2 • Body Details
                </div>
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-stone-900">
                  Tell us about yourself
                </h1>
                <p className="text-sm text-stone-500 mt-1">
                  Used to calculate your exact daily calorie, protein, and water intake targets.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-stone-700 block mb-1.5">
                    Age (years)
                  </label>
                  <input
                    type="number"
                    min={14}
                    max={95}
                    value={draft.age}
                    onChange={(e) => update('age', Number(e.target.value) || 0)}
                    className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-stone-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-stone-700 block mb-1.5">
                    Gender
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['male', 'female', 'other'] as Gender[]).map((gen) => (
                      <button
                        key={gen}
                        type="button"
                        onClick={() => update('gender', gen)}
                        className={`py-3 rounded-xl border text-xs font-semibold capitalize transition-all cursor-pointer ${
                          draft.gender === gen
                            ? 'bg-stone-900 text-white border-stone-900'
                            : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                        }`}
                      >
                        {gen}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-stone-700 block mb-1.5">
                    Height (cm)
                  </label>
                  <input
                    type="number"
                    min={120}
                    max={230}
                    value={draft.heightCm}
                    onChange={(e) => update('heightCm', Number(e.target.value) || 0)}
                    className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-stone-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-stone-700 block mb-1.5">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    min={35}
                    max={250}
                    value={draft.weightKg}
                    onChange={(e) => update('weightKg', Number(e.target.value) || 0)}
                    className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-stone-50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Activity & Gym Experience */}
          {step === 3 && (
            <div className="space-y-5 animate-fade-in-up">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full mb-2">
                  <Activity className="w-3.5 h-3.5" /> Step 3 • Activity & Gym Level
                </div>
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-stone-900">
                  How active are you right now?
                </h1>
                <p className="text-sm text-stone-500 mt-1">
                  This picks the right gym workout split and adjusts your calorie & water goals.
                </p>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-stone-500 block mb-2">
                  Gym Experience Level
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(['beginner', 'intermediate', 'advanced'] as ExperienceLevel[]).map(
                    (exp) => {
                      const active = draft.experienceLevel === exp;
                      return (
                        <button
                          key={exp}
                          type="button"
                          onClick={() => update('experienceLevel', exp)}
                          className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                            active
                              ? 'border-emerald-600 bg-emerald-50/50'
                              : 'border-stone-200 hover:border-stone-300 bg-white'
                          }`}
                        >
                          <div className="font-display font-bold text-sm text-stone-900">
                            {EXPERIENCE_META[exp].label}
                          </div>
                          <div className="text-[11px] text-stone-500 mt-1 leading-snug">
                            {EXPERIENCE_META[exp].description}
                          </div>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-stone-500 block mb-2">
                  Weekly Activity Level
                </label>
                <div className="space-y-2">
                  {(Object.keys(ACTIVITY_LABELS) as ActivityLevel[]).map((level) => {
                    const active = draft.activityLevel === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => update('activityLevel', level)}
                        className={`w-full text-left px-4 py-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer flex items-center justify-between ${
                          active
                            ? 'bg-stone-900 text-white border-stone-900'
                            : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                        }`}
                      >
                        <span>{ACTIVITY_LABELS[level]}</span>
                        {active && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Diet Preference (Veg / Non-Veg / Both) */}
          {step === 4 && (
            <div className="space-y-5 animate-fade-in-up">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full mb-2">
                  <Leaf className="w-3.5 h-3.5" /> Step 4 • Food Preference
                </div>
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-stone-900">
                  Do you prefer Veg or Non-Veg meals?
                </h1>
                <p className="text-sm text-stone-500 mt-1">
                  We&apos;ll automatically filter your daily meal suggestions and prep recipes to match your diet.
                </p>
              </div>

              <div className="space-y-3">
                {(['veg', 'non-veg', 'both'] as DietPreference[]).map((diet) => {
                  const active = draft.dietPreference === diet;
                  const dotColor =
                    diet === 'veg'
                      ? 'bg-emerald-600'
                      : diet === 'non-veg'
                      ? 'bg-rose-600'
                      : 'bg-amber-500';
                  return (
                    <button
                      key={diet}
                      type="button"
                      onClick={() => update('dietPreference', diet)}
                      className={`w-full text-left p-4 sm:p-5 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between gap-4 ${
                        active
                          ? 'border-emerald-600 bg-emerald-50/50 shadow-xs'
                          : 'border-stone-200 hover:border-stone-300 bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`w-3.5 h-3.5 rounded-full ${dotColor} mt-1 shrink-0 ring-4 ring-stone-100`}
                        />
                        <div>
                          <div className="font-display font-bold text-base text-stone-900">
                            {DIET_META[diet].label}
                          </div>
                          <div className="text-xs text-stone-500 mt-0.5">
                            {DIET_META[diet].description}
                          </div>
                        </div>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          active
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-stone-300'
                        }`}
                      >
                        {active && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 5: Personalized Plan Summary */}
          {step === 5 && (
            <div className="space-y-5 animate-fade-in-up">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full mb-2">
                  <Sparkles className="w-3.5 h-3.5" /> Your Custom Plan Is Ready
                </div>
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-stone-900">
                  Here&apos;s your daily blueprint, {draft.name}
                </h1>
                <p className="text-sm text-stone-500 mt-1">
                  Built from your stats ({draft.age}y, {draft.heightCm} cm, {draft.weightKg} kg) for{' '}
                  <strong>{GOAL_META[draft.goal].label}</strong>.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-stone-900 text-white">
                  <div className="text-[11px] text-stone-400 flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-emerald-400" /> Daily Target
                  </div>
                  <div className="font-display font-bold text-2xl mt-1">
                    {targets.calories}
                  </div>
                  <div className="text-[11px] text-stone-400">kcal / day</div>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200/80">
                  <div className="text-[11px] text-emerald-700 font-semibold">Protein</div>
                  <div className="font-display font-bold text-2xl text-emerald-950 mt-1">
                    {targets.protein}g
                  </div>
                  <div className="text-[11px] text-emerald-700/80">
                    C {targets.carbs}g • F {targets.fat}g
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200/80">
                  <div className="text-[11px] text-sky-700 font-semibold flex items-center gap-1">
                    <Droplets className="w-3.5 h-3.5" /> Water
                  </div>
                  <div className="font-display font-bold text-2xl text-sky-950 mt-1">
                    {(targets.waterMl / 1000).toFixed(2)}L
                  </div>
                  <div className="text-[11px] text-sky-700/80">daily hydration</div>
                </div>
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80">
                  <div className="text-[11px] text-amber-800 font-semibold flex items-center gap-1">
                    <UtensilsCrossed className="w-3.5 h-3.5" /> Diet
                  </div>
                  <div className="font-display font-bold text-lg text-amber-950 mt-1">
                    {DIET_META[draft.dietPreference].short}
                  </div>
                  <div className="text-[11px] text-amber-800/80">meal filter</div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Dumbbell className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                    Recommended Gym Plan
                  </div>
                  <div className="font-display font-bold text-base text-stone-900">
                    {recommendedSplit.name}
                  </div>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {recommendedSplit.summary}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="pt-8 mt-6 border-t border-stone-100 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBack}
              disabled={step === 1}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-200 text-sm font-semibold text-stone-600 hover:bg-stone-50 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={!canContinue()}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-stone-900 hover:bg-emerald-600 disabled:opacity-40 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {step < TOTAL_STEPS ? (
                <>
                  Continue <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  Start My Journey <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
};
