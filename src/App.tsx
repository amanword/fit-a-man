import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { AuthUser, LoginView } from './components/LoginView';
import { MealsView } from './components/MealsView';
import { OnboardingView } from './components/OnboardingView';
import { ProfileView } from './components/ProfileView';
import { ProgressView } from './components/ProgressView';
import { ScannerView } from './components/ScannerView';
import { SquadView } from './components/SquadView';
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
  GroceryItem,
  MachineScanResult,
  Recipe,
  SetLogEntry,
  Squad,
  SquadMemberStats,
  SquadMessage,
  TabId,
  UserProfile,
  WaterLogEntry,
  WeightLogEntry,
  WorkoutLogsByDate,
} from './types';
import {
  calculateMacroTargets,
  getCurrentTimeLabel,
  getTodayKey,
  loadFromStorage,
  pickRecommendedSplit,
  saveToStorage,
  shiftDateKey,
  uid,
} from './utils/storage';
import {
  SQUADS_STORAGE_KEY,
  createDemoSquad,
  createNewSquad,
  getSquadReplyForBot,
  loadSquads,
  pickAvatarColor,
  saveSquads,
} from './utils/squadStorage';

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
  workoutLogs: WorkoutLogsByDate;
  weightLogs: WeightLogEntry[];
  groceryList: GroceryItem[];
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

  const workoutLogs = loadFromStorage<WorkoutLogsByDate>(
    userStorageKey(user.email, 'workout_sets'),
    {}
  );

  const weightLogs = loadFromStorage<WeightLogEntry[]>(
    userStorageKey(user.email, 'weights'),
    isDemo
      ? [
          { id: 'demo-w-1', date: shiftDateKey(getTodayKey(), -14), weightKg: 77.4, note: 'Starting weight' },
          { id: 'demo-w-2', date: shiftDateKey(getTodayKey(), -7), weightKg: 76.7, note: 'Week 1 check-in' },
          { id: 'demo-w-3', date: getTodayKey(), weightKg: 76.0, note: 'Morning weigh-in' },
        ]
      : []
  );

  const groceryList = loadFromStorage<GroceryItem[]>(
    userStorageKey(user.email, 'grocery'),
    []
  );

  const scanHistory = loadFromStorage<MachineScanResult[]>(
    userStorageKey(user.email, 'scans'),
    []
  );

  return {
    profile,
    foodLogs,
    waterLogs,
    completedByDate,
    workoutLogs,
    weightLogs,
    groceryList,
    scanHistory,
  };
}

