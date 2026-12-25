import type { Brand } from './design/theme'

export type Status = 'Completed' | 'Pending' | 'Declined'
export type Lang = 'en' | 'ar'

export const customer = {
  name: { en: 'Shubham', ar: 'شوبهام' },
  fullName: { en: 'Shubham Sah', ar: 'شوبهام ساه' },
  cif: '894120',
  emiratesIdMasked: '784-1996-•••••••-1',
  emiratesIdExpiry: { en: 'Expires in 30 days · 24 Jan 2027', ar: 'تنتهي خلال 30 يوماً · 24 يناير 2027' },
  primaryAccount: '•••• 2048',
  dailyLimit: { en: 'AED 250,000', ar: '250,000 د.إ' },
  tier: {
    enbd: { en: 'Priority Banking', ar: 'الخدمات المصرفية المميزة' },
    ei: { en: 'Advantage Banking', ar: 'الخدمات المصرفية المتميزة' },
  },
  branch: {
    enbd: { en: 'DIFC Gate Village, Dubai', ar: 'مركز دبي المالي العالمي، دبي' },
    ei: { en: 'Al Rigga Flagship, Dubai', ar: 'فرع الرقة الرئيسي، دبي' },
  },
}

export const uiText = {
  en: {
    dateLabel: 'Thursday, 24 December 2026',
    greeting: (name: string) => `Good morning, ${name}`,
    searchMobile: 'Search accounts, payees, cards',
    searchDesktop: 'Search accounts, transactions, approvals and beneficiaries',
    totalAvailable: 'Total available balance',
    viewDetails: 'View details',
    viewAllAccounts: 'View all accounts',
    viewAll: 'View all',
    available: 'Available',
    outstanding: 'Outstanding',
    manage: 'Manage',
    customise: 'Customise',
    accounts: 'Accounts',
    cards: 'Cards',
    recentTransactions: 'Recent transactions',
    offersForYou: 'Offers for you',
    wealthAndServices: 'Wealth and services',
    messagesAndAlerts: 'Messages and alerts',
    cardDueLabel: 'Card payment due (5 Jan)',
    availCreditLabel: 'Available card credit',
    availShort: 'Avail',
    today: 'Today',
    earlierThisWeek: 'Earlier this week',
    merchant: 'Merchant',
    description: 'Description',
    category: 'Category',
    date: 'Date',
    status: 'Status',
    amount: 'Amount',
    logout: 'Log out',
    frozen: 'Frozen',
    backHome: 'Back to Home',
    sessionLocked: 'Session locked safely',
    emptyAccounts: 'No active deposit accounts linked.',
    emptyCards: 'No cards linked yet.',
    emptyTransactions: 'No recent transactions to display.',
    travelOfferHidden: 'Travel offer hidden',
    restoreOffer: 'Restore',
    searchNoMatches: 'No matches for',
    searchEmptyHint: 'Try searching "DEWA", "Sara", "Approval", "Covered", or "IBAN".',
    searchGroupApprovals: 'Pending Approvals',
    searchGroupBeneficiaries: 'Beneficiaries',
    searchGroupAccountsCards: 'Accounts & Cards',
    searchGroupTransactions: 'Transactions',
    searchGroupServices: 'Services',
    sendAction: 'Send',
    sendAgain: 'Send again',
    newPayeeShort: 'New',
    cashFlow: 'Monthly cash flow',
    inflowLabel: 'Inflow',
    outflowLabel: 'Outflow',
    syncedBadge: 'All accounts synced',
    amountHidden: 'Amount hidden',
    profileTitle: 'Customer Profile',
    profileAriaLabel: 'Profile and account settings',
    kycVerified: 'UAE Pass Verified',
    emiratesIdLabel: 'Emirates ID',
    renewUaePass: 'Renew via UAE Pass',
    uaePassToast: 'UAE Pass identity verification requested',
    primaryAccountLabel: 'Primary account',
    dailyLimitLabel: 'Daily transfer limit',
    branchLabel: 'Relationship branch',
    maskBalancesLabel: 'Mask balances on home',
    biometricSignInLabel: 'Biometric approval (Face ID)',
    biometricEnabledToast: 'Face ID approval enabled',
    biometricDisabledToast: 'Face ID approval disabled',
    customizeShortcutsLabel: 'Customise quick actions',
    accountsAndStatementsLabel: 'Accounts & statements',
    securityAndServicesLabel: 'Security & services',
    close: 'Close',
    statusMap: { Completed: 'Completed', Pending: 'Pending', Declined: 'Declined' },
  },
  ar: {
    dateLabel: 'الخميس، 24 ديسمبر 2026',
    greeting: (name: string) => `صباح الخير، ${name}`,
    searchMobile: 'ابحث في الحسابات والموافقات والمستفيدين',
    searchDesktop: 'ابحث في الحسابات والمعاملات والموافقات والمستفيدين',
    totalAvailable: 'إجمالي الرصيد المتاح',
    viewDetails: 'عرض التفاصيل',
    viewAllAccounts: 'عرض جميع الحسابات',
    viewAll: 'عرض الكل',
    available: 'متاح',
    outstanding: 'المستحق',
    manage: 'إدارة',
    customise: 'تخصيص',
    accounts: 'الحسابات',
    cards: 'البطاقات',
    recentTransactions: 'أحدث المعاملات',
    offersForYou: 'عروض لك',
    wealthAndServices: 'الثروة والخدمات',
    messagesAndAlerts: 'الرسائل والتنبيهات',
    cardDueLabel: 'دفعة البطاقة المستحقة (5 يناير)',
    availCreditLabel: 'الحد الائتماني المتاح',
    availShort: 'متاح',
    today: 'اليوم',
    earlierThisWeek: 'في وقت سابق هذا الأسبوع',
    merchant: 'التاجر',
    description: 'الوصف',
    category: 'الفئة',
    date: 'التاريخ',
    status: 'الحالة',
    amount: 'المبلغ',
    logout: 'تسجيل الخروج',
    frozen: 'مجمّدة',
    backHome: 'العودة للرئيسية',
    sessionLocked: 'تم قفل الجلسة بأمان',
    emptyAccounts: 'لا توجد حسابات إيداع نشطة مرتبطة.',
    emptyCards: 'لا توجد بطاقات مرتبطة حتى الآن.',
    emptyTransactions: 'لا توجد معاملات حديثة لعرضها.',
    travelOfferHidden: 'تم إخفاء عرض السفر',
    restoreOffer: 'استعادة',
    searchNoMatches: 'لا توجد نتائج لـ',
    searchEmptyHint: 'جرّب البحث عن "DEWA" أو "Sara" أو "IBAN".',
    searchGroupApprovals: 'الموافقات المعلقة',
    searchGroupBeneficiaries: 'المستفيدون',
    searchGroupAccountsCards: 'الحسابات والبطاقات',
    searchGroupTransactions: 'المعاملات',
    searchGroupServices: 'الخدمات',
    sendAction: 'تحويل',
    sendAgain: 'تحويل سريع',
    newPayeeShort: 'جديد',
    cashFlow: 'التدفق النقدي الشهري',
    inflowLabel: 'الوارد',
    outflowLabel: 'الصادر',
    syncedBadge: 'الحسابات محدثة',
    amountHidden: 'المبلغ مخفي',
    profileTitle: 'الملف الشخصي',
    profileAriaLabel: 'الملف الشخصي وإعدادات الحساب',
    kycVerified: 'موثق عبر الهوية الرقمية',
    emiratesIdLabel: 'الهوية الإماراتية',
    renewUaePass: 'تحديث بالهوية الرقمية',
    uaePassToast: 'تم إرسال طلب تحديث الهوية عبر UAE Pass',
    primaryAccountLabel: 'الحساب الرئيسي',
    dailyLimitLabel: 'حد التحويل اليومي',
    branchLabel: 'الفرع الرئيسي',
    maskBalancesLabel: 'إخفاء الأرصدة في الرئيسية',
    biometricSignInLabel: 'المصادقة البيومترية (Face ID)',
    biometricEnabledToast: 'تم تفعيل المصادقة بالوجه',
    biometricDisabledToast: 'تم إيقاف المصادقة بالوجه',
    customizeShortcutsLabel: 'تخصيص الإجراءات السريعة',
    accountsAndStatementsLabel: 'الحسابات وكشوف الحساب',
    securityAndServicesLabel: 'الأمان والخدمات',
    close: 'إغلاق',
    statusMap: { Completed: 'مكتملة', Pending: 'قيد الانتظار', Declined: 'مرفوضة' },
  },
} as const

