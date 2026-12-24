import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { accounts, cards, content, icons, normalise, totalBalance, transactions, type Content } from './content'
import { themeVariables, type Brand, type Lang } from './theme'

const iconFiles = import.meta.glob<string>('./icons/*/*.svg', { query: '?raw', import: 'default', eager: true })

/** Icons that point along the reading direction. Bell, search, person and card icons never flip. */
const DIRECTIONAL = new Set(['chevron_right', 'arrow_forward', 'logout'])

type State = {
  brand: Brand
  lang: Lang
  t: Content
  hidden: boolean
  toggleHidden: () => void
  query: string
  setQuery: (value: string) => void
  onLanguage: () => void
}
const DashboardContext = createContext<State | null>(null)
export const useDashboard = () => useContext(DashboardContext)!

/** One root for every combination: Brand mode + Language mode. */
export function Dashboard({ brand, lang, onLanguage, children }: {
  brand: Brand
  lang: Lang
  onLanguage: () => void
  children: ReactNode
}) {
  const [hidden, setHidden] = useState(false)
  const [query, setQuery] = useState('')
  return (
    <DashboardContext value={{ brand, lang, t: content[lang], hidden, toggleHidden: () => setHidden(!hidden), query, setQuery, onLanguage }}>
      <div className="theme" dir={lang === 'ar' ? 'rtl' : 'ltr'} lang={lang} data-brand={brand} style={themeVariables(brand, lang)}>
        {children}
      </div>
    </DashboardContext>
  )
}

/* Primitives */

export function Icon({ name, size = 24 }: { name: string; size?: number }) {
  const { brand } = useDashboard()
  return (
    <span
      className={DIRECTIONAL.has(name) ? 'icon is-directional' : 'icon'}
      aria-hidden="true"
      style={{ width: size, height: size }}
      dangerouslySetInnerHTML={{ __html: iconFiles[`./icons/${brand}/${name}.svg`] }}
    />
  )
}

/** Both banks use one official lockup that carries the Arabic and English names. It is never mirrored. */
export function Logo({ height }: { height: number }) {
  const { brand } = useDashboard()
  return brand === 'enbd' ? (
    <img className="logo" src="/brand/enbd-logo.png" alt="بنك الإمارات دبي الوطني Emirates NBD" style={{ height }} />
  ) : (
    <img className="logo" src="/brand/ei-logo.svg" alt="الإمارات الإسلامي Emirates Islamic" style={{ height: height * 0.78 }} />
  )
}

/** Masked numbers read left to right in both languages. */
export const Ltr = ({ children }: { children: ReactNode }) => <bdi dir="ltr" className="ltr">{children}</bdi>

const format = new Intl.NumberFormat('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** The figure is isolated left to right, so the sign and the dirham symbol stay on the correct side. */
export function Amount({ value, signed = false }: { value: number; signed?: boolean }) {
  const { hidden, lang, t } = useDashboard()
  const symbol = lang === 'ar' ? <i className="dirham" aria-label="درهم">{'\uEADF'}</i> : <small>AED</small>
  if (hidden) return <bdi dir="ltr" className="amount" aria-label={t.hiddenAmount}>••••••</bdi>
  const sign = !signed ? '' : value > 0 ? '+' : '−'
  return (
    <bdi dir="ltr" className={signed && value > 0 ? 'amount is-in' : 'amount'}>
      {sign}{symbol} {format.format(Math.abs(value))}
    </bdi>
  )
}

export function SectionHeader({ title, action, children }: { title: string; action?: string; children?: ReactNode }) {
  return (
    <div className="section-header">
      <h2>{title}</h2>
      {children}
      {action && (
        <button className="text-button" aria-label={`${action}: ${title}`}>{action}<Icon name="chevron_right" size={20} /></button>
      )}
    </div>
  )
}

export function SearchField({ placeholder }: { placeholder: string }) {
  const { query, setQuery } = useDashboard()
  return (
    <label className="search">
      <Icon name="search" size={22} />
      <input type="search" value={query} placeholder={placeholder} aria-label={placeholder} onChange={(e) => setQuery(e.target.value)} />
    </label>
  )
}

export function LanguageButton() {
  const { lang, t, onLanguage } = useDashboard()
  return <button className="language" lang={lang === 'ar' ? 'en' : 'ar'} onClick={onLanguage}>{t.switchLanguage}</button>
}

export function NotificationButton() {
  const { t } = useDashboard()
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])
  return (
    <div className="menu-root" ref={root}>
      <button className="icon-button" aria-expanded={open} aria-label={`${t.notifications}, ${t.unread}`} onClick={() => setOpen(!open)}>
        <Icon name="notifications" size={26} /><i className="badge">3</i>
      </button>
      {open && <div className="menu" role="dialog" aria-label={t.notifications}><h2>{t.notifications}</h2><NotificationList /></div>}
    </div>
  )
}

