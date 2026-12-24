import { useState } from 'react'
import { MONTHLY_SPEND_DATA } from '../data/mockData.ts'
import type { ActiveSheet, CardItem, CryptoAsset, TransactionItem } from '../types.ts'
import type { CurrencyCode } from '../utils/format.ts'
import { formatMoney } from '../utils/format.ts'
import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  CalendarIcon,
  ChevronDownIcon,
  FreezeIcon,
  MastercardMark,
  MoreDotsIcon,
  PlusIcon,
  SearchIcon,
  SlidersIcon,
  TokenGlyph,
} from './Icons.tsx'

export type DesktopNavTab = 'overview' | 'activity' | 'cards' | 'portfolio' | 'settings'

interface DesktopOverviewProps {
  savingsBalance: number
  cryptoTotalUsd: number
  cards: CardItem[]
  cryptoAssets: CryptoAsset[]
  transactions: TransactionItem[]
  currency: CurrencyCode
  onChangeCurrency: (c: CurrencyCode) => void
  hideBalances: boolean
  globalQuery: string
  onGlobalQueryChange: (q: string) => void
  onNavigateTab: (tab: DesktopNavTab) => void
  onOpenSheet: (sheet: ActiveSheet) => void
  onToggleFreeze: (cardId: string) => void
}

const CURRENCIES: CurrencyCode[] = ['USD', 'EUR', 'GBP']

