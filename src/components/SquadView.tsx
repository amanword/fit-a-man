import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BellRing,
  Check,
  Copy,
  Droplets,
  Dumbbell,
  Flame,
  Info,
  LogOut,
  MessageCircle,
  Plus,
  Send,
  Share2,
  Sparkles,
  Trophy,
  UserPlus,
  Users,
} from 'lucide-react';
import { Squad, SquadMemberStats } from '../types';
import { GOAL_META } from '../utils/storage';
import { computeMemberScore } from '../utils/squadStorage';

interface SquadViewProps {
  currentUser: SquadMemberStats;
  squads: Squad[];
  activeSquadId: string | null;
  pendingJoinCode?: string | null;
  onSelectSquad: (id: string) => void;
  onCreateSquad: (name: string, challenge: string) => void;
  onJoinSquad: (code: string) => { ok: boolean; error?: string };
  onJoinDemoSquad: () => void;
  onLeaveSquad: (squadId: string) => void;
  onSendMessage: (squadId: string, text: string) => void;
  onShareProgress: (squadId: string) => void;
  onNudgeFriend: (
    squadId: string,
    friend: SquadMemberStats,
    action: 'nudge' | 'cheer'
  ) => void;
}

const QUICK_CHIPS = [
  '🔥 Crushed it today!',
  '💧 Reminder: drink water!',
  '🏋️ Heading to the gym!',
  '🥗 Stay on track!',
];