export const App: React.FC = () => {
  const today = getTodayKey();

  const [authUser, setAuthUser] = useState<AuthUser | null>(loadInitialAuth);
  const [pendingJoinCode, setPendingJoinCode] = useState<string | null>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('join')?.trim().toUpperCase() || null;
    } catch {
      return null;
    }
  });
  const [activeTab, setActiveTab] = useState<TabId>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('join') ? 'squad' : 'dashboard';
    } catch {
      return 'dashboard';
    }
  });
  const [trackerDate, setTrackerDate] = useState<string>(today);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [allSquads, setAllSquads] = useState<Squad[]>(() => loadSquads());
  const [activeSquadId, setActiveSquadId] = useState<string | null>(null);

  const initialData = useMemo(
    () =>
      authUser
        ? loadUserData(authUser)
        : {
            profile: DEFAULT_PROFILE,
            foodLogs: [],
            waterLogs: [],
            completedByDate: {},
            workoutLogs: {},
            weightLogs: [],
            groceryList: [],
            scanHistory: [],
          },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [profile, setProfile] = useState<UserProfile>(initialData.profile);
  const [foodLogs, setFoodLogs] = useState<FoodLogEntry[]>(initialData.foodLogs);
  const [waterLogs, setWaterLogs] = useState<WaterLogEntry[]>(initialData.waterLogs);
  const [completedByDate, setCompletedByDate] = useState<Record<string, string[]>>(
    initialData.completedByDate
  );
  const [workoutLogs, setWorkoutLogs] = useState<WorkoutLogsByDate>(
    initialData.workoutLogs
  );
  const [weightLogs, setWeightLogs] = useState<WeightLogEntry[]>(
    initialData.weightLogs
  );
  const [groceryList, setGroceryList] = useState<GroceryItem[]>(
    initialData.groceryList
  );
  const [scanHistory, setScanHistory] = useState<MachineScanResult[]>(
    initialData.scanHistory
  );

  // Persist per-user state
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
    saveToStorage(userStorageKey(authUser.email, 'workout_sets'), workoutLogs);
  }, [authUser, workoutLogs]);

  useEffect(() => {
    if (!authUser) return;
    saveToStorage(userStorageKey(authUser.email, 'weights'), weightLogs);
  }, [authUser, weightLogs]);

  useEffect(() => {
    if (!authUser) return;
    saveToStorage(userStorageKey(authUser.email, 'grocery'), groceryList);
  }, [authUser, groceryList]);

  useEffect(() => {
    if (!authUser) return;
    saveToStorage(userStorageKey(authUser.email, 'scans'), scanHistory);
  }, [authUser, scanHistory]);

  // Cross-tab live sync for Fitness Squads
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === SQUADS_STORAGE_KEY) {
        setAllSquads(loadSquads());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const updateSquads = (updater: (prev: Squad[]) => Squad[]) => {
    setAllSquads((prev) => {
      const next = updater(prev);
      saveSquads(next);
      return next;
    });
  };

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
    setWorkoutLogs(loaded.workoutLogs);
    setWeightLogs(loaded.weightLogs);
    setGroceryList(loaded.groceryList);
    setScanHistory(loaded.scanHistory);
    setActiveTab('dashboard');
    setTrackerDate(today);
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
    // Seed initial weight check-in from onboarding if none exists yet
    setWeightLogs((prev) =>
      prev.length === 0
        ? [
            {
              id: uid('weight'),
              date: today,
              weightKg: updatedProfile.weightKg,
              note: 'Starting weight',
            },
          ]
        : prev
    );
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
  const selectedDayFoods = useMemo(
    () => foodLogs.filter((entry) => entry.date === trackerDate),
    [foodLogs, trackerDate]
  );
  const selectedDayWater = useMemo(
    () => waterLogs.filter((entry) => entry.date === trackerDate),
    [waterLogs, trackerDate]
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

  // Current user's live squad stats snapshot
  const currentSquadStats: SquadMemberStats | null = useMemo(() => {
    if (!authUser) return null;
    const caloriesEaten = todayFoods.reduce((s, f) => s + f.calories, 0);
    const proteinEaten = todayFoods.reduce((s, f) => s + f.protein, 0);
    const waterMl = todayWater.reduce((s, w) => s + w.amountMl, 0);
    const todayWorkout = recommendedSplit.days[0];
    const workoutTotal = todayWorkout.exerciseIds.length;
    const workoutDone = todayWorkout.exerciseIds.filter((id) =>
      completedToday.includes(id)
    ).length;

    const activeDates = new Set<string>();
    foodLogs.forEach((f) => activeDates.add(f.date));
    waterLogs.forEach((w) => activeDates.add(w.date));
    Object.entries(completedByDate).forEach(([d, ids]) => {
      if (ids.length > 0) activeDates.add(d);
    });
    let streak = 0;
    let cursor = activeDates.has(today) ? today : shiftDateKey(today, -1);
    while (activeDates.has(cursor) && streak < 365) {
      streak++;
      cursor = shiftDateKey(cursor, -1);
    }

    return {
      email: authUser.email,
      name: profile.name,
      goal: profile.goal,
      avatarColor: pickAvatarColor(authUser.email),
      caloriesEaten,
      caloriesTarget: targets.calories,
      proteinEaten,
      proteinTarget: targets.protein,
      waterMl,
      waterTargetMl: targets.waterMl,
      workoutDone,
      workoutTotal,
      streakDays: streak,
      lastUpdated: 'just now',
    };
  }, [
    authUser,
    profile.name,
    profile.goal,
    todayFoods,
    todayWater,
    recommendedSplit,
    completedToday,
    targets,
    foodLogs,
    waterLogs,
    completedByDate,
    today,
  ]);

  // Keep user's live stats synced into every squad they belong to
  useEffect(() => {
    if (!currentSquadStats) return;
    setAllSquads((prev) => {
      let changed = false;
      const next = prev.map((sq) => {
        const idx = sq.members.findIndex(
          (m) => m.email.toLowerCase() === currentSquadStats.email.toLowerCase()
        );
        if (idx === -1) return sq;
        const existing = sq.members[idx];
        if (
          existing.name === currentSquadStats.name &&
          existing.goal === currentSquadStats.goal &&
          existing.caloriesEaten === currentSquadStats.caloriesEaten &&
          existing.caloriesTarget === currentSquadStats.caloriesTarget &&
          existing.proteinEaten === currentSquadStats.proteinEaten &&
          existing.waterMl === currentSquadStats.waterMl &&
          existing.waterTargetMl === currentSquadStats.waterTargetMl &&
          existing.workoutDone === currentSquadStats.workoutDone &&
          existing.workoutTotal === currentSquadStats.workoutTotal &&
          existing.streakDays === currentSquadStats.streakDays
        ) {
          return sq;
        }
        changed = true;
        const members = [...sq.members];
        members[idx] = currentSquadStats;
        return { ...sq, members };
      });
      if (changed) {
        saveSquads(next);
        return next;
      }
      return prev;
    });
  }, [currentSquadStats]);

  const mySquads = useMemo(() => {
    if (!authUser) return [];
    const emailLower = authUser.email.toLowerCase();
    return allSquads.filter((sq) =>
      sq.members.some((m) => m.email.toLowerCase() === emailLower)
    );
  }, [allSquads, authUser]);

  const handleCreateSquad = (name: string, challenge: string) => {
    if (!currentSquadStats) return;
    const created = createNewSquad(name, challenge, currentSquadStats);
    updateSquads((prev) => [created, ...prev]);
    setActiveSquadId(created.id);
    showToast(`Created squad "${created.name}" (Code: ${created.code})`);
  };

  const handleJoinSquad = (code: string): { ok: boolean; error?: string } => {
    if (!currentSquadStats) return { ok: false, error: 'Please sign in first.' };
    const normalized = code.trim().toUpperCase();
    const target = allSquads.find((s) => s.code.toUpperCase() === normalized);
    if (!target) {
      if (normalized === 'IRON24') {
        handleJoinDemoSquad();
        return { ok: true };
      }
      return {
        ok: false,
        error: `No squad found with code "${normalized}". Ask your friend for their code, or try IRON24 for the demo squad.`,
      };
    }
    const alreadyMember = target.members.some(
      (m) => m.email.toLowerCase() === currentSquadStats.email.toLowerCase()
    );
    if (!alreadyMember) {
      const joinMsg: SquadMessage = {
        id: uid('msg'),
        senderEmail: 'system',
        senderName: 'Fit-A-Man',
        text: `${currentSquadStats.name} joined the squad!`,
        timestamp: getCurrentTimeLabel(),
        type: 'system',
      };
      updateSquads((prev) =>
        prev.map((sq) =>
          sq.id === target.id
            ? {
                ...sq,
                members: [...sq.members, currentSquadStats],
                messages: [...sq.messages, joinMsg],
              }
            : sq
        )
      );
    }
    setActiveSquadId(target.id);
    setPendingJoinCode(null);
    showToast(`Joined "${target.name}"!`);
    return { ok: true };
  };

  const handleJoinDemoSquad = () => {
    if (!currentSquadStats) return;
    const existingDemo = allSquads.find((s) => s.code === 'IRON24');
    if (existingDemo) {
      const already = existingDemo.members.some(
        (m) => m.email.toLowerCase() === currentSquadStats.email.toLowerCase()
      );
      if (!already) {
        updateSquads((prev) =>
          prev.map((sq) =>
            sq.id === existingDemo.id
              ? { ...sq, members: [currentSquadStats, ...sq.members] }
              : sq
          )
        );
      }
      setActiveSquadId(existingDemo.id);
      showToast('Joined Morning Iron Crew!');
      return;
    }
    const demo = createDemoSquad(currentSquadStats);
    updateSquads((prev) => [demo, ...prev]);
    setActiveSquadId(demo.id);
    showToast('Joined 3-Friend Demo Squad!');
  };

  const handleLeaveSquad = (squadId: string) => {
    if (!authUser) return;
    const emailLower = authUser.email.toLowerCase();
    updateSquads((prev) =>
      prev
        .map((sq) =>
          sq.id === squadId
            ? {
                ...sq,
                members: sq.members.filter(
                  (m) => m.email.toLowerCase() !== emailLower
                ),
              }
            : sq
        )
        .filter((sq) => sq.members.length > 0)
    );
    setActiveSquadId(null);
    showToast('Left squad');
  };

  const handleSendSquadMessage = (squadId: string, text: string) => {
    if (!currentSquadStats) return;
    const msg: SquadMessage = {
      id: uid('msg'),
      senderEmail: currentSquadStats.email,
      senderName: currentSquadStats.name,
      text,
      timestamp: getCurrentTimeLabel(),
      type: 'text',
    };
    updateSquads((prev) =>
      prev.map((sq) =>
        sq.id === squadId ? { ...sq, messages: [...sq.messages, msg] } : sq
      )
    );
  };

  const handleShareSquadProgress = (squadId: string) => {
    if (!currentSquadStats) return;
    const msg: SquadMessage = {
      id: uid('msg'),
      senderEmail: currentSquadStats.email,
      senderName: currentSquadStats.name,
      text: `Today's check-in from ${currentSquadStats.name} 💪`,
      timestamp: getCurrentTimeLabel(),
      type: 'progress',
      progressSnapshot: {
        caloriesEaten: currentSquadStats.caloriesEaten,
        caloriesTarget: currentSquadStats.caloriesTarget,
        proteinEaten: currentSquadStats.proteinEaten,
        waterMl: currentSquadStats.waterMl,
        waterTargetMl: currentSquadStats.waterTargetMl,
        workoutDone: currentSquadStats.workoutDone,
        workoutTotal: currentSquadStats.workoutTotal,
      },
    };
    updateSquads((prev) =>
      prev.map((sq) =>
        sq.id === squadId ? { ...sq, messages: [...sq.messages, msg] } : sq
      )
    );
    showToast('Shared your live stats to Squad Chat!');
  };

  const handleNudgeFriend = (
    squadId: string,
    friend: SquadMemberStats,
    action: 'nudge' | 'cheer'
  ) => {
    if (!currentSquadStats) return;
    const text =
      action === 'cheer'
        ? `🔥 ${currentSquadStats.name} cheered ${friend.name}: "Crushing it today, keep going!"`
        : `💪 ${currentSquadStats.name} nudged ${friend.name}: "Time to hydrate & finish today's goal!"`;

    const msg: SquadMessage = {
      id: uid('msg'),
      senderEmail: currentSquadStats.email,
      senderName: currentSquadStats.name,
      text,
      timestamp: getCurrentTimeLabel(),
      type: 'nudge',
    };
    updateSquads((prev) =>
      prev.map((sq) =>
        sq.id === squadId ? { ...sq, messages: [...sq.messages, msg] } : sq
      )
    );
    showToast(action === 'cheer' ? `Cheered ${friend.name}!` : `Nudged ${friend.name}!`);

    if (friend.isBot) {
      window.setTimeout(() => {
        const reply: SquadMessage = {
          id: uid('msg'),
          senderEmail: friend.email,
          senderName: friend.name,
          text: getSquadReplyForBot(friend.name, currentSquadStats.name, action),
          timestamp: getCurrentTimeLabel(),
          type: 'text',
        };
        updateSquads((prev) =>
          prev.map((sq) =>
            sq.id === squadId ? { ...sq, messages: [...sq.messages, reply] } : sq
          )
        );
      }, 1100);
    }
  };

  const handleAddFood = (
    entry: Omit<FoodLogEntry, 'id' | 'date' | 'time'>,
    date?: string
  ) => {
    const next: FoodLogEntry = {
      ...entry,
      id: uid('food'),
      date: date ?? today,
      time: getCurrentTimeLabel(),
    };
    setFoodLogs((prev) => [...prev, next]);
    showToast(`Logged ${entry.name} (${entry.calories} kcal)`);
  };

  const handleDeleteFood = (id: string) => {
    setFoodLogs((prev) => prev.filter((item) => item.id !== id));
  };

  const handleCopyYesterdayMeals = () => {
    const yesterday = shiftDateKey(today, -1);
    const yMeals = foodLogs.filter((f) => f.date === yesterday);
    if (yMeals.length === 0) return;
    const copies: FoodLogEntry[] = yMeals.map((m) => ({
      ...m,
      id: uid('food'),
      date: today,
      time: getCurrentTimeLabel(),
    }));
    setFoodLogs((prev) => [...prev, ...copies]);
    showToast(`Copied ${copies.length} meal(s) from yesterday`);
  };

  const handleLogRecipe = (recipe: Recipe, servings = 1, date?: string) => {
    const multLabel = servings === 1 ? '' : ` (${servings}×)`;
    handleAddFood(
      {
        name: `${recipe.name}${multLabel}`,
        category: recipe.category,
        calories: Math.round(recipe.calories * servings),
        protein: Math.round(recipe.protein * servings),
        carbs: Math.round(recipe.carbs * servings),
        fat: Math.round(recipe.fat * servings),
        recipeId: recipe.id,
      },
      date
    );
  };

  const handleAddWater = (amountMl: number, date?: string) => {
    const next: WaterLogEntry = {
      id: uid('water'),
      date: date ?? today,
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

  const handleUpdateExerciseSets = (exerciseId: string, sets: SetLogEntry[]) => {
    setWorkoutLogs((prev) => ({
      ...prev,
      [today]: {
        ...(prev[today] ?? {}),
        [exerciseId]: sets,
      },
    }));
    const allDone = sets.length > 0 && sets.every((s) => s.completed);
    setCompletedByDate((prev) => {
      const current = prev[today] ?? [];
      if (allDone && !current.includes(exerciseId)) {
        return { ...prev, [today]: [...current, exerciseId] };
      }
      if (!allDone && current.includes(exerciseId)) {
        return { ...prev, [today]: current.filter((id) => id !== exerciseId) };
      }
      return prev;
    });
  };

  const handleAddWeight = (weightKg: number, note?: string) => {
    const entry: WeightLogEntry = {
      id: uid('weight'),
      date: today,
      weightKg,
      note,
    };
    setWeightLogs((prev) => [...prev, entry]);
    setProfile((prev) => ({ ...prev, weightKg }));
    showToast(`Logged weight: ${weightKg} kg`);
  };

  const handleDeleteWeight = (id: string) => {
    setWeightLogs((prev) => prev.filter((w) => w.id !== id));
  };

  const handleUpdateTargetWeight = (targetWeightKg: number | null) => {
    setProfile((prev) => ({ ...prev, targetWeightKg }));
    showToast(
      targetWeightKg ? `Goal weight set to ${targetWeightKg} kg` : 'Goal weight cleared'
    );
  };

  const handleAddRecipeToGrocery = (recipe: Recipe) => {
    setGroceryList((prev) => {
      const existingKeys = new Set(
        prev.map((g) => `${g.item.toLowerCase()}::${g.recipeName.toLowerCase()}`)
      );
      const additions: GroceryItem[] = recipe.ingredients
        .filter(
          (ing) =>
            !existingKeys.has(
              `${ing.item.toLowerCase()}::${recipe.name.toLowerCase()}`
            )
        )
        .map((ing) => ({
          id: uid('groc'),
          item: ing.item,
          amount: ing.amount,
          recipeName: recipe.name,
          checked: false,
        }));
      return [...additions, ...prev];
    });
    showToast(`Added ${recipe.name} ingredients to Grocery List`);
  };

  const handleAddCustomGroceryItem = (item: string, amount: string) => {
    setGroceryList((prev) => [
      {
        id: uid('groc'),
        item,
        amount,
        recipeName: 'Custom',
        checked: false,
      },
      ...prev,
    ]);
  };

  const handleToggleGroceryItem = (id: string) => {
    setGroceryList((prev) =>
      prev.map((g) => (g.id === id ? { ...g, checked: !g.checked } : g))
    );
  };

  const handleDeleteGroceryItem = (id: string) => {
    setGroceryList((prev) => prev.filter((g) => g.id !== id));
  };

  const handleClearCheckedGrocery = () => {
    setGroceryList((prev) => prev.filter((g) => !g.checked));
  };

  const handleClearAllGrocery = () => {
    setGroceryList([]);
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
    setWorkoutLogs((prev) => {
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
          onAddWater={(ml) => handleAddWater(ml, today)}
          onLogRecipe={(r) => handleLogRecipe(r, 1, today)}
          onNavigate={setActiveTab}
          onSelectRecipe={handleOpenRecipeFromDashboard}
        />
      )}

      {activeTab === 'tracker' && (
        <TrackerView
          targets={targets}
          dietPreference={profile.dietPreference}
          selectedDate={trackerDate}
          onChangeDate={setTrackerDate}
          allFoodLogs={foodLogs}
          dayFoods={selectedDayFoods}
          dayWater={selectedDayWater}
          recipes={RECIPES}
          onAddFood={handleAddFood}
          onDeleteFood={handleDeleteFood}
          onCopyYesterdayMeals={handleCopyYesterdayMeals}
          onAddWater={handleAddWater}
          onDeleteWater={handleDeleteWater}
          onLogRecipe={handleLogRecipe}
        />
      )}

      {activeTab === 'meals' && (
        <MealsView
          recipes={RECIPES}
          activeGoal={profile.goal}
          activeDiet={profile.dietPreference}
          selectedRecipe={selectedRecipe}
          onSelectRecipe={setSelectedRecipe}
          onLogRecipe={(r, servings) => handleLogRecipe(r, servings, today)}
          groceryList={groceryList}
          onAddRecipeToGrocery={handleAddRecipeToGrocery}
          onAddCustomGroceryItem={handleAddCustomGroceryItem}
          onToggleGroceryItem={handleToggleGroceryItem}
          onDeleteGroceryItem={handleDeleteGroceryItem}
          onClearCheckedGrocery={handleClearCheckedGrocery}
          onClearAllGrocery={handleClearAllGrocery}
        />
      )}

      {activeTab === 'workouts' && (
        <WorkoutsView
          recommendedSplitId={recommendedSplit.id}
          completedExerciseIds={completedToday}
          workoutLogs={workoutLogs}
          onUpdateExerciseSets={handleUpdateExerciseSets}
          onToggleExercise={handleToggleExercise}
          onNavigate={setActiveTab}
        />
      )}

      {activeTab === 'progress' && (
        <ProgressView
          profile={profile}
          targets={targets}
          foodLogs={foodLogs}
          waterLogs={waterLogs}
          weightLogs={weightLogs}
          workoutLogs={workoutLogs}
          completedByDate={completedByDate}
          onAddWeight={handleAddWeight}
          onDeleteWeight={handleDeleteWeight}
          onUpdateTargetWeight={handleUpdateTargetWeight}
        />
      )}

      {activeTab === 'squad' && currentSquadStats && (
        <SquadView
          currentUser={currentSquadStats}
          squads={mySquads}
          activeSquadId={activeSquadId}
          pendingJoinCode={pendingJoinCode}
          onSelectSquad={setActiveSquadId}
          onCreateSquad={handleCreateSquad}
          onJoinSquad={handleJoinSquad}
          onJoinDemoSquad={handleJoinDemoSquad}
          onLeaveSquad={handleLeaveSquad}
          onSendMessage={handleSendSquadMessage}
          onShareProgress={handleShareSquadProgress}
          onNudgeFriend={handleNudgeFriend}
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
