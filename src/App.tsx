import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { AuthUser, LoginView } from './components/LoginView';
import { MealsView } from './components/MealsView';
import { OnboardingView } from './components/OnboardingView';
import { ProfileView } from './components/ProfileView';
import { ScannerView } from './components/ScannerView';
import { TrackerView } from './components/TrackerView';
import { WorkoutsView } from './components/WorkoutsView';
import { RECIPES } from './data/recipes';
import {
  DEFAULT_PROFILE,
  DEMO_EMAIL,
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
  pickRecommendedSplit,
  saveToStorage,
  uid,
} from './utils/storage';

const AUTH_STORAGE_KEY = 'fitaman_auth_user_v1';

function userStorageKey(email: string, section: string): string {
  const safe = email.trim().toLowerCase().replace(/[^a-z0-9@._-]/g, '_');
  return `fitaman_u_${safe}_${section}_v2`;
}

function loadInitialAuth(): AuthUser | null {
  try {
    const raw =
      localStorage.getItem(AUTH_STORAGE_KEY) ??
      sessionStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

interface UserDataState {
  profile: UserProfile;
  foodLogs: FoodLogEntry[];
  waterLogs: WaterLogEntry[];
  completedByDate: Record<string, string[]>;
  scanHistory: MachineScanResult[];
}

function loadUserData(user: AuthUser): UserDataState {
  const isDemo = user.email.trim().toLowerCase() === DEMO_EMAIL;
  const fallbackProfile: UserProfile = {
    ...DEFAULT_PROFILE,
    name: user.name || DEFAULT_PROFILE.name,
    goal: user.goal ?? DEFAULT_PROFILE.goal,
    onboardingCompleted: isDemo,
  };

  const savedProfile = loadFromStorage<Partial<UserProfile> | null>(
    userStorageKey(user.email, 'profile'),
    null
  );

  const profile: UserProfile = savedProfile
    ? {
        ...fallbackProfile,
        ...savedProfile,
        name: savedProfile.name || user.name || DEFAULT_PROFILE.name,
      }
    : fallbackProfile;

  const foodLogs = loadFromStorage<FoodLogEntry[]>(
    userStorageKey(user.email, 'foods'),
    isDemo ? createSeedFoodLogs() : []
  );

  const waterLogs = loadFromStorage<WaterLogEntry[]>(
    userStorageKey(user.email, 'water'),
    isDemo ? createSeedWaterLogs() : []
  );

  const completedByDate = loadFromStorage<Record<string, string[]>>(
    userStorageKey(user.email, 'completed'),
    {}
  );

  const scanHistory = loadFromStorage<MachineScanResult[]>(
    userStorageKey(user.email, 'scans'),
    []
  );

  return { profile, foodLogs, waterLogs, completedByDate, scanHistory };
}

export const App: React.FC = () => {
  const today = getTodayKey();

  const [authUser, setAuthUser] = useState<AuthUser | null>(loadInitialAuth);
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const initialData = useMemo(
    () =>
      authUser
        ? loadUserData(authUser)
        : {
            profile: DEFAULT_PROFILE,
            foodLogs: [],
            waterLogs: [],
            completedByDate: {},
            scanHistory: [],
          },
    // Only compute initial state on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [profile, setProfile] = useState<UserProfile>(initialData.profile);
  const [foodLogs, setFoodLogs] = useState<FoodLogEntry[]>(initialData.foodLogs);
  const [waterLogs, setWaterLogs] = useState<WaterLogEntry[]>(initialData.waterLogs);
  const [completedByDate, setCompletedByDate] = useState<Record<string, string[]>>(
    initialData.completedByDate
  );
  const [scanHistory, setScanHistory] = useState<MachineScanResult[]>(
    initialData.scanHistory
  );

  // Persist per-user state whenever it changes
  useEffect(() => {
    if (!authUser) return;
    saveToStorage(userStorageKey(authUser.email, 'profile'), profile);
  }, [authUser, profile]);

  useEffect(() => {
    if (!authUser) return;
    saveToStorage(userStorageKey(authUser.email, 'foods'), foodLogs);
  }, [authUser, foodLogs]);

  useEffect(() => {
    if (!authUser) return;
    saveToStorage(userStorageKey(authUser.email, 'water'), waterLogs);
  }, [authUser, waterLogs]);

  useEffect(() => {
    if (!authUser) return;
    saveToStorage(userStorageKey(authUser.email, 'completed'), completedByDate);
  }, [authUser, completedByDate]);

  useEffect(() => {
    if (!authUser) return;
    saveToStorage(userStorageKey(authUser.email, 'scans'), scanHistory);
  }, [authUser, scanHistory]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };

  const handleAuthenticated = (user: AuthUser) => {
    const cleanUser: AuthUser = { name: user.name, email: user.email };
    const loaded = loadUserData(user);

    setAuthUser(cleanUser);
    setProfile(loaded.profile);
    setFoodLogs(loaded.foodLogs);
    setWaterLogs(loaded.waterLogs);
    setCompletedByDate(loaded.completedByDate);
    setScanHistory(loaded.scanHistory);
    setActiveTab('dashboard');
    setSelectedRecipe(null);

    try {
      if (sessionStorage.getItem('fitaman_session_only') === '1') {
        sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(cleanUser));
        localStorage.removeItem(AUTH_STORAGE_KEY);
      } else {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(cleanUser));
        sessionStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }

    if (loaded.profile.onboardingCompleted) {
      showToast(`Welcome back, ${loaded.profile.name}!`);
    }
  };

  const handleCompleteOnboarding = (updatedProfile: UserProfile) => {
    setProfile({ ...updatedProfile, onboardingCompleted: true });
    setActiveTab('dashboard');
    showToast(`Your personalized plan is ready, ${updatedProfile.name}!`);
  };

  const handleRetakeOnboarding = () => {
    setProfile((prev) => ({ ...prev, onboardingCompleted: false }));
  };

  const handleLogout = () => {
    setAuthUser(null);
    setSelectedRecipe(null);
    setActiveTab('dashboard');
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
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

  const suggestedRecipes = useMemo(() => {
    const byDiet = RECIPES.filter((r) => {
      if (profile.dietPreference === 'veg') return r.diet === 'veg';
      if (profile.dietPreference === 'non-veg') return r.diet === 'non-veg';
      return true;
    });
    const byGoalAndDiet = byDiet.filter((r) => r.goalFit.includes(profile.goal));
    return byGoalAndDiet.length > 0 ? byGoalAndDiet : byDiet;
  }, [profile.goal, profile.dietPreference]);

  const recommendedSplit = useMemo(
    () => pickRecommendedSplit(WORKOUT_SPLITS, profile.goal, profile.experienceLevel),
    [profile.goal, profile.experienceLevel]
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
    const lightweight: MachineScanResult = { ...result, imageDataUrl: undefined };
    setScanHistory((prev) =>
      [lightweight, ...prev.filter((s) => s.id !== result.id)].slice(0, 12)
    );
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

  if (!profile.onboardingCompleted) {
    return (
      <OnboardingView
        profile={profile}
        onComplete={handleCompleteOnboarding}
      />
    );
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
          dietPreference={profile.dietPreference}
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
          activeDiet={profile.dietPreference}
          selectedRecipe={selectedRecipe}
          onSelectRecipe={setSelectedRecipe}
          onLogRecipe={handleLogRecipe}
        />
      )}

      {activeTab === 'workouts' && (
        <WorkoutsView
          recommendedSplitId={recommendedSplit.id}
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
          onRetakeOnboarding={handleRetakeOnboarding}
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
