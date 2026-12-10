import { useEffect, useState } from 'react';
import { loadJson, saveJson } from './storage';

/*
 * rewardSystem.js — Scientific Mastery, Streak & Goal-Gradient Reward Engine
 *
 * Designed around three evidence-backed psychological loops kept strictly
 * orthogonal to ability calibration (`abilityElo.js` remains binary win/loss):
 *
 *  1. Self-Determination Theory (Competence): 3-Star Mastery grading (1★ Clear,
 *     2★ Skilled, 3★ Master) + farm-proof star delta upgrades (replaying a 1★
 *     tile to earn 3★ grants +2 stars toward the Star Chest & +8 bonus points).
 *  2. Hull's Goal-Gradient Hypothesis: A compact 12-star Golden Star Chest bar
 *     gives visible forward motion on every win (~4 three-star clears per chest)
 *     and accelerates anticipation as it nears 12/12.
 *  3. Operant Conditioning & Momentum: Win-streak counter (`🔥 ×N`) awards
 *     capped streak bonus points and resets on a level loss (never on quit),
 *     plus non-punitive near-miss encouragement on close failures.
 */

export const REWARD_STORAGE_KEY = 'mm_rewards_v1';
export const CHEST_TARGET = 12;
const REWARD_EVENT = 'mm-rewards-change';

const CHEST_REWARD_TABLE = [45, 60, 65, 75, 100];

const DEFAULT_STATE = {
  stars: {}, // { [key]: 1 | 2 | 3 } where key is `${gameKey}:${tier}:${level}`
  chestStars: 0,
  totalStars: 0,
  chestsOpened: 0,
  winStreak: 0,
  bestStreak: 0,
  dailyStreak: 0,
  lastPlayDay: null,
};

function todayIso() {
  try {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  } catch {
    return null;
  }
}

