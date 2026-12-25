import { createContext, useContext, useState, type ReactNode } from 'react'
import {
  initialAccounts,
  initialCards,
  initialMessages,
  initialTransactions,
  type AccountItem,
  type CardItem,
  type Lang,
  type MessageItem,
  type TransactionItem,
} from './data'
import type { Brand } from './design/theme'

export type NavDestination = 'home' | 'accounts' | 'cards' | 'transfer' | 'wealth' | 'services' | 'offers'
export type DataState = 'ready' | 'loading' | 'empty'

export type ActiveModal =
  | { type: 'notifications' }
  | { type: 'customize-actions' }
  | { type: 'profile' }
  | { type: 'transaction'; tx: TransactionItem }
  | { type: 'manage-card'; cardId: string }
  | { type: 'pay-card' }
  | { type: 'offer'; id: string }
  | null

export interface DashboardContextValue {
  brand: Brand
  hidden: boolean
  toggleHidden: () => void
  lang: Lang
  dataState: DataState
  navTab: NavDestination
  setNavTab: (tab: NavDestination) => void
  accounts: AccountItem[]
  cards: CardItem[]
  transactions: TransactionItem[]
  messages: MessageItem[]
  totalBalance: number
  unreadCount: number
  quickActionIds: string[]
  toggleQuickActionId: (id: string) => void
  offerDismissed: boolean
  dismissOffer: () => void
  restoreOffer: () => void
  activeOffers: string[]
  activateOffer: (id: string) => void
  /** Opens the offer on the phone, or the offers page on desktop. */
  openOffer: (e: { currentTarget: unknown }, id: string) => void
  searchQuery: string
  setSearchQuery: (q: string) => void
  activeModal: ActiveModal
  setActiveModal: (modal: ActiveModal) => void
  markAllRead: () => void
  toggleCardFreeze: (cardId: string) => void
  payCardDue: (amount?: number) => void
  submitTransfer: (
    fromAccountId: string,
    toName: string,
    amount: number,
    category?: string,
    options?: { stay?: boolean; partyAr?: string },
  ) => void
  toast: string | null
  showToast: (msg: string) => void
}

export const DashboardContext = createContext<DashboardContextValue>({
  brand: 'enbd',
  hidden: false,
  toggleHidden: () => {},
  lang: 'en',
  dataState: 'ready',
  navTab: 'home',
  setNavTab: () => {},
  accounts: initialAccounts,
  cards: initialCards,
  transactions: initialTransactions,
  messages: initialMessages,
  totalBalance: 45250,
  unreadCount: 3,
  quickActionIds: ['qa-pay-card', 'qa-transfer', 'qa-bills', 'qa-cards', 'qa-beneficiary'],
  toggleQuickActionId: () => {},
  offerDismissed: false,
  dismissOffer: () => {},
  restoreOffer: () => {},
  activeOffers: [],
  activateOffer: () => {},
  openOffer: () => {},
  searchQuery: '',
  setSearchQuery: () => {},
  activeModal: null,
  setActiveModal: () => {},
  markAllRead: () => {},
  toggleCardFreeze: () => {},
  payCardDue: () => {},
  submitTransfer: () => {},
  toast: null,
  showToast: () => {},
})

export const useDashboard = () => useContext(DashboardContext)

