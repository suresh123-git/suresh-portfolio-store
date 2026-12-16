const Icon = {
  flame: <svg width="18" height="18" viewBox="0 0 24 24" fill="#FF8BE6" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" /></svg>,
  universe: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="5" /><ellipse cx="12" cy="12" rx="10" ry="4" /></svg>,
  saved: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4z" /></svg>,
  badges: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z" /></svg>,
  me: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>,
};

export function TopBar({ player }) {
  return (
    <header className="top">
      <div className="top__row">
        <div className="pill pill--level">
          <span className="level-badge" aria-hidden="true">{player.level}</span>
          <div className="level-text">
            <span>Level {player.level} · {player.levelName}</span>
            <div className="bar" role="progressbar" aria-label="Progress to next level" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(player.levelProgress * 100)}>
              <div className="bar__fill" style={{ width: `${player.levelProgress * 100}%` }} />
            </div>
          </div>
        </div>
        <span className="pill" aria-label={`${player.streak} day streak`}>{Icon.flame}{player.streak}</span>
        <span className="pill">{player.xp} XP</span>
      </div>
      <h1 className="title">Explore the<br />AI universe</h1>
    </header>
  );
}

export function MoonCard({ moon, total, explored, available, onLand }) {
  const status = moon.status === 'explored' ? 'Explored' : moon.status === 'next' ? 'Next moon' : 'Locked';
  // Week 2: only the Attention pilot exists, so it can be opened even while locked.
  const label = !available ? 'Coming soon'
    : moon.status === 'explored' ? 'Watch again'
    : moon.status === 'locked' ? 'Watch the pilot'
    : 'Land here';
  return (
    <section className="card" aria-live="polite">
      <div className="card__meta">
        <span className="card__eyebrow">PLANET LLM · {explored} OF {total} MOONS</span>
        <span className="chip">{moon.status === 'explored' ? 'Done' : '+50 XP'}</span>
      </div>
      <p className="card__title">{status}: {moon.name}</p>
      <p className="card__body">{moon.blurb} {moon.length} in 3D, then a 3-question quiz.</p>
      <button className="cta" disabled={!available} onClick={onLand}>{label}</button>
    </section>
  );
}

export function BottomNav() {
  return (
    <nav className="nav" aria-label="Main">
      <a href="#" className="nav__item is-active" aria-current="page">{Icon.universe}Universe</a>
      <a href="#" className="nav__item">{Icon.saved}Saved</a>
      <a href="#" className="nav__item">{Icon.badges}Badges</a>
      <a href="#" className="nav__item">{Icon.me}Me</a>
    </nav>
  );
}
