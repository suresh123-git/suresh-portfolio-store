import { useSyncExternalStore } from 'react';

// Saved progress: XP, explored moons, quiz results and the daily streak.
// Kept in localStorage, which the Android WebView keeps on the phone between launches
// (cleared only if the user clears the app's data). Nothing leaves the device.

const KEY = 'ai-universe.progress.v1';
export const XP_WATCH = 30; // first time an explainer is watched to the end
export const XP_QUIZ = 20; // first time its quiz is answered 3 of 3
export const XP_PER_LEVEL = 200;
const LEVEL_NAMES = ['Newcomer', 'Stargazer', 'Explorer', 'Navigator', 'Voyager', 'Pathfinder', 'Pioneer', 'Cosmonaut'];

const empty = () => ({ xp: 0, moons: {}, streak: { count: 0, lastDay: null } });

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const data = JSON.parse(raw);
    return { ...empty(), ...data, streak: { ...empty().streak, ...data.streak } };
  } catch {
    return empty();
  }
}

let state = load();
const listeners = new Set();

function save(next) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked: keep going in memory */ }
  listeners.forEach((l) => l());
}

// Local calendar day as YYYY-MM-DD, so the streak follows the phone's clock and time zone.
export function dayKey(date = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}
function daysBetween(a, b) {
  const [ay, am, ad] = a.split('-').map(Number);
  const [by, bm, bd] = b.split('-').map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86400000);
}

// The streak shown today: still alive if the last activity was today or yesterday.
export function currentStreak(s = state, today = dayKey()) {
  if (!s.streak.lastDay) return 0;
  return daysBetween(s.streak.lastDay, today) <= 1 ? s.streak.count : 0;
}

function bumpStreak(streak, today) {
  if (streak.lastDay === today) return streak;
  const gap = streak.lastDay ? daysBetween(streak.lastDay, today) : Infinity;
  return { count: gap === 1 ? streak.count + 1 : 1, lastDay: today };
}

export function levelInfo(xp) {
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  return {
    level,
    levelName: LEVEL_NAMES[Math.min(level, LEVEL_NAMES.length) - 1],
    levelProgress: (xp % XP_PER_LEVEL) / XP_PER_LEVEL,
    toNext: XP_PER_LEVEL - (xp % XP_PER_LEVEL),
  };
}

// An explainer was watched to the end. Returns the XP it earned (0 on a replay).
export function recordWatched(moonId) {
  const moon = state.moons[moonId] ?? {};
  const first = !moon.watched;
  const gained = first ? XP_WATCH : 0;
  save({
    ...state,
    xp: state.xp + gained,
    moons: { ...state.moons, [moonId]: { ...moon, watched: true, watchedOn: moon.watchedOn ?? dayKey() } },
    streak: bumpStreak(state.streak, dayKey()),
  });
  return gained;
}

// A quiz was finished. Returns the XP it earned: only for the first 3 of 3.
export function recordQuiz(moonId, correct, total) {
  const moon = state.moons[moonId] ?? {};
  const full = correct === total;
  const gained = full && !moon.quizAced ? XP_QUIZ : 0;
  save({
    ...state,
    xp: state.xp + gained,
    moons: {
      ...state.moons,
      [moonId]: { ...moon, quizBest: Math.max(moon.quizBest ?? 0, correct), quizAced: moon.quizAced || full },
    },
    streak: bumpStreak(state.streak, dayKey()),
  });
  return gained;
}

export function resetProgress() {
  save(empty());
}

function subscribe(l) {
  listeners.add(l);
  return () => listeners.delete(l);
}
export function useProgress() {
  return useSyncExternalStore(subscribe, () => state);
}
export function getProgress() {
  return state;
}

// For tests: start from a given state.
export function _setProgress(next) {
  save({ ...empty(), ...next });
}
