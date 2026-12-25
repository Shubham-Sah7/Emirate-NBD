import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Amount, Icon } from './components'
import { useDashboard } from './DashboardStateContext'
import { formatAmount, uiText } from './data'
import './motion.css'

/* Motion can be switched off with ?motion=off, which is useful for static exports.
   The system "reduce motion" setting is respected too. */
export const motionAllowed =
  new URLSearchParams(window.location.search).get('motion') !== 'off' &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const MotionContext = createContext(false)

const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n))

/** Updates pointer spotlight coordinates on a card surface. */
export function setSurfaceGlow(el: HTMLElement, clientX: number, clientY: number) {
  const box = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${clientX - box.left}px`)
  el.style.setProperty('--my', `${clientY - box.top}px`)
  el.setAttribute('data-lit', '')
}

/** Updates subtle 3D pointer tilt angles on an interactive card. */
export function setSurfaceTilt(el: HTMLElement, clientX: number, clientY: number, strength = 7) {
  const box = el.getBoundingClientRect()
  el.style.setProperty('--ry', `${((clientX - box.left) / box.width - 0.5) * strength}deg`)
  el.style.setProperty('--rx', `${(0.5 - (clientY - box.top) / box.height) * strength}deg`)
  el.setAttribute('data-tilt', '')
}

/** Resets pointer spotlight and 3D tilt cleanly when the pointer leaves. */
export function clearSurfaceTilt(el: HTMLElement | null, clearGlow = true) {
  if (!el) return
  for (const name of ['--rx', '--ry']) el.style.removeProperty(name)
  el.removeAttribute('data-tilt')
  if (clearGlow) {
    el.style.removeProperty('--mx')
    el.style.removeProperty('--my')
    el.removeAttribute('data-lit')
  }
}

/** The phone frame scrolls inside itself. The full page scrolls with the window. */
function innerScroller(root: HTMLElement) {
  const el = root.querySelector<HTMLElement>('.mobile-scroll')
  return el && getComputedStyle(el).overflowY === 'auto' ? el : null
}
const toolbarHeight = () => document.querySelector<HTMLElement>('.studio-toolbar')?.offsetHeight ?? 0

/** Brings a section in once, the first time it is seen. */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const motion = useContext(MotionContext)
  const ref = useRef<HTMLElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (!motion || !ref.current) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold: 0.12 },
    )
    io.observe(ref.current)
    return () => io.disconnect()
  }, [motion])
  return (
    <section ref={ref} className={className} data-reveal={!motion || seen ? 'in' : 'wait'}>
      {children}
    </section>
  )
}

/** An amount whose digits roll into place, on first view and whenever it changes. */
export function Roll({ value, hold = false }: { value: number; hold?: boolean }) {
  const { hidden, lang } = useDashboard()
  const motion = useContext(MotionContext)
  const [ready, setReady] = useState(!motion)
  useEffect(() => {
    let id = 0
    const start = (ms: number) => { id = window.setTimeout(() => setReady(true), ms) }
    const lifted = () => start(320) // as the panel clears the card
    if (hold) document.addEventListener('app-lift', lifted, { once: true })
    else start(60)
    return () => {
      window.clearTimeout(id)
      document.removeEventListener('app-lift', lifted)
    }
  }, [hold])
  // Hiding rolls every digit to a dot, then swaps to a fixed row of dots so its length says nothing.
  const [covered, setCovered] = useState(hidden)
  useEffect(() => {
    const id = window.setTimeout(() => setCovered(hidden), hidden ? 760 : 40)
    return () => window.clearTimeout(id)
  }, [hidden])
  if (!motion) return <Amount value={value} />
  if (hidden && covered) return <span className="was-rolled"><Amount value={value} /></span>
  const masked = hidden || covered
  const text = formatAmount(value)
  const dot = text.lastIndexOf('.')
  const roll = (part: string, offset: number) =>
    [...part].map((char, i) => {
      const place = text.length - offset - i
      if (!/\d/.test(char)) return <span key={`s${place}`} className="roll-mark">{char}</span>
      return (
        <span key={place} className="roll">
          <span className="roll-size">{char}</span>
          <span
            className="roll-strip"
            style={{ transform: `translateY(${-(masked ? 10 : ready ? Number(char) : 0) * 1.4}lh)`, transitionDelay: `${(offset + i) * 35}ms` }}
          >
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, '•'].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </span>
        </span>
      )
    })
  return (
    <span className={masked ? 'amount is-masked' : 'amount'} dir="ltr" role="img" aria-label={hidden ? uiText[lang].amountHidden : `${lang === 'ar' ? 'درهم' : 'AED'} ${text}`}>
      <small>AED</small>
      <span className="roll-gap"> </span>
      {roll(text.slice(0, dot), 0)}
      <span className="amount-dec">{roll(text.slice(dot), dot)}</span>
    </span>
  )
}

/** A button that shows it is working before the result arrives. */
export function BusyButton({ children, onDone }: { children: ReactNode; onDone: () => void }) {
  const motion = useContext(MotionContext)
  const [busy, setBusy] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const start = () => {
    if (!motion) return onDone()
    if (busy) return
    setBusy(true)
    timer.current = window.setTimeout(onDone, 1100)
  }
  return (
    <button type="button" className={`button is-primary${busy ? ' is-busy' : ''}`} aria-busy={busy} onClick={start}>
      {busy ? <><i /><i /><i /></> : children}
    </button>
  )
}

/** Which way a page should arrive: 1 when it sits further along the menu, -1 when it is further back. */
const MENU_ORDER = ['home', 'accounts', 'cards']
export function useWay(page: string, menu: string[]) {
  const order = [...MENU_ORDER, ...menu.filter((id) => !MENU_ORDER.includes(id))]
  const [seen, setSeen] = useState<{ page: string; way?: number }>({ page })
  if (seen.page !== page) setSeen({ page, way: Math.sign(order.indexOf(page) - order.indexOf(seen.page)) })
  return seen.way
}

const BAR = 56 // header row
const COMPACT = 72 // header row only: the balance is the one thing that stays
const COMPACT_SEARCH = 132 // header row + open search field

/**
 * Collapsing header for Bold mobile. Everything is driven by scroll position, so it
 * tracks the finger in both directions: the balance travels up, shrinks and docks in
 * the header row, and the rest fades as it reaches that row. Only transform, opacity
 * and clip-path change per frame.
 */
export function useCollapsingHero(root: RefObject<HTMLDivElement | null>, home: boolean, enabled: boolean, resetKey: string) {
  const applied = useRef(0)
  useEffect(() => {
    const el = root.current
    const hero = el?.querySelector<HTMLElement>('.b-hero')
    if (!enabled || !el || !hero) return
    const get = (s: string) => hero.querySelector<HTMLElement>(s)
    const inner = innerScroller(el)
    const target: HTMLElement | Window = inner ?? window
    const start = el.querySelector<HTMLElement>('.b-hero-start')!
    const dock = el.querySelector<HTMLElement>('.b-dock')
    const bg = get('.b-hero-bg')!
    const logo = get('.logo')
    const docked = get('.b-docked')!
    const rtl = getComputedStyle(hero).direction === 'rtl'
    el.style.setProperty('--top', inner ? '0px' : `${toolbarHeight()}px`)

    let flyers: { node: HTMLElement; y: number; range: number }[] = []
    let amount: { node: HTMLElement; small: HTMLElement | null; dy: number; scale: number; shift: number } | null = null
    let distance = 1
    let lastScroll = 0
    let turn = 0
    let frame = 0
    let tween = 0

    const measure = () => {
      const height = hero.offsetHeight
      const compact = get('.search-wrap') ? COMPACT_SEARCH : COMPACT
      distance = Math.max(1, height - compact)
      hero.style.marginBottom = home ? '' : `${-distance}px`
      flyers = [...hero.querySelectorAll<HTMLElement>('.b-greeting, .b-balance-label, .b-actions, .b-stats')].map((node) => ({
        node,
        y: node.offsetTop,
        range: Math.min(56, Math.max(12, node.offsetTop - BAR)),
      }))
      const node = get('.b-balance-value .amount')
      if (node) {
        const box = node.parentElement!
        const scale = 28 / parseFloat(getComputedStyle(node).fontSize)
        const small = node.querySelector<HTMLElement>('small')
        amount = {
          node: box,
          small,
          scale,
          dy: Math.max(1, box.offsetTop - (42 - (box.offsetHeight * scale) / 2)),
          shift: rtl ? 0 : -((small?.offsetWidth ?? 0) + 8) * scale,
        }
      } else amount = null
    }

    const draw = (s: number) => {
      applied.current = s
      const t = amount ? clamp(s / amount.dy) : 0 // while loading, the logo stays
      bg.style.clipPath = `inset(0 0 ${Math.min(s, distance)}px 0 round 0 0 28px 28px)`
      for (const { node, y, range } of flyers) {
        const seen = clamp((y - s - BAR) / range)
        node.style.transform = `translateY(${-s}px) scale(${0.96 + 0.04 * seen})`
        node.style.opacity = String(seen)
        node.style.visibility = seen === 0 ? 'hidden' : ''
      }
      if (amount) {
        const k = 1 - (1 - amount.scale) * t
        amount.node.style.transform = `translate(${amount.shift * t}px, ${-amount.dy * t}px) scale(${k})`
        if (amount.small) amount.small.style.opacity = String(clamp(1 - t * 1.6))
      }
      if (logo) {
        const out = clamp((t - 0.3) / 0.4)
        logo.style.opacity = String(1 - out)
        logo.style.transform = `translateY(${-10 * out}px)`
      }
      const label = clamp((t - 0.75) / 0.25)
      docked.style.opacity = String(label)
      docked.style.visibility = label < 0.5 ? 'hidden' : 'visible'
      docked.style.transform = `translateY(${6 * (1 - label)}px)`
    }

    const position = () =>
      inner ? Math.max(0, inner.scrollTop) : Math.max(0, toolbarHeight() - start.getBoundingClientRect().top)

    const update = () => {
      frame = 0
      const s = position()
      // Read layout first, then write.
      const box = hero.getBoundingClientRect()
      const zoom = box.width / hero.offsetWidth || 1
      const debit = el.querySelector<HTMLElement>('.b-card.is-debit')
      const credit = el.querySelector<HTMLElement>('.b-card.is-credit')
      const gap = debit && credit ? (credit.offsetTop - debit.offsetTop) / (debit.offsetHeight + 12) : 1
      const sheen = credit ? (credit.getBoundingClientRect().top - box.top) / (800 * zoom) : 0

      if (home && !tween) draw(Math.min(s, distance + 200))
      debit?.style.setProperty('--covered', String(clamp(1 - gap)))
      credit?.style.setProperty('--sheen', String(clamp(sheen)))

      // The bottom menu steps back while reading down and returns on the way up.
      if (Math.sign(s - lastScroll) !== Math.sign(turn)) turn = 0
      turn += s - lastScroll
      lastScroll = s
      if (turn > 24 && s > 80) dock?.setAttribute('data-small', '')
      if (turn < -12 || s < 80) dock?.removeAttribute('data-small')
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    measure()
    // Changing page: glide the header between its open and docked states.
    const from = applied.current
    if (inner) inner.scrollTop = 0
    const to = home ? position() : distance
    if (Math.abs(from - to) > 2) {
      const began = performance.now()
      const step = (now: number) => {
        const p = clamp((now - began) / 460)
        draw(from + (to - from) * (1 - (1 - p) ** 4))
        tween = p < 1 ? requestAnimationFrame(step) : 0
        if (!tween) update()
      }
      tween = requestAnimationFrame(step)
    } else draw(to)
    update()

    const resize = new ResizeObserver(() => {
      measure()
      if (!tween) draw(home ? Math.min(position(), distance + 200) : distance)
    })
    resize.observe(hero)
    const value = get('.b-balance-value')
    if (value) resize.observe(value)
    target.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      cancelAnimationFrame(tween)
      resize.disconnect()
      target.removeEventListener('scroll', onScroll)
    }
  }, [root, home, enabled, resetKey])
}

/** Opening: when to show the brand screen and the loading state. */
export function useOpening(motion: boolean) {
  const [opening, setOpening] = useState(motion)
  const [busy, setBusy] = useState(motion)
  useEffect(() => {
    if (!motion) return
    const id = window.setTimeout(() => setOpening(false), 1900)
    return () => window.clearTimeout(id)
  }, [motion])
  useEffect(() => {
    if (!motion) return
    const id = window.setTimeout(() => setBusy(false), 2300)
    return () => window.clearTimeout(id)
  }, [motion])
  return { opening, busy }
}

const HOLD = 420 // the least time the logo is shown
const PATIENCE = 1100 // the longest the opening waits for pictures
const LIFT = { duration: 680, easing: 'cubic-bezier(.7, 0, .2, 1)', fill: 'forwards' } as const

/**
 * Original mobile opening. The page is built and its pictures decoded behind the brand
 * panel first. Then the panel slides away while the logo travels to the header. Both only
 * move with transform, so the phone's graphics chip can do the work.
 */
export function useLift(root: RefObject<HTMLDivElement | null>, motion: boolean) {
  const [opening, setOpening] = useState(motion)
  useEffect(() => {
    const el = root.current
    if (!motion || !el) return
    let off = false
    let tidy = 0
    const wait = (ms: number) => new Promise((done) => window.setTimeout(done, ms))
    const pictures = [...el.querySelectorAll<HTMLImageElement>('.b-launch img, .mobile-top img, .quick-send-bar img')]
    const ready = Promise.all([document.fonts.ready, ...pictures.map((img) => img.decode().catch(() => undefined))])
    void Promise.all([wait(HOLD), Promise.race([ready, wait(PATIENCE)])]).then(() => {
      if (off) return
      const panel = el.querySelector<HTMLElement>('.launch-panel')
      const logo = el.querySelector<HTMLElement>('.b-launch .logo')
      const home = el.querySelector<HTMLElement>('.mobile-top .logo')
      const a = logo?.getBoundingClientRect()
      const b = home?.getBoundingClientRect()
      el.removeAttribute('data-wait')
      document.dispatchEvent(new Event('app-lift'))
      panel?.animate([{ transform: 'none' }, { transform: 'translateY(-100%)' }], LIFT)
      if (logo && a && b && a.width) {
        const zoom = a.width / logo.offsetWidth
        const x = (b.left + b.width / 2 - a.left - a.width / 2) / zoom
        const y = (b.top + b.height / 2 - a.top - a.height / 2) / zoom
        logo.animate([{ transform: 'none' }, { transform: `translate(${x}px, ${y}px) scale(${b.width / a.width})` }], LIFT)
      }
      void wait(LIFT.duration + 20).then(() => !off && setOpening(false))
      tidy = window.setTimeout(() => el.removeAttribute('data-enter'), 2300)
    })
    return () => {
      off = true
      window.clearTimeout(tidy)
    }
  }, [root, motion])
  return opening
}

const FOLDED = 64 // the balance card once it is part of the header

/**
 * Original mobile: the balance card pins to the top and folds, at exactly the speed of
 * the page beneath it, until only the label, amount, eye and Send remain. Section tabs
 * follow, and the bank card slides out from behind once its row has gone by.
 */
export function useWalletHeader(root: RefObject<HTMLDivElement | null>, page: string, enabled: boolean, resetKey: string) {
  const last = useRef({ page, top: 0, past: 0, ready: false })
  useEffect(() => {
    const el = root.current
    const card = el?.querySelector<HTMLElement>('.o-balance')
    if (!enabled || !el || !card) return
    const home = page === 'home'
    const get = (s: string) => card.querySelector<HTMLElement>(s)
    const inner = innerScroller(el)
    const target: HTMLElement | Window = inner ?? window
    const start = el.querySelector<HTMLElement>('.o-start')!
    const wrap = el.querySelector<HTMLElement>('.mobile-dock-wrap')
    const bg = get('.o-bg')!
    const veil = get('.o-veil')!
    const send = get('.o-send')!
    const label = get('.balance-label-group')!
    const sync = get('.balance-sync-pill')
    const eye = get('.balance-eye')!
    const value = get('.balance-value')!
    const action = get('.balance-action')!
    const header = el.querySelector<HTMLElement>('.mobile-header')
    const rtl = getComputedStyle(card).direction === 'rtl'
    el.style.setProperty('--top', inner ? '0px' : `${toolbarHeight()}px`)

    let full = 1
    let range = 1
    let at = { label: 0, value: 0, scale: 1, eyeX: 0, eyeY: 0 }
    let frame = 0
    let tween = 0
    let lastScroll = 0
    let turn = 0

    const measure = () => {
      full = card.offsetHeight
      range = Math.max(1, full - FOLDED)
      const middle = (node: HTMLElement) => node.offsetTop + node.offsetHeight / 2
      const scale = 23 / parseFloat(getComputedStyle(value).fontSize)
      // Folded, the eye sits 16px before Send, on the same centre line.
      const beside = rtl ? send.offsetLeft + send.offsetWidth + 16 + 11 : send.offsetLeft - 16 - 11
      at = {
        label: 20 - middle(label),
        value: 42 - (value.offsetHeight * scale) / 2 - value.offsetTop,
        scale,
        eyeX: beside - eye.offsetLeft - eye.offsetWidth / 2,
        eyeY: middle(send) - middle(eye),
      }
      card.style.marginTop = home ? '' : '8px'
      card.style.marginBottom = home ? '' : `${8 - range}px`
    }
    const draw = (past: number, shift = 0) => {
      const t = clamp(past / range)
      last.current.past = past
      card.toggleAttribute('data-folded', t > 0.12)
      card.style.transform = shift ? `translateY(${shift}px)` : ''
      bg.style.height = `${full + 2 - range * t}px`
      veil.style.opacity = String(clamp(past / 36))
      label.style.transform = `translateY(${at.label * t}px) scale(${1 - 0.12 * t})`
      if (sync) sync.style.opacity = String(clamp(1 - 2.4 * t))
      value.style.transform = `translateY(${at.value * t}px) scale(${1 - (1 - at.scale) * t})`
      const gone = clamp(1 - 2.6 * t)
      eye.style.transform = `translate(${at.eyeX * t}px, ${at.eyeY * t}px) scale(${1 - 0.08 * t})`
      action.style.opacity = String(gone)
      action.style.visibility = gone ? '' : 'hidden'
      const come = clamp((t - 0.6) / 0.4)
      send.style.opacity = String(come)
      send.style.visibility = come > 0.3 ? 'visible' : 'hidden'
      send.style.transform = `scale(${0.8 + 0.2 * come})`
    }
    const pinned = () => (inner ? inner.getBoundingClientRect().top : toolbarHeight())
    const zoomOf = () => card.getBoundingClientRect().width / card.offsetWidth || 1
    const position = () => (home ? Math.max(0, (pinned() - start.getBoundingClientRect().top) / zoomOf() + 8) : range)

    const update = () => {
      frame = 0
      const past = position()
      const scroll = inner ? inner.scrollTop : window.scrollY
      last.current.top = card.getBoundingClientRect().top

      if (!tween) draw(past)
      if (header && home) {
        const lift = clamp(scroll / 150)
        header.querySelectorAll<HTMLElement>('h1, .search').forEach((node) => {
          node.style.opacity = String(1 - 0.9 * lift)
          node.style.transform = `scale(${1 - 0.06 * lift})`
        })
      }
      if (Math.sign(scroll - lastScroll) !== Math.sign(turn)) turn = 0
      turn += scroll - lastScroll
      lastScroll = scroll
      if (turn > 24 && scroll > 80) wrap?.setAttribute('data-small', '')
      if (turn < -12 || scroll < 80) wrap?.removeAttribute('data-small')
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    const before = { ...last.current }
    if (before.page !== page) (inner ?? window).scrollTo(0, 0)
    card.style.transform = ''
    measure()
    const to = position()
    const moved = before.ready && before.page !== page
    const shiftFrom = moved ? (before.top - card.getBoundingClientRect().top) / zoomOf() : 0
    if (moved) {
      const began = performance.now()
      draw(before.past, shiftFrom)
      const step = (now: number) => {
        const p = clamp((now - began) / 480)
        const left = (1 - p) ** 4
        draw(to + (Math.min(before.past, range + 40) - to) * left, shiftFrom * left)
        tween = p < 1 ? requestAnimationFrame(step) : 0
        if (!tween) update()
      }
      tween = requestAnimationFrame(step)
    }
    last.current = { ...last.current, page, ready: true }
    update()

    const resize = new ResizeObserver(() => {
      measure()
      if (!tween) draw(position())
    })
    resize.observe(value)
    resize.observe(label)
    target.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      cancelAnimationFrame(tween)
      resize.disconnect()
      target.removeEventListener('scroll', onScroll)
    }
  }, [root, page, enabled, resetKey])
}

export function scrollToTop(root: HTMLElement | null) {
  if (root) (innerScroller(root) ?? window).scrollTo({ top: 0, behavior: 'smooth' })
}

/** A slim bar that slides in with the balance once the main balance has scrolled away. */
export function StickySummary({ watch }: { watch: string }) {
  const { lang, navTab, totalBalance, dataState, hidden, toggleHidden, setNavTab } = useDashboard()
  const ref = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const anchor = ref.current
    const root = anchor?.closest<HTMLElement>('.mobile, .desktop')
    const goal = root?.querySelector(watch)
    if (!anchor || !root || !goal) return
    const inner = innerScroller(root)
    const top = inner ? 0 : toolbarHeight()
    anchor.style.setProperty('--top', `${top}px`)
    const io = new IntersectionObserver(
      ([entry]) => setOn(!entry.isIntersecting && entry.boundingClientRect.top < anchor.getBoundingClientRect().top + 60),
      { rootMargin: `${-top}px 0px 0px 0px` },
    )
    io.observe(goal)
    return () => {
      io.disconnect()
      setOn(false)
    }
  }, [watch, navTab, dataState])
  return (
    <div className="summary-anchor" ref={ref}>
      <div className={`summary-bar${on ? ' is-on' : ''}`} inert={!on}>
        <div className="summary-copy">
          <span>{uiText[lang].totalAvailable}</span>
          <Amount value={totalBalance} />
        </div>
        <button type="button" className="summary-eye" onClick={toggleHidden} aria-label={hidden ? 'Show balances' : 'Hide balances'}>
          <Icon name={hidden ? 'visibility_off' : 'visibility'} size={22} />
        </button>
        <button type="button" className="summary-send" onClick={() => setNavTab('transfer')}>
          <Icon name="swap_horiz" size={20} />
          {uiText[lang].sendAction}
        </button>
      </div>
    </div>
  )
}
