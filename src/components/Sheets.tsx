import { useState } from 'react'
import { BILL_PRESETS, QUICK_RECIPIENTS, THEME_OPTIONS } from '../data/mockData.ts'
import type {
  AccountScope,
  ActiveSheet,
  CardItem,
  NotificationItem,
  ThemeVariant,
} from '../types.ts'
import type { CurrencyCode } from '../utils/format.ts'
import { formatMoney } from '../utils/format.ts'
import { TokenGlyph } from './Icons.tsx'

interface SheetsProps {
  sheet: ActiveSheet
  onClose: () => void
  cards: CardItem[]
  currency: CurrencyCode
  hideBalances: boolean
  accountScope: AccountScope
  onChangeScope: (scope: AccountScope) => void
  theme: ThemeVariant
  onSelectTheme: (theme: ThemeVariant) => void
  notifications: NotificationItem[]
  onMarkAllRead: () => void
  onSendMoney: (recipient: string, amountUsd: number, mode: 'fiat' | 'crypto') => void
  onTopUp: (amountUsd: number, target: 'savings' | string) => void
  onUpdateLimit: (cardId: string, newLimit: number) => void
  onPayBill: (title: string, amountUsd: number) => void
  onNotifyToast: (msg: string) => void
}

export function Sheets({
  sheet,
  onClose,
  cards,
  currency,
  hideBalances,
  accountScope,
  onChangeScope,
  theme,
  onSelectTheme,
  notifications,
  onMarkAllRead,
  onSendMoney,
  onTopUp,
  onUpdateLimit,
  onPayBill,
  onNotifyToast,
}: SheetsProps) {
  const [sendMode, setSendMode] = useState<'fiat' | 'crypto'>(
    sheet?.type === 'send' && sheet.defaultMode ? sheet.defaultMode : 'fiat',
  )
  const [recipient, setRecipient] = useState(QUICK_RECIPIENTS[0].name)
  const [amountInput, setAmountInput] = useState('125')
  const [topUpTarget, setTopUpTarget] = useState<string>(
    sheet?.type === 'topup' && sheet.targetCardId ? sheet.targetCardId : 'savings',
  )
  const [topUpAmount, setTopUpAmount] = useState(500)

  const limitCard = sheet?.type === 'limits' ? cards.find((c) => c.id === sheet.cardId) : null
  const [draftLimit, setDraftLimit] = useState<number>(limitCard?.monthlyLimit ?? 15245)

  if (!sheet) return null

  return (
    <div className="sheet-backdrop" onClick={onClose} role="presentation">
      <div className="sheet-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="sheet-handle" />

        {sheet.type === 'send' && (
          <div className="sheet-body">
            <div className="sheet-header">
              <h2>Send Money</h2>
              <div className="segmented-pill segmented-pill--sm">
                <button
                  type="button"
                  className={`segmented-pill__btn ${sendMode === 'fiat' ? 'is-active' : ''}`}
                  onClick={() => setSendMode('fiat')}
                >
                  Cash
                </button>
                <button
                  type="button"
                  className={`segmented-pill__btn ${sendMode === 'crypto' ? 'is-active' : ''}`}
                  onClick={() => setSendMode('crypto')}
                >
                  Crypto
                </button>
              </div>
            </div>

            <div className="recipient-strip">
              {QUICK_RECIPIENTS.map((person) => (
                <button
                  key={person.name}
                  type="button"
                  className={`recipient-chip ${recipient === person.name ? 'is-active' : ''}`}
                  onClick={() => setRecipient(person.name)}
                >
                  <span className="recipient-chip__dot" style={{ background: person.color }}>
                    {person.tag}
                  </span>
                  <span>{person.name.split(' ')[0]}</span>
                </button>
              ))}
            </div>

            <label className="sheet-label">
              Amount (USD)
              <input
                type="number"
                min="1"
                step="1"
                className="sheet-amount-input"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
              />
            </label>

            <div className="preset-row">
              {[50, 125, 250, 500].map((val) => (
                <button
                  key={val}
                  type="button"
                  className={`preset-pill ${Number(amountInput) === val ? 'is-active' : ''}`}
                  onClick={() => setAmountInput(String(val))}
                >
                  ${val}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="primary-cta"
              onClick={() => {
                const parsed = Math.max(1, Number(amountInput) || 0)
                onSendMoney(recipient, parsed, sendMode)
                onClose()
              }}
            >
              Send ${Math.max(1, Number(amountInput) || 0).toLocaleString('en-US')} to {recipient}
            </button>
          </div>
        )}

        {sheet.type === 'topup' && (
          <div className="sheet-body">
            <div className="sheet-header">
              <h2>Add Money</h2>
            </div>

            <div className="target-list">
              <button
                type="button"
                className={`target-option ${topUpTarget === 'savings' ? 'is-active' : ''}`}
                onClick={() => setTopUpTarget('savings')}
              >
                <span>Savings Account ··2983</span>
                <span>Instant</span>
              </button>
              {cards.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  className={`target-option ${topUpTarget === card.id ? 'is-active' : ''}`}
                  onClick={() => setTopUpTarget(card.id)}
                >
                  <span>
                    {card.label} ··{card.last4}
                  </span>
                  <span>{formatMoney(card.balance, currency, hideBalances, { noCents: true })}</span>
                </button>
              ))}
            </div>

            <div className="preset-row">
              {[100, 250, 500, 1000].map((val) => (
                <button
                  key={val}
                  type="button"
                  className={`preset-pill ${topUpAmount === val ? 'is-active' : ''}`}
                  onClick={() => setTopUpAmount(val)}
                >
                  +${val}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="primary-cta"
              onClick={() => {
                onTopUp(topUpAmount, topUpTarget)
                onClose()
              }}
            >
              Confirm +${topUpAmount.toLocaleString('en-US')} Deposit
            </button>
          </div>
        )}

        {sheet.type === 'receive' && (
          <div className="sheet-body sheet-center">
            <h2>Get Paid / Receive</h2>
            <p className="sheet-sub">Scan QR or share your unified handle &amp; multi-chain address</p>

            <div className="qr-box" aria-hidden="true">
              <svg width="132" height="132" viewBox="0 0 21 21" fill="#111214">
                <rect x="0" y="0" width="7" height="7" rx="1.2" />
                <rect x="1.5" y="1.5" width="4" height="4" rx="0.6" fill="#fff" />
                <rect x="2.5" y="2.5" width="2" height="2" rx="0.3" />
                <rect x="14" y="0" width="7" height="7" rx="1.2" />
                <rect x="15.5" y="1.5" width="4" height="4" rx="0.6" fill="#fff" />
                <rect x="16.5" y="2.5" width="2" height="2" rx="0.3" />
                <rect x="0" y="14" width="7" height="7" rx="1.2" />
                <rect x="1.5" y="15.5" width="4" height="4" rx="0.6" fill="#fff" />
                <rect x="2.5" y="16.5" width="2" height="2" rx="0.3" />
                <rect x="9" y="2" width="2" height="2" />
                <rect x="9" y="6" width="3" height="2" />
                <rect x="9" y="10" width="3" height="3" rx="0.5" />
                <rect x="2" y="9" width="2" height="3" />
                <rect x="5" y="10" width="2" height="2" />
                <rect x="14" y="9" width="3" height="2" />
                <rect x="18" y="10" width="3" height="3" />
                <rect x="10" y="15" width="2" height="2" />
                <rect x="13" y="14" width="3" height="3" />
                <rect x="17" y="16" width="4" height="2" />
                <rect x="14" y="19" width="3" height="2" />
                <rect x="9" y="19" width="2" height="2" />
              </svg>
            </div>

            <div className="copy-address-pill">
              <span>@kelly.dawn · 0x71C...9A4E</span>
              <button
                type="button"
                className="copy-btn"
                onClick={() => {
                  if (typeof navigator !== 'undefined' && navigator.clipboard) {
                    navigator.clipboard.writeText('@kelly.dawn').catch(() => {})
                  }
                  onNotifyToast('Handle @kelly.dawn copied')
                }}
              >
                Copy
              </button>
            </div>
          </div>
        )}

        {sheet.type === 'limits' && limitCard && (
          <div className="sheet-body">
            <div className="sheet-header">
              <h2>Monthly Spend Limit</h2>
              <span className="muted-label">
                {limitCard.label} ··{limitCard.last4}
              </span>
            </div>

            <div className="limit-readout">
              <strong>{formatMoney(draftLimit, currency, false, { noCents: true })}</strong>
              <span>Spent so far: {formatMoney(limitCard.spentThisMonth, currency, false, { noCents: true })}</span>
            </div>

            <input
              type="range"
              min={Math.max(5000, limitCard.spentThisMonth)}
              max={25000}
              step={500}
              value={draftLimit}
              onChange={(e) => setDraftLimit(Number(e.target.value))}
              className="limit-slider"
            />

            <button
              type="button"
              className="primary-cta"
              onClick={() => {
                onUpdateLimit(limitCard.id, draftLimit)
                onClose()
              }}
            >
              Save Monthly Limit
            </button>
          </div>
        )}

        {sheet.type === 'bills' && (
          <div className="sheet-body">
            <div className="sheet-header">
              <h2>Pay Bills &amp; Airtime</h2>
            </div>
            <div className="target-list">
              {BILL_PRESETS.map((bill) => (
                <button
                  key={bill.id}
                  type="button"
                  className="bill-row"
                  onClick={() => {
                    onPayBill(bill.name, bill.amount)
                    onClose()
                  }}
                >
                  <span className="bill-emoji">{bill.tag}</span>
                  <div className="bill-info">
                    <strong>{bill.name}</strong>
                    <span>{bill.detail}</span>
                  </div>
                  <strong className="bill-amt">${bill.amount.toFixed(2)}</strong>
                </button>
              ))}
            </div>
          </div>
        )}

        {sheet.type === 'accounts' && (
          <div className="sheet-body">
            <div className="sheet-header">
              <h2>Switch Vault View</h2>
            </div>

            <div className="target-list">
              {(
                [
                  { id: 'combined', title: 'Total Vault', sub: 'Savings + Multi-Chain Crypto' },
                  { id: 'savings', title: 'Savings Account ··2983', sub: 'USD Checking & Debit Cards' },
                  { id: 'crypto', title: 'Wallet 1', sub: 'BTC · XMR · ETH · USDT' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`target-option ${accountScope === item.id ? 'is-active' : ''}`}
                  onClick={() => {
                    onChangeScope(item.id)
                    onClose()
                  }}
                >
                  <div>
                    <strong style={{ display: 'block', textAlign: 'left' }}>{item.title}</strong>
                    <span className="muted-label">{item.sub}</span>
                  </div>
                  <span>{accountScope === item.id ? 'Active' : 'Select'}</span>
                </button>
              ))}
            </div>

            <div className="sheet-subheader">Header Theme</div>
            <div className="theme-chip-row">
              {THEME_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`theme-mini-chip ${theme === opt.id ? 'is-active' : ''}`}
                  onClick={() => onSelectTheme(opt.id)}
                >
                  <span className={`theme-dot theme-dot--${opt.id}`} />
                  <span>{opt.name.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {sheet.type === 'notifications' && (
          <div className="sheet-body">
            <div className="sheet-header">
              <h2>Notifications</h2>
              <button type="button" className="section-link" onClick={onMarkAllRead}>
                Mark all read
              </button>
            </div>
            <div className="target-list">
              {notifications.map((n) => (
                <div key={n.id} className={`notif-card ${n.unread ? 'is-unread' : ''}`}>
                  <div className="notif-card__top">
                    <strong>{n.title}</strong>
                    <span>{n.time}</span>
                  </div>
                  <p>{n.body}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {sheet.type === 'transaction' && (
          <div className="sheet-body sheet-center">
            <span
              className="tx-avatar tx-avatar--lg"
              style={{
                background: sheet.transaction.badgeBg,
                color: sheet.transaction.badgeColor,
              }}
            >
              {sheet.transaction.badgeText}
            </span>
            <h2>{sheet.transaction.title}</h2>
            <p className="sheet-sub">{sheet.transaction.timestamp}</p>
            <div
              className={`receipt-amount ${sheet.transaction.amount >= 0 ? 'is-positive' : 'is-negative'}`}
            >
              {formatMoney(sheet.transaction.amount, currency, hideBalances, { signed: true })}
            </div>
            <div className="receipt-meta">
              <div>
                <span>Account</span>
                <strong>{sheet.transaction.accountTag}</strong>
              </div>
              <div>
                <span>Category</span>
                <strong>{sheet.transaction.category}</strong>
              </div>
              <div>
                <span>Reference</span>
                <strong>{sheet.transaction.reference}</strong>
              </div>
            </div>
          </div>
        )}

        {sheet.type === 'asset' && (
          <div className="sheet-body sheet-center">
            <TokenGlyph symbol={sheet.asset.symbol} size={48} />
            <h2>
              {sheet.asset.name} ({sheet.asset.symbol})
            </h2>
            <p className="sheet-sub">
              {sheet.asset.holdings} {sheet.asset.symbol} held
            </p>
            <div className="receipt-amount">
              {formatMoney(sheet.asset.holdings * sheet.asset.priceUsd, currency, hideBalances)}
            </div>
            <div className="receipt-meta">
              <div>
                <span>Spot Price</span>
                <strong>${sheet.asset.priceUsd.toLocaleString('en-US', { maximumFractionDigits: 2 })}</strong>
              </div>
              <div>
                <span>24h Change</span>
                <strong className="is-positive">+{sheet.asset.change24h.toFixed(1)}%</strong>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