export function DashboardStateProvider({
  brand,
  hidden,
  toggleHidden,
  lang,
  dataState,
  children,
}: {
  brand: Brand
  hidden: boolean
  toggleHidden: () => void
  lang: Lang
  dataState: DataState
  children: ReactNode
}) {
  const [navTab, setNavTab] = useState<NavDestination>('home')
  const [accounts, setAccounts] = useState<AccountItem[]>(initialAccounts)
  const [cards, setCards] = useState<CardItem[]>(initialCards)
  const [transactions, setTransactions] = useState<TransactionItem[]>(initialTransactions)
  const [messages, setMessages] = useState<MessageItem[]>(initialMessages)
  const [quickActionIds, setQuickActionIds] = useState<string[]>([
    'qa-pay-card',
    'qa-transfer',
    'qa-bills',
    'qa-cards',
    'qa-beneficiary',
  ])
  const [offerDismissed, setOfferDismissed] = useState(false)
  const [activeOffers, setActiveOffers] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [activeModal, setActiveModal] = useState<ActiveModal>(null)
  const [toast, setToast] = useState<string | null>(null)

  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0)
  const unreadCount = messages.filter((m) => !m.read).length

  const showToast = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr))
    }, 2400)
  }

  const toggleQuickActionId = (id: string) => {
    setQuickActionIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 4) {
          showToast('Keep at least 4 quick actions')
          return prev
        }
        return prev.filter((item) => item !== id)
      }
      return [...prev, id]
    })
  }

  const markAllRead = () => {
    setMessages((prev) => prev.map((m) => ({ ...m, read: true })))
    showToast(lang === 'ar' ? 'تم تعليم الكل كمقروء' : 'All marked as read')
  }

  const toggleCardFreeze = (cardId: string) => {
    setCards((prev) =>
      prev.map((c) => {
        if (c.id !== cardId) return c
        const nextFrozen = !c.frozen
        showToast(lang === 'ar' ? (nextFrozen ? 'تم تجميد البطاقة' : 'البطاقة فعّالة الآن') : nextFrozen ? 'Card frozen' : 'Card active again')
        return { ...c, frozen: nextFrozen }
      }),
    )
  }

  const payCardDue = (amount?: number) => {
    const creditCard = cards.find((c) => c.kind === 'credit')
    if (!creditCard || creditCard.amount <= 0) {
      showToast('No outstanding card balance')
      return
    }
    const payAmt = Math.min(creditCard.amount, amount ?? creditCard.amount)
    setAccounts((prev) =>
      prev.map((a) => (a.id === 'acc-current' ? { ...a, balance: Math.max(0, a.balance - payAmt) } : a)),
    )
    setCards((prev) =>
      prev.map((c) => {
        if (c.kind === 'credit') return { ...c, amount: Math.max(0, Number((c.amount - payAmt).toFixed(2))) }
        if (c.kind === 'debit') return { ...c, amount: Math.max(0, Number((c.amount - payAmt).toFixed(2))) }
        return c
      }),
    )
    setMessages((prev) => prev.map((m) => (m.id === 'msg-1' ? { ...m, read: true, urgent: false } : m)))
    const newTx: TransactionItem = {
      id: `tx-${Date.now()}`,
      party: brand === 'ei' ? 'Covered Card Payment' : 'Credit Card Payment',
      partyAr: brand === 'ei' ? 'سداد البطاقة المغطاة' : 'سداد البطاقة الائتمانية',
      detail: {
        enbd: { en: 'Card settlement · •••• 4821', ar: 'تسوية البطاقة · •••• 4821' },
        ei: { en: 'Covered card settlement · •••• 4821', ar: 'تسوية البطاقة المغطاة · •••• 4821' },
      },
      category: { en: 'Card Payment', ar: 'سداد البطاقة' },
      date: { en: 'Just now', ar: 'الآن' },
      dayGroup: 'Today',
      cardOrAccount: 'Current •••• 2048',
      amount: -payAmt,
      status: 'Completed',
      icon: 'credit_card',
    }
    setTransactions((prev) => [newTx, ...prev])
    setActiveModal(null)
    showToast(`${lang === 'ar' ? 'تم سداد' : 'Paid'} \u2066AED ${payAmt.toLocaleString('en-AE', { minimumFractionDigits: 2 })}\u2069`)
  }

  const submitTransfer: DashboardContextValue['submitTransfer'] = (fromAccountId, toName, amount, category = 'Transfer', options) => {
    if (amount <= 0) return
    setAccounts((prev) =>
      prev.map((a) => (a.id === fromAccountId ? { ...a, balance: Math.max(0, a.balance - amount) } : a)),
    )
    if (fromAccountId === 'acc-current') {
      setCards((prev) =>
        prev.map((c) => (c.kind === 'debit' ? { ...c, amount: Math.max(0, c.amount - amount) } : c)),
      )
    }
    const sourceAcc = accounts.find((a) => a.id === fromAccountId)
    const newTx: TransactionItem = {
      id: `tx-${Date.now()}`,
      party: toName,
      partyAr: options?.partyAr,
      detail: {
        enbd: {
          en: category === 'Utilities' ? 'Bill payment' : 'Local transfer',
          ar: category === 'Utilities' ? 'دفع فاتورة' : 'تحويل محلي',
        },
        ei: {
          en: category === 'Utilities' ? 'Bill payment' : 'Local transfer',
          ar: category === 'Utilities' ? 'دفع فاتورة' : 'تحويل محلي',
        },
      },
      category: { en: category, ar: category === 'Utilities' ? 'مرافق' : 'تحويل' },
      date: { en: 'Just now', ar: 'الآن' },
      dayGroup: 'Today',
      cardOrAccount: sourceAcc ? `${sourceAcc.type.en} ${sourceAcc.number}` : 'Current •••• 2048',
      amount: -amount,
      status: 'Completed',
      icon: category === 'Utilities' ? 'bolt' : 'swap_horiz',
    }
    setTransactions((prev) => [newTx, ...prev])
    if (options?.stay) return
    setNavTab('home')
    showToast(`Sent AED ${amount.toLocaleString('en-AE', { minimumFractionDigits: 2 })} to ${toName}`)
  }

  return (
    <DashboardContext
      value={{
        brand,
        hidden,
        toggleHidden,
        lang,
        dataState,
        navTab,
        setNavTab,
        accounts,
        cards,
        transactions,
        messages,
        totalBalance,
        unreadCount,
        quickActionIds,
        toggleQuickActionId,
        offerDismissed,
        dismissOffer: () => setOfferDismissed(true),
        restoreOffer: () => setOfferDismissed(false),
        activeOffers,
        activateOffer: (id) => setActiveOffers((all) => [...all, id]),
        openOffer: (e, id) =>
          (e.currentTarget as Element).closest('.mobile') ? setActiveModal({ type: 'offer', id }) : setNavTab('offers'),
        searchQuery,
        setSearchQuery,
        activeModal,
        setActiveModal,
        markAllRead,
        toggleCardFreeze,
        payCardDue,
        submitTransfer,
        toast,
        showToast,
      }}
    >
      {children}
    </DashboardContext>
  )
}
