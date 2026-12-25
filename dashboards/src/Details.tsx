import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { useDashboard } from './DashboardStateContext'
import { customer, type CardItem } from './data'
import { useArrival } from './Fine'
import './details.css'

/* Small moments shared by both designs. */

/** A light tap on phones that support it. */
export const tap = (ms = 8) => navigator.vibrate?.(ms)

export function Tick() {
  return (
    <svg className="tick" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" pathLength="1" />
      <path d="m7.500 12.300 3 3 6-6.500" pathLength="1" />
    </svg>
  )
}

/** Confirmations grow out of the phone's Dynamic Island. Without a phone frame they are a normal toast. */
export function IslandToast() {
  const { toast } = useDashboard()
  const [last, setLast] = useState('')
  if (toast && toast !== last) setLast(toast)
  return (
    <div className="island-live" data-on={toast ? '' : undefined} role="status">
      {last && <span key={toast ?? 'off'}><Tick />{last}</span>}
    </div>
  )
}

/** A bank card you can tilt, turn over and freeze. */
export function LiveCard({ card }: { card: CardItem }) {
  const { brand, lang } = useDashboard()
  const [flipped, setFlipped] = useState(false)
  const ref = useRef<HTMLButtonElement>(null)
  useArrival(ref, 'card')
  const tilt = (e: PointerEvent) => {
    const el = ref.current
    if (!el) return
    const box = el.getBoundingClientRect()
    const x = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width))
    const y = Math.min(1, Math.max(0, (e.clientY - box.top) / box.height))
    el.style.setProperty('--ry', `${(x - 0.5) * 22}deg`)
    el.style.setProperty('--rx', `${(0.5 - y) * 18}deg`)
    el.style.setProperty('--gx', `${x * 100}%`)
    el.style.setProperty('--gy', `${y * 100}%`)
    el.dataset.live = ''
  }
  const rest = () => {
    const el = ref.current
    if (!el) return
    for (const name of ['--rx', '--ry', '--gx', '--gy']) el.style.removeProperty(name)
    delete el.dataset.live
  }
  return (
    <button
      ref={ref}
      type="button"
      dir="ltr"
      className={`live-card is-${card.kind}`}
      data-flipped={flipped || undefined}
      data-frozen={card.frozen || undefined}
      aria-label={lang === 'ar' ? 'اقلب البطاقة' : 'Turn the card over'}
      onPointerMove={tilt}
      onPointerLeave={rest}
      onPointerCancel={rest}
      onClick={() => {
        tap()
        setFlipped(!flipped)
      }}
    >
      <span className="live-inner">
        <span className="live-face">
          <img src={brand === 'enbd' ? '/brand/enbd-mark-white.png' : '/brand/ei-logo.svg'} alt="" />
          <i className="live-chip" />
          <span className="live-number">{card.number}</span>
          <span className="live-name">{customer.name.en}</span>
          <em>VISA</em>
          <i className="live-frost" />
          <i className="live-glare" />
        </span>
        <span className="live-face is-back">
          <i className="live-stripe" />
          <span className="live-sign">CVV •••</span>
          <span className="live-number">{card.number}</span>
          <i className="live-frost" />
          <i className="live-glare" />
        </span>
      </span>
    </button>
  )
}

/** A dialog that leaves as smoothly as it arrives. On the phone it can be pulled down to close. */
export function Sheet({ leaving, onClose, children }: { leaving: boolean; onClose: () => void; children: ReactNode }) {
  const card = useRef<HTMLDivElement>(null)
  const from = useRef<number | null>(null)
  const [pulled, setPulled] = useState(0)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  const down = (e: PointerEvent<HTMLDivElement>) => {
    const el = card.current
    if (!el?.closest('.mobile') || (e.target as Element).closest('button')) return
    if (e.clientY - el.getBoundingClientRect().top > 84) return
    e.currentTarget.setPointerCapture(e.pointerId)
    from.current = e.clientY
  }
  const move = (e: PointerEvent) => {
    if (from.current === null) return
    const by = e.clientY - from.current
    setPulled(by > 0 ? by : by / 8)
  }
  const up = () => {
    if (from.current === null) return
    from.current = null
    if (pulled > 90) onClose()
    else setPulled(0)
  }
  return (
    <div className={`modal-backdrop${leaving ? ' is-leaving' : ''}`} onClick={onClose} role="presentation">
      <div
        ref={card}
        className="modal-card"
        style={pulled ? { transform: `translateY(${pulled}px)`, transition: 'none' } : undefined}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        role="dialog"
        aria-modal="true"
      >
        <i className="sheet-grip" />
        {children}
      </div>
    </div>
  )
}
