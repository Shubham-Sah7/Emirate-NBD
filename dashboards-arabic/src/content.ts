import type { Brand, Lang } from './theme'

/* Figures are shared. Only words change with the language. */

type Status = 'completed' | 'pending' | 'declined'

const en = {
  customer: 'Shubham',
  initial: 'S',
  greeting: 'Good morning, Shubham',
  date: 'Thursday, 24 December 2026',
  hijri: '15 Rajab 1448 AH',
  switchLanguage: 'العربية',
  currency: 'AED',
  search: 'Search transactions, payees and services',
  searchShort: 'Search payments, cards, services',
  noResults: 'No matching transactions',
  notifications: 'Notifications',
  unread: '3 unread',
  settings: 'Settings',
  logout: 'Log out',
  profile: 'Profile',
  mainNav: 'Main',
  quickNav: 'Quick actions',
  total: 'Total available balance',
  show: 'Show balances',
  hide: 'Hide balances',
  hiddenAmount: 'Amount hidden',
  details: 'View details',
  allAccounts: 'View all accounts',
  viewAll: 'View all',
  accounts: 'Accounts',
  cards: 'Cards',
  transactions: 'Recent transactions',
  alerts: 'Messages and alerts',
  offers: 'Offers for you',
  wealthServices: 'Wealth and services',
  available: 'Available',
  manage: 'Manage',
  filters: { all: 'All', in: 'Money in', out: 'Money out' },
  columns: { party: 'Merchant', detail: 'Description', category: 'Category', date: 'Date', status: 'Status', amount: 'Amount' },
  status: { completed: 'Completed', pending: 'Pending', declined: 'Declined' } as Record<Status, string>,
  tabs: ['Home', 'Wealth', 'Transfer/Pay', 'Services', 'Offers'],
  destinations: ['Overview', 'Accounts', 'Cards', 'Transfer & Pay', 'Wealth', 'Services', 'Offers'],
  quickMobile: ['Transfer', 'Pay bills', 'Cards', 'Services'],
  quickDesktop: ['Transfer money', 'Pay bills', 'Manage cards', 'Add beneficiary', 'Request services'],
  accountItems: [
    { name: 'Savings Account', type: 'Savings' },
    { name: 'Current Account', type: 'Current' },
  ],
  cardItems: [
    { name: 'Visa Signature Credit Card', label: 'Outstanding', detail: 'Due 5 Jan' },
    { name: 'Visa Debit Card', label: 'Available', detail: 'Current Account' },
  ],
  transactionItems: [
    { party: 'Carrefour', detail: 'Credit card purchase', category: 'Groceries', date: 'Today' },
    { party: 'Meridian Trading LLC', detail: 'Monthly salary', category: 'Income', date: '23 Dec' },
    { party: 'DEWA', detail: 'Electricity and water bill', category: 'Utilities', date: '22 Dec' },
    { party: 'Sara Ahmed', detail: 'Local transfer', category: 'Transfer', date: '21 Dec' },
    { party: 'Careem', detail: 'Debit card purchase', category: 'Transport', date: '20 Dec' },
    { party: 'Noon', detail: 'Credit card purchase', category: 'Shopping', date: '19 Dec' },
  ],
  alertItems: [
    { title: 'Card payment due 5 January', detail: 'AED 3,480.50 on card', number: '•••• 4821', action: 'Pay now' },
    { title: 'Emirates ID expires in 30 days', detail: 'Update it to keep full access', number: '', action: 'Update' },
    { title: 'December statement is ready', detail: 'Current Account', number: '•••• 2048', action: 'View' },
  ],
  offer: { tag: 'Travel', title: '10% cashback on winter travel', detail: 'With your Visa Signature card, until 31 January' },
  moreOffers: [
    { title: 'Buy one, get one free dining', detail: 'At 40 restaurants across the UAE' },
    { title: '5% cashback on groceries', detail: 'Every weekend in January' },
  ],
  services: {
    enbd: [
      { title: 'Invest', detail: 'Local and global equities, funds' },
      { title: 'Loans', detail: 'Personal, auto and home loans' },
    ],
    ei: [
      { title: 'Shariah-compliant investing', detail: 'Sukuk and Islamic funds' },
      { title: 'Finance', detail: 'Personal, auto and home finance' },
    ],
  } as Record<Brand, { title: string; detail: string }[]>,
  sharedServices: [
    { title: 'Foreign exchange', detail: 'Live rates and transfers abroad' },
    { title: 'Statements and letters', detail: 'Request, track and download' },
  ],
}

