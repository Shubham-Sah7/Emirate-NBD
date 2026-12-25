import { useContext, useEffect, useState } from 'react'
import {
  AccountList,
  Amount,
  CardList,
  Icon,
  MoreOffers,
  NotificationList,
  OfferCard,
  SectionHeader,
  TransactionList,
  UserAvatar,
} from './components'
import { useDashboard } from './DashboardStateContext'
import { LiveCard, Sheet, Tick } from './Details'
import { BusyButton, MotionContext } from './motion'
import { ALL_QUICK_ACTIONS, beneficiaries, customer, formatAmount, serviceCatalog, uiText, wealthProducts } from './data'

export function SubScreenShell({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle?: string
  children: React.ReactNode
}) {
  const { setNavTab, lang } = useDashboard()
  return (
    <div className="subscreen">
      <div className="subscreen-head">
        <button type="button" className="subscreen-back" onClick={() => setNavTab('home')}>
          <Icon name="chevron_right" size={18} />
          <span>{uiText[lang].backHome}</span>
        </button>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <div className="subscreen-body">{children}</div>
    </div>
  )
}

export function TransferSubScreen() {
  const { accounts, submitTransfer, brand, lang } = useDashboard()
  const [fromId, setFromId] = useState(accounts[0]?.id ?? 'acc-current')
  const [toName, setToName] = useState(beneficiaries[0].name)
  const [amountStr, setAmountStr] = useState('500')
  const t = uiText[lang]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const num = Number(amountStr)
    if (!Number.isFinite(num) || num <= 0) return
    const selectedBen = beneficiaries.find((b) => b.name === toName)
    const displayRecipient = selectedBen ? (lang === 'ar' ? selectedBen.nameAr : selectedBen.name) : toName
    const isUtility = toName.includes('DEWA')
    submitTransfer(fromId, displayRecipient, num, isUtility ? 'Utilities' : 'Transfer')
  }

  return (
    <SubScreenShell
      title={lang === 'ar' ? 'التحويل والدفع' : 'Transfer & Pay'}
      subtitle={
        lang === 'ar'
          ? brand === 'ei'
            ? 'تحويلات محلية فورية ودفع فواتير متوافق مع الشريعة'
            : 'تحويلات محلية فورية وسداد الفواتير'
          : brand === 'ei'
            ? 'Instant UAE domestic transfers & utility payments'
            : 'Instant local transfers & bill payments'
      }
    >
      <form className="panel form-stack" onSubmit={handleSubmit}>
        <label className="field-group">
          <span>{t.fromAccount}</span>
          <select value={fromId} onChange={(e) => setFromId(e.target.value)}>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {lang === 'ar' ? acc.nameAr[brand] : acc.name[brand]} ({acc.number}) — AED {formatAmount(acc.balance)}
              </option>
            ))}
          </select>
        </label>

        <div className="field-group">
          <span>{t.recipientBiller}</span>
          <div className="ben-chips">
            {beneficiaries.map((ben) => (
              <button
                key={ben.id}
                type="button"
                className={`ben-chip ${toName === ben.name ? 'is-active' : ''}`}
                onClick={() => setToName(ben.name)}
              >
                <strong>{lang === 'ar' ? ben.nameAr : ben.name}</strong>
                <span>{lang === 'ar' ? ben.bankAr : ben.bank}</span>
              </button>
            ))}
          </div>
        </div>

        <label className="field-group">
          <span>{t.amountAed}</span>
          <input
            type="number"
            min="1"
            step="any"
            value={amountStr}
            onChange={(e) => setAmountStr(e.target.value)}
          />
        </label>

        <button type="submit" className="button is-primary">
          {t.sendPrefix} {formatAmount(Number(amountStr) || 0)}
        </button>
      </form>
    </SubScreenShell>
  )
}

