import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { AuthUser, LoginView } from './components/LoginView';
import { MealsView } from './components/MealsView';
import { ProfileView } from './components/ProfileView';
import { ScannerView } from './components/ScannerView';
import { TrackerView } from './components/TrackerView';
import { WorkoutsView } from './components/WorkoutsView';
import { RECIPES } from './data/recipes';
import {
  DEFAULT_PROFILE,
  createSeedFoodLogs,
  createSeedWaterLogs,
} from './data/seed';
import { WORKOUT_SPLITS } from './data/workouts';
import {
  FoodLogEntry,
  GoalType,
  MachineScanResult,
  Recipe,
  TabId,
  UserProfile,
  WaterLogEntry,
} from './types';
import {
  calculateMacroTargets,
  getCurrentTimeLabel,
  getTodayKey,
  loadFromStorage,
  saveToStorage,
  uid,
} from './utils/storage';

const STORAGE_KEYS = {
  auth: 'fitaman_auth_user_v1',
  profile: 'fitaman_profile_v1',
  foods: 'fitaman_foods_v1',
  water: 'fitaman_water_v1',
  completed: 'fitaman_completed_exercises_v1',
  scans: 'fitaman_machine_scans_v1',
};

function loadInitialAuth(): AuthUser | null {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEYS.auth) ??
      sessionStorage.getItem(STORAGE_KEYS.auth);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export const App: React.FC = () => {
  const today = getTodayKey();

  const [authUser, setAuthUser] = useState<AuthUser | null>(loadInitialAuth);
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [profile, setProfile] = useState<UserProfile>(() =>
    loadFromStorage<UserProfile>(STORAGE_KEYS.profile, DEFAULT_PROFILE)
  );
  const [foodLogs, setFoodLogs] = useState<FoodLogEntry[]>(() =>
    loadFromStorage<FoodLogEntry[]>(STORAGE_KEYS.foods, createSeedFoodLogs())
  );
  const [waterLogs, setWaterLogs] = useState<WaterLogEntry[]>(() =>
    loadFromStorage<WaterLogEntry[]>(STORAGE_KEYS.water, createSeedWaterLogs())
  );
  const [completedByDate, setCompletedByDate] = useState<Record<string, string[]>>(() =>
    loadFromStorage<Record<string, string[]>>(STORAGE_KEYS.completed, {})
  );
  const [scanHistory, setScanHistory] = useState<MachineScanResult[]>(() =>
    loadFromStorage<MachineScanResult[]>(STORAGE_KEYS.scans, [])
  );

  useEffect(() => saveToStorage(STORAGE_KEYS.profile, profile), [profile]);
  useEffect(() => saveToStorage(STORAGE_KEYS.foods, foodLogs), [foodLogs]);
  useEffect(() => saveToStorage(STORAGE_KEYS.water, waterLogs), [waterLogs]);
  useEffect(() => saveToStorage(STORAGE_KEYS.completed, completedByDate), [completedByDate]);
  useEffect(() => saveToStorage(STORAGE_KEYS.scans, scanHistory), [scanHistory]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };

  const handleAuthenticated = (user: AuthUser) => {
    const cleanUser: AuthUser = { name: user.name, email: user.email };
    setAuthUser(cleanUser);
    try {
      if (sessionStorage.getItem('fitaman_session_only') === '1') {
        sessionStorage.setItem(STORAGE_KEYS.auth, JSON.stringify(cleanUser));
        localStorage.removeItem(STORAGE_KEYS.auth);
      } else {
        localStorage.setItem(STORAGE_KEYS.auth, JSON.stringify(cleanUser));
        sessionStorage.removeItem(STORAGE_KEYS.auth);
      }
    } catch {
      // ignore storage errors
    }
    setProfile((prev) => ({
      ...prev,
      name: user.name || prev.name,
      goal: user.goal ?? prev.goal,
      customCalorieTarget: user.goal ? null : prev.customCalorieTarget,
    }));
    setActiveTab('dashboard');
    showToast(`Welcome to Fit-A-Man, ${user.name}!`);
  };

  const handleLogout = () => {
    setAuthUser(null);
    setSelectedRecipe(null);
    setActiveTab('dashboard');
    try {
      localStorage.removeItem(STORAGE_KEYS.auth);
      sessionStorage.removeItem(STORAGE_KEYS.auth);
      sessionStorage.removeItem('fitaman_session_only');
    } catch {
      // ignore storage errors
    }
  };

  const targets = useMemo(() => calculateMacroTargets(profile), [profile]);

  const todayFoods = useMemo(
    () => foodLogs.filter((entry) => entry.date === today),
    [foodLogs, today]
  );
  const todayWater = useMemo(
    () => waterLogs.filter((entry) => entry.date === today),
    [waterLogs, today]
  );
  const completedToday = completedByDate[today] ?? [];

  const suggestedRecipes = useMemo(
    () => RECIPES.filter((r) => r.goalFit.includes(profile.goal)),
    [profile.goal]
  );

  const recommendedSplit = useMemo(
    () =>
      WORKOUT_SPLITS.find((s) => s.goalFit.includes(profile.goal)) ??
      WORKOUT_SPLITS[0],
    [profile.goal]
  );

  const handleAddFood = (entry: Omit<FoodLogEntry, 'id' | 'date' | 'time'>) => {
    const next: FoodLogEntry = {
      ...entry,
      id: uid('food'),
      date: today,
      time: getCurrentTimeLabel(),
    };
    setFoodLogs((prev) => [...prev, next]);
    showToast(`Logged ${entry.name} (${entry.calories} kcal)`);
  };

  const handleDeleteFood = (id: string) => {
    setFoodLogs((prev) => prev.filter((item) => item.id !== id));
  };

  const handleLogRecipe = (recipe: Recipe) => {
    handleAddFood({
      name: recipe.name,
      category: recipe.category,
      calories: recipe.calories,
      protein: recipe.protein,
      carbs: recipe.carbs,
      fat: recipe.fat,
      recipeId: recipe.id,
    });
  };

  const handleAddWater = (amountMl: number) => {
    const next: WaterLogEntry = {
      id: uid('water'),
      date: today,
      amountMl,
      time: getCurrentTimeLabel(),
    };
    setWaterLogs((prev) => [...prev, next]);
    showToast(`+${amountMl} ml water logged`);
  };

  const handleDeleteWater = (id: string) => {
    setWaterLogs((prev) => prev.filter((item) => item.id !== id));
  };

  const handleToggleExercise = (exerciseId: string) => {
    setCompletedByDate((prev) => {
      const current = prev[today] ?? [];
      const exists = current.includes(exerciseId);
      const updated = exists
        ? current.filter((id) => id !== exerciseId)
        : [...current, exerciseId];
      return { ...prev, [today]: updated };
    });
  };

  const handleSaveScan = (result: MachineScanResult) => {
    // Strip large image data URLs when saving history to keep localStorage lightweight
    const lightweight: MachineScanResult = { ...result, imageDataUrl: undefined };
    setScanHistory((prev) => [lightweight, ...prev.filter((s) => s.id !== result.id)].slice(0, 12));
  };

  const handleQuickGoalChange = (goal: GoalType) => {
    setProfile((prev) => ({ ...prev, goal, customCalorieTarget: null }));
    showToast(
      `Goal updated to ${
        goal === 'loss' ? 'Weight Loss' : goal === 'gain' ? 'Weight Gain' : 'Maintenance'
      }`
    );
  };

  const handleResetToday = () => {
    setFoodLogs((prev) => prev.filter((f) => f.date !== today));
    setWaterLogs((prev) => prev.filter((w) => w.date !== today));
    setCompletedByDate((prev) => {
      const copy = { ...prev };
      delete copy[today];
      return copy;
    });
    showToast("Cleared today's logs");
  };

  const handleOpenRecipeFromDashboard = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
    setActiveTab('meals');
  };

  if (!authUser) {
    return <LoginView onAuthenticated={handleAuthenticated} />;
  }

  return (
    <AppShell
      activeTab={activeTab}
      onTabChange={setActiveTab}
      userName={profile.name}
      userEmail={authUser.email}
      goal={profile.goal}
      onQuickGoalChange={handleQuickGoalChange}
      onLogout={handleLogout}
    >
      {activeTab === 'dashboard' && (
        <DashboardView
          goal={profile.goal}
          targets={targets}
          todayFoods={todayFoods}
          todayWater={todayWater}
          suggestedRecipes={suggestedRecipes}
          recommendedSplit={recommendedSplit}
          completedExerciseIds={completedToday}
          onAddWater={handleAddWater}
          onLogRecipe={handleLogRecipe}
          onNavigate={setActiveTab}
          onSelectRecipe={handleOpenRecipeFromDashboard}
        />
      )}

      {activeTab === 'tracker' && (
        <TrackerView
          targets={targets}
          todayFoods={todayFoods}
          todayWater={todayWater}
          onAddFood={handleAddFood}
          onDeleteFood={handleDeleteFood}
          onAddWater={handleAddWater}
          onDeleteWater={handleDeleteWater}
        />
      )}

      {activeTab === 'meals' && (
        <MealsView
          recipes={RECIPES}
          activeGoal={profile.goal}
          selectedRecipe={selectedRecipe}
          onSelectRecipe={setSelectedRecipe}
          onLogRecipe={handleLogRecipe}
        />
      )}

      {activeTab === 'workouts' && (
        <WorkoutsView
          completedExerciseIds={completedToday}
          onToggleExercise={handleToggleExercise}
          onNavigate={setActiveTab}
        />
      )}

      {activeTab === 'scanner' && (
        <ScannerView
          profile={profile}
          scanHistory={scanHistory}
          onSaveScan={handleSaveScan}
          onNavigate={setActiveTab}
        />
      )}

      {activeTab === 'profile' && (
        <ProfileView
          profile={profile}
          userEmail={authUser.email}
          targets={targets}
          onUpdateProfile={setProfile}
          onResetToday={handleResetToday}
          onLogout={handleLogout}
        />
      )}

      {/* Subtle Toast Notification */}
      {toast && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 animate-fade-in-up">
          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-stone-900 text-white text-xs font-semibold shadow-lg">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            {toast}
          </div>
        </div>
      )}
    </AppShell>
  );
};

export default App;
