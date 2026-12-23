import React from 'react';
import {
  Camera,
  Dumbbell,
  Flame,
  LayoutDashboard,
  LogOut,
  TrendingUp,
  User,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { GoalType, TabId } from '../types';
import { GOAL_META, getFormattedDate } from '../utils/storage';

interface AppShellProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  userName: string;
  userEmail: string;
  goal: GoalType;
  onQuickGoalChange: (goal: GoalType) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: TabId; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Daily Overview', shortLabel: 'Today', icon: LayoutDashboard },
  { id: 'tracker', label: 'Calories & Water', shortLabel: 'Track', icon: Flame },
  { id: 'meals', label: 'Meals & Recipes', shortLabel: 'Meals', icon: UtensilsCrossed },
  { id: 'workouts', label: 'Gym Workouts', shortLabel: 'Gym', icon: Dumbbell },
  { id: 'progress', label: 'Progress & Charts', shortLabel: 'Stats', icon: TrendingUp },
  { id: 'squad', label: 'Fitness Squad', shortLabel: 'Squad', icon: Users },
  { id: 'scanner', label: 'Machine Identifier', shortLabel: 'Scan', icon: Camera },
  { id: 'profile', label: 'Goals & Profile', shortLabel: 'Me', icon: User },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onTabChange,
  userName,
  userEmail,
  goal,
  onQuickGoalChange,
  onLogout,
  children,
}) => {
  const goalInfo = GOAL_META[goal];

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-stone-200/80 z-30">
        <div className="flex items-center gap-3 px-6 py-5 border-b border-stone-100">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-sm shadow-emerald-600/20 text-white font-display font-bold text-lg">
            FA
          </div>
          <div>
            <div className="font-display font-bold text-lg tracking-tight leading-none text-stone-900">
              Fit-A-Man
            </div>
            <div className="text-xs text-stone-500 mt-1">Daily Fitness Coach</div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-stone-900 text-white shadow-sm'
                    : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                }`}
              >
                <Icon className={`w-4.5 h-4.5 ${active ? 'text-emerald-400' : 'text-stone-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Quick Goal Switcher in Sidebar */}
        <div className="p-4 border-t border-stone-100">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 mb-2 px-1">
            Active Goal
          </div>
          <div className="grid grid-cols-3 gap-1 bg-stone-100 p-1 rounded-xl">
            {(['loss', 'maintain', 'gain'] as GoalType[]).map((g) => (
              <button
                key={g}
                onClick={() => onQuickGoalChange(g)}
                className={`py-1.5 px-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  goal === g
                    ? 'bg-white text-stone-900 shadow-sm'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                {GOAL_META[g].short}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-stone-500 mt-2 px-1 leading-snug">
            {goalInfo.description}
          </p>
          <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between gap-2 px-1">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-stone-900 truncate">{userName}</div>
              <div className="text-[11px] text-stone-400 truncate">{userEmail}</div>
            </div>
            <button
              onClick={onLogout}
              title="Sign Out"
              aria-label="Sign Out"
              className="p-2 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen min-w-0 w-full">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 bg-stone-50/90 backdrop-blur-md border-b border-stone-200/70 w-full">
          <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="lg:hidden w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-display font-bold text-sm shrink-0">
                FA
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-stone-900 truncate">
                  Hey, {userName}
                </div>
                <div className="text-xs text-stone-500 truncate">
                  {getFormattedDate()}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => onTabChange('scanner')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors shadow-sm cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Identify Machine</span>
                <span className="sm:hidden">Scan</span>
              </button>
              <button
                onClick={() => onTabChange('profile')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold cursor-pointer ${goalInfo.badge}`}
              >
                {goalInfo.label}
              </button>
              <button
                onClick={onLogout}
                title="Sign Out"
                aria-label="Sign Out"
                className="lg:hidden inline-flex items-center justify-center p-2 rounded-full border border-stone-200 bg-white text-stone-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-6 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-stone-200 pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center justify-between overflow-x-auto no-scrollbar h-16 px-1.5 gap-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`flex flex-col items-center justify-center gap-1 min-w-[58px] flex-1 py-1.5 rounded-xl text-[10px] font-medium transition-colors cursor-pointer shrink-0 ${
                  active
                    ? 'text-emerald-600 bg-emerald-50/70 font-semibold'
                    : 'text-stone-400 hover:text-stone-600'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