export interface AccountItem {
  id: string
  name: Record<Brand, string>
  nameAr: Record<Brand, string>
  type: Record<Lang, string>
  number: string
  iban: string
  balance: number
  rateLabel: Record<Brand, Record<Lang, string>>
  icon: string
}

export const initialAccounts: AccountItem[] = [
  {
    id: 'acc-savings',
    name: { enbd: 'Savings Account', ei: 'Kunooz Savings Account' },
    nameAr: { enbd: 'حساب التوفير', ei: 'حساب كنوز للتوفير' },
    type: { en: 'Savings', ar: 'توفير' },
    number: '•••• 7315',
    iban: 'AE48 0260 0010 1548 9217 315',
    balance: 25000,
    rateLabel: {
      enbd: { en: '3.25% p.a. interest', ar: 'فائدة 3.25% سنوياً' },
      ei: { en: 'Expected profit 3.10%', ar: 'ربح متوقع 3.10%' },
    },
    icon: 'savings',
  },
  {
    id: 'acc-current',
    name: { enbd: 'Current Account', ei: 'Islamic Current Account' },
    nameAr: { enbd: 'الحساب الجاري', ei: 'الحساب الجاري الإسلامي' },
    type: { en: 'Current', ar: 'جاري' },
    number: '•••• 2048',
    iban: 'AE19 0260 0010 1200 4482 048',
    balance: 20250,
    rateLabel: {
      enbd: { en: 'Zero-fee salary account', ar: 'حساب راتب بدون رسوم' },
      ei: { en: 'Qard Hasan current account', ar: 'حساب جاري قرض حسن' },
    },
    icon: 'account_balance',
  },
]

