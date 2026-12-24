import { useState } from 'react'
import type { ActiveSheet, CardItem, TabId, TransactionItem } from '../types.ts'
import type { CurrencyCode } from '../utils/format.ts'
import { formatMoney } from '../utils/format.ts'
import {
  ChevronLeftIcon,
  EyeIcon,
  FreezeIcon,
  InfoIcon,
  LimitsGaugeIcon,
  MastercardMark,
  PlusIcon,
} from './Icons.tsx'

interface CardsViewProps {
  cards: CardItem[]
  selectedCardId: string
  onSelectCard: (id: string) => void
  onToggleFreeze: (id: string) => void
  currency: CurrencyCode
  hideBalances: boolean
  transactions: TransactionItem[]
  onNavigateTab: (tab: TabId) => void
  onOpenSheet: (sheet: ActiveSheet) => void
  onNotifyToast: (msg: string) => void
}

const TOTAL_SEGMENTS = 28

export function CardsView({
  cards,
  selectedCardId,
  onSelectCard,
  onToggleFreeze,
  currency,
  hideBalances,
  transactions,
  onNavigateTab,
  onOpenSheet,
  onNotifyToast,
}: CardsViewProps) {
  const [revealDetails, setRevealDetails] = useState(false)
  const [txFilter, setTxFilter] = useState<'all' | 'subscription' | 'food'>('all')

  const selectedCard = cards.find((c) => c.id === selectedCardId) ?? cards[0]
  const limitPct = Math.min(100, Math.round((selectedCard.spentThisMonth / Math.max(selectedCard.monthlyLimit, 1)) * 100))
  const filledSegments = Math.max(1, Math.round((limitPct / 100) * TOTAL_SEGMENTS))

  const cardTransactions = transactions.filter((tx) => {
    const matchesCard = tx.cardId === selectedCard.id || (!tx.cardId && tx.amount < 0)
    if (!matchesCard) return false
    if (txFilter === 'subscription') return tx.kind === 'subscription'
    if (txFilter === 'food') return tx.kind === 'food'
    return true
  })

  const handleCopyDetails = () => {
    setRevealDetails((prev) => !prev)
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(selectedCard.fullNumber).catch(() => {})
    }
    onNotifyToast(revealDetails ? 'Card details masked' : `Card ••${selectedCard.last4} details copied`)
  }

  return (
    <div className="screen-scroll light-page">
      <div className="light-page-inner">
        {/* Top Header (Image 1) */}
        <header className="page-header">
          <button
            type="button"
            className="header-round-btn"
            onClick={() => onNavigateTab('home')}
            aria-label="Back to Home"
          >
            <ChevronLeftIcon />
          </button>
          <h1 className="page-title">My Cards</h1>
          <button
            type="button"
            className="header-round-btn"
            onClick={() => onOpenSheet({ type: 'topup', targetCardId: selectedCard.id })}
            aria-label="Top up card"
          >
            <PlusIcon />
          </button>
        </header>

        {/* Card Selector Pills */}
        <div className="card-switcher-pills">
          {cards.map((card) => (
            <button
              key={card.id}
              type="button"
              className={`card-pill-tab ${card.id === selectedCard.id ? 'is-active' : ''}`}
              onClick={() => {
                onSelectCard(card.id)
                setRevealDetails(false)
              }}
            >
              <span>{card.label.split(' ')[0]}</span>
              <span className="card-pill-tab__last4">··{card.last4}</span>
            </button>
          ))}
        </div>

        {/* Stacked Physical Card Hero (Image 1) */}
        <div className="card-stack-wrap">
          <div className="card-ghost-back" aria-hidden="true" />
          <div className={`physical-card physical-card--${selectedCard.surface} ${selectedCard.frozen ? 'is-frozen' : ''}`}>
            <div className="physical-card__texture" aria-hidden="true" />

            <div className="physical-card__top">
              <span className="physical-card__label">{selectedCard.label}</span>
              <button
                type="button"
                className="physical-card__eye"
                onClick={() => setRevealDetails((prev) => !prev)}
                aria-label={revealDetails ? 'Hide card number' : 'Reveal card number'}
              >
                <EyeIcon hidden={!revealDetails} />
              </button>
            </div>

            <div className="physical-card__balance-group">
              <span className="physical-card__cap">Available Balance</span>
              <strong className="physical-card__balance">
                {formatMoney(selectedCard.balance, currency, hideBalances)}
              </strong>
            </div>

            <div className="physical-card__number">
              {revealDetails ? selectedCard.fullNumber : `••••  ••••  ••••  ${selectedCard.last4}`}
            </div>

            <div className="physical-card__bottom">
              <div className="physical-card__meta-group">
                <div>
                  <span className="physical-card__meta-label">Card Holder</span>
                  <span className="physical-card__meta-val">{selectedCard.holder}</span>
                </div>
                <div>
                  <span className="physical-card__meta-label">Expires</span>
                  <span className="physical-card__meta-val">{selectedCard.expiry}</span>
                </div>
                {revealDetails && (
                  <div>
                    <span className="physical-card__meta-label">CVV</span>
                    <span className="physical-card__meta-val">{selectedCard.cvv}</span>
                  </div>
                )}
              </div>
              <MastercardMark />
            </div>

            {selectedCard.frozen && (
              <div className="card-frozen-overlay">
                <span className="card-frozen-badge">
                  <FreezeIcon /> Card Frozen
                </span>
              </div>
            )}
          </div>
        </div>

        {/* 4 Card Control Tiles (Image 1) */}
        <div className="card-controls-grid">
          <button
            type="button"
            className={`card-control-tile ${selectedCard.frozen ? 'is-frozen-active' : ''}`}
            onClick={() => onToggleFreeze(selectedCard.id)}
          >
            <span className="card-control-icon">
              <FreezeIcon />
            </span>
            <span>{selectedCard.frozen ? 'Unfreeze' : 'Freeze'}</span>
          </button>

          <button
            type="button"
            className="card-control-tile"
            onClick={() => onOpenSheet({ type: 'limits', cardId: selectedCard.id })}
          >
            <span className="card-control-icon">
              <LimitsGaugeIcon />
            </span>
            <span>Limits</span>
          </button>

          <button
            type="button"
            className={`card-control-tile ${revealDetails ? 'is-selected' : ''}`}
            onClick={handleCopyDetails}
          >
            <span className="card-control-icon">
              <InfoIcon />
            </span>
            <span>Details</span>
          </button>

          <button
            type="button"
            className="card-control-tile"
            onClick={() => onOpenSheet({ type: 'topup', targetCardId: selectedCard.id })}
          >
            <span className="card-control-icon">
              <PlusIcon />
            </span>
            <span>Top up</span>
          </button>
        </div>

        {/* Segmented Monthly Spend Meter (Image 1) */}
        <section className="spend-meter-card">
          <div className="spend-meter-card__top">
            <span className="spend-meter-card__title">Spent this month</span>
            <span className="spend-meter-card__ratio">
              <strong>{formatMoney(selectedCard.spentThisMonth, currency, hideBalances, { noCents: true })}</strong>
              <span className="muted-denom">
                /{formatMoney(selectedCard.monthlyLimit, currency, hideBalances, { noCents: true })}
              </span>
            </span>
          </div>

          <div className="segmented-bar" role="progressbar" aria-valuenow={limitPct} aria-valuemin={0} aria-valuemax={100}>
            {Array.from({ length: TOTAL_SEGMENTS }).map((_, idx) => (
              <span
                key={idx}
                className={`segment-tick ${idx < filledSegments ? 'is-filled' : ''}`}
              />
            ))}
          </div>

          <div className="spend-meter-card__foot">
            <span>{limitPct}% of your monthly limit</span>
            <span>100%</span>
          </div>
        </section>

        {/* Card Transactions */}
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">Transactions</h2>
            <div className="mini-filter-row">
              {(['all', 'subscription', 'food'] as const).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  className={`mini-filter-chip ${txFilter === filter ? 'is-active' : ''}`}
                  onClick={() => setTxFilter(filter)}
                >
                  {filter === 'all' ? 'All' : filter === 'subscription' ? 'Subs' : 'Food'}
                </button>
              ))}
            </div>
          </div>

          <div className="activity-card">
            {cardTransactions.map((tx) => (
              <button
                key={tx.id}
                type="button"
                className="tx-row"
                onClick={() => onOpenSheet({ type: 'transaction', transaction: tx })}
              >
                <span
                  className="tx-avatar"
                  style={{ background: tx.badgeBg, color: tx.badgeColor }}
                >
                  {tx.badgeText}
                </span>
                <div className="tx-main">
                  <span className="tx-title">{tx.title}</span>
                  <span className="tx-sub">{tx.timestamp}</span>
                </div>
                <div className="tx-right">
                  <span className="tx-amount is-negative">
                    {formatMoney(Math.abs(tx.amount), currency, hideBalances)}
                  </span>
                  <span className="tx-cat">{tx.category}</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
