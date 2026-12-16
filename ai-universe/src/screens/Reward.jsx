import { levelInfo, currentStreak, useProgress } from '../data/progress.js';
import { planetLLM } from '../data/universe.js';

const flame = <svg width="22" height="22" viewBox="0 0 24 24" fill="#FF8BE6" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" /></svg>;

// "Moon explored": shown after the quiz. `result` = { moonId, title, correct, total, gained, xpBefore }.
export default function Reward({ result, nextMoon, onNext, onHome }) {
  const progress = useProgress();
  const before = levelInfo(result.xpBefore);
  const now = levelInfo(progress.xp);
  const levelUp = now.level > before.level;
  const explored = planetLLM.moons.filter((m) => progress.moons[m.id]?.watched).length;
  const total = planetLLM.moons.length;
  const streak = currentStreak(progress);

  return (
    <div className="screen reward">
      <div className="reward__glow" aria-hidden="true" />
      <div className="reward__moon" aria-hidden="true" />
      <p className="reward__eyebrow">MOON EXPLORED</p>
      <h1 className="reward__title">{result.title}</h1>
      <p className="reward__score">Quiz: {result.correct} of {result.total} correct{result.correct === result.total ? '' : ' · get 3 of 3 for +20 XP'}</p>

      <div className="reward__grid">
        <div className="stat-card">
          <strong className="stat-card__big">+{result.gained} XP</strong>
          <span>{result.gained ? `${progress.xp} XP total` : `Already earned · ${progress.xp} XP total`}</span>
        </div>
        <div className="stat-card">
          <strong className="stat-card__big stat-card__big--pink">{flame}{streak} {streak === 1 ? 'day' : 'days'}</strong>
          <span>{streak > 1 ? 'Streak kept alive' : 'Streak started'}</span>
        </div>
      </div>

      <div className="stat-card stat-card--wide">
        <div className="stat-card__row">
          <strong>{levelUp ? `Level up! Level ${now.level} · ${now.levelName}` : `Level ${now.level} · ${now.levelName}`}</strong>
          <span>{now.toNext} XP to level {now.level + 1}</span>
        </div>
        <div className="bar bar--big"><div className="bar__fill" style={{ width: `${now.levelProgress * 100}%` }} /></div>
      </div>

      <div className="stat-card stat-card--wide">
        <div className="stat-card__row">
          <strong>Planet LLM badge</strong>
          <span>{explored} of {total} moons</span>
        </div>
        <div className="moon-dots" aria-hidden="true">
          {planetLLM.moons.map((m) => <span key={m.id} className={progress.moons[m.id]?.watched ? 'is-on' : ''} />)}
        </div>
        <p className="stat-card__note">{explored === total ? 'Badge earned. Planet LLM fully explored.' : `Explore all ${total} moons to earn the Planet LLM badge.`}</p>
      </div>

      <div className="reward__actions">
        {nextMoon && <button className="cta" onClick={onNext}>Next moon: {nextMoon.short ?? nextMoon.name}</button>}
        <button className={nextMoon ? 'cta cta--ghost' : 'cta'} onClick={onHome}>Back to the universe</button>
      </div>
    </div>
  );
}