export function DesktopOverview({
  savingsBalance,
  cryptoTotalUsd,
  cards,
  cryptoAssets,
  transactions,
  currency,
  onChangeCurrency,
  hideBalances,
  globalQuery,
  onGlobalQueryChange,
  onNavigateTab,
  onOpenSheet,
  onToggleFreeze,
}: DesktopOverviewProps) {
  const [activityFilter, setActivityFilter] = useState<'all' | 'cash' | 'crypto'>('all')
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number>(MONTHLY_SPEND_DATA.length - 1)
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({ 'tx-3': true })

  const totalNetWorth = savingsBalance + cryptoTotalUsd
  const primaryCard = cards[0]
  const totalCardAvailable = cards.reduce((sum, c) => sum + c.balance, 0)
  const limitPct = Math.min(100, Math.round((primaryCard.spentThisMonth / Math.max(primaryCard.monthlyLimit, 1)) * 100))

  const maxCashflow = Math.max(...MONTHLY_SPEND_DATA.map((m) => m.income + m.spent))

  const filteredTransactions = transactions.filter((tx) => {
    const matchesTab =
      activityFilter === 'all'
        ? true
        : activityFilter === 'crypto'
          ? tx.kind === 'crypto' || tx.accountTag === 'Wallet 1'
          : tx.kind !== 'crypto' && tx.accountTag !== 'Wallet 1'
    if (!matchesTab) return false
    if (!globalQuery.trim()) return true
    const q = globalQuery.toLowerCase()
    return (
      tx.title.toLowerCase().includes(q) ||
      tx.category.toLowerCase().includes(q) ||
      tx.reference.toLowerCase().includes(q)
    )
  })

  const cycleCurrency = () => {
    const next = CURRENCIES[(CURRENCIES.indexOf(currency) + 1) % CURRENCIES.length]
    onChangeCurrency(next)
  }

  return (
    <div className="dk-overview">
      {/* Greeting & Period Row (Finexy + Zentra + Youcare) */}
      <div className="dk-greeting-row">
        <div>
          <h1 className="dk-greeting-title">Good morning, Kelly</h1>
          <p className="dk-greeting-sub">
            Stay on top of your balances, cards, and multi-chain portfolio across every account.
          </p>
        </div>

        <div className="dk-greeting-controls">
          <span className="dk-pill-control">
            <CalendarIcon />
            <span>Dec 01 – Dec 24, 2026</span>
          </span>
          <button
            type="button"
            className="dk-pill-control dk-pill-control--btn"
            onClick={() => onNavigateTab('portfolio')}
          >
            <span>Monthly</span>
            <ChevronDownIcon />
          </button>
          <button
            type="button"
            className="dk-cta-pill"
            onClick={() => onOpenSheet({ type: 'topup' })}
          >
            <PlusIcon />
            <span>Add money</span>
          </button>
        </div>
      </div>

      {/* Row 1: 3-Column Bento Grid (Balance + Wallets | 2x2 KPI Grid | Cashflow Stacked Bar Chart) */}
      <div className="dk-row-1">
        {/* Card 1: Total Balance + Multi-Wallet Strip (Finexy) */}
        <section className="dk-card dk-balance-card">
          <div className="dk-card-head">
            <span className="dk-card-title">Total Balance</span>
            <button type="button" className="dk-currency-btn" onClick={cycleCurrency}>
              <span>{currency === 'USD' ? '🇺🇸' : currency === 'EUR' ? '🇪🇺' : '🇬🇧'}</span>
              <span>{currency}</span>
              <ChevronDownIcon />
            </button>
          </div>

          <div className="dk-balance-figure">
            {formatMoney(totalNetWorth, currency, hideBalances)}
          </div>
          <div className="dk-balance-delta">
            <span className="dk-delta-badge is-up">↑ 6.4%</span>
            <span className="dk-muted">than last month</span>
          </div>

          <div className="dk-balance-actions">
            <button
              type="button"
              className="dk-btn-dark"
              onClick={() => onOpenSheet({ type: 'send' })}
            >
              <ArrowUpRightIcon />
              <span>Transfer</span>
            </button>
            <button
              type="button"
              className="dk-btn-outline"
              onClick={() => onOpenSheet({ type: 'receive' })}
            >
              <ArrowDownLeftIcon />
              <span>Request</span>
            </button>
          </div>

          <div className="dk-wallets-block">
            <div className="dk-wallets-head">
              <strong>Wallets</strong>
              <span>| Total {cryptoAssets.length + 1} accounts</span>
            </div>
            <div className="dk-wallets-grid">
              <button
                type="button"
                className="dk-wallet-mini"
                onClick={() => onOpenSheet({ type: 'topup', targetCardId: 'savings' })}
              >
                <div className="dk-wallet-mini__top">
                  <span className="dk-wallet-flag">🇺🇸 USD</span>
                  <MoreDotsIcon />
                </div>
                <strong>{formatMoney(savingsBalance, currency, hideBalances, { noCents: true })}</strong>
                <span className="dk-wallet-limit">Savings ··2983</span>
                <span className="dk-wallet-status is-active">Active</span>
              </button>

              {cryptoAssets.slice(0, 2).map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  className="dk-wallet-mini"
                  onClick={() => onOpenSheet({ type: 'asset', asset })}
                >
                  <div className="dk-wallet-mini__top">
                    <span className="dk-wallet-token">
                      <TokenGlyph symbol={asset.symbol} size={18} />
                      {asset.symbol}
                    </span>
                    <MoreDotsIcon />
                  </div>
                  <strong>
                    {formatMoney(asset.holdings * asset.priceUsd, currency, hideBalances, { noCents: true })}
                  </strong>
                  <span className="dk-wallet-limit">
                    {asset.holdings} {asset.symbol}
                  </span>
                  <span className="dk-wallet-status is-active">+{asset.change24h.toFixed(1)}%</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Card 2: 2x2 KPI Mini-Cards (Finexy warm coral featured tile + 3 crisp white tiles) */}
        <section className="dk-kpi-grid">
          <button
            type="button"
            className="dk-kpi-card dk-kpi-card--featured"
            onClick={() => onNavigateTab('portfolio')}
          >
            <div className="dk-kpi-top">
              <span>Crypto Portfolio</span>
              <span className="dk-kpi-icon-badge is-featured">₿</span>
            </div>
            <strong className="dk-kpi-val">
              {formatMoney(cryptoTotalUsd, currency, hideBalances, { noCents: true })}
            </strong>
            <div className="dk-kpi-foot">
              <span className="dk-delta-badge is-glass">↑ 6.4%</span>
              <span>This month</span>
            </div>
          </button>

          <button
            type="button"
            className="dk-kpi-card"
            onClick={() => onNavigateTab('cards')}
          >
            <div className="dk-kpi-top">
              <span>Total Spending</span>
              <span className="dk-kpi-icon-badge">↗</span>
            </div>
            <strong className="dk-kpi-val">
              {formatMoney(primaryCard.spentThisMonth, currency, hideBalances, { noCents: true })}
            </strong>
            <div className="dk-kpi-foot">
              <span className="dk-delta-badge is-down">↓ 12%</span>
              <span>vs last month</span>
            </div>
          </button>

          <button
            type="button"
            className="dk-kpi-card"
            onClick={() => onNavigateTab('activity')}
          >
            <div className="dk-kpi-top">
              <span>Total Income</span>
              <span className="dk-kpi-icon-badge">↙</span>
            </div>
            <strong className="dk-kpi-val">
              {formatMoney(12850, currency, hideBalances, { noCents: true })}
            </strong>
            <div className="dk-kpi-foot">
              <span className="dk-delta-badge is-up">↑ 8.4%</span>
              <span>This month</span>
            </div>
          </button>

          <button
            type="button"
            className="dk-kpi-card"
            onClick={() => onNavigateTab('cards')}
          >
            <div className="dk-kpi-top">
              <span>Card Liquidity</span>
              <span className="dk-kpi-icon-badge">▣</span>
            </div>
            <strong className="dk-kpi-val">
              {formatMoney(totalCardAvailable, currency, hideBalances, { noCents: true })}
            </strong>
            <div className="dk-kpi-foot">
              <span className="dk-delta-badge is-up">{cards.filter((c) => !c.frozen).length} active</span>
              <span>Ready to spend</span>
            </div>
          </button>
        </section>

        {/* Card 3: Total Income & Cashflow Stacked Chart (Finexy + Zentra) */}
        <section className="dk-card dk-cashflow-card">
          <div className="dk-card-head">
            <div>
              <h2 className="dk-card-title">Cashflow &amp; Volume</h2>
              <p className="dk-card-sub">Monthly income vs spending across accounts</p>
            </div>
            <button type="button" className="dk-icon-dots" onClick={() => onNavigateTab('portfolio')} aria-label="View portfolio">
              <MoreDotsIcon />
            </button>
          </div>

          <div className="dk-cashflow-legend-row">
            <span className="dk-legend-title">
              {MONTHLY_SPEND_DATA[hoveredMonthIdx].month}:{' '}
              <strong>
                {formatMoney(MONTHLY_SPEND_DATA[hoveredMonthIdx].income, currency, hideBalances, { noCents: true })}
              </strong>{' '}
              in /{' '}
              {formatMoney(MONTHLY_SPEND_DATA[hoveredMonthIdx].spent, currency, hideBalances, { noCents: true })} out
            </span>
            <div className="dk-legend-pills">
              <span>
                <i className="dk-dot-coral" /> Income
              </span>
              <span>
                <i className="dk-dot-dark" /> Spend
              </span>
            </div>
          </div>

          <div className="dk-stacked-bars">
            {MONTHLY_SPEND_DATA.map((pt, idx) => {
              const spendPct = Math.round((pt.spent / maxCashflow) * 100)
              const incomePct = Math.round((pt.income / maxCashflow) * 100)
              const isSelected = idx === hoveredMonthIdx
              return (
                <button
                  key={pt.month}
                  type="button"
                  className={`dk-bar-col ${isSelected ? 'is-selected' : ''}`}
                  onMouseEnter={() => setHoveredMonthIdx(idx)}
                  onClick={() => setHoveredMonthIdx(idx)}
                >
                  <div className="dk-bar-stack">
                    <span className="dk-bar-income" style={{ height: `${incomePct}%` }} />
                    <span className="dk-bar-spend" style={{ height: `${spendPct}%` }} />
                  </div>
                  <span className="dk-bar-month">{pt.month}</span>
                </button>
              )
            })}
          </div>
        </section>
      </div>

      {/* Row 2: Left Column (Monthly Limit + My Cards + Zentra Volume Strip) | Right Column (Recent Activities Table + Insights) */}
      <div className="dk-row-2">
        <div className="dk-left-stack">
          {/* Monthly Spending Limit (Finexy + Zentra striped bar) */}
          <section className="dk-card dk-limit-card">
            <div className="dk-card-head">
              <h2 className="dk-card-title">Monthly Spending Limit</h2>
              <button
                type="button"
                className="dk-link-btn"
                onClick={() => onOpenSheet({ type: 'limits', cardId: primaryCard.id })}
              >
                Adjust
              </button>
            </div>

            <div className="dk-striped-track" role="progressbar" aria-valuenow={limitPct} aria-valuemin={0} aria-valuemax={100}>
              <div className="dk-striped-fill" style={{ width: `${limitPct}%` }} />
            </div>

            <div className="dk-limit-foot">
              <span>
                <strong>{formatMoney(primaryCard.spentThisMonth, currency, hideBalances, { noCents: true })}</strong>{' '}
                spent out of
              </span>
              <strong>{formatMoney(primaryCard.monthlyLimit, currency, hideBalances, { noCents: true })}</strong>
            </div>
          </section>

          {/* My Cards Preview (Finexy dark + coral dual cards) */}
          <section className="dk-card dk-cards-showcase">
            <div className="dk-card-head">
              <div className="dk-cards-title-group">
                <h2 className="dk-card-title">My Cards</h2>
              </div>
              <button
                type="button"
                className="dk-pill-sm"
                onClick={() => onOpenSheet({ type: 'topup', targetCardId: primaryCard.id })}
              >
                + Add funds
              </button>
            </div>

            <div className="dk-cards-pair">
              {cards.slice(0, 2).map((card, index) => (
                <div
                  key={card.id}
                  className={`dk-bank-card ${index === 0 ? 'dk-bank-card--obsidian' : 'dk-bank-card--coral'} ${card.frozen ? 'is-frozen' : ''}`}
                >
                  <div className="dk-bank-card__top">
                    <span className="dk-card-status-pill">
                      {card.frozen ? 'Frozen' : 'Active'}
                    </span>
                    <button
                      type="button"
                      className="dk-card-freeze-mini"
                      onClick={() => onToggleFreeze(card.id)}
                      title={card.frozen ? 'Unfreeze card' : 'Freeze card'}
                    >
                      <FreezeIcon />
                    </button>
                  </div>
                  <div className="dk-bank-card__bal">
                    {formatMoney(card.balance, currency, hideBalances, { noCents: true })}
                  </div>
                  <div className="dk-bank-card__bottom">
                    <div>
                      <span className="dk-card-cap">Card Number</span>
                      <strong>•••• {card.last4}</strong>
                    </div>
                    <div>
                      <span className="dk-card-cap">EXP</span>
                      <strong>{card.expiry}</strong>
                    </div>
                    <MastercardMark />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Recent Activities Table (Finexy) */}
        <section className="dk-card dk-table-card">
          <div className="dk-table-toolbar">
            <h2 className="dk-card-title">Recent Activities</h2>

            <div className="dk-table-tools">
              <label className="dk-inline-search">
                <SearchIcon />
                <input
                  type="search"
                  placeholder="Search activity, ref..."
                  value={globalQuery}
                  onChange={(e) => onGlobalQueryChange(e.target.value)}
                />
              </label>

              <div className="dk-filter-pills">
                {(['all', 'cash', 'crypto'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    className={`dk-filter-chip ${activityFilter === tab ? 'is-active' : ''}`}
                    onClick={() => setActivityFilter(tab)}
                  >
                    <SlidersIcon />
                    <span>{tab === 'all' ? 'All' : tab === 'cash' ? 'Cash' : 'Crypto'}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="dk-table-wrap">
            <table className="dk-table">
              <thead>
                <tr>
                  <th className="col-check" />
                  <th>Reference</th>
                  <th>Activity</th>
                  <th>Account</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.slice(0, 5).map((tx) => {
                  const isPositive = tx.amount >= 0
                  const checked = Boolean(checkedIds[tx.id])
                  return (
                    <tr
                      key={tx.id}
                      className={checked ? 'is-checked' : ''}
                      onClick={() => onOpenSheet({ type: 'transaction', transaction: tx })}
                    >
                      <td className="col-check" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setCheckedIds((prev) => ({ ...prev, [tx.id]: !prev[tx.id] }))
                          }
                          aria-label={`Select ${tx.title}`}
                        />
                      </td>
                      <td className="col-ref">{tx.reference}</td>
                      <td>
                        <span className="dk-tx-cell">
                          <span
                            className="dk-tx-badge"
                            style={{ background: tx.badgeBg, color: tx.badgeColor }}
                          >
                            {tx.badgeText}
                          </span>
                          <span>{tx.title}</span>
                        </span>
                      </td>
                      <td className="dk-muted">{tx.accountTag}</td>
                      <td className={`col-price ${isPositive ? 'is-positive' : 'is-negative'}`}>
                        {formatMoney(tx.amount, currency, hideBalances, { signed: true })}
                      </td>
                      <td>
                        <span className="dk-status-dot">
                          <i className={isPositive ? 'is-green' : 'is-amber'} />
                          {tx.category}
                        </span>
                      </td>
                      <td className="dk-muted">{tx.timestamp}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Row 3: 3-Column Balanced Strip (Zentra Volume Mix | Insights Card | Top Holdings) */}
      <div className="dk-row-3">
        <section className="dk-card dk-channel-card">
          <div className="dk-card-head">
            <h2 className="dk-card-title">Asset &amp; Spend Mix</h2>
            <button type="button" className="dk-link-btn" onClick={() => onNavigateTab('portfolio')}>
              Details
            </button>
          </div>
          <div className="dk-channel-list">
            <div className="dk-channel-row">
              <div className="dk-channel-meta">
                <span>Bitcoin &amp; Crypto</span>
                <strong>{formatMoney(cryptoTotalUsd, currency, hideBalances, { noCents: true })}</strong>
              </div>
              <div className="dk-hatched-bar">
                <span className="dk-hatched-fill is-emerald" style={{ width: '59%' }} />
              </div>
            </div>
            <div className="dk-channel-row">
              <div className="dk-channel-meta">
                <span>Savings Reserve</span>
                <strong>{formatMoney(savingsBalance, currency, hideBalances, { noCents: true })}</strong>
              </div>
              <div className="dk-hatched-bar">
                <span className="dk-hatched-fill is-blue" style={{ width: '41%' }} />
              </div>
            </div>
            <div className="dk-channel-row">
              <div className="dk-channel-meta">
                <span>Monthly Card Spend</span>
                <strong>{formatMoney(primaryCard.spentThisMonth, currency, hideBalances, { noCents: true })}</strong>
              </div>
              <div className="dk-hatched-bar">
                <span className="dk-hatched-fill is-coral" style={{ width: `${limitPct}%` }} />
              </div>
            </div>
          </div>
        </section>

        <section className="dk-insight-banner">
          <span className="dk-insight-tag">Insights</span>
          <div className="dk-insight-stat">6.4%</div>
          <p>
            Crypto portfolio &amp; savings yield increased by 6.4% over the last 30 days, adding{' '}
            {formatMoney(1312.4, currency, hideBalances)} in net value.
          </p>
        </section>

        <section className="dk-card dk-top-holdings-card">
          <div className="dk-card-head">
            <h2 className="dk-card-title">Top Holdings</h2>
            <button type="button" className="dk-link-btn" onClick={() => onNavigateTab('portfolio')}>
              View all
            </button>
          </div>
          <div className="dk-holdings-mini-list">
            {cryptoAssets.slice(0, 3).map((asset) => (
              <button
                key={asset.id}
                type="button"
                className="dk-holding-mini-row"
                onClick={() => onOpenSheet({ type: 'asset', asset })}
              >
                <TokenGlyph symbol={asset.symbol} size={28} />
                <div className="dk-holding-mini-info">
                  <strong>{asset.name}</strong>
                  <span>
                    {asset.holdings} {asset.symbol}
                  </span>
                </div>
                <div className="dk-holding-mini-val">
                  <strong>
                    {formatMoney(asset.holdings * asset.priceUsd, currency, hideBalances, { noCents: true })}
                  </strong>
                  <span className="is-positive">+{asset.change24h.toFixed(1)}%</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
