import React, { useState } from 'react';
import { Calculator, Check, KeyRound, LogOut, RotateCcw, Shield, Sparkles, Target } from 'lucide-react';
import {
  ActivityLevel,
  DietPreference,
  ExperienceLevel,
  Gender,
  GoalType,
  MacroTargets,
  UserProfile,
} from '../types';
import { ACTIVITY_LABELS, DIET_META, EXPERIENCE_META, GOAL_META } from '../utils/storage';

interface ProfileViewProps {
  profile: UserProfile;
  userEmail: string;
  targets: MacroTargets;
  onUpdateProfile: (next: UserProfile) => void;
  onResetToday: () => void;
  onRetakeOnboarding: () => void;
  onLogout: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  userEmail,
  targets,
  onUpdateProfile,
  onResetToday,
  onRetakeOnboarding,
  onLogout,
}) => {
  const [savedNotice, setSavedNotice] = useState(false);

  const update = <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => {
    onUpdateProfile({ ...profile, [key]: value });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-stone-900">
            Goals, Targets & AI Settings
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Personalize your daily calorie, macro, and water goals — plus connect live AI Vision for the machine identifier.
          </p>
        </div>
        {savedNotice && (
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
            <Check className="w-3.5 h-3.5" /> Saved
          </span>
        )}
      </div>

      {/* Calculated Daily Targets Summary */}
      <div className="bg-gradient-to-br from-stone-900 via-stone-800 to-emerald-950 text-white rounded-3xl p-6">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300 mb-3">
          <Calculator className="w-4 h-4" /> Your Calculated Daily Targets
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <div>
            <div className="text-xs text-stone-400">Daily Calories</div>
            <div className="font-display font-bold text-2xl">{targets.calories}</div>
            <div className="text-[11px] text-stone-400">kcal / day</div>
          </div>
          <div>
            <div className="text-xs text-stone-400">Protein</div>
            <div className="font-display font-bold text-2xl text-emerald-400">{targets.protein}g</div>
            <div className="text-[11px] text-stone-400">muscle support</div>
          </div>
          <div>
            <div className="text-xs text-stone-400">Carbs</div>
            <div className="font-display font-bold text-2xl text-amber-300">{targets.carbs}g</div>
            <div className="text-[11px] text-stone-400">training fuel</div>
          </div>
          <div>
            <div className="text-xs text-stone-400">Healthy Fats</div>
            <div className="font-display font-bold text-2xl text-sky-300">{targets.fat}g</div>
            <div className="text-[11px] text-stone-400">hormones & energy</div>
          </div>
          <div>
            <div className="text-xs text-stone-400">Water Intake</div>
            <div className="font-display font-bold text-2xl text-cyan-300">
              {(targets.waterMl / 1000).toFixed(2)}L
            </div>
            <div className="text-[11px] text-stone-400">BMR {targets.bmr} • TDEE {targets.tdee}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Personal Stats & Goal */}
        <div className="bg-white rounded-3xl border border-stone-200/80 p-6 space-y-5">
          <h2 className="font-display font-bold text-lg text-stone-900 flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-600" /> Body Profile & Goal
          </h2>

          <div className="grid grid-cols-3 gap-2">
            {(['loss', 'maintain', 'gain'] as GoalType[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => update('goal', g)}
                className={`p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                  profile.goal === g
                    ? 'bg-stone-900 text-white border-stone-900'
                    : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                }`}
              >
                <div className="text-xs font-bold">{GOAL_META[g].label}</div>
                <div className={`text-[10px] mt-0.5 ${profile.goal === g ? 'text-emerald-300' : 'text-stone-400'}`}>
                  {GOAL_META[g].delta === 0
                    ? 'TDEE'
                    : `${GOAL_META[g].delta > 0 ? '+' : ''}${GOAL_META[g].delta} kcal`}
                </div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-stone-600 block mb-1">
                Name
              </label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => update('name', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-stone-600 block mb-1">
                Gender
              </label>
              <select
                value={profile.gender}
                onChange={(e) => update('gender', e.target.value as Gender)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other / Prefer not to say</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-stone-600 block mb-1">
                Age
              </label>
              <input
                type="number"
                min={14}
                max={95}
                value={profile.age}
                onChange={(e) => update('age', Math.max(14, Number(e.target.value) || 18))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-stone-600 block mb-1">
                Weight (kg)
              </label>
              <input
                type="number"
                min={35}
                max={250}
                value={profile.weightKg}
                onChange={(e) => update('weightKg', Math.max(35, Number(e.target.value) || 70))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-stone-600 block mb-1">
                Height (cm)
              </label>
              <input
                type="number"
                min={120}
                max={230}
                value={profile.heightCm}
                onChange={(e) => update('heightCm', Math.max(120, Number(e.target.value) || 175))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-stone-600 block mb-1">
                Activity Level
              </label>
              <select
                value={profile.activityLevel}
                onChange={(e) => update('activityLevel', e.target.value as ActivityLevel)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              >
                {(Object.keys(ACTIVITY_LABELS) as ActivityLevel[]).map((level) => (
                  <option key={level} value={level}>
                    {ACTIVITY_LABELS[level]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-stone-600 block mb-1">
                Diet Preference
              </label>
              <select
                value={profile.dietPreference}
                onChange={(e) => update('dietPreference', e.target.value as DietPreference)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              >
                {(['veg', 'non-veg', 'both'] as DietPreference[]).map((d) => (
                  <option key={d} value={d}>
                    {DIET_META[d].label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-stone-600 block mb-1">
                Gym Experience Level
              </label>
              <select
                value={profile.experienceLevel}
                onChange={(e) => update('experienceLevel', e.target.value as ExperienceLevel)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              >
                {(['beginner', 'intermediate', 'advanced'] as ExperienceLevel[]).map((exp) => (
                  <option key={exp} value={exp}>
                    {EXPERIENCE_META[exp].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-2 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-stone-600 block mb-1">
                Custom Calorie Override (optional)
              </label>
              <input
                type="number"
                placeholder="Auto"
                value={profile.customCalorieTarget ?? ''}
                onChange={(e) =>
                  update(
                    'customCalorieTarget',
                    e.target.value ? Math.max(1000, Number(e.target.value)) : null
                  )
                }
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-stone-600 block mb-1">
                Custom Water Target ml (optional)
              </label>
              <input
                type="number"
                placeholder="Auto"
                value={profile.customWaterTargetMl ?? ''}
                onChange={(e) =>
                  update(
                    'customWaterTargetMl',
                    e.target.value ? Math.max(500, Number(e.target.value)) : null
                  )
                }
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              />
            </div>
          </div>
        </div>

        {/* AI Vision Key Settings */}
        <div className="space-y-5">
          <div className="bg-white rounded-3xl border border-stone-200/80 p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-stone-900 flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-emerald-600" /> Live Machine Vision AI
            </h2>
            <p className="text-xs text-stone-500 leading-relaxed">
              The Gym Machine Identifier works immediately in Demo Mode using our curated machine library. To identify any real-world gym photo with live AI, choose a provider and paste your API key below.
            </p>

            <div>
              <label className="text-xs font-medium text-stone-600 block mb-1">
                Vision Provider
              </label>
              <select
                value={profile.visionProvider}
                onChange={(e) =>
                  update(
                    'visionProvider',
                    e.target.value as UserProfile['visionProvider']
                  )
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              >
                <option value="demo">Demo Mode (Offline Sample Matcher)</option>
                <option value="gemini">Google Gemini Vision (gemini-2.0-flash)</option>
                <option value="openai">OpenAI Vision (gpt-4o-mini)</option>
              </select>
            </div>

            {profile.visionProvider !== 'demo' && (
              <div>
                <label className="text-xs font-medium text-stone-600 block mb-1">
                  {profile.visionProvider === 'gemini' ? 'Gemini API Key' : 'OpenAI API Key'}
                </label>
                <input
                  type="password"
                  value={profile.visionApiKey}
                  onChange={(e) => update('visionApiKey', e.target.value)}
                  placeholder={profile.visionProvider === 'gemini' ? 'AIza...' : 'sk-...'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                />
              </div>
            )}

            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 flex items-start gap-2 text-[11px] text-stone-600">
              <Shield className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                Your profile, logs, and optional API key are stored locally in your browser (<code className="text-[10px]">localStorage</code>) and never sent to any Fit-A-Man server.
              </span>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-stone-200/80 p-6 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-bold text-base text-stone-900">
                Personalization Questionnaire
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Re-take the 5-step setup quiz to refresh your goal, diet, and workout plan.
              </p>
            </div>
            <button
              type="button"
              onClick={onRetakeOnboarding}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-emerald-200 text-emerald-700 hover:bg-emerald-50 text-xs font-semibold cursor-pointer shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" /> Re-take Quiz
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-stone-200/80 p-6 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-bold text-base text-stone-900">
                Reset Today&apos;s Logs
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Clear today&apos;s logged foods, water, and workout checkmarks to start fresh.
              </p>
            </div>
            <button
              type="button"
              onClick={onResetToday}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Clear Today
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-stone-200/80 p-6 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-bold text-base text-stone-900">
                Personalization Questionnaire
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Re-take the 5-step setup quiz to refresh your goal, diet, and workout plan.
              </p>
            </div>
            <button
              type="button"
              onClick={onRetakeOnboarding}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-emerald-200 text-emerald-700 hover:bg-emerald-50 text-xs font-semibold cursor-pointer shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" /> Re-take Quiz
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-stone-200/80 p-6 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h3 className="font-display font-bold text-base text-stone-900">
                Signed In Account
              </h3>
              <p className="text-xs text-stone-500 mt-0.5 truncate">
                {userEmail}
              </p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 hover:bg-rose-600 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
