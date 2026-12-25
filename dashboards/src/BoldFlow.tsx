import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Amount, Icon, Logo } from './components'
import { useDashboard } from './DashboardStateContext'
import { tap } from './Details'
import { useArrival, useLogoFlight } from './Fine'
import { beneficiaries, formatAmount, uiText } from './data'
import './flow.css'

/* Mobile prototype moments, used by both designs: opening the app and sending money. */

const copy = {
  en: {
    title: 'Send money',
    to: 'Send to',
    from: 'From',
    available: 'Available',
    slide: 'Slide to send',
    enter: 'Enter an amount',
    tooMuch: 'More than this account holds',
    sending: 'Sending',
    sent: 'Money sent',
    toName: 'To',
    left: 'Left in account',
    done: 'Done',
    again: 'Send more',
    remove: 'Delete last digit',
    payees: ['Sara', 'DEWA', 'Omar', 'Rahul', 'Arjun'],
    full: ['Sara Ahmed', 'DEWA', 'Omar Al Mansoor', 'Rahul Mehta', 'Arjun Nair'],
  },
  ar: {
    title: 'إرسال الأموال',
    to: 'إرسال إلى',
    from: 'من',
    available: 'المتاح',
    slide: 'اسحب للإرسال',
    enter: 'أدخل المبلغ',
    tooMuch: 'المبلغ أكبر من رصيد الحساب',
    sending: 'جارٍ الإرسال',
    sent: 'تم إرسال المبلغ',
    toName: 'إلى',
    left: 'المتبقي في الحساب',
    done: 'تم',
    again: 'إرسال مبلغ آخر',
    remove: 'حذف آخر رقم',
    payees: ['سارة', 'ديوا', 'عمر', 'راهول', 'أرجون'],
    full: ['سارة أحمد', 'هيئة كهرباء ومياه دبي', 'عمر المنصور', 'راهول ميهتا', 'أرجون ناير'],
  },
} as const

/** The one loading mark used everywhere: soft light turning inside a sphere. */
export function Orb({ size = 40 }: { size?: number }) {
  return (
    <span className="orb" style={{ width: size, height: size }} aria-hidden="true">
      <i /><i /><i />
    </span>
  )
}

/** The still brand screen. useLift moves its two parts. */
export function LaunchPanel() {
  return (
    <div className="b-launch is-panel" aria-hidden="true">
      <i className="launch-panel" />
      <Logo height={52} />
    </div>
  )
}

export function Launch() {
  const overlay = useRef<HTMLDivElement>(null)
  useLogoFlight(overlay)
  return (
    <div ref={overlay} className="b-launch" aria-hidden="true">
      <Logo height={52} />
    </div>
  )
}

/** Drag the knob across to confirm. Keyboard users press Enter on the knob. */
function SlideToSend({ label, disabled, onDone }: { label: string; disabled: boolean; onDone: () => void }) {
  const track = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; range: number; dir: number; p: number } | null>(null)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const set = (p: number) => track.current?.style.setProperty('--p', String(p))
  const finish = () => {
    set(1)
    tap(18)
    timer.current = window.setTimeout(onDone, 260)
  }
  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (disabled || !track.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const zoom = track.current.getBoundingClientRect().width / track.current.offsetWidth || 1
    drag.current = {
      x: e.clientX,
      range: (track.current.offsetWidth - 64) * zoom,
      dir: getComputedStyle(track.current).direction === 'rtl' ? -1 : 1,
      p: 0,
    }
    track.current.dataset.drag = ''
  }
  const move = (e: PointerEvent) => {
    const d = drag.current
    if (!d) return
    d.p = Math.min(1, Math.max(0, ((e.clientX - d.x) * d.dir) / d.range))
    set(d.p)
  }
  const up = () => {
    const d = drag.current
    if (!d) return
    drag.current = null
    delete track.current?.dataset.drag
    if (d.p > 0.85) finish()
    else set(0)
  }
  return (
    <div ref={track} className="slide" data-off={disabled || undefined}>
      <span className="slide-fill" />
      <span className="slide-label">{label}</span>
      <button
        type="button"
        aria-label={label}
        disabled={disabled}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onClick={(e) => e.detail === 0 && finish()}
      >
        <Icon name="arrow_forward" size={24} />
      </button>
    </div>
  )
}