/* Financial components */

export function BalanceOverview({ children, action }: { children?: ReactNode; action: string }) {
  const { hidden, toggleHidden, t, lang } = useDashboard()
  return (
    <section className="balance" aria-label={t.total}>
      <div className="balance-main">
        <div className="balance-label">
          {t.total}
          <button className="icon-button" onClick={toggleHidden} aria-label={hidden ? t.show : t.hide}>
            <Icon name={hidden ? 'visibility_off' : 'visibility'} size={22} />
          </button>
        </div>
        <div className="balance-value">
          {lang === 'en' && <small>{t.currency}</small>}
          <bdi dir="ltr" className="figure" aria-label={hidden ? t.hiddenAmount : undefined}>{hidden ? '••••••' : format.format(totalBalance)}</bdi>
          {lang === 'ar' && <small>{t.currency}</small>}
        </div>
        <button className="balance-action">{action}<Icon name="chevron_right" size={20} /></button>
      </div>
      {children}
    </section>
  )
}

export function QuickActions({ labels, names }: { labels: string[]; names: string[] }) {
  const { t } = useDashboard()
  return (
    <nav className="quick" aria-label={t.quickNav} style={{ gridTemplateColumns: `repeat(${labels.length}, 1fr)` }}>
      {labels.map((label, i) => (
        <button key={label} className="quick-item"><Icon name={names[i]} size={26} />{label}</button>
      ))}
    </nav>
  )
}

export function AccountList() {
  const { t } = useDashboard()
  return (
    <ul className="rows has-amounts">
      {accounts.map((account, i) => (
        <li key={account.number}>
          <button className="row">
            <span className="tile"><Icon name={account.icon} /></span>
            <span className="row-text"><b>{t.accountItems[i].name}</b><span>{t.accountItems[i].type} <Ltr>{account.number}</Ltr></span></span>
            <span className="row-end"><b><Amount value={account.balance} /></b><span>{t.available}</span></span>
          </button>
        </li>
      ))}
    </ul>
  )
}

/** Card art is a picture of the physical card, so it does not mirror. */
function BankCard({ kind }: { kind: string }) {
  const { brand } = useDashboard()
  return (
    <span className={`bank-card is-${kind}`} dir="ltr" aria-hidden="true">
      {brand === 'enbd' ? <img src="/brand/enbd-mark-white.png" alt="" /> : <i className="ei-mark" />}
      <em>VISA</em>
    </span>
  )
}

export function CardList() {
  const { t } = useDashboard()
  return (
    <ul className="rows card-rows">
      {cards.map((card, i) => {
        const words = t.cardItems[i]
        return (
          <li key={card.number} className="card-row">
            <BankCard kind={card.kind} />
            <span className="row-text"><b>{words.name}</b><span><Ltr>{card.number}</Ltr></span></span>
            <span className="card-meta">
              <span>{words.label}<i className="dot">·</i>{words.detail}</span>
              <b><Amount value={card.amount} /></b>
            </span>
            <button className="button is-secondary" aria-label={`${t.manage}: ${words.name}`}>{t.manage}</button>
          </li>
        )
      })}
    </ul>
  )
}

type Filter = 'all' | 'in' | 'out'

