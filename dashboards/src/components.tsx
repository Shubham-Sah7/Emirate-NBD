import { useState, type ReactNode } from 'react'
import { useDashboard, type NavDestination } from './DashboardStateContext'
import {
  ALL_QUICK_ACTIONS,
  beneficiaries,
  customer,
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

export function UserAvatar() {
  return (
    <span className="avatar" aria-hidden="true">
      {customer.initial}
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
  return <div className={desktop ? 'toast-banner toast-banner--desktop' : 'toast-banner'}>{toast}</div>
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
  const { hidden } = useDashboard()
  if (hidden) return <span className="amount" aria-label="Amount hidden">AED ••••••</span>
  const sign = declined ? '' : !signed ? '' : value > 0 ? '+' : '−'
  const cls = declined
    ? 'amount is-declined'
    : signed && value > 0
      ? 'amount is-in'
      : 'amount'
  return (
    <span className={cls} dir="ltr">
      {sign}
      <small>AED</small> {formatAmount(value)}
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

  const q = searchQuery.trim().toLowerCase()
  const matchedAccounts = accounts.filter(
    (a) => a.name[brand].toLowerCase().includes(q) || a.nameAr[brand].includes(q) || a.number.includes(q),
  )
  const matchedCards = cards.filter(
    (c) => c.name[brand].toLowerCase().includes(q) || c.nameAr[brand].includes(q) || c.number.includes(q),
  )
  const matchedApprovals = pendingApprovals.filter(
    (a) => a.title.toLowerCase().includes(q) || a.detail.toLowerCase().includes(q),
  )
  const matchedBeneficiaries = beneficiaries.filter(
    (b) => b.name.toLowerCase().includes(q) || b.bank.toLowerCase().includes(q),
  )
  const matchedTx = transactions.filter(
    (t) =>
      t.party.toLowerCase().includes(q) ||
      (t.partyAr && t.partyAr.includes(q)) ||
      t.category[lang].toLowerCase().includes(q) ||
      t.detail[brand][lang].toLowerCase().includes(q),
  )
  const matchedServices = serviceCatalog[brand].filter(
    (s) => s.title.toLowerCase().includes(q) || s.detail.toLowerCase().includes(q),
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
    <div className="search-wrap">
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
            aria-label="Close search"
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
                        showToast(`Opened approval: ${app.title}`)
                        closeSearch()
                      }}
                    >
                      <Icon name="shield" size={18} />
                      <span className="search-item-text">
                        <b>{app.title}</b>
                        <span>{app.detail}</span>
                      </span>
                      <span className="search-tag is-warn">{app.status}</span>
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
                      <Icon name="person" size={18} />
                      <span className="search-item-text">
                        <b>{ben.name}</b>
                        <span>
                          {ben.bank} · <span dir="ltr">{ben.iban}</span>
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
                        <b>{srv.title}</b>
                        <span>{srv.detail}</span>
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
  return <span className={`status is-${status.toLowerCase()}`}>{uiText[lang].statusMap[status]}</span>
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
    <section className="balance" aria-label="Total available balance">
      <div className="balance-main">
        <div className="balance-label">
          {uiText[lang].totalAvailable}
          <button
            className="icon-button"
            onClick={toggleHidden}
            aria-label={hidden ? 'Show balances' : 'Hide balances'}
          >
            <Icon name={hidden ? 'visibility_off' : 'visibility'} size={22} />
          </button>
        </div>
        <div className="balance-value">
          <Amount value={totalBalance} />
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
}: {
  limit?: number
  items?: { label: string; icon: string }[]
}) {
  const { quickActionIds, cards, setNavTab, setActiveModal, lang } = useDashboard()

  if (items) {
    return (
      <nav className="quick" aria-label="Quick actions" style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>
        {items.map((item) => (
          <button key={item.label} className="quick-item">
            <Icon name={item.icon} size={26} />
            {item.label}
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
    else if (target === 'transfer' || target === 'bills' || target === 'beneficiaries') setNavTab('transfer')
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
            <Icon name={item.icon} size={24} />
            <span>{item.label[lang]}</span>
          </button>
        ))}
      </nav>
      <button
        type="button"
        className="quick-customize-btn"
        onClick={() => setActiveModal({ type: 'customize-actions' })}
        aria-label="Customise quick actions"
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
    <ul className="rows">
      {accounts.map((account) => (
        <li key={account.id}>
          <button className="row" onClick={() => setNavTab('accounts')}>
            <span className="tile">
              <Icon name={account.icon} />
            </span>
            <span className="row-text">
              <b>{lang === 'ar' ? account.nameAr[brand] : account.name[brand]}</b>
              <span>
                {account.type[lang]} <span dir="ltr">{account.number}</span> · {account.rateLabel[brand][lang]}
              </span>
            </span>
            <span className="row-end">
              <b>
                <Amount value={account.balance} />
              </b>
              <span>{uiText[lang].available}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

function BankCard({ kind, frozen }: { kind: 'credit' | 'debit'; frozen?: boolean }) {
  const { brand } = useDashboard()
  return (
    <span className={`bank-card is-${kind} is-${brand} ${frozen ? 'is-frozen' : ''}`} aria-hidden="true">
      {brand === 'enbd' ? <img src="/brand/enbd-mark-white.png" alt="" /> : <><i /><i /></>}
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
            <BankCard kind={card.kind} frozen={card.frozen} />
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
                  <>
                    {' '}
                    · {uiText[lang].availShort} <Amount value={availableCredit} />
                  </>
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

export function TransactionList({ limit = 6 }: { limit?: number }) {
  const { transactions, brand, lang, setActiveModal, dataState } = useDashboard()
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
            return (
              <li key={item.id}>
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
                      {item.detail[brand][lang]} · {item.cardOrAccount}
                    </span>
                  </span>
                  <span className="row-end">
                    <b>
                      <Amount value={item.amount} signed declined={declined} />
                    </b>
                    <span>
                      {item.date[lang]} · <TransactionStatus status={item.status} />
                    </span>
                  </span>
                </button>
              </li>
            )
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
                <span className="merchant">
                  <Icon name={item.icon} size={22} />
                  {lang === 'ar' && item.partyAr ? item.partyAr : item.party}
                </span>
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
  const { messages, lang, setNavTab, setActiveModal } = useDashboard()
  const handleNoticeAction = (target: 'pay-card' | 'services' | 'accounts') => {
    if (target === 'pay-card') setActiveModal({ type: 'pay-card' })
    else if (target === 'services') setNavTab('services')
    else setNavTab('accounts')
  }

  return (
    <ul className="rows">
      {messages.slice(0, limit).map((item) => (
        <li key={item.id} className={item.urgent ? 'row notice is-urgent' : 'row notice'}>
          <Icon name={item.icon} />
          <span className="row-text">
            <b>{item.title[lang]}</b>
            <span>{item.detail[lang]}</span>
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
  const { brand, lang, offerDismissed, dismissOffer, restoreOffer, setNavTab } = useDashboard()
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
      <button className="offer" onClick={() => setNavTab('offers')}>
        <img src={`/brand/${brand}-offer.jpg`} alt="" />
        <span className="offer-text">
          <span>{main.tag[lang]}</span>
          <b>{main.title[lang]}</b>
          <span>{main.detail[brand][lang]}</span>
        </span>
      </button>
      <button
        type="button"
        className="offer-dismiss-btn"
        onClick={dismissOffer}
        aria-label="Dismiss offer"
        title="Dismiss offer"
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
  onClick?: (title: string) => void
}) {
  return (
    <ul className="rows">
      {items.map((item) => (
        <li key={item.title}>
          <button className="row" onClick={() => onClick?.(item.title)}>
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
  const { setNavTab, lang } = useDashboard()
  const localized = initialOffers.more.map((o) => ({
    title: o.title[lang],
    detail: o.detail[lang],
    icon: o.icon,
  }))
  return <LinkRows items={localized} onClick={() => setNavTab('offers')} />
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
