import { useState } from 'react'
import { PORTFOLIO_SERIES, THEME_OPTIONS } from '../data/mockData.ts'
import type { ActiveSheet, CardItem, CryptoAsset, ThemeVariant, TransactionItem } from '../types.ts'
import type { CurrencyCode } from '../utils/format.ts'
import { formatMoney } from '../utils/format.ts'
import {
  EyeIcon,
  FreezeIcon,
  InfoIcon,
  LimitsGaugeIcon,
  MastercardMark,
  MiniSparkline,
  PlusIcon,
  SearchIcon,
  TokenGlyph,
} from './Icons.tsx'

export function DesktopActivityView({
  transactions,
  currency,
  hideBalances,
  globalQuery,
  onGlobalQueryChange,
  onOpenSheet,
}: {
  transactions: TransactionItem[]
  currency: CurrencyCode
  hideBalances: boolean
  globalQuery: string
  onGlobalQueryChange: (q: string) => void
  onOpenSheet: (sheet: ActiveSheet) => void
}) {
  const [kindFilter, setKindFilter] = useState<'all' | 'in' | 'out' | 'crypto'>('all')

  const rows = transactions.filter((tx) => {
    if (kindFilter === 'in' && tx.amount < 0) return false
    if (kindFilter === 'out' && tx.amount >= 0) return false
    if (kindFilter === 'crypto' && tx.kind !== 'crypto' && tx.accountTag !== 'Wallet 1') return false
    if (!globalQuery.trim()) return true
    const q = globalQuery.toLowerCase()
    return (
      tx.title.toLowerCase().includes(q) ||
      tx.category.toLowerCase().includes(q) ||
      tx.accountTag.toLowerCase().includes(q)
    )
  })

  return (
    <div className="dk-subpage">
      <div className="dk-greeting-row">
        <div>
          <h1 className="dk-greeting-title">Activity Ledger</h1>
          <p className="dk-greeting-sub">Complete history across Savings, Cards, and Wallet 1.</p>
        </div>
        <div className="dk-greeting-controls">
          <button type="button" className="dk-cta-pill" onClick={() => onOpenSheet({ type: 'send' })}>
            <PlusIcon />
            <span>New Transfer</span>
          </button>
        </div>
      </div>

      <section className="dk-card dk-table-card">
        <div className="dk-table-toolbar">
          <div className="dk-filter-pills">
            {(
              [
                { id: 'all', label: 'All Entries' },
                { id: 'in', label: 'Money In' },
                { id: 'out', label: 'Money Out' },
                { id: 'crypto', label: 'Crypto' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                className={`dk-filter-chip ${kindFilter === f.id ? 'is-active' : ''}`}
                onClick={() => setKindFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <label className="dk-inline-search">
            <SearchIcon />
            <input
              type="search"
              placeholder="Search merchant, account, ref..."
              value={globalQuery}
              onChange={(e) => onGlobalQueryChange(e.target.value)}
            />
          </label>
        </div>

        <div className="dk-table-wrap">
          <table className="dk-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Activity</th>
                <th>Account</th>
                <th>Category</th>
                <th>Date</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((tx) => {
                const isPositive = tx.amount >= 0
                return (
                  <tr key={tx.id} onClick={() => onOpenSheet({ type: 'transaction', transaction: tx })}>
                    <td className="col-ref">{tx.reference}</td>
                    <td>
                      <span className="dk-tx-cell">
                        <span className="dk-tx-badge" style={{ background: tx.badgeBg, color: tx.badgeColor }}>
                          {tx.badgeText}
                        </span>
                        <span>{tx.title}</span>
                      </span>
                    </td>
                    <td className="dk-muted">{tx.accountTag}</td>
                    <td>{tx.cryptoAmount ?? tx.category}</td>
                    <td className="dk-muted">{tx.timestamp}</td>
                    <td className={`col-price ${isPositive ? 'is-positive' : 'is-negative'}`}>
                      {formatMoney(tx.amount, currency, hideBalances, { signed: true })}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export function DesktopCardsView({
  cards,
  selectedCardId,
  onSelectCard,
  onToggleFreeze,
  currency,
  hideBalances,
  onOpenSheet,
  onNotifyToast,
}: {
  cards: CardItem[]
  selectedCardId: string
  onSelectCard: (id: string) => void
  onToggleFreeze: (id: string) => void
  currency: CurrencyCode
  hideBalances: boolean
  onOpenSheet: (sheet: ActiveSheet) => void
  onNotifyToast: (msg: string) => void
}) {
  const [revealedId, setRevealedId] = useState<string | null>(null)
  const selected = cards.find((c) => c.id === selectedCardId) ?? cards[0]
  const limitPct = Math.min(100, Math.round((selected.spentThisMonth / Math.max(selected.monthlyLimit, 1)) * 100))

  return (
    <div className="dk-subpage">
      <div className="dk-greeting-row">
        <div>
          <h1 className="dk-greeting-title">Cards Management</h1>
          <p className="dk-greeting-sub">Control limits, freeze cards instantly, and inspect card numbers.</p>
        </div>
        <div className="dk-greeting-controls">
          <button
            type="button"
            className="dk-cta-pill"
            onClick={() => onOpenSheet({ type: 'topup', targetCardId: selected.id })}
          >
            <PlusIcon />
            <span>Top Up Card</span>
          </button>
        </div>
      </div>

      <div className="dk-cards-gallery">
        {cards.map((card) => {
          const isSelected = card.id === selected.id
          const isRevealed = revealedId === card.id
          return (
            <div
              key={card.id}
              className={`dk-card dk-gallery-card ${isSelected ? 'is-selected' : ''}`}
              onClick={() => onSelectCard(card.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onSelectCard(card.id)
              }}
            >
              <div className={`physical-card physical-card--${card.surface} ${card.frozen ? 'is-frozen' : ''}`}>
                <div className="physical-card__top">
                  <span className="physical-card__label">{card.label}</span>
                  <button
                    type="button"
                    className="physical-card__eye"
                    onClick={(e) => {
                      e.stopPropagation()
                      setRevealedId(isRevealed ? null : card.id)
                    }}
                    aria-label="Reveal card details"
                  >
                    <EyeIcon hidden={!isRevealed} />
                  </button>
                </div>
                <div className="physical-card__balance-group">
                  <span className="physical-card__cap">Available Balance</span>
                  <strong className="physical-card__balance">
                    {formatMoney(card.balance, currency, hideBalances)}
                  </strong>
                </div>
                <div className="physical-card__number">
                  {isRevealed ? card.fullNumber : `••••  ••••  ••••  ${card.last4}`}
                </div>
                <div className="physical-card__bottom">
                  <div className="physical-card__meta-group">
                    <div>
                      <span className="physical-card__meta-label">Holder</span>
                      <span className="physical-card__meta-val">{card.holder}</span>
                    </div>
                    <div>
                      <span className="physical-card__meta-label">Expires</span>
                      <span className="physical-card__meta-val">{card.expiry}</span>
                    </div>
                  </div>
                  <MastercardMark />
                </div>
                {card.frozen && (
                  <div className="card-frozen-overlay">
                    <span className="card-frozen-badge">
                      <FreezeIcon /> Card Frozen
                    </span>
                  </div>
                )}
              </div>

              <div className="dk-gallery-actions" onClick={(e) => e.stopPropagation()}>
                <button type="button" className="dk-pill-sm" onClick={() => onToggleFreeze(card.id)}>
                  <FreezeIcon /> {card.frozen ? 'Unfreeze' : 'Freeze'}
                </button>
                <button
                  type="button"
                  className="dk-pill-sm"
                  onClick={() => onOpenSheet({ type: 'limits', cardId: card.id })}
                >
                  <LimitsGaugeIcon /> Limit
                </button>
                <button
                  type="button"
                  className="dk-pill-sm"
                  onClick={() => {
                    setRevealedId(isRevealed ? null : card.id)
                    onNotifyToast(isRevealed ? 'Card masked' : `Revealed ••${card.last4}`)
                  }}
                >
                  <InfoIcon /> {isRevealed ? 'Mask' : 'Reveal'}
                </button>
              </div>
            </div>
          )
        })}
      </div>

      <section className="dk-card dk-limit-card">
        <div className="dk-card-head">
          <h2 className="dk-card-title">
            {selected.label} ··{selected.last4} Monthly Spend Limit
          </h2>
          <button
            type="button"
            className="dk-link-btn"
            onClick={() => onOpenSheet({ type: 'limits', cardId: selected.id })}
          >
            Edit Limit
          </button>
        </div>
        <div className="dk-striped-track">
          <div className="dk-striped-fill" style={{ width: `${limitPct}%` }} />
        </div>
        <div className="dk-limit-foot">
          <span>
            <strong>{formatMoney(selected.spentThisMonth, currency, hideBalances)}</strong> spent ({limitPct}%)
          </span>
          <strong>{formatMoney(selected.monthlyLimit, currency, hideBalances)}</strong>
        </div>
      </section>
    </div>
  )
}

export function DesktopPortfolioView({
  cryptoAssets,
  cryptoTotalUsd,
  currency,
  hideBalances,
  onOpenSheet,
}: {
  cryptoAssets: CryptoAsset[]
  cryptoTotalUsd: number
  currency: CurrencyCode
  hideBalances: boolean
  onOpenSheet: (sheet: ActiveSheet) => void
}) {
  const [timeframe, setTimeframe] = useState<keyof typeof PORTFOLIO_SERIES>('1M')
  const series = PORTFOLIO_SERIES[timeframe]

  const chartW = 640
  const chartH = 160
  const minPt = Math.min(...series.points)
  const maxPt = Math.max(...series.points)
  const spanPt = maxPt - minPt || 1
  const coords = series.points.map((pt, i) => ({
    x: (i / Math.max(series.points.length - 1, 1)) * chartW,
    y: chartH - ((pt - minPt) / spanPt) * (chartH - 26) - 12,
  }))
  const linePath = coords.map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ')
  const areaPath = `${linePath} L ${chartW} ${chartH} L 0 ${chartH} Z`

  return (
    <div className="dk-subpage">
      <div className="dk-greeting-row">
        <div>
          <h1 className="dk-greeting-title">Crypto Portfolio</h1>
          <p className="dk-greeting-sub">Multi-chain balances synchronized across BTC, XMR, ETH, and USDT.</p>
        </div>
        <div className="dk-greeting-controls">
          <button
            type="button"
            className="dk-cta-pill"
            onClick={() => onOpenSheet({ type: 'send', defaultMode: 'crypto' })}
          >
            <span>Send Crypto</span>
          </button>
        </div>
      </div>

      <div className="dk-portfolio-split">
        <section className="dk-card dk-portfolio-chart-card">
          <div className="dk-card-head">
            <div>
              <span className="eyebrow-muted">PORTFOLIO NET VALUE</span>
              <div className="dk-balance-figure">{formatMoney(cryptoTotalUsd, currency, hideBalances)}</div>
            </div>
            <div className="dk-filter-pills">
              {(Object.keys(PORTFOLIO_SERIES) as (keyof typeof PORTFOLIO_SERIES)[]).map((tf) => (
                <button
                  key={tf}
                  type="button"
                  className={`dk-filter-chip ${timeframe === tf ? 'is-active' : ''}`}
                  onClick={() => setTimeframe(tf)}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          <div className="dk-area-wrap">
            <svg viewBox={`0 0 ${chartW} ${chartH}`} className="area-svg" preserveAspectRatio="none">
              <defs>
                <linearGradient id="dkPortfolioGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#16A34A" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#16A34A" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={areaPath} fill="url(#dkPortfolioGrad)" />
              <path d={linePath} fill="none" stroke="#16A34A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </section>

        <section className="dk-card dk-holdings-panel">
          <div className="dk-card-head">
            <h2 className="dk-card-title">All Assets</h2>
            <span className="dk-delta-badge is-up">{series.pct}</span>
          </div>

          <div className="dk-holdings-table">
            {cryptoAssets.map((asset) => {
              const usdVal = asset.holdings * asset.priceUsd
              return (
                <button
                  key={asset.id}
                  type="button"
                  className="dk-asset-row"
                  onClick={() => onOpenSheet({ type: 'asset', asset })}
                >
                  <TokenGlyph symbol={asset.symbol} size={36} />
                  <div className="asset-row__info">
                    <strong>{asset.name}</strong>
                    <span>
                      {asset.holdings} {asset.symbol}
                    </span>
                  </div>
                  <MiniSparkline points={asset.sparkline} color="#16A34A" width={72} height={24} />
                  <div className="asset-row__val">
                    <strong>{formatMoney(usdVal, currency, hideBalances)}</strong>
                    <span className="is-positive">+{asset.change24h.toFixed(1)}%</span>
                  </div>
                </button>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  )
}

export function DesktopSettingsView({
  theme,
  onSelectTheme,
  currency,
  onChangeCurrency,
  hideBalances,
  onTogglePrivacy,
  faceIdEnabled,
  onToggleFaceId,
  alertsEnabled,
  onToggleAlerts,
}: {
  theme: ThemeVariant
  onSelectTheme: (t: ThemeVariant) => void
  currency: CurrencyCode
  onChangeCurrency: (c: CurrencyCode) => void
  hideBalances: boolean
  onTogglePrivacy: () => void
  faceIdEnabled: boolean
  onToggleFaceId: () => void
  alertsEnabled: boolean
  onToggleAlerts: () => void
}) {
  return (
    <div className="dk-subpage">
      <div className="dk-greeting-row">
        <div>
          <h1 className="dk-greeting-title">Account &amp; Workspace Settings</h1>
          <p className="dk-greeting-sub">Preferences sync live across both Desktop and Mobile views.</p>
        </div>
      </div>

      <div className="dk-settings-grid">
        <section className="dk-card">
          <div className="dk-card-head">
            <h2 className="dk-card-title">Mobile Hero Theme</h2>
            <span className="dk-muted">Synced with iPhone view</span>
          </div>
          <div className="theme-grid">
            {THEME_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`theme-card ${theme === opt.id ? 'is-active' : ''}`}
                onClick={() => onSelectTheme(opt.id)}
              >
                <span className="theme-swatch" style={{ background: opt.swatch }} />
                <div className="theme-card__copy">
                  <strong>{opt.name}</strong>
                  <span>{opt.subtitle}</span>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="dk-card">
          <div className="dk-card-head">
            <h2 className="dk-card-title">Security &amp; Display</h2>
          </div>
          <div className="settings-list">
            <div className="settings-row">
              <div className="settings-row__text">
                <strong>Hide Balances</strong>
                <span>Mask totals across Desktop &amp; Mobile</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={hideBalances}
                className={`ios-switch ${hideBalances ? 'is-on' : ''}`}
                onClick={onTogglePrivacy}
              >
                <span className="ios-switch__thumb" />
              </button>
            </div>
            <div className="settings-row">
              <div className="settings-row__text">
                <strong>Biometric Confirmation</strong>
                <span>Require Face ID / Passkey for transfers</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={faceIdEnabled}
                className={`ios-switch ${faceIdEnabled ? 'is-on' : ''}`}
                onClick={onToggleFaceId}
              >
                <span className="ios-switch__thumb" />
              </button>
            </div>
            <div className="settings-row">
              <div className="settings-row__text">
                <strong>Instant Alerts</strong>
                <span>Notify on card &amp; wallet transactions</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={alertsEnabled}
                className={`ios-switch ${alertsEnabled ? 'is-on' : ''}`}
                onClick={onToggleAlerts}
              >
                <span className="ios-switch__thumb" />
              </button>
            </div>
            <div className="settings-row">
              <div className="settings-row__text">
                <strong>Display Currency</strong>
                <span>Convert totals dynamically</span>
              </div>
              <div className="currency-pills">
                {(['USD', 'EUR', 'GBP'] as CurrencyCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    className={`currency-chip ${currency === code ? 'is-active' : ''}`}
                    onClick={() => onChangeCurrency(code)}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
