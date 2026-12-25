import { useContext, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode, type RefObject } from 'react'
import { useDashboard } from './DashboardStateContext'
import { tap } from './Details'
import { MotionContext } from './motion'
import './fine.css'

/* The finest layer: things that travel, follow the finger, or answer a small gesture. */

/* ---------- Shared elements: what you tapped becomes what opens ---------- */

type Piece = 'card' | 'payee' | 'tile' | 'sum' | 'photo'

let origin: { at: number; rects: Partial<Record<Piece, DOMRect>> } | null = null
window.addEventListener(
  'click',
  (e) => {
    const on = e.target as Element
    const card = on.closest('.card-row, .fly-card')?.querySelector('.bank-card') ?? on.closest('.b-card')
    const payee = on.closest('.quick-send-chip:not(.is-add), .b-send button:not(.is-new)')?.querySelector('span')
    const row = on.closest('.row, .b-activity button')
    const pieces: Record<Piece, Element | null | undefined> = {
      card,
      payee,
      tile: row?.querySelector('.tile'),
      sum: row?.querySelector('.amount'),
      photo: on.closest('.offer, .b-offer-main')?.querySelector('img'),
    }
    origin = { at: performance.now(), rects: {} }
    for (const [name, el] of Object.entries(pieces)) if (el) origin.rects[name as Piece] = el.getBoundingClientRect()
  },
  true,
)

/** Where an element will rest, ignoring any entrance animation around it. */
function restingPlace(el: HTMLElement, root: HTMLElement) {
  let x = 0
  let y = 0
  let node: HTMLElement | null = el
  while (node && node !== root) {
    x += node.offsetLeft
    y += node.offsetTop
    const parent: HTMLElement | null = node.offsetParent as HTMLElement | null
    let up: HTMLElement | null = node.parentElement
    while (up && up !== parent) {
      y -= up.scrollTop
      up = up.parentElement
    }
    if (parent && parent !== root) y -= parent.scrollTop
    node = parent
  }
  return { x, y }
}

const COPIED = ['background', 'color', 'borderRadius', 'font', 'display', 'placeItems', 'boxShadow'] as const