export const SquadView: React.FC<SquadViewProps> = ({
  currentUser,
  squads,
  activeSquadId,
  pendingJoinCode,
  onSelectSquad,
  onCreateSquad,
  onJoinSquad,
  onJoinDemoSquad,
  onLeaveSquad,
  onSendMessage,
  onShareProgress,
  onNudgeFriend,
}) => {
  const [showCreateJoin, setShowCreateJoin] = useState(false);
  const [newName, setNewName] = useState('');
  const [newChallenge, setNewChallenge] = useState(
    'Hit 80%+ daily calories, water & workout 5 days this week'
  );
  const [joinCode, setJoinCode] = useState(pendingJoinCode ?? '');
  const [joinError, setJoinError] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [mobilePane, setMobilePane] = useState<'dashboard' | 'chat'>('dashboard');

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pendingJoinCode) {
      setJoinCode(pendingJoinCode);
      setShowCreateJoin(true);
    }
  }, [pendingJoinCode]);

  const activeSquad =
    squads.find((s) => s.id === activeSquadId) ?? squads[0] ?? null;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSquad?.messages.length]);

  const rankedMembers = useMemo(() => {
    if (!activeSquad) return [];
    return [...activeSquad.members]
      .map((m) => ({ ...m, score: computeMemberScore(m) }))
      .sort((a, b) => b.score - a.score);
  }, [activeSquad]);

  const squadStats = useMemo(() => {
    if (rankedMembers.length === 0) {
      return { avgScore: 0, totalWorkouts: 0, totalWaterL: '0.0' };
    }
    const avgScore = Math.round(
      rankedMembers.reduce((s, m) => s + m.score, 0) / rankedMembers.length
    );
    const totalWorkouts = rankedMembers.reduce((s, m) => s + m.workoutDone, 0);
    const totalWaterMl = rankedMembers.reduce((s, m) => s + m.waterMl, 0);
    return {
      avgScore,
      totalWorkouts,
      totalWaterL: (totalWaterMl / 1000).toFixed(1),
    };
  }, [rankedMembers]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreateSquad(newName.trim(), newChallenge.trim());
    setNewName('');
    setShowCreateJoin(false);
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    setJoinError(null);
    const res = onJoinSquad(joinCode.trim().toUpperCase());
    if (!res.ok) {
      setJoinError(res.error || 'Could not find a squad with that code.');
    } else {
      setJoinCode('');
      setShowCreateJoin(false);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSquad || !messageText.trim()) return;
    onSendMessage(activeSquad.id, messageText.trim());
    setMessageText('');
  };

  const handleCopyInvite = async () => {
    if (!activeSquad) return;
    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    const inviteText = `Join my Fit-A-Man squad "${activeSquad.name}"! Invite Code: ${activeSquad.code} — ${baseUrl}?join=${activeSquad.code}`;
    try {
      await navigator.clipboard.writeText(inviteText);
      setCopiedInvite(true);
      window.setTimeout(() => setCopiedInvite(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  // Show Create / Join Screen if user has no squads or explicitly toggled it
  if (!activeSquad || showCreateJoin) {
    return (
      <div className="space-y-6 animate-fade-in-up">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-stone-900">
              Fitness Squad (Friends Group)
            </h1>
            <p className="text-sm text-stone-500 mt-1">
              Team up with 2–3 friends to share live dashboards, cheer each other on, and hit your goals faster together.
            </p>
          </div>
          {activeSquad && (
            <button
              type="button"
              onClick={() => setShowCreateJoin(false)}
              className="px-4 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700 cursor-pointer self-start sm:self-auto"
            >
              Back to {activeSquad.name}
            </button>
          )}
        </div>

        {/* Instant 3-Friend Demo Banner */}
        <div className="bg-gradient-to-br from-stone-900 via-stone-800 to-emerald-950 text-white rounded-3xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 bg-emerald-500/20 px-2.5 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" /> Instant Preview
            </div>
            <h2 className="font-display font-bold text-xl sm:text-2xl">
              Try a 3-Friend Accountability Squad right now
            </h2>
            <p className="text-sm text-stone-300 leading-relaxed">
              Join <strong>Morning Iron Crew</strong> with Rohan (Weight Gain) &amp; Priya (Weight Loss) alongside your own live stats to test the group dashboard, leaderboard, nudges, and squad chat.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onJoinDemoSquad();
              setShowCreateJoin(false);
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 text-sm font-bold transition-colors cursor-pointer shrink-0"
          >
            <Users className="w-4 h-4" /> Join 3-Friend Demo Squad
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Create Squad */}
          <form
            onSubmit={handleCreate}
            className="bg-white rounded-3xl border border-stone-200/80 p-6 space-y-4"
          >
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-stone-900">
                Create Your Own Squad
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Start a private group and get an invite code to share with 2–3 friends.
              </p>
            </div>
            <div>
              <label className="text-xs font-semibold text-stone-700 block mb-1">
                Squad Name
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Gym Bros & Sisters"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-stone-700 block mb-1">
                Weekly Group Challenge
              </label>
              <input
                type="text"
                value={newChallenge}
                onChange={(e) => setNewChallenge(e.target.value)}
                placeholder="e.g. 4 gym workouts + 2.5L water daily"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              />
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-stone-900 hover:bg-emerald-600 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Create Squad &amp; Get Code
            </button>
          </form>

          {/* Join Squad */}
          <form
            onSubmit={handleJoin}
            className="bg-white rounded-3xl border border-stone-200/80 p-6 space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="w-11 h-11 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-stone-900">
                  Join a Friend&apos;s Squad
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Have an invite code from a friend? Paste it below to join their group dashboard &amp; chat.
                </p>
              </div>
              <div>
                <label className="text-xs font-semibold text-stone-700 block mb-1">
                  6-Character Invite Code
                </label>
                <input
                  type="text"
                  required
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="e.g. IRON24"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm font-mono uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                />
              </div>
              {joinError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  {joinError}
                </div>
              )}
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <UserPlus className="w-4 h-4" /> Join Squad
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header & Squad Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold">
              <Users className="w-3 h-3" /> {activeSquad.members.length} Members
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-600 text-[11px] font-mono font-semibold">
              Code: {activeSquad.code}
            </span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-stone-900">
            {activeSquad.name}
          </h1>
          <p className="text-sm text-stone-500 mt-0.5">
            Weekly Goal: {activeSquad.weeklyChallenge}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {squads.length > 1 && (
            <select
              value={activeSquad.id}
              onChange={(e) => onSelectSquad(e.target.value)}
              className="px-3 py-2 rounded-xl border border-stone-200 bg-white text-xs font-semibold text-stone-800 cursor-pointer"
            >
              {squads.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.members.length})
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={handleCopyInvite}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            {copiedInvite ? (
              <>
                <Check className="w-3.5 h-3.5" /> Invite Copied!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Copy Invite
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setShowCreateJoin(true)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> New / Join
          </button>
          <button
            type="button"
            onClick={() => onLeaveSquad(activeSquad.id)}
            title="Leave Squad"
            className="p-2 rounded-xl border border-stone-200 bg-white hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-stone-500 cursor-pointer"
            aria-label="Leave squad"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Group Summary Strip */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-gradient-to-br from-stone-900 to-emerald-950 text-white rounded-2xl p-4">
          <div className="text-[11px] text-emerald-300 font-semibold flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" /> Squad Score
          </div>
          <div className="font-display font-bold text-2xl mt-1">
            {squadStats.avgScore}%
          </div>
          <div className="text-[10px] text-stone-400">Today&apos;s group avg</div>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200/80 p-4">
          <div className="text-[11px] text-stone-500 font-semibold flex items-center gap-1">
            <Dumbbell className="w-3.5 h-3.5 text-emerald-600" /> Exercises Done
          </div>
          <div className="font-display font-bold text-2xl text-stone-900 mt-1">
            {squadStats.totalWorkouts}
          </div>
          <div className="text-[10px] text-stone-400">Combined today</div>
        </div>
        <div className="bg-sky-50 rounded-2xl border border-sky-200 p-4">
          <div className="text-[11px] text-sky-700 font-semibold flex items-center gap-1">
            <Droplets className="w-3.5 h-3.5" /> Team Hydration
          </div>
          <div className="font-display font-bold text-2xl text-sky-950 mt-1">
            {squadStats.totalWaterL}L
          </div>
          <div className="text-[10px] text-sky-700/80">Combined today</div>
        </div>
      </div>

      {/* Mobile Pane Toggle */}
      <div className="lg:hidden grid grid-cols-2 gap-1 p-1 rounded-2xl bg-stone-200/70">
        <button
          type="button"
          onClick={() => setMobilePane('dashboard')}
          className={`py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
            mobilePane === 'dashboard'
              ? 'bg-white text-stone-900 shadow-xs'
              : 'text-stone-600'
          }`}
        >
          <Trophy className="w-3.5 h-3.5" /> Group Dashboard
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('chat')}
          className={`py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
            mobilePane === 'chat'
              ? 'bg-white text-stone-900 shadow-xs'
              : 'text-stone-600'
          }`}
        >
          <MessageCircle className="w-3.5 h-3.5" /> Squad Chat ({activeSquad.messages.length})
        </button>
      </div>

      {/* Main Split: Group Dashboard + Squad Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Group Dashboard & Leaderboard */}
        <div
          className={`lg:col-span-7 space-y-4 ${
            mobilePane === 'chat' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="flex items-center justify-between px-1">
            <h2 className="font-display font-bold text-lg text-stone-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" /> Live Group Dashboard
            </h2>
            <span className="text-xs text-stone-400">Ranked by today&apos;s consistency</span>
          </div>

          <div className="space-y-4">
            {rankedMembers.map((member, idx) => {
              const isMe =
                member.email.toLowerCase() === currentUser.email.toLowerCase();
              const calPct = Math.min(
                100,
                Math.round((member.caloriesEaten / Math.max(1, member.caloriesTarget)) * 100)
              );
              const waterPct = Math.min(
                100,
                Math.round((member.waterMl / Math.max(1, member.waterTargetMl)) * 100)
              );
              const workoutPct =
                member.workoutTotal > 0
                  ? Math.min(
                      100,
                      Math.round((member.workoutDone / member.workoutTotal) * 100)
                    )
                  : 0;

              return (
                <div
                  key={member.email}
                  className={`bg-white rounded-3xl border p-5 space-y-4 transition-all ${
                    isMe
                      ? 'border-emerald-300 ring-2 ring-emerald-500/10'
                      : 'border-stone-200/80'
                  }`}
                >
                  {/* Member Header */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative shrink-0">
                        <div
                          className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${member.avatarColor} text-white font-display font-bold text-base flex items-center justify-center`}
                        >
                          {member.name.slice(0, 2).toUpperCase()}
                        </div>
                        <span
                          className={`absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shadow-xs ${
                            idx === 0
                              ? 'bg-amber-400 text-stone-950'
                              : idx === 1
                              ? 'bg-stone-300 text-stone-900'
                              : 'bg-stone-200 text-stone-700'
                          }`}
                        >
                          {idx + 1}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-display font-bold text-base text-stone-900 truncate">
                            {member.name}
                          </span>
                          {isMe && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                              You
                            </span>
                          )}
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                              GOAL_META[member.goal].badge
                            }`}
                          >
                            {GOAL_META[member.goal].short}
                          </span>
                        </div>
                        <div className="text-[11px] text-stone-400 flex items-center gap-2 mt-0.5">
                          <span>🔥 {member.streakDays}d streak</span>
                          <span>•</span>
                          <span>Updated {member.lastUpdated}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-display font-bold text-xl text-stone-900">
                        {member.score}%
                      </div>
                      <div className="text-[10px] text-stone-400">Daily score</div>
                    </div>
                  </div>

                  {/* 3 Progress Metrics */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3 rounded-2xl bg-stone-50 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-stone-600 flex items-center gap-1">
                          <Flame className="w-3 h-3 text-emerald-600" /> Calories
                        </span>
                        <span className="font-bold text-stone-900">{calPct}%</span>
                      </div>
                      <div className="h-1.5 bg-stone-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{ width: `${calPct}%` }}
                        />
                      </div>
                      <div className="text-[10px] text-stone-500">
                        {member.caloriesEaten} / {member.caloriesTarget} kcal • {member.proteinEaten}g P
                      </div>
                    </div>

                    <div className="p-3 rounded-2xl bg-stone-50 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-stone-600 flex items-center gap-1">
                          <Droplets className="w-3 h-3 text-sky-500" /> Water
                        </span>
                        <span className="font-bold text-stone-900">{waterPct}%</span>
                      </div>
                      <div className="h-1.5 bg-stone-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-sky-500 rounded-full"
                          style={{ width: `${waterPct}%` }}
                        />
                      </div>
                      <div className="text-[10px] text-stone-500">
                        {(member.waterMl / 1000).toFixed(2)}L / {(member.waterTargetMl / 1000).toFixed(2)}L
                      </div>
                    </div>

                    <div className="p-3 rounded-2xl bg-stone-50 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-stone-600 flex items-center gap-1">
                          <Dumbbell className="w-3 h-3 text-amber-600" /> Workout
                        </span>
                        <span className="font-bold text-stone-900">
                          {member.workoutDone}/{member.workoutTotal}
                        </span>
                      </div>
                      <div className="h-1.5 bg-stone-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-amber-500 rounded-full"
                          style={{ width: `${workoutPct}%` }}
                        />
                      </div>
                      <div className="text-[10px] text-stone-500">
                        {workoutPct >= 100 ? 'Completed! ✅' : 'In progress'}
                      </div>
                    </div>
                  </div>

                  {/* Quick Cheer / Nudge Buttons for Friends */}
                  {!isMe && (
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onNudgeFriend(activeSquad.id, member, 'cheer')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 hover:text-white border border-emerald-200 text-emerald-800 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Flame className="w-3.5 h-3.5" /> Cheer
                      </button>
                      <button
                        type="button"
                        onClick={() => onNudgeFriend(activeSquad.id, member, 'nudge')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-500 hover:text-white border border-amber-200 text-amber-900 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <BellRing className="w-3.5 h-3.5" /> Nudge
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Squad Chat */}
        <div
          className={`lg:col-span-5 bg-white rounded-3xl border border-stone-200/80 flex flex-col h-[560px] overflow-hidden ${
            mobilePane === 'dashboard' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-bold text-base text-stone-900 flex items-center gap-2">
                <MessageCircle className="w-4.5 h-4.5 text-emerald-600" /> Squad Chat
              </h2>
              <p className="text-[11px] text-stone-400">
                Keep each other accountable every day
              </p>
            </div>
            <button
              type="button"
              onClick={() => onShareProgress(activeSquad.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 hover:text-white border border-emerald-200 text-emerald-800 text-xs font-semibold transition-colors cursor-pointer shrink-0"
              title="Post your live today's stats card into chat"
            >
              <Share2 className="w-3.5 h-3.5" /> Share Stats
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-stone-50/50">
            {activeSquad.messages.map((msg) => {
              if (msg.type === 'system') {
                return (
                  <div key={msg.id} className="text-center">
                    <span className="inline-block px-3 py-1 rounded-full bg-stone-200/70 text-[11px] text-stone-600">
                      {msg.text}
                    </span>
                  </div>
                );
              }

              const isMine =
                msg.senderEmail.toLowerCase() === currentUser.email.toLowerCase();

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                >
                  <div className="text-[10px] text-stone-400 px-1 mb-1">
                    {isMine ? 'You' : msg.senderName} • {msg.timestamp}
                  </div>
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      msg.type === 'nudge'
                        ? 'bg-amber-50 border border-amber-200 text-amber-950 font-medium'
                        : isMine
                        ? 'bg-stone-900 text-white'
                        : 'bg-white border border-stone-200/80 text-stone-800'
                    }`}
                  >
                    <p>{msg.text}</p>
                    {msg.progressSnapshot && (
                      <div
                        className={`mt-2 p-2.5 rounded-xl grid grid-cols-3 gap-2 text-center ${
                          isMine ? 'bg-white/10' : 'bg-stone-50'
                        }`}
                      >
                        <div>
                          <div className="font-bold">
                            {msg.progressSnapshot.caloriesEaten}
                          </div>
                          <div className="text-[10px] opacity-75">
                            / {msg.progressSnapshot.caloriesTarget} kcal
                          </div>
                        </div>
                        <div>
                          <div className="font-bold">
                            {(msg.progressSnapshot.waterMl / 1000).toFixed(1)}L
                          </div>
                          <div className="text-[10px] opacity-75">water</div>
                        </div>
                        <div>
                          <div className="font-bold">
                            {msg.progressSnapshot.workoutDone}/{msg.progressSnapshot.workoutTotal}
                          </div>
                          <div className="text-[10px] opacity-75">gym</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Motivation Chips */}
          <div className="px-3 pt-2.5 pb-1 border-t border-stone-100 flex gap-1.5 overflow-x-auto">
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => onSendMessage(activeSquad.id, chip)}
                className="px-2.5 py-1 rounded-full bg-stone-100 hover:bg-emerald-50 hover:text-emerald-800 text-[11px] font-medium text-stone-600 whitespace-nowrap transition-colors cursor-pointer shrink-0"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Composer */}
          <form onSubmit={handleSend} className="p-3 flex gap-2">
            <input
              type="text"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Message your squad..."
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
            <button
              type="submit"
              className="px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Sync Info Footnote */}
      <div className="p-3.5 rounded-2xl bg-stone-100/80 border border-stone-200/80 flex items-start gap-2.5 text-xs text-stone-600">
        <Info className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        <span>
          <strong>How Squad Sync works right now:</strong> Multiple accounts on this browser/device sync live in real time across tabs using the same invite code. To chat &amp; share live dashboards across separate phones in real time, we can connect a free cloud backend (like Supabase or Firebase) whenever you&apos;re ready.
        </span>
      </div>
    </div>
  );
};