export interface CardItem {
  id: string
  kind: 'credit' | 'debit'
  name: Record<Brand, string>
  nameAr: Record<Brand, string>
  number: string
  label: Record<Lang, string>
  amount: number
  creditLimit?: number
  detail: Record<Brand, Record<Lang, string>>
  frozen: boolean
}

export const initialCards: CardItem[] = [
  {
    id: 'card-credit',
    kind: 'credit',
    name: { enbd: 'Signature Credit Card', ei: 'Cashback Plus Covered Card' },
    nameAr: { enbd: 'بطاقة سيجنتشر الائتمانية', ei: 'بطاقة كاش باك بلس المغطاة' },
    number: '•••• 4821',
    label: { en: 'Outstanding', ar: 'المستحق' },
    amount: 3480.5,
    creditLimit: 25000,
    detail: {
      enbd: { en: 'Due 5 Jan', ar: 'تستحق 5 يناير' },
      ei: { en: 'Due 5 Jan · Covered', ar: 'تستحق 5 يناير · مغطاة' },
    },
    frozen: false,
  },
  {
    id: 'card-debit',
    kind: 'debit',
    name: { enbd: 'Everyday Debit Card', ei: 'Islamic Debit Card' },
    nameAr: { enbd: 'بطاقة الخصم اليومية', ei: 'بطاقة الخصم الإسلامية' },
    number: '•••• 9067',
    label: { en: 'Available', ar: 'متاح' },
    amount: 20250,
    detail: {
      enbd: { en: 'Current Account', ar: 'الحساب الجاري' },
      ei: { en: 'Islamic Current', ar: 'الجاري الإسلامي' },
    },
    frozen: false,
  },
]

export interface TransactionItem {
  id: string
  party: string
  partyAr?: string
  detail: Record<Brand, Record<Lang, string>>
  category: Record<Lang, string>
  date: Record<Lang, string>
  dayGroup: 'Today' | 'Earlier this week'
  cardOrAccount: string
  amount: number
  status: Status
  icon: string
}

