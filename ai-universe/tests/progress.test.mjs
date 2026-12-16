// Saved progress rules: streak days, levels and when XP is earned. Run with: npm test
const store = {}; globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
const P = await import('../src/data/progress.js');
const ok = (c, m) => { console.log(c ? 'PASS' : 'FAIL', m); if (!c) process.exitCode = 1; };
const today = P.dayKey(); const d = new Date(); d.setDate(d.getDate() - 1); const yest = P.dayKey(d); d.setDate(d.getDate() - 2); const old = P.dayKey(d);
P._setProgress({ streak: { count: 4, lastDay: yest } });
ok(P.currentStreak() === 4, 'yesterday keeps streak visible');
P.recordWatched('a'); ok(P.getProgress().streak.count === 5, 'activity today after yesterday -> 5');
P.recordQuiz('a', 3, 3); ok(P.getProgress().streak.count === 5, 'second activity same day stays 5');
P._setProgress({ streak: { count: 9, lastDay: old } });
ok(P.currentStreak() === 0, 'gap of 3 days shows 0');
P.recordWatched('b'); ok(P.getProgress().streak.count === 1, 'activity after gap restarts at 1');
P._setProgress({ xp: 180 });
ok(P.recordWatched('c') === 30 && P.levelInfo(P.getProgress().xp).level === 2, '180+30 -> level 2');
ok(P.recordWatched('c') === 0, 'replay earns 0');
ok(P.recordQuiz('c', 2, 3) === 0 && P.recordQuiz('c', 3, 3) === 20 && P.recordQuiz('c', 3, 3) === 0, 'quiz XP only on first 3/3');
ok(P.dayKey(new Date(2026, 0, 31)) < P.dayKey(new Date(2026, 1, 1)), 'day keys sort');