/** Flies a copy from the tapped element to `target`, which stays hidden until it lands. */
export function useArrival(target: RefObject<HTMLElement | null>, kind: Piece) {
  const motion = useContext(MotionContext)
  useLayoutEffect(() => {
    const el = target.current
    const root = el?.closest<HTMLElement>('.mobile')
    const from = origin?.rects[kind]
    if (!motion || !el || !root || !from || performance.now() - origin!.at > 500) return
    const box = root.getBoundingClientRect()
    const zoom = box.width / root.offsetWidth || 1
    const to = restingPlace(el, root)
    const copy = el.cloneNode(true) as HTMLElement
    const look = getComputedStyle(el)
    if (kind !== 'card' && kind !== 'photo') for (const name of COPIED) copy.style[name] = look[name]
    Object.assign(copy.style, {
      position: 'absolute', zIndex: '58', margin: '0', maxWidth: 'none', pointerEvents: 'none', transformOrigin: '0 0',
      left: `${to.x}px`, top: `${to.y}px`, width: `${el.offsetWidth}px`, height: `${el.offsetHeight}px`,
    })
    copy.setAttribute('aria-hidden', 'true')
    copy.classList.add('in-flight')
    root.append(copy)
    el.classList.add('is-awaited')
    const dx = (from.left - box.left) / zoom - to.x
    const dy = (from.top - box.top) / zoom - to.y
    const size = from.width / zoom / el.offsetWidth
    const lean = kind === 'card' ? 'perspective(900px) rotateX(16deg) rotateY(-10deg)' : ''
    const flight = copy.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(${size})` },
        { transform: `translate(${dx * 0.32}px, ${dy * 0.3 - 14}px) scale(${size + (1 - size) * 0.7}) ${lean}`, offset: 0.45 },
        { transform: 'none' },
      ],
      { duration: kind === 'card' || kind === 'photo' ? 620 : 520, easing: 'cubic-bezier(.3, .9, .3, 1)' },
    )
    const land = () => {
      copy.remove()
      el.classList.remove('is-awaited')
    }
    flight.onfinish = land
    return () => {
      flight.cancel()
      land()
    }
  }, [target, kind, motion])
}

/** On opening, the logo travels from the middle of the screen to its place in the header. */
export function useLogoFlight(overlay: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const id = window.setTimeout(() => {
      const logo = overlay.current?.querySelector<HTMLElement>('.logo')
      const home = [...(overlay.current?.parentElement?.querySelectorAll<HTMLElement>('.logo') ?? [])].find((l) => l !== logo)
      if (!logo || !home) return
      const a = logo.getBoundingClientRect()
      const b = home.getBoundingClientRect()
      const zoom = a.width / logo.offsetWidth || 1
      const x = (b.left + b.width / 2 - a.left - a.width / 2) / zoom
      const y = (b.top + b.height / 2 - a.top - a.height / 2) / zoom
      logo.animate([{ transform: 'none' }, { transform: `translate(${x}px, ${y}px) scale(${b.width / a.width})` }], {
        duration: 720,
        easing: 'cubic-bezier(.65, 0, .15, 1)',
        fill: 'forwards',
      })
    }, 880)
    return () => window.clearTimeout(id)
  }, [overlay])
}

/* ---------- Small parts ---------- */

/** The eye blinks and a line is drawn through it. */
export function Eye({ closed }: { closed: boolean }) {
  return (
    <svg className={`eye${closed ? ' is-closed' : ''}`} viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <g key={String(closed)}>
        <path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z" />
        <circle cx="12" cy="12" r="2.800" />
      </g>
      <path className="eye-line" d="m4.500 4 15 16" pathLength="1" />
    </svg>
  )
}

/** Shows the accounts being brought up to date, then confirms it. */
export function SyncPill({ busy, label }: { busy: boolean; label: string }) {
  const { lang } = useDashboard()
  return (
    <span className="balance-sync-pill" data-busy={busy || undefined}>
      <i aria-hidden="true" />
      <span key={String(busy)}>{busy ? (lang === 'ar' ? 'جارٍ التحديث' : 'Syncing') : label}</span>
    </span>
  )
}

export function Words({ text, play }: { text: string; play: boolean }) {
  return (
    <span className={play ? 'words is-playing' : 'words'}>
      {text.split(' ').map((word, i) => (
        <span key={`${word}${i}`} style={{ animationDelay: `${1.32 + i * 0.07}s` }}>{word}{' '}</span>
      ))}
    </span>
  )
}

/* ---------- Swipe a payment ---------- */

export interface SwipeAction { label: string; icon: ReactNode; run: () => void }

export function SwipeRow({ actions, children }: { actions: SwipeAction[]; children: ReactNode }) {
  const row = useRef<HTMLDivElement>(null)
  const drag = useRef({ on: false, x: 0, y: 0, from: 0, at: 0, moved: false, armed: false })
  const [open, setOpen] = useState(false)
  const width = actions.length * 72 + 12
  const side = () => (row.current && getComputedStyle(row.current).direction === 'rtl' ? 1 : -1)
  const place = (at: number, glide: boolean) => {
    const el = row.current
    if (!el) return
    drag.current.at = at
    el.style.setProperty('--at', `${at * side()}px`)
    el.style.setProperty('--k', String(Math.min(1.12, at / width)))
    el.toggleAttribute('data-drag', !glide)
  }
  const settle = (next: boolean) => {
    place(next ? width : 0, true)
    setOpen(next)
    if (next) window.dispatchEvent(new CustomEvent('swipe-open', { detail: row.current }))
  }
  useEffect(() => {
    const other = (e: Event) => {
      if ((e as CustomEvent).detail === row.current || !drag.current.at) return
      place(0, true)
      setOpen(false)
    }
    window.addEventListener('swipe-open', other)
    return () => window.removeEventListener('swipe-open', other)
  })
  const down = (e: PointerEvent) => {
    if (e.button) return
    drag.current = { ...drag.current, on: true, x: e.clientX, y: e.clientY, from: drag.current.at, moved: false, armed: drag.current.at > width * 0.45 }
  }
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d.on) return
    const x = (e.clientX - d.x) * side()
    if (!d.moved) {
      if (Math.abs(e.clientY - d.y) > 10) d.on = false
      if (Math.abs(x) < 8 || !d.on) return
      d.moved = true
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    const raw = d.from + x
    place(raw < 0 ? 0 : raw > width ? width + (raw - width) * 0.22 : raw, false)
    const armed = raw > width * 0.45
    if (armed !== d.armed) tap()
    d.armed = armed
  }
  const up = () => {
    const d = drag.current
    if (d.on && d.moved) settle(d.armed)
    d.on = false
  }
  const click = (e: MouseEvent) => {
    if (!drag.current.moved && !open) return
    if (!drag.current.moved) settle(false)
    drag.current.moved = false
    e.preventDefault()
    e.stopPropagation()
  }
  return (
    <div className="swipe" ref={row}>
      <div className="swipe-under" inert={!open}>
        {actions.map((a) => (
          <button key={a.label} type="button" onClick={() => { settle(false); a.run() }}>
            <span>{a.icon}</span>
            {a.label}
          </button>
        ))}
      </div>
      <div className="swipe-top" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClickCapture={click}>
        {children}
      </div>
    </div>
  )
}

/* ---------- Slide a finger along the bottom menu ---------- */

export function useTabScrub(bar: RefObject<HTMLElement | null>, enabled: boolean, onSelect: (index: number) => void) {
  const pick = useRef(onSelect)
  useEffect(() => {
    pick.current = onSelect
  })
  useEffect(() => {
    const el = bar.current
    if (!enabled || !el) return
    const buttons = () => [...el.querySelectorAll('button')]
    let start: number | null = null
    let near = -1
    let block = false
    const at = (x: number) => {
      const box = el.getBoundingClientRect()
      const part = (x - box.left) / box.width
      const n = buttons().length
      const rtl = getComputedStyle(el).direction === 'rtl'
      return Math.min(n - 1, Math.max(0, (rtl ? 1 - part : part) * n - 0.5))
    }
    const down = (e: globalThis.PointerEvent) => {
      if (!e.button) start = e.clientX
      near = -1
      block = false
    }
    const move = (e: globalThis.PointerEvent) => {
      if (start === null || (near < 0 && Math.abs(e.clientX - start) < 8)) return
      const i = at(e.clientX)
      const next = Math.round(i)
      el.setAttribute('data-scrub', '')
      el.style.setProperty('--at', (next + (i - next) * 0.3).toFixed(3)) // leans towards the nearest tab, like a magnet
      if (next !== near) {
        if (near >= 0) tap()
        near = next
        buttons().forEach((b, n) => b.toggleAttribute('data-near', n === near))
      }
    }
    const up = (e: globalThis.PointerEvent) => {
      if (start !== null && near >= 0) {
        block = true
        window.setTimeout(() => (block = false))
        if (e.type === 'pointerup') pick.current(near)
      }
      start = null
      el.removeAttribute('data-scrub')
      buttons().forEach((b) => b.removeAttribute('data-near'))
    }
    const click = (e: Event) => {
      if (!block) return
      e.preventDefault()
      e.stopPropagation()
    }
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    el.addEventListener('click', click, true)
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      el.removeEventListener('click', click, true)
    }
  }, [bar, enabled])
}