export function BoldTransfer({ payee, onPayee }: { payee: number; onPayee: (i: number) => void }) {
  const { accounts, lang, hidden, setNavTab, submitTransfer } = useDashboard()
  const t = copy[lang]
  const [from, setFrom] = useState(accounts[0].id)
  const [typed, setTyped] = useState('')
  const [phase, setPhase] = useState<'edit' | 'sending' | 'sent'>('edit')
  const [nudge, setNudge] = useState(0)
  const chosen = useRef<HTMLSpanElement>(null)
  useArrival(chosen, 'payee')
  const account = accounts.find((a) => a.id === from) ?? accounts[0]
  const amount = Number(typed) || 0
  const over = phase === 'edit' && amount > account.balance

  useEffect(() => {
    if (phase !== 'sending') return
    const id = window.setTimeout(() => {
      const target = beneficiaries[payee]
      submitTransfer(from, target.name, amount, target.type === 'Utility' ? 'Utilities' : 'Transfer', {
        stay: true,
        partyAr: copy.ar.full[payee],
      })
      setPhase('sent')
    }, 2000)
    return () => window.clearTimeout(id)
    // Only a phase change starts or stops a transfer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  const press = (key: string) => {
    tap()
    const next = key === 'del' ? typed.slice(0, -1) : typed === '0' && key !== '.' ? key : typed === '' && key === '.' ? '0.' : typed + key
    const valid = /^\d{0,6}(\.\d{0,2})?$/.test(next)
    if (valid) setTyped(next)
    if (!valid || Number(next) > account.balance) setNudge((n) => n + 1)
  }
  // A real keyboard works too. Captured first, so digits never reach other shortcuts.
  const keyed = useRef(press)
  useEffect(() => {
    keyed.current = press
  })
  useEffect(() => {
    if (phase !== 'edit') return
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as Element).matches?.('input, select, textarea')) return
      const key = e.key === 'Backspace' ? 'del' : e.key
      if (!/^(\d|\.|del)$/.test(key)) return
      e.preventDefault()
      e.stopImmediatePropagation()
      keyed.current(key)
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [phase])

  const [whole, cents] = typed.split('.')
  const shown = (whole ? Number(whole).toLocaleString('en-US') : '0') + (cents === undefined ? '' : `.${cents}`)

  if (phase !== 'edit') {
    const sent = phase === 'sent'
    return (
      <div className="flow flow-result" data-phase={phase}>
        <div className="flight">
          <span className="flight-face"><img src="/avatar.jpg?v=2" alt="" /></span>
          <span className="flight-path"><i /><i /><i /><i /></span>
          <span className="flight-face"><img src={beneficiaries[payee].avatar} alt="" /></span>
          <span className="flight-core">
            {sent ? (
              <svg viewBox="0 0 40 40" aria-hidden="true"><path d="m11 20.500 6.500 6.500 12-14" pathLength="1" /></svg>
            ) : (
              <Orb size={76} />
            )}
          </span>
        </div>
        <p className="flow-status" role="status" key={phase}>{sent ? t.sent : t.sending}</p>
        <div className="flow-total"><Amount value={amount} /></div>
        {sent && (
          <>
            <dl className="flow-receipt">
              <div><dt>{t.toName}</dt><dd>{t.full[payee]}</dd></div>
              <div><dt>{t.from}</dt><dd>{account.type[lang]} <bdi dir="ltr">{account.number}</bdi></dd></div>
              <div><dt>{t.left}</dt><dd><Amount value={account.balance} /></dd></div>
            </dl>
            <div className="flow-end">
              <button type="button" onClick={() => { setTyped(''); setPhase('edit') }}>{t.again}</button>
              <button type="button" className="is-main" onClick={() => setNavTab('home')}>{t.done}</button>
            </div>
          </>
        )}
      </div>
    )
  }

  return (
    <div className="flow">
      <div className="flow-head">
        <button type="button" onClick={() => setNavTab('home')} aria-label={uiText[lang].backHome}>
          <Icon name="chevron_right" size={24} />
        </button>
        <h1>{t.title}</h1>
      </div>
      <div className="flow-payees" role="group" aria-label={t.to}>
        {t.payees.map((name, i) => (
          <button key={name} type="button" aria-pressed={i === payee} onClick={() => onPayee(i)}>
            <span ref={i === payee ? chosen : undefined}>
              <img src={beneficiaries[i].avatar} alt="" />
            </span>
            {name}
          </button>
        ))}
      </div>
      <div className="flow-from" role="group" aria-label={t.from} style={{ ['--i' as string]: accounts.indexOf(account) }}>
        {accounts.map((a) => (
          <button key={a.id} type="button" aria-pressed={a.id === from} onClick={() => setFrom(a.id)}>
            <b>{a.type[lang]}</b>
            <bdi dir="ltr">{hidden ? '••••••' : formatAmount(a.balance)}</bdi>
          </button>
        ))}
      </div>
      <div className="flow-amount" key={`n${over ? nudge : 0}`} data-over={over || undefined}>
        <output dir="ltr" data-empty={typed === '' || undefined} aria-label={`AED ${shown}`}>
          <small>AED</small>
          {[...shown].map((c, i) => <span key={`${shown.length - i}${c}`}>{c}</span>)}
        </output>
        <p role="status">{over ? t.tooMuch : ''}</p>
      </div>
      <div className="flow-chips" dir="ltr">
        {[100, 500, 1000].map((n) => (
          <button key={n} type="button" onClick={() => setTyped(String(n))}>{n.toLocaleString('en-US')}</button>
        ))}
      </div>
      <div className="flow-keys" dir="ltr">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del'].map((k) => (
          <button key={k} type="button" onClick={() => press(k)} aria-label={k === 'del' ? t.remove : k}>
            {k === 'del' ? (
              <svg viewBox="0 0 28 20" width="28" height="20" aria-hidden="true"><path d="M9 2h15a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9l-7-8zM13 7l6 6M19 7l-6 6" /></svg>
            ) : k}
          </button>
        ))}
      </div>
      <SlideToSend label={amount > 0 ? t.slide : t.enter} disabled={amount <= 0 || over} onDone={() => setPhase('sending')} />
    </div>
  )
}
