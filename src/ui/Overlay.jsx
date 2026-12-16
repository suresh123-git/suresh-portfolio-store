import { useEffect, useRef, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { build, profile, stops } from '../data'
import { motion } from '../scene/motion'

export function TopBar({ theme, onTheme }) {
  return (
    <header className="top">
      <a className="brand" href="#" aria-label="Suresh's Server Floor">
        <span className="logo">LS</span>
        <span className="brand-text">
          <b>Suresh's Server Floor</b>
          <small>a 3D walk-through portfolio</small>
        </span>
      </a>
      <nav className="top-links" aria-label="Links">
        <a className="pill ghost" href={profile.portfolio} target="_blank" rel="noreferrer">
          Classic<span className="short-hide">site</span> ↗
        </a>
        <a className="pill ghost" href={profile.metro} target="_blank" rel="noreferrer" title="The same career as a 3D metro city">
          Metro<span className="short-hide">city</span> ↗
        </a>
        <a className="pill" href={profile.resume} download={profile.resumeFile} target="_blank" rel="noreferrer">
          <span className="short-hide-r">Resume</span><span className="short-show">CV</span> ↓
        </a>
        {onTheme && (
          <button
            className="pill theme-btn"
            onClick={onTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            <span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
          </button>
        )}
      </nav>
    </header>
  )
}

function CopyEmail({ onEmail }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      className="pay"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(profile.email)
          setCopied(true)
          setTimeout(() => setCopied(false), 1800)
        } catch {
          onEmail()
        }
      }}
    >
      <span className="pay-ic">@</span>
      <span>
        <b>{copied ? 'Copied!' : 'Email'}</b>
        <small>{profile.email}</small>
      </span>
    </button>
  )
}

function Checkout({ onEmail }) {
  return (
    <div className="checkout">
      <div className="receipt">
        <p style={{ '--i': 0 }}>
          <span>Backend engineering</span>
          <b>4+ yrs</b>
        </p>
        <p style={{ '--i': 1 }}>
          <span>Agentic AI (LangGraph, MCP, RAG)</span>
          <b>✓</b>
        </p>
        <p style={{ '--i': 2 }}>
          <span>Google Build with AI</span>
          <b>2nd</b>
        </p>
        <p style={{ '--i': 3 }}>
          <span>Delivery fee</span>
          <b>₹0</b>
        </p>
        <p className="total" style={{ '--i': 4 }}>
          <span>Total</span>
          <b>1 great hire</b>
        </p>
        <span className="stamp" aria-hidden="true">
          Ready to join
        </span>
      </div>
      <p className="pay-title">Pay with</p>
      <div className="pays">
        <CopyEmail onEmail={onEmail} />
        <a className="pay" href={profile.linkedin} target="_blank" rel="noreferrer">
          <span className="pay-ic">in</span>
          <span>
            <b>LinkedIn</b>
            <small>in/lingalasuresh</small>
          </span>
        </a>
        <a className="pay" href={profile.resume} download={profile.resumeFile} target="_blank" rel="noreferrer">
          <span className="pay-ic">↓</span>
          <span>
            <b>Resume</b>
            <small>PDF</small>
          </span>
        </a>
        <a className="pay" href={profile.github} target="_blank" rel="noreferrer">
          <span className="pay-ic">gh</span>
          <span>
            <b>GitHub</b>
            <small>suresh123-git</small>
          </span>
        </a>
      </div>
    </div>
  )
}

function Install({ code }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="install">
      <div className="install-bar">
        <span>Install in Claude Code</span>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code)
              setCopied(true)
              setTimeout(() => setCopied(false), 1800)
            } catch {
              setCopied(false)
            }
          }}
        >
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  )
}

