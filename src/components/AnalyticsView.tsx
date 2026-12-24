import { useState } from 'react'
import { MONTHLY_SPEND_DATA, PORTFOLIO_SERIES } from '../data/mockData.ts'
import type { ActiveSheet, CryptoAsset } from '../types.ts'
import type { CurrencyCode } from '../utils/format.ts'
import { formatMoney, splitMoney } from '../utils/format.ts'
import { MiniSparkline, TokenGlyph } from './Icons.tsx'

interface AnalyticsViewProps {
  cryptoAssets: CryptoAsset[]
  cryptoTotalUsd: number
  currency: CurrencyCode
  hideBalances: boolean
  onOpenSheet: (sheet: ActiveSheet) => void
}

type Timeframe = keyof typeof PORTFOLIO_SERIES

export function AnalyticsView({
  cryptoAssets,
  cryptoTotalUsd,
  currency,
  hideBalances,
  onOpenSheet,
}: AnalyticsViewProps) {
  const [segment, setSegment] = useState<'portfolio' | 'spending'>('portfolio')
  const [timeframe, setTimeframe] = useState<Timeframe>('1M')
  const [selectedMonthIdx, setSelectedMonthIdx] = useState(MONTHLY_SPEND_DATA.length - 1)

  const series = PORTFOLIO_SERIES[timeframe]
  const money = splitMoney(cryptoTotalUsd, currency, hideBalances)

  // Build SVG area path for portfolio chart
  const chartW = 313
  const chartH = 98
  const minPt = Math.min(...series.points)
  const maxPt = Math.max(...series.points)
  const spanPt = maxPt - minPt || 1
  const coords = series.points.map((pt, i) => {
    const x = (i / Math.max(series.points.length - 1, 1)) * chartW
    const y = chartH - ((pt - minPt) / spanPt) * (chartH - 18) - 8
    return { x, y }
  })
  const linePath = coords.map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ')
  const areaPath = `${linePath} L ${chartW} ${chartH} L 0 ${chartH} Z`

  const selectedMonth = MONTHLY_SPEND_DATA[selectedMonthIdx]
  const maxSpend = Math.max(...MONTHLY_SPEND_DATA.map((m) => m.spent))

  const categories = [
    { name: 'Shopping & Gear', amount: 3420, pct: 40, color: '#111214' },
    { name: 'Dining & Food', amount: 2135, pct: 25, color: '#EA580C' },
    { name: 'Subscriptions', amount: 1280, pct: 15, color: '#2563EB' },
    { name: 'Transfers & Bills', amount: 1710, pct: 20, color: '#16A34A' },
  ]

  return (
    <div className="screen-scroll light-page">
      <div className="light-page-inner">
        <header className="analytics-header">
          <h1 className="page-title-left">Analytics</h1>
          <div className="segmented-pill">
            <button
              type="button"
              className={`segmented-pill__btn ${segment === 'portfolio' ? 'is-active' : ''}`}
              onClick={() => setSegment('portfolio')}
            >
              Portfolio
            </button>
            <button
              type="button"
              className={`segmented-pill__btn ${segment === 'spending' ? 'is-active' : ''}`}
              onClick={() => setSegment('spending')}
            >
              Spending
            </button>
          </div>
        </header>

        {segment === 'portfolio' ? (
          <>
            {/* Net Crypto Chart Card */}
            <section className="analytics-hero-card">
              <div className="analytics-hero-card__top">
                <div>
                  <span className="eyebrow-muted">CRYPTO &amp; DIGITAL ASSETS</span>
                  <div className="analytics-big-num">
                    <span>{money.symbol}</span>
                    <span>{money.whole}</span>
                    <span className="muted-cents">{money.cents}</span>
                  </div>
                </div>
                <span className="delta-pill delta-pill--up">
                  {series.pct} ({timeframe})
                </span>
              </div>

              <div className="chart-box">
                <svg viewBox={`0 0 ${chartW} ${chartH}`} className="area-svg" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="portfolioGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#16A34A" stopOpacity="0.24" />
                      <stop offset="100%" stopColor="#16A34A" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d={areaPath} fill="url(#portfolioGrad)" />
                  <path d={linePath} fill="none" stroke="#16A34A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  <circle
                    cx={coords[coords.length - 1].x}
                    cy={coords[coords.length - 1].y}
                    r="4"
                    fill="#16A34A"
                    stroke="#fff"
                    strokeWidth="2"
                  />
                </svg>
              </div>

              <div className="timeframe-row">
                {(Object.keys(PORTFOLIO_SERIES) as Timeframe[]).map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    className={`timeframe-chip ${timeframe === tf ? 'is-active' : ''}`}
                    onClick={() => setTimeframe(tf)}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </section>

            {/* Allocation Bar */}
            <section className="allocation-card">
              <div className="allocation-card__head">
                <span>Asset Allocation</span>
                <span className="muted-label">{cryptoAssets.length} holdings</span>
              </div>
              <div className="allocation-bar">
                {cryptoAssets.map((asset) => {
                  const weight = ((asset.holdings * asset.priceUsd) / Math.max(cryptoTotalUsd, 1)) * 100
                  return (
                    <span
                      key={asset.id}
                      className="allocation-slice"
                      style={{ width: `${weight.toFixed(1)}%`, background: asset.color }}
                    />
                  )
                })}
              </div>
              <div className="allocation-legend">
                {cryptoAssets.map((asset) => {
                  const weight = Math.round(((asset.holdings * asset.priceUsd) / Math.max(cryptoTotalUsd, 1)) * 100)
                  return (
                    <span key={asset.id} className="legend-item">
                      <i className="legend-dot" style={{ background: asset.color }} />
                      {asset.symbol} {weight}%
                    </span>
                  )
                })}
              </div>
            </section>

            {/* Asset List (Image 3) */}
            <section className="section-block">
              <div className="section-header">
                <h2 className="section-title">Holdings</h2>
                <button
                  type="button"
                  className="section-link"
                  onClick={() => onOpenSheet({ type: 'topup' })}
                >
                  + Buy asset
                </button>
              </div>

              <div className="activity-card">
                {cryptoAssets.map((asset) => {
                  const usdVal = asset.holdings * asset.priceUsd
                  const positive = asset.change24h >= 0
                  return (
                    <button
                      key={asset.id}
                      type="button"
                      className="asset-row"
                      onClick={() => onOpenSheet({ type: 'asset', asset })}
                    >
                      <TokenGlyph symbol={asset.symbol} size={38} />
                      <div className="asset-row__info">
                        <strong>{asset.name}</strong>
                        <span>
                          {asset.holdings} {asset.symbol}
                        </span>
                      </div>
                      <MiniSparkline
                        points={asset.sparkline}
                        color={positive ? '#16A34A' : '#E15241'}
                        width={54}
                        height={22}
                      />
                      <div className="asset-row__val">
                        <strong>{formatMoney(usdVal, currency, hideBalances, { noCents: true })}</strong>
                        <span className={positive ? 'is-positive' : 'is-negative'}>
                          {positive ? '+' : ''}
                          {asset.change24h.toFixed(1)}%
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>
            </section>
          </>
        ) : (
          <>
            {/* Monthly Cashflow & Spend Chart */}
            <section className="analytics-hero-card">
              <div className="analytics-hero-card__top">
                <div>
                  <span className="eyebrow-muted">{selectedMonth.month.toUpperCase()} SPENDING</span>
                  <div className="analytics-big-num">
                    {formatMoney(selectedMonth.spent, currency, hideBalances)}
                  </div>
                </div>
                <span className="delta-pill delta-pill--up">
                  Income {formatMoney(selectedMonth.income, currency, hideBalances, { noCents: true })}
                </span>
              </div>

              <div className="bar-chart-grid">
                {MONTHLY_SPEND_DATA.map((pt, idx) => {
                  const heightPct = Math.round((pt.spent / maxSpend) * 100)
                  const active = idx === selectedMonthIdx
                  return (
                    <button
                      key={pt.month}
                      type="button"
                      className={`bar-col ${active ? 'is-active' : ''}`}
                      onClick={() => setSelectedMonthIdx(idx)}
                    >
                      <div className="bar-track">
                        <span className="bar-fill" style={{ height: `${heightPct}%` }} />
                      </div>
                      <span className="bar-label">{pt.month}</span>
                    </button>
                  )
                })}
              </div>
            </section>

            {/* Category Breakdown */}
            <section className="section-block">
              <div className="section-header">
                <h2 className="section-title">Top Categories</h2>
                <span className="muted-label">December</span>
              </div>

              <div className="activity-card category-list">
                {categories.map((cat) => (
                  <div key={cat.name} className="category-row">
                    <div className="category-row__top">
                      <span className="category-row__name">{cat.name}</span>
                      <span className="category-row__amt">
                        {formatMoney(cat.amount, currency, hideBalances, { noCents: true })} · {cat.pct}%
                      </span>
                    </div>
                    <div className="category-bar-track">
                      <span
                        className="category-bar-fill"
                        style={{ width: `${cat.pct}%`, background: cat.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  )
}
