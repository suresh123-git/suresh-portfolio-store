import { useEffect, useRef, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { profile, stops } from '../data'

export function TopBar() {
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
          Classic site ↗
        </a>
        <a className="pill" href={profile.resume} download={profile.resumeFile} target="_blank" rel="noreferrer">
          Resume ↓
        </a>
      </nav>
    </header>
  )
}

function CopyEmail() {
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
          window.location.href = `mailto:${profile.email}`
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

function Checkout() {
  return (
    <div className="checkout">
      <div className="receipt">
        <p>
          <span>Backend engineering</span>
          <b>4+ yrs</b>
        </p>
        <p>
          <span>Agentic AI (LangGraph, MCP, RAG)</span>
          <b>✓</b>
        </p>
        <p>
          <span>Google Build with AI</span>
          <b>2nd</b>
        </p>
        <p>
          <span>Delivery fee</span>
          <b>₹0</b>
        </p>
        <p className="total">
          <span>Total</span>
          <b>1 great hire</b>
        </p>
      </div>
      <p className="pay-title">Pay with</p>
      <div className="pays">
        <CopyEmail />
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

export function Panel({ stop, onItem, onPhoto }) {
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
      <div className="panel-body" ref={body} hidden={!open}>
        <p className="role">{stop.role}</p>
        <p className="summary">{stop.summary}</p>
        {stop.items.length > 0 && (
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
        {stop.checkout && <Checkout />}
      </div>
    </aside>
  )
}

export function AisleNav({ active, onGo }) {
  return (
    <nav className="nav" aria-label="Aisles">
      <button type="button" className="arrow" onClick={() => onGo(active - 1)} disabled={active === 0} aria-label="Previous aisle">
        ↑
      </button>
      <ol>
        {stops.map((s, i) => (
          <li key={s.id}>
            <button type="button" className={`t-${s.color}${i === active ? ' on' : ''}`} onClick={() => onGo(i)} aria-current={i === active ? 'step' : undefined}>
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

export function ItemCard({ item, color, onClose }) {
  return (
    <Modal onClose={onClose} label={item.tag} className={`t-${color}`}>
      <p className="tag-kicker">Price tag</p>
      <h2>{item.tag}</h2>
      <p className="price">{item.price}</p>
      <p>{item.text}</p>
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

export function Loader() {
  const { active, progress } = useProgress()
  const [gone, setGone] = useState(false)
  useEffect(() => {
    if (!active && progress === 100) {
      const t = setTimeout(() => setGone(true), 400)
      return () => clearTimeout(t)
    }
    return undefined
  }, [active, progress])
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