export const initialTransactions: TransactionItem[] = [
  {
    id: 'tx-1',
    party: 'Carrefour',
    partyAr: 'كارفور',
    detail: {
      enbd: { en: 'Credit card purchase', ar: 'مشتريات البطاقة الائتمانية' },
      ei: { en: 'Covered card purchase', ar: 'مشتريات البطاقة المغطاة' },
    },
    category: { en: 'Groceries', ar: 'بقالة' },
    date: { en: 'Today', ar: 'اليوم' },
    dayGroup: 'Today',
    cardOrAccount: '•••• 4821',
    amount: -186.45,
    status: 'Pending',
    icon: 'shopping_cart',
  },
  {
    id: 'tx-2',
    party: 'Meridian Trading LLC',
    partyAr: 'شركة ميريديان للتجارة',
    detail: {
      enbd: { en: 'Monthly salary', ar: 'الراتب الشهري' },
      ei: { en: 'Monthly salary', ar: 'الراتب الشهري' },
    },
    category: { en: 'Income', ar: 'دخل' },
    date: { en: '23 Dec', ar: '23 ديسمبر' },
    dayGroup: 'Earlier this week',
    cardOrAccount: 'Current •••• 2048',
    amount: 18500,
    status: 'Completed',
    icon: 'work',
  },
  {
    id: 'tx-3',
    party: 'DEWA',
    partyAr: 'هيئة كهرباء ومياه دبي',
    detail: {
      enbd: { en: 'Electricity and water bill', ar: 'فاتورة الكهرباء والمياه' },
      ei: { en: 'Electricity and water bill', ar: 'فاتورة الكهرباء والمياه' },
    },
    category: { en: 'Utilities', ar: 'مرافق' },
    date: { en: '22 Dec', ar: '22 ديسمبر' },
    dayGroup: 'Earlier this week',
    cardOrAccount: 'Current •••• 2048',
    amount: -642.3,
    status: 'Completed',
    icon: 'bolt',
  },
  {
    id: 'tx-4',
    party: 'Sara Ahmed',
    partyAr: 'سارة أحمد',
    detail: {
      enbd: { en: 'Local transfer', ar: 'تحويل محلي' },
      ei: { en: 'Local transfer', ar: 'تحويل محلي' },
    },
    category: { en: 'Transfer', ar: 'تحويل' },
    date: { en: '21 Dec', ar: '21 ديسمبر' },
    dayGroup: 'Earlier this week',
    cardOrAccount: 'Savings •••• 7315',
    amount: -1500,
    status: 'Completed',
    icon: 'person',
  },
  {
    id: 'tx-5',
    party: 'Careem',
    partyAr: 'كريم',
    detail: {
      enbd: { en: 'Debit card purchase', ar: 'مشتريات بطاقة الخصم' },
      ei: { en: 'Islamic debit purchase', ar: 'مشتريات الخصم الإسلامية' },
    },
    category: { en: 'Transport', ar: 'مواصلات' },
    date: { en: '20 Dec', ar: '20 ديسمبر' },
    dayGroup: 'Earlier this week',
    cardOrAccount: '•••• 9067',
    amount: -38.5,
    status: 'Completed',
    icon: 'local_taxi',
  },
  {
    id: 'tx-6',
    party: 'Noon',
    partyAr: 'نون',
    detail: {
      enbd: { en: 'Credit card purchase', ar: 'مشتريات البطاقة الائتمانية' },
      ei: { en: 'Covered card purchase', ar: 'مشتريات البطاقة المغطاة' },
    },
    category: { en: 'Shopping', ar: 'تسوق' },
    date: { en: '19 Dec', ar: '19 ديسمبر' },
    dayGroup: 'Earlier this week',
    cardOrAccount: '•••• 4821',
    amount: -249,
    status: 'Declined',
    icon: 'shopping_bag',
  },
]

export interface MessageItem {
  id: string
  title: Record<Lang, string>
  detail: Record<Lang, string>
  action: Record<Lang, string>
  actionTarget: 'pay-card' | 'services' | 'accounts'
  icon: string
  urgent: boolean
  read: boolean
}