export type Content = typeof en

const ar: Content = {
  customer: 'راشد المنصوري',
  initial: 'ر',
  greeting: 'صباح الخير، راشد',
  date: 'الخميس، 24 ديسمبر 2026',
  hijri: '15 رجب 1448 هـ',
  switchLanguage: 'English',
  currency: 'درهم إماراتي',
  search: 'ابحث في المعاملات والمستفيدين والخدمات',
  searchShort: 'ابحث في المدفوعات والبطاقات والخدمات',
  noResults: 'لا توجد معاملات مطابقة',
  notifications: 'الإشعارات',
  unread: '3 غير مقروءة',
  settings: 'الإعدادات',
  logout: 'تسجيل الخروج',
  profile: 'الملف الشخصي',
  mainNav: 'القائمة الرئيسية',
  quickNav: 'إجراءات سريعة',
  total: 'إجمالي الرصيد المتاح',
  show: 'إظهار الأرصدة',
  hide: 'إخفاء الأرصدة',
  hiddenAmount: 'المبلغ مخفي',
  details: 'عرض التفاصيل',
  allAccounts: 'عرض جميع الحسابات',
  viewAll: 'عرض الكل',
  accounts: 'الحسابات',
  cards: 'البطاقات',
  transactions: 'آخر المعاملات',
  alerts: 'الإشعارات',
  offers: 'عروض مختارة لك',
  wealthServices: 'الثروات والخدمات',
  available: 'الرصيد المتاح',
  manage: 'إدارة',
  filters: { all: 'الكل', in: 'الوارد', out: 'الصادر' },
  columns: { party: 'الجهة', detail: 'الوصف', category: 'الفئة', date: 'التاريخ', status: 'الحالة', amount: 'المبلغ' },
  status: { completed: 'مكتملة', pending: 'قيد التنفيذ', declined: 'مرفوضة' },
  tabs: ['الرئيسية', 'الثروات', 'التحويل والدفع', 'الخدمات', 'العروض'],
  destinations: ['نظرة عامة', 'الحسابات', 'البطاقات', 'التحويل والدفع', 'الثروات', 'الخدمات', 'العروض'],
  quickMobile: ['تحويل الأموال', 'دفع الفواتير', 'البطاقات', 'الخدمات'],
  quickDesktop: ['تحويل الأموال', 'دفع الفواتير', 'إدارة البطاقات', 'إضافة مستفيد', 'طلب خدمة'],
  accountItems: [
    { name: 'حساب التوفير', type: '' },
    { name: 'الحساب الجاري', type: '' },
  ],
  cardItems: [
    { name: 'فيزا سيغنتشر الائتمانية', label: 'المبلغ المستحق', detail: 'حتى 5 يناير' },
    { name: 'فيزا للخصم المباشر', label: 'الرصيد المتاح', detail: 'الحساب الجاري' },
  ],
  transactionItems: [
    { party: 'كارفور', detail: 'شراء بالبطاقة الائتمانية', category: 'بقالة', date: 'اليوم' },
    { party: 'ميريديان للتجارة ذ.م.م', detail: 'الراتب الشهري', category: 'دخل', date: '23 ديسمبر' },
    { party: 'هيئة كهرباء ومياه دبي', detail: 'فاتورة الكهرباء والمياه', category: 'مرافق', date: '22 ديسمبر' },
    { party: 'سارة أحمد', detail: 'تحويل محلي', category: 'تحويلات', date: '21 ديسمبر' },
    { party: 'كريم', detail: 'شراء ببطاقة الخصم', category: 'مواصلات', date: '20 ديسمبر' },
    { party: 'نون', detail: 'شراء بالبطاقة الائتمانية', category: 'تسوق', date: '19 ديسمبر' },
  ],
  alertItems: [
    { title: 'موعد سداد البطاقة 5 يناير', detail: '3,480.50 درهم على البطاقة', number: '•••• 4821', action: 'سداد الآن' },
    { title: 'تنتهي هويتك الإماراتية خلال 30 يوماً', detail: 'حدّث بياناتك لمواصلة استخدام جميع الخدمات', number: '', action: 'تحديث' },
    { title: 'كشف حساب ديسمبر جاهز', detail: 'الحساب الجاري', number: '•••• 2048', action: 'عرض' },
  ],
  offer: { tag: 'السفر', title: 'استرداد نقدي 10% على رحلات الشتاء', detail: 'عند الدفع ببطاقة فيزا سيغنتشر حتى 31 يناير' },
  moreOffers: [
    { title: 'وجبة مجانية مع كل وجبة تشتريها', detail: 'في 40 مطعماً في أنحاء الإمارات' },
    { title: 'استرداد نقدي 5% على مشتريات البقالة', detail: 'في عطلات نهاية الأسبوع خلال يناير' },
  ],
  services: {
    enbd: [
      { title: 'الاستثمار', detail: 'أسهم محلية وعالمية وصناديق استثمارية' },
      { title: 'القروض', detail: 'قروض شخصية وقروض سيارات وسكن' },
    ],
    ei: [
      { title: 'الاستثمار المتوافق مع الشريعة', detail: 'صكوك وصناديق استثمار إسلامية' },
      { title: 'التمويل', detail: 'تمويل شخصي وسكني وتمويل سيارات' },
    ],
  },
  sharedServices: [
    { title: 'صرف العملات الأجنبية', detail: 'أسعار مباشرة وتحويلات دولية' },
    { title: 'كشوف الحسابات والشهادات', detail: 'اطلبها وتابعها ونزّلها' },
  ],
}

