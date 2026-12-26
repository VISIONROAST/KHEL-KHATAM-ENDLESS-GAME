import { LeaderboardEntry, GameStats } from '../types/game';

const LEADERBOARD_STORAGE_KEY = 'khel_khatam_leaderboard_v1';
const PLAYER_NAME_STORAGE_KEY = 'khel_khatam_player_name';

// Default starter champions for an engaging competitive experience
const INITIAL_LEADERBOARD: LeaderboardEntry[] = [
  {
    id: 'lb_default_1',
    name: 'Rohit Sharma',
    score: 1850,
    distance: 1420,
    obstaclesCleared: 78,
    speedTier: 'Fast',
    date: 'Champion',
  },
  {
    id: 'lb_default_2',
    name: 'Priya Patel',
    score: 1420,
    distance: 1100,
    obstaclesCleared: 58,
    speedTier: 'Medium',
    date: 'Pro Runner',
  },
  {
    id: 'lb_default_3',
    name: 'Aman Verma',
    score: 980,
    distance: 820,
    obstaclesCleared: 42,
    speedTier: 'Medium',
    date: 'Speedster',
  },
  {
    id: 'lb_default_4',
    name: 'Sara Ali',
    score: 650,
    distance: 540,
    obstaclesCleared: 28,
    speedTier: 'Easy',
    date: 'Runner',
  },
  {
    id: 'lb_default_5',
    name: 'Vikram Singh',
    score: 420,
    distance: 380,
    obstaclesCleared: 19,
    speedTier: 'Easy',
    date: 'Beginner',
  },
];

export function getLeaderboard(): LeaderboardEntry[] {
  if (typeof window === 'undefined') return INITIAL_LEADERBOARD;
  try {
    const raw = localStorage.getItem(LEADERBOARD_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(INITIAL_LEADERBOARD));
      return INITIAL_LEADERBOARD;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.sort((a, b) => b.score - a.score);
    }
    return INITIAL_LEADERBOARD;
  } catch {
    return INITIAL_LEADERBOARD;
  }
}

export function savePlayerName(name: string): void {
  if (typeof window === 'undefined') return;
  try {
    const clean = name.trim();
    if (clean) {
      localStorage.setItem(PLAYER_NAME_STORAGE_KEY, clean);
    }
  } catch {
    // Ignore storage issues
  }
}

export function getSavedPlayerName(): string {
  if (typeof window === 'undefined') return 'Runner';
  try {
    const saved = localStorage.getItem(PLAYER_NAME_STORAGE_KEY);
    return saved && saved.trim() ? saved.trim() : 'Runner';
  } catch {
    return 'Runner';
  }
}

export function addLeaderboardScore(
  playerName: string,
  stats: GameStats
): { entry: LeaderboardEntry; rank: number; isHighScore: boolean } {
  const currentLeaderboard = getLeaderboard();
  const safeName = playerName.trim() || 'Runner';

  // Mark all past entries as not current
  const cleanedList: LeaderboardEntry[] = currentLeaderboard.map((item) => ({ ...item, isCurrent: false }));

  const now = new Date();
  const dateFormatted = now.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  const newEntry: LeaderboardEntry = {
    id: `run_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    name: safeName,
    score: stats.score,
    distance: stats.distance,
    obstaclesCleared: stats.obstaclesCleared,
    speedTier: stats.speedTier,
    date: dateFormatted,
    isCurrent: true,
  };

  cleanedList.push(newEntry);
  // Sort descending by score
  cleanedList.sort((a, b) => b.score - a.score);

  // Keep top 20
  const trimmed = cleanedList.slice(0, 20);

  // Find 1-based rank of new entry
  const rankIndex = trimmed.findIndex((item) => item.id === newEntry.id);
  const rank = rankIndex !== -1 ? rankIndex + 1 : 21;
  const isHighScore = rank === 1;

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      // Ignore
    }
  }

  return { entry: newEntry, rank, isHighScore };
}

export function resetLeaderboardToDefaults(): LeaderboardEntry[] {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(INITIAL_LEADERBOARD));
    } catch {
      // Ignore
    }
  }
  return INITIAL_LEADERBOARD;
}