export function WealthSubScreen() {
  const { brand, lang, hidden } = useDashboard()
  const items = wealthProducts[brand]
  return (
    <SubScreenShell
      title={
        lang === 'ar'
          ? brand === 'ei'
            ? 'الثروة المتوافقة مع الشريعة'
            : 'الثروة والاستثمارات'
          : brand === 'ei'
            ? 'Shariah-Compliant Wealth'
            : 'Wealth & Investments'
      }
      subtitle={
        lang === 'ar'
          ? brand === 'ei'
            ? 'صناديق مجازة وفق أيوفي وصكوك وودائع وكالة'
            : 'أسهم عالمية وصناديق استثمارية وودائع لأجل'
          : brand === 'ei'
            ? 'AAOIFI-compliant funds, sukuk & wakala deposits'
            : 'Global equities, funds & term deposits'
      }
    >
      <div className="panel">
        <ul className="rows wealth-rows">
          {items.map((item) => (
            <li key={item.title} className="row">
              <span className="tile">
                <Icon name="trending_up" />
              </span>
              <span className="row-text">
                <b>{lang === 'ar' ? item.titleAr : item.title}</b>
                <span>{lang === 'ar' ? item.detailAr : item.detail}</span>
              </span>
              <span className="row-end">
                <b dir="ltr">{hidden ? 'AED ••••' : item.value}</b>
                <span className="amount is-in" dir="ltr">{item.change}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </SubScreenShell>
  )
}

export function ServicesSubScreen() {
  const { brand, lang, showToast } = useDashboard()
  const list = serviceCatalog[brand]
  return (
    <SubScreenShell
      title={lang === 'ar' ? 'الخدمات المصرفية' : 'Banking Services'}
      subtitle={lang === 'ar' ? 'المستندات، تحديث الهوية الإماراتية، التمويل وأدوات السفر' : 'Documents, Emirates ID compliance, financing & travel tools'}
    >
      <div className="panel">
        <ul className="rows">
          {list.map((srv) => {
            const title = lang === 'ar' ? srv.titleAr : srv.title
            const detail = lang === 'ar' ? srv.detailAr : srv.detail
            return (
              <li key={srv.id}>
                <button
                  className="row"
                  onClick={() => showToast(lang === 'ar' ? `تم تقديم الطلب: ${title}` : `Requested: ${title}`)}
                >
                  <span className="tile">
                    <Icon name={srv.icon} />
                  </span>
                  <span className="row-text">
                    <b>{title}</b>
                    <span>{detail}</span>
                  </span>
                  <Icon name="chevron_right" size={20} />
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </SubScreenShell>
  )
}

export function OffersSubScreen() {
  const { lang } = useDashboard()
  return (
    <SubScreenShell
      title={lang === 'ar' ? 'العروض والمكافآت' : 'Offers & Rewards'}
      subtitle={lang === 'ar' ? 'مزايا الاسترداد النقدي والمطاعم والسفر' : 'Curated cashback, dining and travel benefits'}
    >
      <OfferCard />
      <div className="panel">
        <MoreOffers />
      </div>
    </SubScreenShell>
  )
}

export function AccountsSubScreen() {
  const { lang } = useDashboard()
  return (
    <SubScreenShell
      title={lang === 'ar' ? 'الحسابات والنشاط' : 'Accounts & Activity'}
      subtitle={lang === 'ar' ? 'حسابات الإيداع وسجل المعاملات الحديث' : 'Deposit accounts and recent ledger'}
    >
      <div className="panel">
        <SectionHeader title={lang === 'ar' ? 'حسابات الإيداع' : 'Deposit Accounts'} />
        <AccountList />
      </div>
      <div className="panel">
        <SectionHeader title={lang === 'ar' ? 'جميع المعاملات الحديثة' : 'All Recent Transactions'} />
        <TransactionList limit={10} />
      </div>
    </SubScreenShell>
  )
}

export function CardsSubScreen() {
  const { lang } = useDashboard()
  return (
    <SubScreenShell
      title={lang === 'ar' ? 'إدارة البطاقات' : 'Cards Management'}
      subtitle={lang === 'ar' ? 'الأرصدة وحدود الائتمان والسداد والتجميد' : 'Balances, credit limits, payments and freeze controls'}
    >
      <div className="panel">
        <CardList />
      </div>
    </SubScreenShell>
  )
}

function ProfileModalContent() {
  const {
    brand,
    lang,
    hidden,
    toggleHidden,
    setNavTab,
    setActiveModal,
    showToast,
  } = useDashboard()
  const [biometricOn, setBiometricOn] = useState(true)
  const t = uiText[lang]

  return (
    <>
      <div className="modal-head">
        <h3>{t.profileTitle}</h3>
        <button type="button" className="text-button" onClick={() => setActiveModal(null)}>
          {t.close}
        </button>
      </div>

      <div className="profile-hero">
        <UserAvatar className="profile-avatar-lg" />
        <div className="profile-hero-info">
          <div className="profile-badge-row">
            <strong>{customer.fullName[lang]}</strong>
            <span className="status-pill is-completed">
              <i className="status-dot" />
              {t.kycVerified}
            </span>
          </div>
          <span>
            {customer.tier[brand][lang]} · CIF <bdi dir="ltr">{customer.cif}</bdi>
          </span>
          <small>{customer.branch[brand][lang]}</small>
        </div>
      </div>

      <div className="profile-kyc-card">
        <div className="profile-kyc-copy">
          <b>{t.emiratesIdLabel}</b>
          <span>
            <bdi dir="ltr">{customer.emiratesIdMasked}</bdi> · {customer.emiratesIdExpiry[lang]}
          </span>
        </div>
        <button
          type="button"
          className="text-button"
          onClick={() => {
            showToast(t.uaePassToast)
            setActiveModal(null)
          }}
        >
          {t.renewUaePass}
        </button>
      </div>

      <div className="modal-meta-box">
        <div>
          <span>{t.primaryAccountLabel}</span>
          <strong>
            <bdi dir="ltr">{customer.primaryAccount}</bdi>
          </strong>
        </div>
        <div>
          <span>{t.dailyLimitLabel}</span>
          <strong>{customer.dailyLimit[lang]}</strong>
        </div>
      </div>

      <div className="profile-toggles">
        <button
          type="button"
          role="switch"
          aria-checked={hidden}
          className="profile-switch-row"
          onClick={toggleHidden}
        >
          <span>{t.maskBalancesLabel}</span>
          <i className="profile-switch" data-on={hidden || undefined} aria-hidden="true" />
        </button>

        <button
          type="button"
          role="switch"
          aria-checked={biometricOn}
          className="profile-switch-row"
          onClick={() => {
            const next = !biometricOn
            setBiometricOn(next)
            showToast(next ? t.biometricEnabledToast : t.biometricDisabledToast)
          }}
        >
          <span>{t.biometricSignInLabel}</span>
          <i className="profile-switch" data-on={biometricOn || undefined} aria-hidden="true" />
        </button>
      </div>

      <div className="profile-links">
        <button
          type="button"
          className="profile-link-btn"
          onClick={() => setActiveModal({ type: 'customize-actions' })}
        >
          <Icon name="settings" size={18} />
          <span>{t.customizeShortcutsLabel}</span>
          <Icon name="chevron_right" size={18} />
        </button>
        <button
          type="button"
          className="profile-link-btn"
          onClick={() => {
            setActiveModal(null)
            setNavTab('accounts')
          }}
        >
          <Icon name="account_balance" size={18} />
          <span>{t.accountsAndStatementsLabel}</span>
          <Icon name="chevron_right" size={18} />
        </button>
        <button
          type="button"
          className="profile-link-btn"
          onClick={() => {
            setActiveModal(null)
            setNavTab('services')
          }}
        >
          <Icon name="shield" size={18} />
          <span>{t.securityAndServicesLabel}</span>
          <Icon name="chevron_right" size={18} />
        </button>
      </div>

      <button
        type="button"
        className="button is-secondary"
        onClick={() => {
          showToast(t.sessionLocked)
          setActiveModal(null)
        }}
      >
        {t.logout}
      </button>
    </>
  )
}

export function DashboardModal() {
  const {
    activeModal,
    setActiveModal,
    brand,
    lang,
    cards,
    quickActionIds,
    toggleQuickActionId,
    toggleCardFreeze,
    payCardDue,
    markAllRead,
    showToast,
  } = useDashboard()

  // The last dialog stays on screen while it leaves.
  const motion = useContext(MotionContext)
  const [shown, setShown] = useState(activeModal)
  if (activeModal && activeModal !== shown) setShown(activeModal)
  useEffect(() => {
    if (activeModal) return
    const id = window.setTimeout(() => setShown(null), motion ? 300 : 0)
    return () => window.clearTimeout(id)
  }, [activeModal, motion])
  const modal = activeModal ?? shown
  if (!modal) return null
  const t = (en: string, ar: string) => (lang === 'ar' ? ar : en)

  return (
    <Sheet key={modal.type} leaving={!activeModal} onClose={() => setActiveModal(null)}>
        {modal.type === 'profile' && <ProfileModalContent />}

        {modal.type === 'notifications' && (
          <>
            <div className="modal-head">
              <h3>{t('Messages and alerts', 'الرسائل والتنبيهات')}</h3>
              <button type="button" className="text-button" onClick={markAllRead}>
                {t('Mark all read', 'تعليم الكل كمقروء')}
              </button>
            </div>
            <NotificationList limit={5} />
          </>
        )}

        {modal.type === 'customize-actions' && (
          <>
            <div className="modal-head">
              <h3>{uiText[lang].customizeTitle}</h3>
              <button type="button" className="text-button" onClick={() => setActiveModal(null)}>
                {uiText[lang].done}
              </button>
            </div>
            <p className="modal-sub">
              {uiText[lang].customizeSubtitle}
            </p>
            <div className="customize-list">
              {ALL_QUICK_ACTIONS.map((qa) => {
                const selected = quickActionIds.includes(qa.id)
                return (
                  <button
                    key={qa.id}
                    type="button"
                    className={`customize-item ${selected ? 'is-selected' : ''}`}
                    onClick={() => toggleQuickActionId(qa.id)}
                  >
                    <Icon name={qa.icon} size={20} />
                    <span>{qa.label[lang]}</span>
                    <strong>{selected ? uiText[lang].active : uiText[lang].add}</strong>
                  </button>
                )
              })}
            </div>
          </>
        )}

        {modal.type === 'pay-card' && (() => {
          const card = cards.find((c) => c.kind === 'credit') ?? cards[0]
          return (
            <>
              <div className="modal-head">
                <h3>{t(`Pay ${card.name[brand]}`, `سداد ${card.nameAr[brand]}`)}</h3>
                <button type="button" className="text-button" onClick={() => setActiveModal(null)}>
                  {t('Close', 'إغلاق')}
                </button>
              </div>
              <p className="modal-sub">
                <bdi dir="ltr">{card.number}</bdi> · {card.detail[brand][lang]}
              </p>
              <div className="modal-amount">
                <Amount value={card.amount} />
              </div>
              {card.amount > 0 ? (
                <BusyButton onDone={() => payCardDue(card.amount)}>{t('Pay full balance', 'سداد كامل المبلغ')}</BusyButton>
              ) : (
                <div className="sheet-paid"><Tick />{t('Card paid', 'تم سداد البطاقة')}</div>
              )}
            </>
          )
        })()}

        {modal.type === 'manage-card' && (() => {
          const card = cards.find((c) => c.id === modal.cardId) ?? cards[0]
          const avail = card.creditLimit ? Math.max(0, card.creditLimit - card.amount) : null
          return (
            <>
              <div className="modal-head">
                <h3>{t(card.name[brand], card.nameAr[brand])}</h3>
                <button type="button" className="text-button" onClick={() => setActiveModal(null)}>
                  {t('Close', 'إغلاق')}
                </button>
              </div>
              <LiveCard card={card} />
              <p className="modal-sub">
                <bdi dir="ltr">{card.number}</bdi> · {card.detail[brand][lang]} · {card.frozen ? t('Frozen', 'مجمّدة') : t('Active', 'فعّالة')}
              </p>
              <div className="modal-meta-box">
                <div>
                  <span>{card.label[lang]}</span>
                  <strong>AED {formatAmount(card.amount)}</strong>
                </div>
                {avail !== null && card.creditLimit && (
                  <div>
                    <span>{t('Available credit', 'الائتمان المتاح')}</span>
                    <strong>
                      AED {formatAmount(avail)} / {formatAmount(card.creditLimit)}
                    </strong>
                  </div>
                )}
              </div>
              <div className="modal-actions">
                {card.kind === 'credit' && card.amount > 0 && (
                  <BusyButton onDone={() => payCardDue(card.amount)}>
                    <span>{t('Pay', 'سداد')} <bdi dir="ltr">AED {formatAmount(card.amount)}</bdi></span>
                  </BusyButton>
                )}
                <button
                  type="button"
                  className="button is-secondary"
                  onClick={() => toggleCardFreeze(card.id)}
                >
                  {card.frozen ? t('Unfreeze card', 'إلغاء تجميد البطاقة') : t('Freeze card', 'تجميد البطاقة')}
                </button>
              </div>
            </>
          )
        })()}

        {modal.type === 'transaction' && (
          <>
            <div className="modal-head">
              <h3>{t(modal.tx.party, modal.tx.partyAr ?? modal.tx.party)}</h3>
              <button type="button" className="text-button" onClick={() => setActiveModal(null)}>
                {t('Close', 'إغلاق')}
              </button>
            </div>
            <p className="modal-sub">
              {modal.tx.detail[brand][lang]} · {modal.tx.date[lang]}
            </p>
            <div className="modal-amount">
              <Amount
                value={modal.tx.amount}
                signed
                declined={modal.tx.status === 'Declined'}
              />
            </div>
            <div className="modal-meta-box">
              <div>
                <span>{t('Account or card', 'الحساب أو البطاقة')}</span>
                <strong><bdi dir="ltr">{lang === 'ar' ? modal.tx.cardOrAccount.replace(/^[^•]*/, '') : modal.tx.cardOrAccount}</bdi></strong>
              </div>
              <div>
                <span>{t('Status', 'الحالة')}</span>
                <strong>{uiText[lang].statusMap[modal.tx.status]}</strong>
              </div>
              <div>
                <span>{t('Category', 'الفئة')}</span>
                <strong>{modal.tx.category[lang]}</strong>
              </div>
            </div>
            <button
              type="button"
              className="button is-secondary"
              onClick={() => {
                showToast(t('Receipt downloaded', 'تم تنزيل الإيصال'))
                setActiveModal(null)
              }}
            >
              {t('Download receipt', 'تنزيل الإيصال')}
            </button>
          </>
        )}
    </Sheet>
  )
}
