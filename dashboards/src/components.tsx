import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react'
import { Tick } from './Details'
import { SwipeRow, type SwipeAction } from './Fine'
import { Roll } from './motion'
import { useDashboard, type NavDestination } from './DashboardStateContext'
import {
  ALL_QUICK_ACTIONS,
  beneficiaries,
  cashFlowMonths,
  formatAmount,
  initialOffers,
  pendingApprovals,
  serviceCatalog,
  uiText,
  wealthServiceLinks,
  type Status,
} from './data'

const iconFiles = import.meta.glob<string>('./icons/*/*.svg', { query: '?raw', import: 'default', eager: true })

/* Primitives */

const DIRECTIONAL_ICONS = new Set(['chevron_right', 'arrow_forward'])

export function Icon({ name, size = 24 }: { name: string; size?: number }) {
  const { brand } = useDashboard()
  const cls = DIRECTIONAL_ICONS.has(name) ? 'icon is-directional' : 'icon'
  return (
    <span
      className={cls}
      aria-hidden="true"
      style={{ width: size, height: size }}
      dangerouslySetInnerHTML={{ __html: iconFiles[`./icons/${brand}/${name}.svg`] ?? '' }}
    />
  )
}

export function Logo({ height }: { height: number }) {
  const { brand } = useDashboard()
  return brand === 'enbd' ? (
    <img className="logo" src="/brand/enbd-logo.png" alt="Emirates NBD" style={{ height }} />
  ) : (
    <img className="logo" src="/brand/ei-logo.svg" alt="Emirates Islamic" style={{ height: height * 0.78 }} />
  )
}

export function NotificationBell({ size = 24 }: { size?: number }) {
  const { unreadCount, setActiveModal } = useDashboard()
  return (
    <button
      type="button"
      className="icon-button"
      onClick={() => setActiveModal({ type: 'notifications' })}
      aria-label={`Notifications and messages, ${unreadCount} unread`}
    >
      <Icon name="notifications" size={size} />
      {unreadCount > 0 && <i className="badge">{unreadCount}</i>}
    </button>
  )
}

export function UserAvatar({ className = '' }: { className?: string }) {
  return (
    <span className={className ? `avatar ${className}` : 'avatar'} aria-hidden="true">
      <img src="/avatar.jpg?v=2" alt="" />
    </span>
  )
}

export function SkeletonRows({ rows = 2 }: { rows?: number }) {
  return (
    <div className="state-skeletons" aria-hidden="true">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="skeleton-row" />
      ))}
    </div>
  )
}

export function EmptyStateNotice({ message }: { message: string }) {
  return <p className="empty-state">{message}</p>
}

export function ToastBanner({ desktop = false }: { desktop?: boolean }) {
  const { toast } = useDashboard()
  if (!toast) return null
  return (
    <div
      key={toast}
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={desktop ? 'toast-banner toast-banner--desktop' : 'toast-banner'}
    >
      <Tick />
      <span>{toast}</span>
    </div>
  )
}

export function Amount({
  value,
  signed = false,
  declined = false,
}: {
  value: number
  signed?: boolean
  declined?: boolean
}) {
  const { hidden, lang } = useDashboard()
  if (hidden) {
    return (
      <span className="amount" aria-label={uiText[lang].amountHidden}>
        <small>AED</small> ••••••
      </span>
    )
  }
  const sign = declined ? '' : !signed ? '' : value > 0 ? '+' : '−'
  const cls = declined
    ? 'amount is-declined'
    : signed && value > 0
      ? 'amount is-in'
      : 'amount'
  const formatted = formatAmount(value)
  const dot = formatted.lastIndexOf('.')
  const whole = dot >= 0 ? formatted.slice(0, dot) : formatted
  const dec = dot >= 0 ? formatted.slice(dot) : ''
  return (
    <span className={cls} dir="ltr">
      {sign}
      <small>AED</small> {whole}
      {dec && <span className="amount-dec">{dec}</span>}
    </span>
  )
}