export const initialMessages: MessageItem[] = [
  {
    id: 'msg-1',
    title: { en: 'Card payment due 5 January', ar: 'دفعة البطاقة مستحقة 5 يناير' },
    detail: { en: 'AED 3,480.50 on card •••• 4821', ar: 'AED 3,480.50 على البطاقة •••• 4821' },
    action: { en: 'Pay now', ar: 'ادفع الآن' },
    actionTarget: 'pay-card',
    icon: 'event',
    urgent: true,
    read: false,
  },
  {
    id: 'msg-2',
    title: { en: 'Emirates ID expires in 30 days', ar: 'تنتهي الهوية الإماراتية خلال 30 يوماً' },
    detail: { en: 'Update it to keep full access', ar: 'حدّثها للحفاظ على كامل الصلاحيات' },
    action: { en: 'Update', ar: 'تحديث' },
    actionTarget: 'services',
    icon: 'description',
    urgent: true,
    read: false,
  },
  {
    id: 'msg-3',
    title: { en: 'December statement is ready', ar: 'كشف حساب ديسمبر جاهز' },
    detail: { en: 'Current Account •••• 2048', ar: 'الحساب الجاري •••• 2048' },
    action: { en: 'View', ar: 'عرض' },
    actionTarget: 'accounts',
    icon: 'mail',
    urgent: false,
    read: false,
  },
]

export interface OfferItem {
  id: string
  title: Record<Lang, string>
  detail: Record<Lang, string>
  icon: string
}

export const initialOffers = {
  main: {
    id: 'offer-main',
    tag: { en: 'Travel', ar: 'سفر' },
    title: { en: '10% cashback on winter travel', ar: 'استرداد نقدي 10% على سفر الشتاء' },
    detail: {
      enbd: {
        en: 'With your Visa Signature card, until 31 January',
        ar: 'مع بطاقة فيزا سيجنتشر، حتى 31 يناير',
      },
      ei: {
        en: 'With your Cashback Plus Covered Card, until 31 January',
        ar: 'مع بطاقة كاش باك بلس المغطاة، حتى 31 يناير',
      },
    },
  },
  more: [
    {
      id: 'offer-1',
      title: { en: 'Buy one, get one free dining', ar: 'اشترِ وجبة واحصل على الثانية مجاناً' },
      detail: { en: 'At 40 restaurants across the UAE', ar: 'في 40 مطعماً في جميع أنحاء الإمارات' },
      icon: 'restaurant',
    },
    {
      id: 'offer-2',
      title: { en: '5% cashback on groceries', ar: 'استرداد نقدي 5% على البقالة' },
      detail: { en: 'Every weekend in January', ar: 'كل عطلة نهاية أسبوع في يناير' },
      icon: 'redeem',
    },
  ] as OfferItem[],
}

export const cashFlowMonths: {
  month: Record<Lang, string>
  inVal: number
  outVal: number
  active?: boolean
}[] = [
  { month: { en: 'Jul', ar: 'يوليو' }, inVal: 16200, outVal: 6800 },
  { month: { en: 'Aug', ar: 'أغسطس' }, inVal: 17100, outVal: 7400 },
  { month: { en: 'Sep', ar: 'سبتمبر' }, inVal: 16800, outVal: 6100 },
  { month: { en: 'Oct', ar: 'أكتوبر' }, inVal: 18500, outVal: 8200 },
  { month: { en: 'Nov', ar: 'نوفمبر' }, inVal: 17900, outVal: 7100 },
  { month: { en: 'Dec', ar: 'ديسمبر' }, inVal: 18500, outVal: 2367.25, active: true },
]

export interface BeneficiaryItem {
  id: string
  name: string
  short: Record<Lang, string>
  bank: string
  iban: string
  type: 'Local' | 'Utility' | 'International'
  avatar: string
}

