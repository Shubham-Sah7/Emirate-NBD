import { useState } from 'react'
import type {
  AccountScope,
  ActiveSheet,
  CryptoAsset,
  TabId,
  ThemeVariant,
  TransactionItem,
} from '../types.ts'
import type { CurrencyCode } from '../utils/format.ts'
import { formatMoney, splitMoney } from '../utils/format.ts'
import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  BellIcon,
  BoltIcon,
  CardTabIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  EyeIcon,
  MiniSparkline,
  PlusIcon,
  RefreshIcon,
  SendPlaneIcon,
  SignalTowerIcon,
  TokenGlyph,
} from './Icons.tsx'

interface HomeViewProps {
  theme: ThemeVariant
  accountScope: AccountScope
  currency: CurrencyCode
  hideBalances: boolean
  onTogglePrivacy: () => void
  onCycleTheme: () => void
  savingsBalance: number
  cryptoTotalUsd: number
  primaryCardSpent: number
  activeCardsCount: number
  cryptoAssets: CryptoAsset[]
  transactions: TransactionItem[]
  unreadNotifications: number
  onNavigateTab: (tab: TabId) => void
  onOpenSheet: (sheet: ActiveSheet) => void
}

const SCOPE_LABELS: Record<AccountScope, string> = {
  combined: 'Total Vault',
  savings: 'Savings ··2983',
  crypto: 'Wallet 1',
}