export const content: Record<Lang, Content> = { en, ar }

export const accounts = [
  { number: '•••• 7315', balance: 25000, icon: 'savings' },
  { number: '•••• 2048', balance: 20250, icon: 'account_balance' },
]
export const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0)

export const cards = [
  { kind: 'credit', number: '•••• 4821', amount: 3480.5 },
  { kind: 'debit', number: '•••• 9067', amount: 20250 },
]

export const transactions: { amount: number; status: Status; icon: string }[] = [
  { amount: -186.45, status: 'pending', icon: 'shopping_cart' },
  { amount: 18500, status: 'completed', icon: 'work' },
  { amount: -642.3, status: 'completed', icon: 'bolt' },
  { amount: -1500, status: 'completed', icon: 'person' },
  { amount: -38.5, status: 'completed', icon: 'local_taxi' },
  { amount: -249, status: 'declined', icon: 'shopping_bag' },
]

export const icons = {
  tabs: ['home', 'bar_chart', 'swap_horiz', 'room_service', 'sell'],
  quickMobile: ['swap_horiz', 'receipt_long', 'credit_card', 'room_service'],
  quickDesktop: ['swap_horiz', 'receipt_long', 'credit_card', 'person_add', 'room_service'],
  alerts: ['event', 'description', 'mail'],
  offers: ['restaurant', 'redeem'],
  services: ['trending_up', 'real_estate_agent', 'currency_exchange', 'description'],
}

/** Lets a search match common Arabic spelling variants, for example احمد and أحمد. */
export const normalise = (text: string) =>
  text.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