export const beneficiaries: BeneficiaryItem[] = [
  { id: 'ben-1', name: 'Sara Ahmed', short: { en: 'Sara', ar: 'سارة' }, bank: 'Emirates NBD', iban: 'AE81 0260 •••• 4102', type: 'Local', avatar: '/payees/sara.jpg' },
  { id: 'ben-2', name: 'DEWA Utility', short: { en: 'DEWA', ar: 'ديوا' }, bank: 'Dubai Electricity & Water', iban: 'Account #209184712', type: 'Utility', avatar: '/payees/dewa.png' },
  { id: 'ben-3', name: 'Omar Al Mansoor', short: { en: 'Omar', ar: 'عمر' }, bank: 'Abu Dhabi Commercial Bank', iban: 'AE33 0030 •••• 8819', type: 'Local', avatar: '/payees/omar.jpg' },
  { id: 'ben-4', name: 'Rahul Mehta', short: { en: 'Rahul', ar: 'راهول' }, bank: 'Mashreq', iban: 'AE07 0330 •••• 5526', type: 'Local', avatar: '/payees/rahul.jpg' },
  { id: 'ben-5', name: 'Arjun Nair', short: { en: 'Arjun', ar: 'أرجون' }, bank: 'Emirates Islamic', iban: 'AE46 0340 •••• 7093', type: 'Local', avatar: '/payees/arjun.jpg' },
]

export interface ApprovalItem {
  id: string
  title: string
  detail: string
  amount: string
  status: 'Awaiting 2FA' | 'Review'
}

export const pendingApprovals: ApprovalItem[] = [
  {
    id: 'app-1',
    title: 'Standing Order — Al Noor Properties',
    detail: 'Monthly rent transfer · Scheduled 1 Jan',
    amount: 'AED 8,500.00',
    status: 'Awaiting 2FA',
  },
  {
    id: 'app-2',
    title: 'New Beneficiary Activation',
    detail: 'Omar Al Mansoor · Cooling-off ends in 2h',
    amount: 'Verify OTP',
    status: 'Review',
  },
]

export interface QuickActionDef {
  id: string
  label: Record<Lang, string>
  urgentBadge?: Record<Lang, string>
  icon: string
  target: 'pay-card' | 'transfer' | 'bills' | 'cards' | 'beneficiaries' | 'services' | 'wealth'
}

export const ALL_QUICK_ACTIONS: QuickActionDef[] = [
  {
    id: 'qa-pay-card',
    label: { en: 'Pay card due', ar: 'سداد البطاقة' },
    urgentBadge: { en: 'Due 5 Jan', ar: '5 يناير' },
    icon: 'event',
    target: 'pay-card',
  },
  { id: 'qa-transfer', label: { en: 'Transfer', ar: 'تحويل' }, icon: 'swap_horiz', target: 'transfer' },
  { id: 'qa-bills', label: { en: 'Pay bills', ar: 'دفع الفواتير' }, icon: 'receipt_long', target: 'bills' },
  { id: 'qa-cards', label: { en: 'Cards', ar: 'البطاقات' }, icon: 'credit_card', target: 'cards' },
  { id: 'qa-beneficiary', label: { en: 'Add payee', ar: 'إضافة مستفيد' }, icon: 'person_add', target: 'beneficiaries' },
  { id: 'qa-services', label: { en: 'Services', ar: 'الخدمات' }, icon: 'room_service', target: 'services' },
  { id: 'qa-fx', label: { en: 'FX rates', ar: 'صرف العملات' }, icon: 'currency_exchange', target: 'wealth' },
]

export const wealthProducts: Record<Brand, { title: string; detail: string; value: string; change: string }[]> = {
  enbd: [
    { title: 'Global Equity Growth Fund', detail: 'USD Balanced ETF Portfolio', value: 'AED 64,200.00', change: '+5.8%' },
    { title: 'UAE Blue Chip Direct', detail: 'DFM & ADX Equities', value: 'AED 28,900.00', change: '+3.1%' },
    { title: 'Fixed Deposit 12M', detail: '4.40% p.a. · Matures Aug 2027', value: 'AED 50,000.00', change: '+4.4%' },
  ],
  ei: [
    { title: 'Global Shariah Equity Fund', detail: 'AAOIFI-screened equities', value: 'AED 64,200.00', change: '+5.4%' },
    { title: 'UAE Sukuk Income Pool', detail: 'Investment-grade sovereign sukuk', value: 'AED 32,400.00', change: '+4.1%' },
    { title: 'Wakala Term Deposit 12M', detail: 'Expected profit 4.25% p.a.', value: 'AED 50,000.00', change: '+4.25%' },
  ],
}