export function SectionHeader({
  title,
  action,
  onAction,
}: {
  title: string
  action?: string
  onAction?: () => void
}) {
  const { lang } = useDashboard()
  const resolvedAction = action === 'View all' ? uiText[lang].viewAll : action
  return (
    <div className="section-header">
      <h2>{title}</h2>
      {resolvedAction && (
        <button className="text-button" onClick={onAction} aria-label={`${resolvedAction}: ${title}`}>
          {resolvedAction}
          <Icon name="chevron_right" size={20} />
        </button>
      )}
    </div>
  )
}

/* Global Search with Accounts, Approvals, Beneficiaries, Transactions & Services */
export function SearchField({ placeholder }: { placeholder: string }) {
  const {
    brand,
    lang,
    searchQuery,
    setSearchQuery,
    accounts,
    cards,
    transactions,
    setNavTab,
    setActiveModal,
    showToast,
  } = useDashboard()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const q = searchQuery.trim().toLowerCase()
  const matchedAccounts = accounts.filter(
    (a) => a.name[brand].toLowerCase().includes(q) || a.nameAr[brand].includes(q) || a.number.includes(q),
  )
  const matchedCards = cards.filter(
    (c) => c.name[brand].toLowerCase().includes(q) || c.nameAr[brand].includes(q) || c.number.includes(q),
  )
  const matchedApprovals = pendingApprovals.filter(
    (a) =>
      a.title.toLowerCase().includes(q) ||
      a.titleAr.includes(q) ||
      a.detail.toLowerCase().includes(q) ||
      a.detailAr.includes(q),
  )
  const matchedBeneficiaries = beneficiaries.filter(
    (b) =>
      b.name.toLowerCase().includes(q) ||
      b.nameAr.includes(q) ||
      b.bank.toLowerCase().includes(q) ||
      b.bankAr.includes(q),
  )
  const matchedTx = transactions.filter(
    (t) =>
      t.party.toLowerCase().includes(q) ||
      (t.partyAr && t.partyAr.includes(q)) ||
      t.category[lang].toLowerCase().includes(q) ||
      t.detail[brand][lang].toLowerCase().includes(q),
  )
  const matchedServices = serviceCatalog[brand].filter(
    (s) =>
      s.title.toLowerCase().includes(q) ||
      s.titleAr.includes(q) ||
      s.detail.toLowerCase().includes(q) ||
      s.detailAr.includes(q),
  )

  const totalMatches =
    matchedAccounts.length +
    matchedCards.length +
    matchedApprovals.length +
    matchedBeneficiaries.length +
    matchedTx.length +
    matchedServices.length

  const closeSearch = () => {
    setOpen(false)
    setSearchQuery('')
  }

  return (
    <div ref={wrapRef} className="search-wrap">
      <label className="search">
        <Icon name="search" size={22} />
        <input
          type="search"
          placeholder={placeholder}
          aria-label="Global search across accounts, transactions, approvals, and beneficiaries"
          value={searchQuery}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setSearchQuery(e.target.value)
            setOpen(true)
          }}
        />
        {(open || searchQuery) && (
          <button
            type="button"
            className="search-clear"
            onClick={closeSearch}
            aria-label={uiText[lang].closeSearch}
          >
            ✕
          </button>
        )}
      </label>

      {open && (
        <div className="search-popover" role="region" aria-label="Search results">
          {totalMatches === 0 ? (
            <div className="search-empty">
              <strong>
                {uiText[lang].searchNoMatches} "{searchQuery}"
              </strong>
              <span>{uiText[lang].searchEmptyHint}</span>
            </div>
          ) : (
            <div className="search-groups">
              {matchedApprovals.length > 0 && (
                <div className="search-group">
                  <span className="search-group-label">{uiText[lang].searchGroupApprovals}</span>
                  {matchedApprovals.map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      className="search-item"
                      onClick={() => {
                        showToast(lang === 'ar' ? `تم فتح: ${app.titleAr}` : `Opened approval: ${app.title}`)
                        closeSearch()
                      }}
                    >
                      <Icon name="shield" size={18} />
                      <span className="search-item-text">
                        <b>{lang === 'ar' ? app.titleAr : app.title}</b>
                        <span>{lang === 'ar' ? app.detailAr : app.detail}</span>
                      </span>
                      <span className="search-tag is-warn">{lang === 'ar' ? app.statusAr : app.status}</span>
                    </button>
                  ))}
                </div>
              )}

              {matchedBeneficiaries.length > 0 && (
                <div className="search-group">
                  <span className="search-group-label">{uiText[lang].searchGroupBeneficiaries}</span>
                  {matchedBeneficiaries.map((ben) => (
                    <button
                      key={ben.id}
                      type="button"
                      className="search-item"
                      onClick={() => {
                        setNavTab('transfer')
                        closeSearch()
                      }}
                    >
                      <span className="search-ben-av">
                        <img src={ben.avatar} alt="" />
                      </span>
                      <span className="search-item-text">
                        <b>{lang === 'ar' ? ben.nameAr : ben.name}</b>
                        <span>
                          {lang === 'ar' ? ben.bankAr : ben.bank} · <bdi dir="ltr">{ben.iban}</bdi>
                        </span>
                      </span>
                      <span className="search-tag">{uiText[lang].sendAction}</span>
                    </button>
                  ))}
                </div>
              )}

              {(matchedAccounts.length > 0 || matchedCards.length > 0) && (
                <div className="search-group">
                  <span className="search-group-label">{uiText[lang].searchGroupAccountsCards}</span>
                  {matchedAccounts.map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      className="search-item"
                      onClick={() => {
                        setNavTab('accounts')
                        closeSearch()
                      }}
                    >
                      <Icon name={acc.icon} size={18} />
                      <span className="search-item-text">
                        <b>{lang === 'ar' ? acc.nameAr[brand] : acc.name[brand]}</b>
                        <span dir="ltr">{acc.number}</span>
                      </span>
                      <Amount value={acc.balance} />
                    </button>
                  ))}
                  {matchedCards.map((card) => (
                    <button
                      key={card.id}
                      type="button"
                      className="search-item"
                      onClick={() => {
                        setActiveModal({ type: 'manage-card', cardId: card.id })
                        closeSearch()
                      }}
                    >
                      <Icon name="credit_card" size={18} />
                      <span className="search-item-text">
                        <b>{lang === 'ar' ? card.nameAr[brand] : card.name[brand]}</b>
                        <span dir="ltr">{card.number}</span>
                      </span>
                      <Amount value={card.amount} />
                    </button>
                  ))}
                </div>
              )}

              {matchedTx.length > 0 && (
                <div className="search-group">
                  <span className="search-group-label">{uiText[lang].searchGroupTransactions}</span>
                  {matchedTx.slice(0, 3).map((tx) => (
                    <button
                      key={tx.id}
                      type="button"
                      className="search-item"
                      onClick={() => {
                        setActiveModal({ type: 'transaction', tx })
                        closeSearch()
                      }}
                    >
                      <Icon name={tx.icon} size={18} />
                      <span className="search-item-text">
                        <b>{lang === 'ar' && tx.partyAr ? tx.partyAr : tx.party}</b>
                        <span>
                          {tx.date[lang]} · {uiText[lang].statusMap[tx.status]}
                        </span>
                      </span>
                      <Amount value={tx.amount} signed declined={tx.status === 'Declined'} />
                    </button>
                  ))}
                </div>
              )}

              {matchedServices.length > 0 && (
                <div className="search-group">
                  <span className="search-group-label">{uiText[lang].searchGroupServices}</span>
                  {matchedServices.slice(0, 2).map((srv) => (
                    <button
                      key={srv.id}
                      type="button"
                      className="search-item"
                      onClick={() => {
                        setNavTab('services')
                        closeSearch()
                      }}
                    >
                      <Icon name={srv.icon} size={18} />
                      <span className="search-item-text">
                        <b>{lang === 'ar' ? srv.titleAr : srv.title}</b>
                        <span>{lang === 'ar' ? srv.detailAr : srv.detail}</span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export function TransactionStatus({ status }: { status: Status }) {
  const { lang } = useDashboard()
  return (
    <span className={`status-pill is-${status.toLowerCase()}`}>
      <i className="status-dot" aria-hidden="true" />
      {uiText[lang].statusMap[status]}
    </span>
  )
}

export function QuickSendBar({ onPick }: { onPick?: (payee: number) => void }) {
  const { lang, setNavTab } = useDashboard()
  return (
    <div className="quick-send-bar" aria-label={uiText[lang].sendAgain}>
      <span className="quick-send-title">{uiText[lang].sendAgain}</span>
      <div className="quick-send-list">
        {beneficiaries.map((ben, i) => (
          <button
            key={ben.id}
            type="button"
            className="quick-send-chip"
            onClick={() => {
              onPick?.(i)
              setNavTab('transfer')
            }}
            title={`${ben.name} · ${ben.bank}`}
          >
            <span className="quick-send-av">
              <img src={ben.avatar} alt="" />
            </span>
            <span>{ben.short[lang]}</span>
          </button>
        ))}
        <button type="button" className="quick-send-chip is-add" onClick={() => setNavTab('transfer')}>
          <span className="quick-send-av">
            <Icon name="person_add" size={16} />
          </span>
          <span>{uiText[lang].newPayeeShort}</span>
        </button>
      </div>
    </div>
  )
}

export function CashFlowCard() {
  const { lang, hidden } = useDashboard()
  const [selected, setSelected] = useState(cashFlowMonths.length - 1)
  const maxVal = Math.max(...cashFlowMonths.map((m) => m.inVal))
  const current = cashFlowMonths[selected] ?? cashFlowMonths[cashFlowMonths.length - 1]
  return (
    <section className="panel cashflow-card" aria-label={uiText[lang].cashFlow}>
      <div className="cashflow-head">
        <div className="cashflow-title-row">
          <h2>{uiText[lang].cashFlow}</h2>
          <span className="cf-month-tag">{current.month[lang]}</span>
        </div>
        <div className="cashflow-kpis">
          <span className="cf-kpi is-in">
            <i />
            {uiText[lang].inflowLabel}:{' '}
            <b key={`in-${selected}`}>{hidden ? 'AED ••••' : <Amount value={current.inVal} signed />}</b>
          </span>
          <span className="cf-kpi is-out">
            <i />
            {uiText[lang].outflowLabel}:{' '}
            <b key={`out-${selected}`}>{hidden ? 'AED ••••' : <Amount value={-current.outVal} signed />}</b>
          </span>
        </div>
      </div>
      <div className="cashflow-bars" role="group" aria-label={uiText[lang].cashFlow}>
        {cashFlowMonths.map((item, idx) => {
          const inPct = Math.round((item.inVal / maxVal) * 100)
          const outPct = Math.round((item.outVal / maxVal) * 100)
          const active = idx === selected
          return (
            <button
              key={item.month.en}
              type="button"
              aria-pressed={active}
              className={`cf-col ${active ? 'is-active' : ''}`}
              onClick={() => setSelected(idx)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setSelected(idx)}
            >
              <span className="cf-bar-pair">
                <span className="cf-bar is-in" style={{ height: `${inPct}%` }} />
                <span className="cf-bar is-out" style={{ height: `${Math.max(12, outPct)}%` }} />
              </span>
              <small>{item.month[lang]}</small>
            </button>
          )
        })}
      </div>
    </section>
  )
}

/* Financial components */

export function BalanceOverview({ children, action }: { children?: ReactNode; action: string }) {
  const { hidden, toggleHidden, totalBalance, lang, setNavTab, dataState } = useDashboard()
  if (dataState === 'loading') {
    return (
      <section className="balance is-loading" aria-label="Loading balance">
        <div className="skeleton-line w-40" />
        <div className="skeleton-line w-70 h-lg" />
        <div className="skeleton-line w-30" />
      </section>
    )
  }
  const actionLabel =
    action === 'View all accounts' ? uiText[lang].viewAllAccounts : uiText[lang].viewDetails
  return (
    <section className="balance" aria-label={uiText[lang].totalAvailable}>
      <div className="balance-main">
        <div className="balance-label">
          <span className="balance-label-group">
            {uiText[lang].totalAvailable}
            <span className="balance-sync-pill">
              <i aria-hidden="true" />
              {uiText[lang].syncedBadge}
            </span>
          </span>
          <button
            className="icon-button"
            onClick={toggleHidden}
            aria-label={hidden ? 'Show balances' : 'Hide balances'}
          >
            <Icon name={hidden ? 'visibility_off' : 'visibility'} size={22} />
          </button>
        </div>
        <div className="balance-value">
          <Roll value={totalBalance} />
        </div>
        <button className="balance-action" onClick={() => setNavTab('accounts')}>
          {actionLabel}
          <Icon name="chevron_right" size={20} />
        </button>
      </div>
      {children}
    </section>
  )
}

export function QuickActions({
  limit,
  items,
  onPick,
}: {
  limit?: number
  onPick?: (payee: number) => void
  items?: { label: string; icon: string }[]
}) {
  const { quickActionIds, cards, setNavTab, setActiveModal, lang } = useDashboard()

  if (items) {
    return (
      <nav className="quick" aria-label="Quick actions" style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>
        {items.map((item) => (
          <button key={item.label} className="quick-item">
            <span className="quick-icon-well">
              <Icon name={item.icon} size={26} />
            </span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    )
  }

  const creditCard = cards.find((c) => c.kind === 'credit')
  const hasDue = Boolean(creditCard && creditCard.amount > 0)

  const resolved = quickActionIds
    .map((id) => ALL_QUICK_ACTIONS.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a))
    .filter((a) => (a.id === 'qa-pay-card' ? hasDue : true))

  const visible = resolved.slice(0, limit ?? 4)
  if (visible.length < (limit ?? 4)) {
    for (const fallback of ALL_QUICK_ACTIONS) {
      if (visible.length >= (limit ?? 4)) break
      if (!visible.some((v) => v.id === fallback.id) && (fallback.id !== 'qa-pay-card' || hasDue)) {
        visible.push(fallback)
      }
    }
  }

  const handleAction = (target: (typeof ALL_QUICK_ACTIONS)[number]['target']) => {
    if (target === 'pay-card') setActiveModal({ type: 'pay-card' })
    else if (target === 'transfer' || target === 'bills' || target === 'beneficiaries') {
      if (target === 'bills') onPick?.(1)
      setNavTab('transfer')
    }
    else if (target === 'cards') setNavTab('cards')
    else if (target === 'services') setNavTab('services')
    else if (target === 'wealth') setNavTab('wealth')
  }

  return (
    <div className="quick-shell">
      <nav
        className="quick"
        aria-label="Quick actions"
        style={{ gridTemplateColumns: `repeat(${visible.length}, 1fr)` }}
      >
        {visible.map((item) => (
          <button
            key={item.id}
            className={`quick-item ${item.urgentBadge ? 'is-urgent' : ''}`}
            onClick={() => handleAction(item.target)}
          >
            {item.urgentBadge && <span className="quick-urgent-pill">{item.urgentBadge[lang]}</span>}
            <span className="quick-icon-well">
              <Icon name={item.icon} size={26} />
            </span>
            <span>{item.label[lang]}</span>
          </button>
        ))}
      </nav>
      <button
        type="button"
        className="quick-customize-btn"
        onClick={() => setActiveModal({ type: 'customize-actions' })}
        aria-label={uiText[lang].customizeShortcutsLabel}
      >
        {uiText[lang].customise}
      </button>
    </div>
  )
}

export function AccountList() {
  const { accounts, brand, lang, setNavTab, dataState } = useDashboard()
  if (dataState === 'loading') return <SkeletonRows rows={2} />
  if (dataState === 'empty') return <EmptyStateNotice message={uiText[lang].emptyAccounts} />
  return (
    <ul className="account-bento-grid">
      {accounts.map((account, idx) => (
        <li key={account.id}>
          <button
            className={`account-bento-card ${idx === 0 ? 'is-featured' : ''}`}
            onClick={() => setNavTab('accounts')}
          >
            <div className="acct-bento-top">
              <span className="tile">
                <Icon name={account.icon} size={20} />
              </span>
              <span className="acct-mask-pill" dir="ltr">
                {account.number}
              </span>
            </div>
            <div className="acct-bento-mid">
              <b>{lang === 'ar' ? account.nameAr[brand] : account.name[brand]}</b>
              <span>{account.rateLabel[brand][lang]}</span>
            </div>
            <div className="acct-bento-bottom">
              <div>
                <strong>
                  <Amount value={account.balance} />
                </strong>
                <small>{uiText[lang].available}</small>
              </div>
              <svg className="acct-spark" width="64" height="24" viewBox="0 0 64 24" fill="none" aria-hidden="true">
                <path
                  pathLength="1"
                  d={idx === 0 ? 'M2 19 C14 18, 22 10, 32 13 C42 16, 50 5, 62 3' : 'M2 15 C14 12, 22 18, 34 11 C46 5, 54 9, 62 6'}
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </button>
        </li>
      ))}
    </ul>
  )
}

export function BankCard({ kind, number, frozen }: { kind: 'credit' | 'debit'; number: string; frozen?: boolean }) {
  const { brand } = useDashboard()
  return (
    <span className={`bank-card is-${kind} is-${brand} ${frozen ? 'is-frozen' : ''}`} aria-hidden="true">
      {brand === 'enbd' ? <img src="/brand/enbd-mark-white.png" alt="" /> : <><i /><i /></>}
      <svg className="card-chip" width="16" height="12" viewBox="0 0 16 12" fill="none">
        <rect x="0.5" y="0.5" width="15" height="11" rx="2" stroke="currentColor" strokeOpacity="0.6" fill="currentColor" fillOpacity="0.2" />
        <path d="M5.5 0.5V11.5M10.5 0.5V11.5M0.5 6H15.5" stroke="currentColor" strokeOpacity="0.45" strokeWidth="0.8" />
      </svg>
      <span className="card-last4">{number.slice(-4)}</span>
      <em>VISA</em>
    </span>
  )
}

export function CardList() {
  const { cards, brand, lang, setActiveModal, dataState } = useDashboard()
  if (dataState === 'loading') return <SkeletonRows rows={2} />
  if (dataState === 'empty') return <EmptyStateNotice message={uiText[lang].emptyCards} />
  return (
    <ul className="rows">
      {cards.map((card) => {
        const availableCredit = card.creditLimit ? Math.max(0, card.creditLimit - card.amount) : null
        return (
          <li key={card.id} className="row card-row">
            <BankCard kind={card.kind} number={card.number} frozen={card.frozen} />
            <span className="row-text">
              <b>{lang === 'ar' ? card.nameAr[brand] : card.name[brand]}</b>
              <span>
                <span dir="ltr">{card.number}</span> {card.frozen ? `· ${uiText[lang].frozen}` : ''}
              </span>
            </span>
            <span className="card-meta">
              <span>
                {card.label[lang]} · {card.detail[brand][lang]}
                {availableCredit !== null && (
                  <span className="wide-only">
                    {' '}
                    · {uiText[lang].availShort} <Amount value={availableCredit} />
                  </span>
                )}
              </span>
              <b>
                <Amount value={card.amount} />
              </b>
            </span>
            <button
              className="button is-secondary"
              onClick={() => setActiveModal({ type: 'manage-card', cardId: card.id })}
              aria-label={`Manage ${card.name[brand]}`}
            >
              {uiText[lang].manage}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export function TransactionList({ limit = 6, onRepeat }: { limit?: number; onRepeat?: (payee: number) => void }) {
  const { transactions, brand, lang, setActiveModal, dataState, showToast, setNavTab } = useDashboard()
  const actionsFor = (party: string): SwipeAction[] => {
    const payee = beneficiaries.findIndex((b) => b.name === party || b.name.startsWith(`${party} `))
    const receipt = {
      label: lang === 'ar' ? 'الإيصال' : 'Receipt',
      icon: <Icon name="receipt_long" size={20} />,
      run: () => showToast(lang === 'ar' ? 'تم تنزيل الإيصال' : 'Receipt downloaded'),
    }
    if (payee < 0) return [receipt]
    return [
      {
        label: lang === 'ar' ? 'تكرار' : 'Repeat',
        icon: <Icon name="swap_horiz" size={20} />,
        run: () => {
          onRepeat?.(payee)
          setNavTab('transfer')
        },
      },
      receipt,
    ]
  }
  if (dataState === 'loading') return <SkeletonRows rows={3} />
  if (dataState === 'empty') return <EmptyStateNotice message={uiText[lang].emptyTransactions} />

  const sliced = transactions.slice(0, limit)
  const todayItems = sliced.filter((t) => t.dayGroup === 'Today')
  const earlierItems = sliced.filter((t) => t.dayGroup !== 'Today')

  const renderGroup = (label: string, list: typeof sliced) => {
    if (list.length === 0) return null
    return (
      <div className="tx-day-group">
        <div className="tx-day-label">{label}</div>
        <ul className="rows">
          {list.map((item) => {
            const declined = item.status === 'Declined'
            const row = (
                <button
                  className="row"
                  onClick={() => setActiveModal({ type: 'transaction', tx: item })}
                >
                  <span className="tile">
                    <Icon name={item.icon} />
                  </span>
                  <span className="row-text">
                    <b>{lang === 'ar' && item.partyAr ? item.partyAr : item.party}</b>
                    <span>
                      {item.detail[brand][lang]}
                      {item.dayGroup !== 'Today' && <span className="narrow-only"><i> · </i>{item.date[lang]}</span>}
                      <span className="wide-only"> ·{' '}
                      {lang === 'ar'
                        ? item.cardOrAccount.replace(/^Current|^Savings/, (t) => (t === 'Current' ? 'الجاري' : 'التوفير')).replace(/ ?•.*/, ' ')
                        : ''}
                      <bdi dir="ltr" style={{ whiteSpace: 'nowrap' }}>
                        {lang === 'ar' ? item.cardOrAccount.replace(/^[^•]*/, '') : item.cardOrAccount}
                      </bdi>
                      </span>
                    </span>
                  </span>
                  <span className="row-end">
                    <b>
                      <Amount value={item.amount} signed declined={declined} />
                    </b>
                    <span className={item.status === 'Completed' ? 'wide-only' : undefined}>
                      <span className="wide-only">{item.date[lang]} · </span>
                      <TransactionStatus status={item.status} />
                    </span>
                  </span>
                </button>
            )
            return <li key={item.id}>{onRepeat ? <SwipeRow actions={actionsFor(item.party)}>{row}</SwipeRow> : row}</li>
          })}
        </ul>
      </div>
    )
  }

  return (
    <>
      {renderGroup(uiText[lang].today, todayItems)}
      {renderGroup(uiText[lang].earlierThisWeek, earlierItems)}
    </>
  )
}

export function TransactionTable() {
  const { transactions, brand, lang, setActiveModal, dataState } = useDashboard()
  if (dataState === 'loading') return <SkeletonRows rows={3} />
  if (dataState === 'empty') return <EmptyStateNotice message={uiText[lang].emptyTransactions} />
  return (
    <table className="table">
      <caption className="sr-only">{uiText[lang].recentTransactions}</caption>
      <thead>
        <tr>
          <th>{uiText[lang].merchant}</th>
          <th>{uiText[lang].description}</th>
          <th>{uiText[lang].category}</th>
          <th>{uiText[lang].date}</th>
          <th>{uiText[lang].status}</th>
          <th className="is-end">{uiText[lang].amount}</th>
        </tr>
      </thead>
      <tbody>
        {transactions.map((item) => {
          const declined = item.status === 'Declined'
          return (
            <tr
              key={item.id}
              className="clickable-row"
              onClick={() => setActiveModal({ type: 'transaction', tx: item })}
            >
              <td>
                <button
                  type="button"
                  className="merchant table-row-btn"
                  onClick={(e) => {
                    e.stopPropagation()
                    setActiveModal({ type: 'transaction', tx: item })
                  }}
                >
                  <span className="merchant-icon-well">
                    <Icon name={item.icon} size={18} />
                  </span>
                  <span>{lang === 'ar' && item.partyAr ? item.partyAr : item.party}</span>
                </button>
              </td>
              <td>{item.detail[brand][lang]}</td>
              <td>{item.category[lang]}</td>
              <td>{item.date[lang]}</td>
              <td>
                <TransactionStatus status={item.status} />
              </td>
              <td className="is-end">
                <Amount value={item.amount} signed declined={declined} />
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

/* Dashboard components */

export function NotificationList({ limit = 3 }: { limit?: number }) {
  const { messages, cards, lang, hidden, setNavTab, setActiveModal } = useDashboard()
  const paid = cards.every((c) => c.kind !== 'credit' || c.amount <= 0)
  const [paidBefore] = useState(paid)
  const handleNoticeAction = (target: 'pay-card' | 'services' | 'accounts') => {
    if (target === 'pay-card') setActiveModal({ type: 'pay-card' })
    else if (target === 'services') setNavTab('services')
    else setNavTab('accounts')
  }

  return (
    <ul className="rows">
      {messages.filter((m) => !(paidBefore && m.actionTarget === 'pay-card')).slice(0, limit).map((item) => paid && item.actionTarget === 'pay-card' ? (
        <li key={item.id} className="row notice is-paid">
          <Tick />
          <span className="row-text"><b>{lang === 'ar' ? 'تم سداد البطاقة' : 'Card paid'}</b></span>
        </li>
      ) : (
        <li key={item.id} className={item.urgent ? 'row notice is-urgent' : 'row notice'}>
          <Icon name={item.icon} />
          <span className="row-text">
            <b>{item.title[lang]}</b>
            <span>{hidden ? item.detail[lang].replace(/AED [\d,.]+/, 'AED ••••') : item.detail[lang]}</span>
          </span>
          <button
            className="text-button"
            onClick={() => handleNoticeAction(item.actionTarget)}
            aria-label={`${item.action[lang]}: ${item.title[lang]}`}
          >
            {item.action[lang]}
          </button>
        </li>
      ))}
    </ul>
  )
}

export function OfferCard() {
  const { brand, lang, offerDismissed, dismissOffer, restoreOffer, activeOffers, openOffer } = useDashboard()
  const { main } = initialOffers

  if (offerDismissed) {
    return (
      <div className="offer-dismissed">
        <span>{uiText[lang].travelOfferHidden}</span>
        <button type="button" className="text-button" onClick={restoreOffer}>
          {uiText[lang].restoreOffer}
        </button>
      </div>
    )
  }

  return (
    <div className="offer-wrap">
      <button className="offer" onClick={(e) => openOffer(e, main.id)}>
        <img src={`/brand/${brand}-offer.jpg`} alt="" />
        <span className="offer-text">
          <span>{main.tag[lang]}{activeOffers.includes(main.id) && ` · ${uiText[lang].offerActive}`}</span>
          <b>{main.title[lang]}</b>
          <span>{main.detail[brand][lang]}</span>
        </span>
      </button>
      <button
        type="button"
        className="offer-dismiss-btn"
        onClick={dismissOffer}
        aria-label={uiText[lang].dismissOffer}
        title={uiText[lang].dismissOffer}
      >
        ✕
      </button>
    </div>
  )
}

function LinkRows({
  items,
  onClick,
}: {
  items: { title: string; detail: string; icon: string }[]
  onClick?: (title: string, e: ReactMouseEvent) => void
}) {
  return (
    <ul className="rows">
      {items.map((item) => (
        <li key={item.title}>
          <button className="row" onClick={(e) => onClick?.(item.title, e)}>
            <span className="tile">
              <Icon name={item.icon} />
            </span>
            <span className="row-text">
              <b>{item.title}</b>
              <span>{item.detail}</span>
            </span>
            <Icon name="chevron_right" size={20} />
          </button>
        </li>
      ))}
    </ul>
  )
}

export function MoreOffers() {
  const { openOffer, lang } = useDashboard()
  const localized = initialOffers.more.map((o) => ({
    title: o.title[lang],
    detail: o.detail[lang],
    icon: o.icon,
  }))
  return <LinkRows items={localized} onClick={(title, e) => openOffer(e, initialOffers.more.find((o) => o.title[lang] === title)!.id)} />
}

export function WealthServices() {
  const { brand, lang, setNavTab } = useDashboard()
  return (
    <LinkRows
      items={wealthServiceLinks[brand][lang]}
      onClick={(title) => {
        if (
          title.toLowerCase().includes('invest') ||
          title.toLowerCase().includes('foreign') ||
          title.includes('الاستثمار') ||
          title.includes('استثمار') ||
          title.includes('عملات')
        ) {
          setNavTab('wealth')
        } else {
          setNavTab('services')
        }
      }}
    />
  )
}

export type { NavDestination }