export function Panel({ stop, onItem, onPhoto, onEmail }) {
  const [open, setOpen] = useState(() => window.innerWidth > 720)
  const body = useRef()
  useEffect(() => {
    if (body.current) body.current.scrollTop = 0
  }, [stop.id])

  return (
    <aside className={`panel t-${stop.color}${open ? '' : ' closed'}`} aria-live="polite">
      <button type="button" className="panel-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span className="no">{stop.no}</span>
        <span className="panel-head">
          <small>{stop.kicker}</small>
          <b>{stop.title}</b>
        </span>
        <span className="chev" aria-hidden="true">
          {open ? '–' : '+'}
        </span>
      </button>
      <div className="panel-body" ref={body} hidden={!open} key={stop.id}>
        <p className="role">{stop.role}</p>
        <p className="summary">{stop.summary}</p>
        {stop.reviews && (
          <ul className="reviews">
            {stop.items.map((it) => (
              <li key={it.tag}>
                <button type="button" onClick={() => onItem(it)}>
                  <span className="stars" aria-label="5 out of 5">★★★★★</span>
                  <span className="theme">{it.price}</span>
                  <span className="q">“{it.text.split('. ')[0].replace(/\.$/, '')}.”</span>
                  <b>{it.tag}</b>
                  <small>{it.role}</small>
                </button>
              </li>
            ))}
          </ul>
        )}
        {!stop.reviews && stop.items.length > 0 && (
          <ul className="picks">
            {stop.items.map((it) => (
              <li key={it.tag}>
                <button type="button" onClick={() => onItem(it)}>
                  <span>{it.tag}</span>
                  <b>{it.price}</b>
                </button>
              </li>
            ))}
          </ul>
        )}
        {stop.photos && (
          <div className="thumbs">
            {stop.photos.map((p) => (
              <button type="button" key={p.src} onClick={() => onPhoto(p)} aria-label={`Open photo: ${p.caption}`}>
                <img src={p.src} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        )}
        {stop.install && <Install code={stop.install} />}
        {stop.link && (
          <a className="pill" href={stop.link.href} target="_blank" rel="noreferrer">
            {stop.link.label} ↗
          </a>
        )}
        {stop.checkout && <Checkout onEmail={onEmail} />}
        {stop.id === 'entrance' && (
          <details className="build">
            <summary>{build.title}</summary>
            <dl>
              {build.lines.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <a href={build.repo} target="_blank" rel="noreferrer">
              Source on GitHub ↗
            </a>
          </details>
        )}
      </div>
    </aside>
  )
}

export function AisleNav({ active, onGo, auto, onAuto }) {
  const list = useRef()
  const btns = useRef([])
  const [pill, setPill] = useState(null)
  useEffect(() => {
    const place = () => {
      const b = btns.current[active]
      if (!b) return
      // Measure the <li>: the button's own offsetLeft is relative to its (positioned) <li>.
      const li = b.parentElement
      setPill({ left: li.offsetLeft, width: li.offsetWidth, color: stops[active].color })
      b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
    }
    place()
    // Web fonts change button widths after first paint, so measure again once they load.
    document.fonts?.ready.then(place)
    const ro = new ResizeObserver(place)
    if (list.current) ro.observe(list.current)
    window.addEventListener('resize', place)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', place)
    }
  }, [active])
  return (
    <nav className="nav" aria-label="Aisles">
      <button
        type="button"
        className={`auto${auto ? ' on' : ''}`}
        onClick={onAuto}
        aria-pressed={auto}
        aria-label={auto ? 'Stop auto walk' : 'Auto walk through every aisle'}
        title={auto ? 'Stop auto walk' : 'Auto walk: 2 s at each aisle'}
      >
        <span className="auto-ic" aria-hidden="true" />
        <span className="auto-l">{auto ? 'Stop' : 'Auto walk'}</span>
      </button>
      <button type="button" className="arrow" onClick={() => onGo(active - 1)} disabled={active === 0} aria-label="Previous aisle">
        ↑
      </button>
      <ol ref={list}>
        {pill && <li className={`pill-bg t-${pill.color}`} aria-hidden="true" style={{ transform: `translateX(${pill.left}px)`, width: pill.width }} />}
        {stops.map((s, i) => (
          <li key={s.id}>
            <button
              type="button"
              ref={(el) => (btns.current[i] = el)}
              className={`t-${s.color}${i === active ? ' on' : ''}`}
              onClick={() => onGo(i)}
              aria-current={i === active ? 'step' : undefined}
            >
              <span className="n">{s.no}</span>
              <span className="l">{s.label}</span>
            </button>
          </li>
        ))}
      </ol>
      <button type="button" className="arrow" onClick={() => onGo(active + 1)} disabled={active === stops.length - 1} aria-label="Next aisle">
        ↓
      </button>
    </nav>
  )
}

// Two round buttons at the screen edges that turn your head toward the left or right shelf.
// The pressed look follows `motion.look` every frame, so drags and keys light them up too.
export function LookButtons({ onTurn }) {
  const box = useRef()
  useEffect(() => {
    let raf
    let last = null
    const tick = () => {
      const side = Math.round(motion.look / motion.lookMax)
      if (side !== last && box.current) {
        last = side
        box.current.dataset.side = side
      }
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [])
  return (
    <div className="look" ref={box}>
      <button className="look-l" onClick={() => onTurn(1)} aria-label="Look at the left shelf">
        <span aria-hidden="true">‹</span>
      </button>
      <button className="look-r" onClick={() => onTurn(-1)} aria-label="Look at the right shelf">
        <span aria-hidden="true">›</span>
      </button>
    </div>
  )
}

// A metro-style route line on the right edge. The marker follows the camera every frame.
export function RouteMap({ onGo }) {
  const marker = useRef()
  useEffect(() => {
    let raf
    const last = stops.length - 1
    const tick = () => {
      if (marker.current) marker.current.style.top = `${(Math.min(Math.max(motion.p, 0), last) / last) * 100}%`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])
  return (
    <div className="route" aria-hidden="true">
      <div className="route-line">
        {stops.map((s, i) => (
          <button
            type="button"
            tabIndex={-1}
            key={s.id}
            className={`route-stop t-${s.color}`}
            style={{ top: `${(i / (stops.length - 1)) * 100}%` }}
            onClick={() => onGo(i)}
            title={s.label}
          >
            <span>{s.label}</span>
          </button>
        ))}
        <span className="route-cart" ref={marker}>
          🛒
        </span>
      </div>
    </div>
  )
}

function Modal({ onClose, label, children, className = '' }) {
  const ref = useRef()
  useEffect(() => {
    const prev = document.activeElement
    ref.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (prev instanceof HTMLElement) prev.focus()
    }
  }, [onClose])
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={label} onClick={onClose}>
      <div className={`modal-card ${className}`} ref={ref} tabIndex={-1} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="close" onClick={onClose} aria-label="Close">
          ×
        </button>
        {children}
      </div>
    </div>
  )
}

const MAIL_SUBJECT = 'Hello from your Server Floor'
const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(MAIL_SUBJECT)}`
const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}&su=${encodeURIComponent(MAIL_SUBJECT)}`
const outlook = `https://outlook.office.com/mail/deeplink/compose?to=${encodeURIComponent(profile.email)}&subject=${encodeURIComponent(MAIL_SUBJECT)}`

// Phones always have a mail app, so tapping Email goes straight there. On a computer a
// mailto: link does nothing (Chrome shows it as cancelled) unless a desktop mail app is set
// up, so offer the address with copy, Gmail, Outlook and mail-app options instead.
const coarse = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
export function emailMe(openCard) {
  if (coarse) window.location.href = mailto
  else openCard()
}

export function EmailCard({ onClose }) {
  const [copied, setCopied] = useState(false)
  const field = useRef()
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
    } catch {
      // Clipboard API blocked (for example inside an iframe): select the text and copy that.
      field.current?.select()
      document.execCommand?.('copy')
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }
  return (
    <Modal onClose={onClose} label="Email Suresh" className="t-tomato email-card">
      <p className="tag-kicker">Email me</p>
      <h2>Say hello</h2>
      <p className="item-text">Pick whichever works for you.</p>
      <div className="email-row">
        <input ref={field} readOnly value={profile.email} aria-label="Email address" onFocus={(e) => e.target.select()} />
        <button type="button" className="pill" onClick={copy}>
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <div className="email-apps">
        <a className="pill ghost" href={gmail} target="_blank" rel="noreferrer">
          Gmail ↗
        </a>
        <a className="pill ghost" href={outlook} target="_blank" rel="noreferrer">
          Outlook ↗
        </a>
        <a className="pill ghost" href={mailto}>
          Mail app
        </a>
      </div>
    </Modal>
  )
}

export function ItemCard({ item, color, onClose }) {
  return (
    <Modal onClose={onClose} label={item.tag} className={`t-${color}`}>
      <p className="tag-kicker">{item.kicker || 'Price tag'}</p>
      <h2>{item.tag}</h2>
      {item.role && <p className="item-role">{item.role}</p>}
      <p className="price">{item.price}</p>
      <p className="item-text">{item.kicker === 'Customer review' ? `“${item.text}”` : item.text}</p>
      {item.link && (
        <a className="pill card-link" href={item.link.href} target="_blank" rel="noreferrer">
          {item.link.label} ↗
        </a>
      )}
    </Modal>
  )
}

export function PhotoBox({ photo, onClose }) {
  return (
    <Modal onClose={onClose} label={photo.caption} className="photo">
      <img src={photo.src} alt={photo.caption} />
      <p className="caption">{photo.caption}</p>
    </Modal>
  )
}

export function Loader({ onDone }) {
  const { active, progress } = useProgress()
  const [gone, setGone] = useState(false)
  useEffect(() => {
    if (!active && progress === 100) {
      const t = setTimeout(() => {
        setGone(true)
        onDone?.()
      }, 450)
      return () => clearTimeout(t)
    }
    return undefined
  }, [active, progress, onDone])
  if (gone) return null
  return (
    <div className={`loader${!active && progress === 100 ? ' done' : ''}`} role="status">
      <div className="loader-card">
        <span className="logo big">LS</span>
        <p>Stocking the shelves… {Math.round(progress)}%</p>
        <div className="bar">
          <i style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  )
}