export const serviceCatalog: Record<Brand, { id: string; title: string; detail: string; icon: string }[]> = {
  enbd: [
    { id: 'srv-1', title: 'Update Emirates ID', detail: 'Expires in 30 days · Instant UAE Pass', icon: 'description' },
    { id: 'srv-2', title: 'Statements & Letters', detail: 'IBAN certificate, liability & balance letters', icon: 'mail' },
    { id: 'srv-3', title: 'Loans & Auto Finance', detail: 'Pre-approved limit up to AED 350,000', icon: 'real_estate_agent' },
    { id: 'srv-4', title: 'Foreign Exchange', detail: 'Preferential AED ↔ USD / EUR / GBP rates', icon: 'currency_exchange' },
    { id: 'srv-5', title: 'Travel Notice & Limits', detail: 'Configure overseas card usage & ATM caps', icon: 'shield' },
  ],
  ei: [
    { id: 'srv-1', title: 'Update Emirates ID', detail: 'Expires in 30 days · Instant UAE Pass', icon: 'description' },
    { id: 'srv-2', title: 'Statements & Letters', detail: 'IBAN certificate & Shariah product letters', icon: 'mail' },
    { id: 'srv-3', title: 'Personal & Auto Finance', detail: 'Shariah-compliant Murabaha financing', icon: 'real_estate_agent' },
    { id: 'srv-4', title: 'Foreign Exchange', detail: 'Instant spot FX across 18 currencies', icon: 'currency_exchange' },
    { id: 'srv-5', title: 'Travel & Card Controls', detail: 'Configure overseas covered card usage', icon: 'shield' },
  ],
}

export const wealthServiceLinks: Record<Brand, Record<Lang, { title: string; detail: string; icon: string }[]>> = {
  enbd: {
    en: [
      { title: 'Invest', detail: 'Local and global equities, funds', icon: 'trending_up' },
      { title: 'Loans', detail: 'Personal, auto and home loans', icon: 'real_estate_agent' },
      { title: 'Foreign exchange', detail: 'Live rates and transfers abroad', icon: 'currency_exchange' },
      { title: 'Statements and letters', detail: 'Request, track and download', icon: 'description' },
    ],
    ar: [
      { title: 'الاستثمار', detail: 'الأسهم المحلية والعالمية والصناديق', icon: 'trending_up' },
      { title: 'القروض', detail: 'القروض الشخصية وقروض السيارات والمنزل', icon: 'real_estate_agent' },
      { title: 'تحويل العملات', detail: 'أسعار الصرف المباشرة والتحويلات الدولية', icon: 'currency_exchange' },
      { title: 'كشوف الحساب والشهادات', detail: 'طلب وتتبع وتحميل المستندات', icon: 'description' },
    ],
  },
  ei: {
    en: [
      { title: 'Shariah-compliant investing', detail: 'Local and global equities, funds', icon: 'trending_up' },
      { title: 'Finance', detail: 'Personal, auto and home finance', icon: 'real_estate_agent' },
      { title: 'Foreign exchange', detail: 'Live rates and transfers abroad', icon: 'currency_exchange' },
      { title: 'Statements and letters', detail: 'Request, track and download', icon: 'description' },
    ],
    ar: [
      { title: 'استثمار متوافق مع الشريعة', detail: 'الأسهم والصناديق المتوافقة مع الشريعة', icon: 'trending_up' },
      { title: 'التمويل', detail: 'التمويل الشخصي وتمويل السيارات والمنزل', icon: 'real_estate_agent' },
      { title: 'تحويل العملات', detail: 'أسعار الصرف المباشرة والتحويلات الدولية', icon: 'currency_exchange' },
      { title: 'كشوف الحساب والشهادات', detail: 'طلب وتتبع وتحميل المستندات', icon: 'description' },
    ],
  },
}

const number = new Intl.NumberFormat('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const formatAmount = (value: number) => number.format(Math.abs(value))
