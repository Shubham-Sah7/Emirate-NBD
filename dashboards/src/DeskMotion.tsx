import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { BoldTransfer } from './BoldFlow'
import { Amount, BankCard, Icon, SectionHeader, TransactionList } from './components'
import { useDashboard } from './DashboardStateContext'
import { uiText } from './data'
import { clearSurfaceTilt, Roll, setSurfaceGlow, setSurfaceTilt } from './motion'
import './desk.css'

/* Desktop motion for both designs: made for a mouse, a keyboard and a tall page. */

const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n))
const toolbar = () => document.querySelector<HTMLElement>('.studio-toolbar')?.offsetHeight ?? 0

const copy = {
  en: { payNow: 'Pay now', left: 'Credit left', show: 'Show balances', hide: 'Hide balances', sections: 'Sections', activity: 'Your latest activity' },
  ar: { payNow: 'ادفع الآن', left: 'الائتمان المتاح', show: 'إظهار الأرصدة', hide: 'إخفاء الأرصدة', sections: 'الأقسام', activity: 'أحدث معاملاتك' },
} as const

/** Main menu with one marker that follows the pointer and settles on the current page. */
export function GlideNav({ className, children, watch }: { className: string; children: ReactNode; watch: string }) {
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const nav = ref.current
    if (!nav) return
    const go = (el: HTMLElement | null) => {
      if (!el) return
      nav.style.setProperty('--x', `${el.offsetLeft}px`)
      nav.style.setProperty('--w', `${el.offsetWidth}px`)
      nav.querySelectorAll('button').forEach((b) => b.toggleAttribute('data-under', b === el))
    }
    const home = () => go(nav.querySelector<HTMLElement>('[aria-current]'))
    const over = (e: Event) => go((e.target as Element).closest('button'))
    home()
    const size = new ResizeObserver(home)
    size.observe(nav)
    // A tab changes width when its bold font arrives, so watch the tabs as well
    nav.querySelectorAll('button').forEach((b) => size.observe(b))
    nav.addEventListener('pointerover', over)
    nav.addEventListener('pointerleave', home)
    return () => {
      size.disconnect()
      nav.removeEventListener('pointerover', over)
      nav.removeEventListener('pointerleave', home)
    }
  }, [watch])
  return (
    <nav ref={ref} className={`${className} glide`} aria-label="Main">
      <i className="glide-mark" aria-hidden="true" />
      {children}
    </nav>
  )
}

/**
 * The balance leaves its place on the page and flies into a slim bar as you scroll.
 * It is tied to the scroll position, so it plays backwards on the way up.
 */
export function BalanceBar({ from, sections }: { from: string; sections: { label: string; target: string }[] }) {
  const { lang, navTab, totalBalance, dataState, hidden, toggleHidden, setNavTab, cards, setActiveModal } = useDashboard()
  const t = copy[lang]
  const ref = useRef<HTMLDivElement>(null)
  const targets = sections.map((s) => s.target).join('|')
  const card = cards.find((c) => c.kind === 'credit')
  const due = card && card.amount > 0
  const ready = navTab === 'home' && dataState !== 'loading'

  useEffect(() => {
    const anchor = ref.current
    const root = anchor?.closest<HTMLElement>('.desktop')
    if (!anchor || !root) return
    const bar = anchor.querySelector<HTMLElement>('.fly-bar')!
    const slot = anchor.querySelector<HTMLElement>('.fly-slot')!
    const amount = anchor.querySelector<HTMLElement>('.fly-amount')!
    const tabs = [...anchor.querySelectorAll<HTMLElement>('.fly-tabs button')]
    const goal = ready ? root.querySelector<HTMLElement>(from) : null
    anchor.style.setProperty('--top', `${toolbar()}px`)
    if (!goal) {
      bar.style.setProperty('--p', '0')
      bar.inert = true
      amount.style.visibility = 'hidden'
      return
    }
    bar.style.setProperty('--from', getComputedStyle(goal).color)
    const ratio = parseFloat(getComputedStyle(goal).fontSize) / parseFloat(getComputedStyle(amount).fontSize)
    const parts = targets.split('|').map((s) => root.querySelector<HTMLElement>(s))
    const rtl = getComputedStyle(root).direction === 'rtl'
    let frame = 0
    const draw = () => {
      frame = 0
      const zoom = root.getBoundingClientRect().width / root.offsetWidth || 1
      const a = goal.getBoundingClientRect()
      const b = slot.getBoundingClientRect()
      const top = toolbar()
      const begin = top + 150
      const p = clamp((begin - a.top) / 170)
      const ease = p * p * (3 - 2 * p)
      const dx = ((rtl ? a.right - b.right : a.left - b.left) / zoom) * (1 - ease)
      const dy = ((a.top - b.top) / zoom) * (1 - ease)
      bar.style.setProperty('--p', p.toFixed(3))
      amount.style.transform = `translate(${dx}px, ${dy}px) scale(${1 + (ratio - 1) * (1 - ease)})`
      amount.style.visibility = p > 0 ? 'visible' : 'hidden'
      goal.style.opacity = p > 0 ? '0' : ''
      bar.inert = p < 0.9
      let current = -1
      parts.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top < top + 260) current = i
      })
      const page = document.documentElement
      if (window.scrollY + window.innerHeight >= page.scrollHeight - 4) current = parts.length - 1
      tabs.forEach((tab, i) => tab.toggleAttribute('data-current', i === current))
      bar.style.setProperty('--read', String(clamp(window.scrollY / Math.max(1, page.scrollHeight - window.innerHeight))))
    }
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    draw()
    window.addEventListener('scroll', ask, { passive: true })
    window.addEventListener('resize', ask)
    return () => {
      cancelAnimationFrame(frame)
      goal.style.opacity = ''
      window.removeEventListener('scroll', ask)
      window.removeEventListener('resize', ask)
    }
  }, [from, targets, ready, hidden, lang])

  // A new page starts at its top.
  const page = useRef(navTab)
  useLayoutEffect(() => {
    if (page.current !== navTab) window.scrollTo(0, 0)
    page.current = navTab
  }, [navTab])

  const jump = (target: string) => {
    const el = ref.current?.closest('.desktop')?.querySelector<HTMLElement>(target)
    if (el) window.scrollBy({ top: el.getBoundingClientRect().top - toolbar() - 96, behavior: 'smooth' })
  }

  return (
    <div className="fly-anchor" ref={ref}>
      <div className="fly-bar">
        <div className="fly-balance">
          <span>{uiText[lang].totalAvailable}</span>
          <div className="fly-slot">
            <div className="fly-amount"><Roll value={totalBalance} /></div>
          </div>
        </div>
        <button type="button" className="fly-eye" onClick={toggleHidden} aria-label={hidden ? t.show : t.hide}>
          <Icon name={hidden ? 'visibility_off' : 'visibility'} size={22} />
        </button>
        <nav className="fly-tabs" aria-label={t.sections}>
          {sections.map((s) => (
            <button key={s.target} type="button" onClick={() => jump(s.target)}>{s.label}</button>
          ))}
        </nav>
        {card && (
          <div className="fly-card">
            <BankCard kind="credit" number={card.number} frozen={card.frozen} />
            <span>
              {due ? card.label[lang] : t.left}
              <Amount value={due ? card.amount : (card.creditLimit ?? 0)} />
            </span>
            {due && (
              <button type="button" onClick={() => setActiveModal({ type: 'pay-card' })}>{t.payNow}</button>
            )}
          </div>
        )}
        <button type="button" className="fly-send" onClick={() => setNavTab('transfer')}>
          <Icon name="swap_horiz" size={20} />
          {uiText[lang].sendAction}
        </button>
        <i className="fly-read" aria-hidden="true" />
      </div>
    </div>
  )
}

