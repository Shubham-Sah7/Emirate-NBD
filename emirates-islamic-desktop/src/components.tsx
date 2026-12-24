import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import type { Account, Card, Status, Transaction } from './data.ts'
import { Icon } from './Icon.tsx'
import { brand } from './theme.ts'

const format = new Intl.NumberFormat('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export function Amount({ value, hidden, signed }: { value: number; hidden: boolean; signed?: boolean }) {
  return (
    <span className="amount">
      {signed && !hidden && (value > 0 ? '+' : '−')}
      <span className="code">AED</span> {hidden ? <span role="img" aria-label="hidden">••••••</span> : format.format(Math.abs(value))}
    </span>
  )
}

export function Button({ variant = 'primary', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'text' }) {
  return <button type="button" className={`btn btn-${variant}`} {...props} />
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  )
}

export function SectionHeader({ id, title, children }: { id: string; title: string; children?: ReactNode }) {
  return (
    <div className="section-header">
      <h2 id={id}>{title}</h2>
      {children}
    </div>
  )
}

export function QuickAction({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <button type="button" className="quick-action" onClick={onClick}>
      <Icon name={icon} />
      {label}
    </button>
  )
}

export function AccountRow({ account, hidden, onClick }: { account: Account; hidden: boolean; onClick: () => void }) {
  return (
    <li>
      <button type="button" className="row" onClick={onClick}>
        <span className="tile"><Icon name={account.icon} /></span>
        <span className="row-main">
          <strong>{account.name}</strong>
          <small>{account.type} {account.number}</small>
        </span>
        <span className="row-end">
          <strong><Amount value={account.balance} hidden={hidden} /></strong>
          <small>Available</small>
        </span>
      </button>
    </li>
  )
}

/** The bars of the Emirates Islamic emblem, taken from the official logo file. */
function Emblem() {
  if (brand !== 'ei') return <span />
  return (
    <svg className="emblem" viewBox="0 0 34 31.4" fill="currentColor" aria-hidden="true">
      <rect width="22.3" height="7.85" rx=".77" />
      <rect y="11.77" width="22.3" height="7.85" rx=".77" />
      <rect y="23.55" width="22.3" height="7.85" rx=".77" />
      <rect x="26.16" width="7.72" height="31.4" rx=".77" />
    </svg>
  )
}

export function CardRow({ card, locked, hidden, onClick }: { card: Card; locked: boolean; hidden: boolean; onClick: () => void }) {
  return (
    <li>
      <button type="button" className="row" onClick={onClick}>
        <span className={`card-thumb look-${card.kind}`}>
          <Emblem />
          <i>VISA</i>
        </span>
        <span className="row-main">
          <strong>{card.name}</strong>
          <small>{card.number}{locked && ', locked'}</small>
        </span>
        <span className="row-end">
          <strong><Amount value={card.amount} hidden={hidden} /></strong>
          <small>{card.label}{card.kind === 'credit' && `, ${card.detail.toLowerCase().replace('jan', 'Jan')}`}</small>
        </span>
      </button>
    </li>
  )
}

export function BankCard({ card, locked, holder }: { card: Card; locked: boolean; holder: string }) {
  return (
    <div className={`bank-card look-${card.kind} ${locked ? 'is-locked' : ''}`}>
      <div className="bank-card-top">
        <Emblem />
        <Icon name={locked ? 'lock' : 'contactless'} />
      </div>
      <div className="chip" />
      <div className="bank-card-number">•••• •••• •••• {card.number.slice(-4)}</div>
      <div className="bank-card-foot">
        <span>{holder}<small>Valid to {card.expiry}</small></span>
        <span className="scheme">VISA<small>{card.tier}</small></span>
      </div>
    </div>
  )
}

const STATUS_ICON: Record<Status, string> = { Completed: 'check_circle', Pending: 'schedule', Declined: 'error' }

export function StatusLabel({ status }: { status: Status }) {
  return (
    <span className={`status status-${status.toLowerCase()}`}>
      <Icon name={STATUS_ICON[status]} size={16} />
      {status}
    </span>
  )
}

export function TransactionRow({ tx, hidden, onOpen }: { tx: Transaction; hidden: boolean; onOpen: () => void }) {
  return (
    <tr onClick={onOpen}>
      <td>
        <button type="button" className="merchant">
          <Icon name={tx.icon} size={22} />
          {tx.party}
        </button>
      </td>
      <td>{tx.detail}</td>
      <td>{tx.category}</td>
      <td>{tx.date}</td>
      <td><StatusLabel status={tx.status} /></td>
      <td className={`tx-amount ${tx.amount > 0 ? 'is-in' : ''} ${tx.status === 'Declined' ? 'is-declined' : ''}`}>
        <Amount value={tx.amount} hidden={hidden} signed />
      </td>
    </tr>
  )
}

export function OfferFeature({ image, tag, title, detail, onClick }: { image: string; tag: string; title: string; detail: string; onClick: () => void }) {
  return (
    <button type="button" className="offer" onClick={onClick}>
      <img src={image} alt="" />
      <span className="offer-panel">
        <small>{tag}</small>
        <strong>{title}</strong>
        <small>{detail}</small>
      </span>
    </button>
  )
}

export function OfferRow({ image, title, detail, onClick }: { image: string; title: string; detail: string; onClick: () => void }) {
  return (
    <li>
      <button type="button" className="row" onClick={onClick}>
        <img className="offer-thumb" src={image} alt="" />
        <span className="row-main"><strong>{title}</strong><small>{detail}</small></span>
        <Icon name="chevron_right" size={20} />
      </button>
    </li>
  )
}

export function SidePanel({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])
  return (
    <dialog ref={ref} className="side-panel" aria-label={title} onClose={onClose} onClick={(e) => e.target === ref.current && ref.current?.close()}>
      <div className="side-panel-body">
        <header>
          <h2>{title}</h2>
          <button type="button" className="icon-btn" aria-label="Close" onClick={() => ref.current?.close()}><Icon name="close" /></button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
