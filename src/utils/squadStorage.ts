import { Squad, SquadMemberStats, SquadMessage } from '../types';
import { getCurrentTimeLabel, loadFromStorage, saveToStorage, uid } from './storage';

export const SQUADS_STORAGE_KEY = 'fitaman_squads_v1';

const AVATAR_COLORS = [
  'from-emerald-500 to-teal-600',
  'from-sky-500 to-indigo-600',
  'from-amber-500 to-orange-600',
  'from-rose-500 to-pink-600',
  'from-violet-500 to-purple-600',
];

export function pickAvatarColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % AVATAR_COLORS.length;
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function computeMemberScore(m: SquadMemberStats): number {
  const calPct = Math.min(1, m.caloriesEaten / Math.max(1, m.caloriesTarget));
  const waterPct = Math.min(1, m.waterMl / Math.max(1, m.waterTargetMl));
  const workoutPct =
    m.workoutTotal > 0 ? Math.min(1, m.workoutDone / m.workoutTotal) : 0;
  return Math.round((calPct * 0.4 + waterPct * 0.3 + workoutPct * 0.3) * 100);
}

export function loadSquads(): Squad[] {
  return loadFromStorage<Squad[]>(SQUADS_STORAGE_KEY, []);
}

export function saveSquads(squads: Squad[]): void {
  saveToStorage(SQUADS_STORAGE_KEY, squads);
}

export function createDemoSquad(currentUser: SquadMemberStats): Squad {
  const now = getCurrentTimeLabel();
  const friend1: SquadMemberStats = {
    email: 'rohan@fitaman.demo',
    name: 'Rohan',
    goal: 'gain',
    avatarColor: 'from-amber-500 to-orange-600',
    caloriesEaten: 2150,
    caloriesTarget: 2750,
    proteinEaten: 128,
    proteinTarget: 155,
    waterMl: 2250,
    waterTargetMl: 3000,
    workoutDone: 4,
    workoutTotal: 5,
    streakDays: 6,
    lastUpdated: '18 min ago',
    isBot: true,
  };

  const friend2: SquadMemberStats = {
    email: 'priya@fitaman.demo',
    name: 'Priya',
    goal: 'loss',
    avatarColor: 'from-sky-500 to-indigo-600',
    caloriesEaten: 1320,
    caloriesTarget: 1700,
    proteinEaten: 96,
    proteinTarget: 120,
    waterMl: 2500,
    waterTargetMl: 2500,
    workoutDone: 5,
    workoutTotal: 5,
    streakDays: 9,
    lastUpdated: '7 min ago',
    isBot: true,
  };

  const messages: SquadMessage[] = [
    {
      id: uid('msg'),
      senderEmail: 'system',
      senderName: 'Fit-A-Man',
      text: `${currentUser.name} joined the Morning Iron Crew!`,
      timestamp: now,
      type: 'system',
    },
    {
      id: uid('msg'),
      senderEmail: friend2.email,
      senderName: friend2.name,
      text: 'Just finished my full-body + incline walk and hit 2.5L water! Who else is hitting the gym today?',
      timestamp: '09:42 AM',
      type: 'text',
    },
    {
      id: uid('msg'),
      senderEmail: friend1.email,
      senderName: friend1.name,
      text: 'Crushed Push Day (4/5 done), grabbing a peanut butter power oats bowl next. Let’s keep the streak alive!',
      timestamp: '11:15 AM',
      type: 'text',
    },
  ];

  return {
    id: uid('squad'),
    code: 'IRON24',
    name: 'Morning Iron Crew',
    weeklyChallenge: 'Hit 80%+ calories, water & workout 5 days this week',
    createdAt: new Date().toISOString(),
    members: [currentUser, friend1, friend2],
    messages,
  };
}

export function createNewSquad(
  name: string,
  weeklyChallenge: string,
  creator: SquadMemberStats
): Squad {
  const code = generateInviteCode();
  return {
    id: uid('squad'),
    code,
    name: name.trim(),
    weeklyChallenge:
      weeklyChallenge.trim() || 'Hit daily calorie, water, and workout goals together',
    createdAt: new Date().toISOString(),
    members: [creator],
    messages: [
      {
        id: uid('msg'),
        senderEmail: 'system',
        senderName: 'Fit-A-Man',
        text: `${creator.name} created "${name.trim()}". Share invite code ${code} with 1–2 friends to join!`,
        timestamp: getCurrentTimeLabel(),
        type: 'system',
      },
    ],
  };
}

export function getSquadReplyForBot(
  _botName: string,
  userName: string,
  action: 'nudge' | 'cheer'
): string {
  if (action === 'cheer') {
    return `Thanks ${userName}! Let's both hit 100% today!`;
  }
  return `Haha got it ${userName}, heading to finish my remaining target now — don't skip yours either!`;
}