function dayDiff(fromIso, toIso) {
  if (!fromIso || !toIso) return null;
  const a = Date.parse(`${fromIso}T00:00:00Z`);
  const b = Date.parse(`${toIso}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  return Math.round((b - a) / 86400000);
}

export function loadRewardState() {
  const raw = loadJson(REWARD_STORAGE_KEY, null);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...DEFAULT_STATE, stars: {} };
  }
  return {
    ...DEFAULT_STATE,
    ...raw,
    stars: raw.stars && typeof raw.stars === 'object' ? { ...raw.stars } : {},
  };
}

function saveRewardState(next) {
  saveJson(REWARD_STORAGE_KEY, next);
  if (typeof window !== 'undefined') {
    try {
      window.dispatchEvent(new CustomEvent(REWARD_EVENT, { detail: next }));
    } catch {
      /* ignore */
    }
  }
}

function bumpDailyActivity(state) {
  const today = todayIso();
  if (!today) return state;
  if (state.lastPlayDay === today) return state;
  const diff = dayDiff(state.lastPlayDay, today);
  const dailyStreak = diff === 1 ? (state.dailyStreak || 0) + 1 : 1;
  return { ...state, dailyStreak, lastPlayDay: today };
}

export function levelStarKey(gameKey, tier = 'lad', level = 1) {
  return `${gameKey || 'game'}:${tier || 'lad'}:${level}`;
}

export function getSavedLevelStars(gameKey, tier = 'lad', level = 1) {
  const st = loadRewardState();
  return st.stars[levelStarKey(gameKey, tier, level)] || 0;
}

/**
 * Compute 0–3 stars & near-miss status from any ModeShell / game result payload.
 */
export function computeLevelStars(res = {}) {
  if (!res || !res.won) {
    const acc = res?.summary?.accuracyPct;
    const hasCorrect = res?.correct != null;
    const hasErrors = res?.errors != null;
    const correct = hasCorrect ? Number(res.correct) : NaN;
    const errors = hasErrors ? Number(res.errors) : NaN;
    let ratio = null;
    if (Number.isFinite(acc)) ratio = acc / 100;
    else if (Number.isFinite(correct) && Number.isFinite(errors) && correct + errors > 0) {
      ratio = correct / (correct + errors);
    }
    return { stars: 0, nearMiss: ratio != null ? ratio >= 0.65 : false };
  }

  const explicit = res.stars != null || res.summary?.stars != null ? Number(res.stars ?? res.summary?.stars) : NaN;
  if (Number.isFinite(explicit) && explicit >= 1 && explicit <= 3) {
    return { stars: Math.round(explicit), nearMiss: false };
  }

  let quality = null;
  if (res.summary && typeof res.summary === 'object' && Number.isFinite(res.summary.accuracyPct)) {
    quality = res.summary.accuracyPct / 100;
  } else {
    const rawCorrect = res.correct ?? res.summary?.correct;
    const rawErrors = res.errors ?? res.summary?.errors;
    const correct = rawCorrect != null ? Number(rawCorrect) : NaN;
    const errors = rawErrors != null ? Number(rawErrors) : NaN;
    if (Number.isFinite(correct) && Number.isFinite(errors) && correct + errors > 0) {
      quality = correct / (correct + errors);
    } else if (Number.isFinite(errors)) {
      return { stars: errors === 0 ? 3 : errors <= 2 ? 2 : 1, nearMiss: false };
    }
  }

  if (quality == null) {
    // Games reporting only { won: true, score } earn 2★ baseline, 3★ if errors === 0
    return { stars: res.errors === 0 ? 3 : 2, nearMiss: false };
  }

  if (quality >= 0.92) return { stars: 3, nearMiss: false };
  if (quality >= 0.76) return { stars: 2, nearMiss: false };
  return { stars: 1, nearMiss: false };
}

/**
 * Streak bonus points table (capped to prevent runaway inflation).
 */
export function streakBonusFor(winStreak) {
  if (winStreak >= 5) return 10;
  if (winStreak >= 3) return 6;
  if (winStreak >= 2) return 3;
  return 0;
}

/**
 * Record a training level win or loss into `mm_rewards_v1`.
 * Returns a full reward summary for UI celebration + extra bonus points to award via `awardPoints`.
 */
export function recordLevelReward({
  gameKey,
  tier = 'lad',
  level = 1,
  res = {},
  baseClaimedPoints = 0,
}) {
  let state = bumpDailyActivity(loadRewardState());
  const { stars, nearMiss } = computeLevelStars(res);

  if (!res?.won) {
    state = { ...state, winStreak: 0 };
    saveRewardState(state);
    return {
      won: false,
      stars: 0,
      prevStars: getSavedLevelStars(gameKey, tier, level),
      newStars: 0,
      nearMiss,
      basePoints: 0,
      starBonus: 0,
      streakBonus: 0,
      extraBonusPoints: 0,
      totalPoints: 0,
      winStreak: 0,
      chestStars: state.chestStars,
      chestTarget: CHEST_TARGET,
      chestReady: state.chestStars >= CHEST_TARGET,
    };
  }

  const key = levelStarKey(gameKey, tier, level);
  const prevStars = state.stars[key] || 0;
  const bestStars = Math.max(prevStars, stars);
  const newStars = Math.max(0, bestStars - prevStars);

  const earnedProgress = newStars > 0 || baseClaimedPoints > 0;
  const winStreak = earnedProgress ? (state.winStreak || 0) + 1 : (state.winStreak || 0);
  const bestStreak = Math.max(state.bestStreak || 0, winStreak);
  const starBonus = newStars * 4;
  // Award streak bonus when earning new progress (first clear or star upgrade)
  const streakBonus = earnedProgress ? streakBonusFor(winStreak) : 0;
  const extraBonusPoints = starBonus + streakBonus;
  const totalPoints = (Number(baseClaimedPoints) || 0) + extraBonusPoints;

  const nextState = {
    ...state,
    stars: { ...state.stars, [key]: bestStars },
    chestStars: (state.chestStars || 0) + newStars,
    totalStars: (state.totalStars || 0) + newStars,
    winStreak,
    bestStreak,
  };
  saveRewardState(nextState);

  return {
    won: true,
    stars,
    bestStars,
    prevStars,
    newStars,
    nearMiss: false,
    basePoints: Number(baseClaimedPoints) || 0,
    starBonus,
    streakBonus,
    extraBonusPoints,
    totalPoints,
    winStreak,
    bestStreak,
    chestStars: nextState.chestStars,
    chestTarget: CHEST_TARGET,
    chestReady: nextState.chestStars >= CHEST_TARGET,
  };
}

/**
 * Record a solved solo puzzle win and return 1-3★ + chest/streak breakdown.
 * Time par scales sensibly with grid size (e.g. 3x3 ~ 25s, 4x4 ~ 55s, 5x5 ~ 105s, 6x6 ~ 170s).
 */
export function recordPuzzleReward({
  puzzleId,
  size = 4,
  elapsed = 60,
  moves = null,
  basePoints = 10,
}) {
  let state = bumpDailyActivity(loadRewardState());
  const sz = Number(size) || 4;
  const fastPar = Math.max(20, sz * sz * 3.5);
  const midPar = fastPar * 2.1;
  const t = Number(elapsed);
  let stars = 2;
  if (Number.isFinite(t) && t > 0) {
    stars = t <= fastPar ? 3 : t <= midPar ? 2 : 1;
  } else if (moves != null && Number.isFinite(Number(moves))) {
    stars = Number(moves) <= sz * sz * 2 ? 3 : 2;
  }

  const key = `puzzle:${puzzleId || 'puzzle'}:${sz}`;
  const prevStars = state.stars[key] || 0;
  const bestStars = Math.max(prevStars, stars);
  const newStars = Math.max(0, bestStars - prevStars);

  // Puzzles always award chest stars on first solve of a size; replays grant at least +1 star if not 3★ yet,
  // and +1 momentum star if already 3★ (capped softly) so solving fresh puzzles always feels rewarding!
  const chestGain = newStars > 0 ? newStars : 1;
  const winStreak = (state.winStreak || 0) + 1;
  const bestStreak = Math.max(state.bestStreak || 0, winStreak);
  const starBonus = stars === 3 ? 6 : stars === 2 ? 3 : 0;
  const streakBonus = streakBonusFor(winStreak);
  const extraBonusPoints = starBonus + streakBonus;

  const nextState = {
    ...state,
    stars: { ...state.stars, [key]: bestStars },
    chestStars: (state.chestStars || 0) + chestGain,
    totalStars: (state.totalStars || 0) + newStars,
    winStreak,
    bestStreak,
  };
  saveRewardState(nextState);

  return {
    won: true,
    stars,
    bestStars,
    prevStars,
    newStars: chestGain,
    basePoints: Number(basePoints) || 0,
    starBonus,
    streakBonus,
    extraBonusPoints,
    totalPoints: (Number(basePoints) || 0) + extraBonusPoints,
    winStreak,
    chestStars: nextState.chestStars,
    chestTarget: CHEST_TARGET,
    chestReady: nextState.chestStars >= CHEST_TARGET,
  };
}

/**
 * Open a ready Golden Star Chest (requires chestStars >= CHEST_TARGET).
 */
export function claimStarChest() {
  const state = loadRewardState();
  if ((state.chestStars || 0) < CHEST_TARGET) return null;
  const chestsOpened = (state.chestsOpened || 0) + 1;
  // Deterministic-feeling variable schedule tuned to reward players generously without RNG bugs
  const bonusPoints = CHEST_REWARD_TABLE[(chestsOpened - 1) % CHEST_REWARD_TABLE.length];
  const remainingStars = Math.max(0, (state.chestStars || 0) - CHEST_TARGET);

  const nextState = {
    ...state,
    chestStars: remainingStars,
    chestsOpened,
  };
  saveRewardState(nextState);

  return {
    bonusPoints,
    chestsOpened,
    remainingStars,
    chestReady: remainingStars >= CHEST_TARGET,
  };
}

/**
 * React hook subscribing to live `mm_rewards_v1` changes across components.
 */
export function useRewardState() {
  const [state, setState] = useState(() => loadRewardState());

  useEffect(() => {
    const sync = () => setState(loadRewardState());
    window.addEventListener(REWARD_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(REWARD_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return state;
}