export function HomeView({
  theme,
  accountScope,
  currency,
  hideBalances,
  onTogglePrivacy,
  onCycleTheme,
  savingsBalance,
  cryptoTotalUsd,
  primaryCardSpent,
  activeCardsCount,
  cryptoAssets,
  transactions,
  unreadNotifications,
  onNavigateTab,
  onOpenSheet,
}: HomeViewProps) {
  const [activityFilter, setActivityFilter] = useState<'all' | 'cash' | 'crypto'>('all')
  const [showAllTx, setShowAllTx] = useState(false)
  const [syncing, setSyncing] = useState(false)

  const displayAmount =
    accountScope === 'savings'
      ? savingsBalance
      : accountScope === 'crypto'
        ? cryptoTotalUsd
        : savingsBalance + cryptoTotalUsd

  const moneyParts = splitMoney(displayAmount, currency, hideBalances)
  const isObsidian = theme === 'obsidian'

  const filteredTx = transactions.filter((tx) => {
    if (activityFilter === 'crypto') return tx.kind === 'crypto' || tx.accountTag === 'Wallet 1'
    if (activityFilter === 'cash') return tx.kind !== 'crypto' && tx.accountTag !== 'Wallet 1'
    return true
  })

  const visibleTx = showAllTx ? filteredTx : filteredTx.slice(0, 4)

  const handleSync = () => {
    setSyncing(true)
    window.setTimeout(() => setSyncing(false), 650)
  }

  return (
    <div className="screen-scroll">
      <section className={`home-hero home-hero--${theme}`}>
        {/* Top Greeting & Controls */}
        <header className="hero-topbar">
          <button
            type="button"
            className="account-pill"
            onClick={() => onOpenSheet({ type: 'accounts' })}
            aria-label="Switch account"
          >
            <span className="avatar-badge">KV</span>
            <span className="account-pill__text">{SCOPE_LABELS[accountScope]}</span>
            <ChevronDownIcon />
          </button>

          <div className="hero-topbar__actions">
            <button
              type="button"
              className="icon-circle-btn"
              onClick={onCycleTheme}
              title="Switch header theme"
              aria-label="Switch header theme"
            >
              <span className={`theme-dot theme-dot--${theme}`} />
            </button>
            <button
              type="button"
              className="icon-circle-btn"
              onClick={onTogglePrivacy}
              aria-label={hideBalances ? 'Show balances' : 'Hide balances'}
            >
              <EyeIcon hidden={hideBalances} />
            </button>
            <button
              type="button"
              className="icon-circle-btn"
              onClick={() => onOpenSheet({ type: 'notifications' })}
              aria-label="Notifications"
            >
              <BellIcon />
              {unreadNotifications > 0 && <span className="unread-dot" />}
            </button>
          </div>
        </header>

        {/* Balance Display */}
        <div className="hero-balance-block">
          <div className="hero-scope-eyebrow">
            {accountScope === 'combined' && 'SAVINGS & CRYPTO VAULT'}
            {accountScope === 'savings' && (
              <>
                <span>SAVINGS ACCOUNT · 0012482983</span>
                <span className="verified-chip" />
              </>
            )}
            {accountScope === 'crypto' && 'MULTI-CHAIN PORTFOLIO'}
          </div>

          <div className="hero-amount" aria-live="polite">
            <span className="hero-amount__symbol">{moneyParts.symbol}</span>
            <span className="hero-amount__whole">{moneyParts.whole}</span>
            <span className="hero-amount__cents">{moneyParts.cents}</span>
          </div>

          <div className="hero-subline">
            {accountScope === 'combined' && (
              <span>
                Cash {formatMoney(savingsBalance, currency, hideBalances, { noCents: true })} · Crypto{' '}
                {formatMoney(cryptoTotalUsd, currency, hideBalances, { noCents: true })}
              </span>
            )}
            {accountScope === 'savings' && <span>Good morning, Kelly Victor · Last updated 1m ago</span>}
            {accountScope === 'crypto' && <span>0.153 BTC · 20.43 XMR · 1.278 ETH</span>}
            <button
              type="button"
              className={`sync-pill ${syncing ? 'is-spinning' : ''}`}
              onClick={handleSync}
              title="Refresh balances"
            >
              <span className="sync-dot" />
              <span>{syncing ? 'Syncing…' : 'Synchronized'}</span>
              <RefreshIcon />
            </button>
          </div>
        </div>

        {/* Hero Primary Actions: Obsidian uses Image 3 circular pill triad, Ambient uses Image 2 frosted action tiles */}
        {isObsidian ? (
          <div className="obsidian-actions">
            <button
              type="button"
              className="obsidian-pill-btn"
              onClick={() => onOpenSheet({ type: 'receive' })}
            >
              <ArrowDownLeftIcon />
              <span>Receive</span>
            </button>
            <button
              type="button"
              className="obsidian-plus-btn"
              onClick={() => onOpenSheet({ type: 'topup' })}
              aria-label="Add money"
            >
              <PlusIcon />
            </button>
            <button
              type="button"
              className="obsidian-pill-btn"
              onClick={() => onOpenSheet({ type: 'send' })}
            >
              <ArrowUpRightIcon />
              <span>Send</span>
            </button>
          </div>
        ) : (
          <div className="ambient-actions">
            <button
              type="button"
              className="ambient-tile-btn"
              onClick={() => onOpenSheet({ type: 'topup' })}
            >
              <span className="ambient-tile-icon">
                <PlusIcon />
              </span>
              <span>Add money</span>
            </button>
            <button
              type="button"
              className="ambient-tile-btn"
              onClick={() => onOpenSheet({ type: 'send' })}
            >
              <span className="ambient-tile-icon">
                <SendPlaneIcon />
              </span>
              <span>Send</span>
            </button>
            <button
              type="button"
              className="ambient-tile-btn"
              onClick={() => onOpenSheet({ type: 'receive' })}
            >
              <span className="ambient-tile-icon">
                <ArrowDownLeftIcon />
              </span>
              <span>Get paid</span>
            </button>
          </div>
        )}
      </section>

      {/* Main Content Canvas */}
      <div className="home-body">
        {/* Multi-Asset Balances Strip (Image 2) */}
        <button
          type="button"
          className="balances-strip"
          onClick={() => onNavigateTab('analytics')}
        >
          <div className="balances-strip__left">
            <span className="balances-strip__title">Balances</span>
            <span className="balances-strip__sub">
              4 assets · {formatMoney(cryptoTotalUsd, currency, hideBalances, { noCents: true })}
            </span>
          </div>
          <div className="balances-strip__right">
            <div className="avatar-stack" aria-hidden="true">
              <span className="stack-coin stack-coin--usd">$</span>
              <span className="stack-coin stack-coin--btc">₿</span>
              <span className="stack-coin stack-coin--eth">Ξ</span>
              <span className="stack-coin stack-coin--usdt">₮</span>
            </div>
            <ChevronRightIcon />
          </div>
        </button>

        {/* Quick Actions 2x2 Bento Grid (Image 1) */}
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">Quick Actions</h2>
            <button
              type="button"
              className="section-link"
              onClick={() => onOpenSheet({ type: 'bills' })}
            >
              More
            </button>
          </div>

          <div className="bento-grid">
            <button
              type="button"
              className="bento-card"
              onClick={() => onOpenSheet({ type: 'send', defaultMode: 'fiat' })}
            >
              <span className="bento-icon">
                <SendPlaneIcon />
              </span>
              <div className="bento-copy">
                <strong>Send Money</strong>
                <span>Send to bank or @tag</span>
              </div>
            </button>

            <button
              type="button"
              className="bento-card"
              onClick={() => onOpenSheet({ type: 'topup' })}
            >
              <span className="bento-icon">
                <SignalTowerIcon />
              </span>
              <div className="bento-copy">
                <strong>Top Up &amp; Buy</strong>
                <span>Add cash or buy crypto</span>
              </div>
            </button>

            <button
              type="button"
              className="bento-card"
              onClick={() => onOpenSheet({ type: 'bills' })}
            >
              <span className="bento-icon">
                <BoltIcon />
              </span>
              <div className="bento-copy">
                <strong>Pay Bills</strong>
                <span>Utilities, data &amp; fiber</span>
              </div>
            </button>

            <button
              type="button"
              className="bento-card"
              onClick={() => onNavigateTab('cards')}
            >
              <span className="bento-icon">
                <CardTabIcon filled />
              </span>
              <div className="bento-copy">
                <strong>Cards</strong>
                <span>
                  {activeCardsCount} active · {formatMoney(primaryCardSpent, currency, hideBalances, { noCents: true })}
                </span>
              </div>
            </button>
          </div>
        </section>

        {/* Portfolio Snapshot Strip (Image 3) */}
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">Portfolio</h2>
            <button
              type="button"
              className="section-link"
              onClick={() => onNavigateTab('analytics')}
            >
              View all <ChevronRightIcon />
            </button>
          </div>

          <div className="portfolio-peek-row">
            <button
              type="button"
              className="portfolio-dark-mini"
              onClick={() => onNavigateTab('analytics')}
            >
              <div className="portfolio-dark-mini__spark">
                <MiniSparkline points={[201, 204, 202, 207, 211, 214, 218]} color="#22C572" width={72} height={24} />
              </div>
              <strong>{formatMoney(cryptoTotalUsd, currency, hideBalances, { noCents: true })}</strong>
              <span>+6.4% (30d)</span>
            </button>

            {cryptoAssets.slice(0, 2).map((asset) => {
              const usdValue = asset.holdings * asset.priceUsd
              return (
                <button
                  key={asset.id}
                  type="button"
                  className="portfolio-light-mini"
                  onClick={() => onOpenSheet({ type: 'asset', asset })}
                >
                  <div className="portfolio-light-mini__top">
                    <TokenGlyph symbol={asset.symbol} size={30} />
                    <span className="delta-pill delta-pill--up">+{asset.change24h.toFixed(1)}%</span>
                  </div>
                  <strong>{asset.name}</strong>
                  <span className="portfolio-light-mini__val">
                    {formatMoney(usdValue, currency, hideBalances, { noCents: true })} · {asset.holdings} {asset.symbol}
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        {/* Recent Activity (Images 1 & 2) */}
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">Recent Activity</h2>
            <div className="mini-filter-row">
              {(['all', 'cash', 'crypto'] as const).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  className={`mini-filter-chip ${activityFilter === filter ? 'is-active' : ''}`}
                  onClick={() => setActivityFilter(filter)}
                >
                  {filter === 'all' ? 'All' : filter === 'cash' ? 'Cash' : 'Crypto'}
                </button>
              ))}
            </div>
          </div>

          <div className="activity-card">
            {visibleTx.map((tx) => {
              const isPositive = tx.amount >= 0
              return (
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
                    <span className={`tx-amount ${isPositive ? 'is-positive' : 'is-negative'}`}>
                      {formatMoney(tx.amount, currency, hideBalances, { signed: true })}
                    </span>
                    <span className="tx-cat">{tx.cryptoAmount ?? tx.category}</span>
                  </div>
                </button>
              )
            })}

            {filteredTx.length > 4 && (
              <button
                type="button"
                className="activity-expand-btn"
                onClick={() => setShowAllTx((prev) => !prev)}
              >
                {showAllTx ? 'Show fewer' : `See all ${filteredTx.length} transactions`}
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