function useTransactions(filter: Filter) {
  const { t, query } = useDashboard()
  const wanted = normalise(query.trim())
  return transactions
    .map((item, i) => ({ ...item, ...t.transactionItems[i], statusText: t.status[item.status] }))
    .filter((item) => filter === 'all' || (filter === 'in') === item.amount > 0)
    .filter((item) => normalise(`${item.party} ${item.detail} ${item.category} ${item.statusText}`).includes(wanted))
}

export function TransactionList({ limit }: { limit: number }) {
  const { t } = useDashboard()
  const items = useTransactions('all').slice(0, limit)
  if (!items.length) return <p className="empty">{t.noResults}</p>
  return (
    <ul className="rows has-amounts">
      {items.map((item) => (
        <li key={item.party}>
          <button className="row">
            <span className="tile"><Icon name={item.icon} /></span>
            <span className="row-text"><b>{item.party}</b><span>{item.detail}</span></span>
            <span className="row-end">
              <b><Amount value={item.amount} signed /></b>
              <span>{item.date}<i className="dot">·</i><span className={`status is-${item.status}`}>{item.statusText}</span></span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

export function TransactionPanel() {
  const { t } = useDashboard()
  const [filter, setFilter] = useState<Filter>('all')
  const items = useTransactions(filter)
  return (
    <section className="panel">
      <SectionHeader title={t.transactions} action={t.viewAll}>
        <div className="filters" role="group" aria-label={t.transactions}>
          {(['all', 'in', 'out'] as const).map((key) => (
            <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>{t.filters[key]}</button>
          ))}
        </div>
      </SectionHeader>
      <table className="table">
        <thead>
          <tr>
            <th>{t.columns.party}</th><th>{t.columns.detail}</th><th>{t.columns.category}</th>
            <th>{t.columns.date}</th><th>{t.columns.status}</th><th className="is-amount">{t.columns.amount}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.party}>
              <td><span className="merchant"><Icon name={item.icon} size={22} />{item.party}</span></td>
              <td>{item.detail}</td>
              <td>{item.category}</td>
              <td>{item.date}</td>
              <td><span className={`status is-${item.status}`}>{item.statusText}</span></td>
              <td className="is-amount"><Amount value={item.amount} signed /></td>
            </tr>
          ))}
        </tbody>
      </table>
      {!items.length && <p className="empty">{t.noResults}</p>}
    </section>
  )
}

/* Dashboard components */

export function NotificationList({ limit }: { limit?: number }) {
  const { t, hidden } = useDashboard()
  const mask = (text: string) => (hidden ? text.replace(/[\d,]+\.\d{2}/, '••••••') : text)
  return (
    <ul className="notices">
      {t.alertItems.slice(0, limit).map((item, i) => (
        <li key={item.title} className={i === 0 ? 'notice is-urgent' : 'notice'}>
          <Icon name={icons.alerts[i]} />
          <span className="row-text"><b>{item.title}</b><span>{mask(item.detail)} {item.number && <Ltr>{item.number}</Ltr>}</span></span>
          <button className="text-button" aria-label={`${item.action}: ${item.title}`}>{item.action}</button>
        </li>
      ))}
    </ul>
  )
}

export function OfferCard() {
  const { brand, t } = useDashboard()
  return (
    <button className="offer">
      <img src={`/brand/${brand}-offer.jpg`} alt="" />
      <span className="offer-text"><span>{t.offer.tag}</span><b>{t.offer.title}</b><span>{t.offer.detail}</span></span>
    </button>
  )
}

function LinkRows({ items, names }: { items: { title: string; detail: string }[]; names: string[] }) {
  return (
    <ul className="rows">
      {items.map((item, i) => (
        <li key={item.title}>
          <button className="row">
            <span className="tile"><Icon name={names[i]} /></span>
            <span className="row-text"><b>{item.title}</b><span>{item.detail}</span></span>
            <Icon name="chevron_right" size={20} />
          </button>
        </li>
      ))}
    </ul>
  )
}

export function MoreOffers() {
  const { t } = useDashboard()
  return <LinkRows items={t.moreOffers} names={icons.offers} />
}

export function WealthServices() {
  const { brand, t } = useDashboard()
  return <LinkRows items={[...t.services[brand], ...t.sharedServices]} names={icons.services} />
}
