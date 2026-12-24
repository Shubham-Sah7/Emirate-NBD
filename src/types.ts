export type TabId = 'home' | 'cards' | 'analytics' | 'settings'

export type ThemeVariant = 'obsidian' | 'terracotta' | 'indigo' | 'stone'

export type AccountScope = 'combined' | 'savings' | 'crypto'

export type TransactionKind = 'received' | 'debit' | 'income' | 'crypto' | 'subscription' | 'food'

export interface TransactionItem {
  id: string
  title: string
  subtitle: string
  amount: number // positive = credit, negative = debit
  category: string
  kind: TransactionKind
  timestamp: string
  accountTag: string
  cardId?: string
  cryptoAmount?: string
  badgeText: string
  badgeColor: string
  badgeBg: string
  reference: string
}

export interface CardItem {
  id: string
  label: string
  network: 'mastercard'
  last4: string
  fullNumber: string
  expiry: string
  cvv: string
  holder: string
  balance: number
  spentThisMonth: number
  monthlyLimit: number
  frozen: boolean
  surface: 'obsidian' | 'slate' | 'cobalt'
}

export interface CryptoAsset {
  id: string
  symbol: 'BTC' | 'XMR' | 'ETH' | 'USDT'
  name: string
  holdings: number
  priceUsd: number
  change24h: number
  color: string
  sparkline: number[]
}

export interface NotificationItem {
  id: string
  title: string
  body: string
  time: string
  unread: boolean
}

export interface MonthlySpendPoint {
  month: string
  spent: number
  income: number
}

export type ActiveSheet =
  | { type: 'send'; defaultMode?: 'fiat' | 'crypto' }
  | { type: 'topup'; targetCardId?: string }
  | { type: 'receive' }
  | { type: 'limits'; cardId: string }
  | { type: 'transaction'; transaction: TransactionItem }
  | { type: 'asset'; asset: CryptoAsset }
  | { type: 'notifications' }
  | { type: 'bills' }
  | { type: 'accounts' }
  | null