const SURFACES = '.panel, .b-panel, .balance, .b-accounts > button, .b-services > button, .quick-send-bar, .b-hero .b-card, .account-bento-card, .desktop .b-send'
const TILTS = '.b-hero .b-card, .balance'

/** Sections arrive as they are reached, surfaces catch the light, and "/" opens search. */
export function useDeskMotion(root: RefObject<HTMLDivElement | null>, enabled: boolean, blocks: string, key: string, onSearch?: () => void) {
  const search = useRef(onSearch)
  useEffect(() => {
    search.current = onSearch
  })

  useLayoutEffect(() => {
    const el = root.current
    if (!enabled || !el) return
    const io = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry, i) => {
            const node = entry.target as HTMLElement
            node.style.transitionDelay = `${i * 70}ms`
            node.dataset.reveal = 'in'
            window.setTimeout(() => (node.style.transitionDelay = ''), 900 + i * 70)
            io.unobserve(node)
          })
      },
      { threshold: 0.08 },
    )
    el.querySelectorAll<HTMLElement>(blocks).forEach((node) => {
      if (node.dataset.reveal !== 'in') node.dataset.reveal = 'wait'
      io.observe(node)
    })
    return () => io.disconnect()
  }, [root, enabled, blocks, key])

  useEffect(() => {
    const el = root.current
    if (!enabled || !el) return
    let lit: HTMLElement | null = null
    let tilted: HTMLElement | null = null
    let frame = 0
    let last: PointerEvent | null = null
    const flat = (clearGlow = false) => {
      clearSurfaceTilt(tilted, clearGlow)
      tilted = null
    }
    const draw = () => {
      frame = 0
      if (!last) return
      const over = last.target as Element
      const next = over.closest<HTMLElement>(SURFACES)
      if (next !== lit) {
        lit?.removeAttribute('data-lit')
        lit = next
      }
      if (next) setSurfaceGlow(next, last.clientX, last.clientY)
      const tilt = over.closest<HTMLElement>(TILTS)
      if (tilt !== tilted) flat()
      if (tilt) {
        const strength = tilt.matches('.balance') ? 7 : 9
        setSurfaceTilt(tilt, last.clientX, last.clientY, strength)
        tilted = tilt
      }
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      last = e
      if (!frame) frame = requestAnimationFrame(draw)
    }
    const leave = () => {
      clearSurfaceTilt(lit)
      lit = null
      flat(true)
    }
    const keys = (e: KeyboardEvent) => {
      const on = e.target as HTMLElement
      if (e.key !== '/' || e.metaKey || e.ctrlKey || on.matches('input, select, textarea')) return
      e.preventDefault()
      search.current?.()
      requestAnimationFrame(() => el.querySelector<HTMLInputElement>('.search input')?.focus())
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    window.addEventListener('keydown', keys)
    return () => {
      cancelAnimationFrame(frame)
      leave()
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
      window.removeEventListener('keydown', keys)
    }
  }, [root, enabled])
}

/** Sending money, with the activity list beside it so the new payment is seen arriving. */
export function DeskTransfer({ payee, onPayee }: { payee: number; onPayee: (i: number) => void }) {
  const { lang } = useDashboard()
  return (
    <div className="desk-flow">
      <div className="desk-flow-main"><BoldTransfer payee={payee} onPayee={onPayee} /></div>
      <section className="panel desk-flow-side">
        <SectionHeader title={copy[lang].activity} />
        <TransactionList limit={6} />
      </section>
    </div>
  )
}

export function usePayee() {
  return useState(0)
}
