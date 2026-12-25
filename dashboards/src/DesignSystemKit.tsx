import { useState } from 'react'
import { Icon, UserAvatar } from './components'
import { beneficiaries, type Lang } from './data'
import { type Brand } from './design/theme'

type BtnType = 'primary' | 'secondary' | 'tertiary' | 'text' | 'icon' | 'destructive'
type BtnState = 'default' | 'hover' | 'pressed' | 'focus' | 'disabled' | 'loading'
type BtnSize = 'sm' | 'md' | 'lg'
type BtnIconPos = 'none' | 'leading' | 'trailing'
type GlyphKind = 'down' | 'plus' | 'check' | 'warning' | 'error' | 'info' | 'spinner'

function KitGlyph({ kind, size = 18 }: { kind: GlyphKind; size?: number }) {
  const paths: Record<GlyphKind, string> = {
    down: 'M6 9l6 6 6-6',
    plus: 'M12 5v14M5 12h14',
    check: 'M20 6L9 17l-5-5',
    warning: 'M12 4L3 20h18L12 4zm0 6v4m0 3h.01',
    error: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zm0-14v4m0 4h.01',
    info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zm0-10v4m0-7h.01',
    spinner: 'M12 3a9 9 0 1 1-6.36 2.64',
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[kind]} />
    </svg>
  )
}

const COPY = {
  en: {
    navSidebarTitle: 'Wealth Portal',
    sidebarItems: [
      { id: 'overview', label: 'Overview', icon: 'home' },
      { id: 'accounts', label: 'Accounts', icon: 'account_balance' },
      { id: 'cards', label: 'Cards', icon: 'credit_card' },
      { id: 'transfer', label: 'Transfer & Pay', icon: 'swap_horiz' },
      { id: 'wealth', label: 'Wealth', icon: 'trending_up' },
    ],
    breadcrumbs: ['Home', 'Accounts', 'Savings •••• 7315'],
    profileName: 'Shubham Sah',
    profileTier: 'Priority Banking · CIF 894120',
    profileActions: ['Profile & Emirates ID', 'Security & Biometrics', 'Sign out'],
    buttonPlayground: 'Interactive Button Properties',
    beneficiaryTitle: 'Saved Beneficiaries',
    sendMoney: 'Transfer',
    cardPayTitle: 'Card Payment Summary',
    minDue: 'Minimum due',
    stmtDue: 'Statement balance',
    dueDate: 'Due 5 Jan 2027',
    payDueBtn: 'Pay statement',
    acctTypeLabel: 'Account Card Variants',
    textInputLabel: 'Beneficiary full name',
    textInputPlaceholder: 'Enter legal account holder name',
    textInputHelper: 'Matches Central Bank UAE IBAN verification.',
    textInputError: 'Account holder name cannot be empty.',
    dropdownLabel: 'Transfer purpose',
    dropdownOptions: ['Family support', 'Property rent payment', 'Education fees', 'Savings deposit'],
    checkboxLabel: 'Verify payee IBAN before execution (UAEFTS)',
    radioOptions: ['Aani Instant Transfer (Up to AED 50,000)', 'Standard Central Bank Transfer'],
    toggleLabel: 'Enable international POS & e-commerce',
    dateLabel: 'Execution date',
    statesTitle: 'System Feedback & Empty / Error / Loading States',
    emptyTitle: 'No matching transactions',
    emptyBody: 'Try broadening your date range or clearing the status filter.',
    emptyAction: 'Reset filters',
    errorTitle: 'Unable to refresh card limits',
    errorBody: 'The card gateway timed out. Your balances remain safe.',
    errorAction: 'Retry connection',
    loadingTitle: 'Syncing live balances...',
    alerts: {
      success: ['Transfer completed', 'AED 1,500.00 sent to Sara Ahmed · Ref #UAE-8821'],
      warning: ['Emirates ID expiring', 'Update your KYC document within 30 days to avoid holds.'],
      error: ['Transaction declined', 'Noon POS AED 249.00 exceeded daily card velocity limit.'],
      info: ['Scheduled maintenance', 'UAEFTS instant rails briefly offline Sunday 02:00–02:30 GST.'],
    },
    modalTitle: 'Confirm Standing Order',
    modalBody: 'Monthly rent transfer of AED 8,500.00 to Al Noor Properties starts 1 Jan 2027.',
    sheetTitle: 'Freeze Covered / Credit Card',
    sheetBody: 'Temporarily blocks new POS and online purchases while allowing active autopay.',
    confirmBtn: 'Confirm',
    cancelBtn: 'Cancel',
    toastMsg: 'Beneficiary preferences saved',
  },
  ar: {
    navSidebarTitle: 'بوابة الثروة',
    sidebarItems: [
      { id: 'overview', label: 'نظرة عامة', icon: 'home' },
      { id: 'accounts', label: 'الحسابات', icon: 'account_balance' },
      { id: 'cards', label: 'البطاقات', icon: 'credit_card' },
      { id: 'transfer', label: 'التحويل والدفع', icon: 'swap_horiz' },
      { id: 'wealth', label: 'الثروة', icon: 'trending_up' },
    ],
    breadcrumbs: ['الرئيسية', 'الحسابات', 'التوفير •••• 7315'],
    profileName: 'شوبهام ساه',
    profileTier: 'الخدمات المصرفية المميزة · 894120',
    profileActions: ['الملف الشخصي والهوية الإماراتية', 'الأمان والبصمة', 'تسجيل الخروج'],
    buttonPlayground: 'خصائص الأزرار التفاعلية',
    beneficiaryTitle: 'المستفيدون المحفوظون',
    sendMoney: 'تحويل',
    cardPayTitle: 'ملخص سداد البطاقة',
    minDue: 'الحد الأدنى المستحق',
    stmtDue: 'رصيد الكشف المستحق',
    dueDate: 'الاستحقاق 5 يناير 2027',
    payDueBtn: 'سداد الكشف',
    acctTypeLabel: 'متغيرات بطاقة الحساب',
    textInputLabel: 'الاسم الكامل للمستفيد',
    textInputPlaceholder: 'أدخل الاسم القانوني لصاحب الحساب',
    textInputHelper: 'يطابق التحقق من الآيبان لدى مصرف الإمارات المركزي.',
    textInputError: 'لا يمكن ترك اسم صاحب الحساب فارغاً.',
    dropdownLabel: 'غرض التحويل',
    dropdownOptions: ['دعم عائلي', 'دفع إيجار العقار', 'الرسوم الدراسية', 'إيداع ادخاري'],
    checkboxLabel: 'التحقق من رقم الآيبان قبل تنفيذ التحويل',
    radioOptions: ['تحويل آني فوري (حتى 50,000 درهم)', 'تحويل مصرفي اعتيادي'],
    toggleLabel: 'تفعيل المشتريات الدولية والتجارة الإلكترونية',
    dateLabel: 'تاريخ التنفيذ',
    statesTitle: 'حالات النظام والتغذية الراجعة',
    emptyTitle: 'لا توجد معاملات مطابقة',
    emptyBody: 'جرّب توسيع النطاق الزمني أو مسح تصفية الحالة.',
    emptyAction: 'إعادة تعيين',
    errorTitle: 'تعذّر تحديث حدود البطاقة',
    errorBody: 'انتهت مهلة بوابة البطاقات. جميع أرصدتك آمنة.',
    errorAction: 'إعادة المحاولة',
    loadingTitle: 'جارٍ مزامنة الأرصدة المباشرة...',
    alerts: {
      success: ['تم التحويل بنجاح', 'تم إرسال AED 1,500.00 إلى سارة أحمد'],
      warning: ['انتهاء صلاحية الهوية الإماراتية', 'حدّث مستند الهوية خلال 30 يوماً لتجنب القيود.'],
      error: ['تم رفض المعاملة', 'تجاوزت عملية نون AED 249.00 الحد اليومي للبطاقة.'],
      info: ['صيانة مجدولة', 'توقف وجيز لنظام التحويلات الأحد 02:00–02:30 صباحاً.'],
    },
    modalTitle: 'تأكيد الأمر المستديم',
    modalBody: 'سيبدأ التحويل الشهري بمبلغ AED 8,500.00 لشركة النور للعقارات في 1 يناير 2027.',
    sheetTitle: 'تجميد البطاقة مؤقتاً',
    sheetBody: 'يوقف المشتريات الجديدة مع استمرار الفواتير المجدولة.',
    confirmBtn: 'تأكيد',
    cancelBtn: 'إلغاء',
    toastMsg: 'تم حفظ تفضيلات المستفيد',
  },
} as const

export function NavigationSystemShowcase({ lang }: { brand: Brand; lang: Lang }) {
  const c = COPY[lang]
  const [collapsed, setCollapsed] = useState(false)
  const [activeNav, setActiveNav] = useState('overview')
  const [profileOpen, setProfileOpen] = useState(true)

  return (
    <div className="ds-kit-stack">
      <div className="ds-subrow">
        <div className="ds-comp-box">
          <div className="ds-subhead">
            <span>Navigation/Desktop Sidebar</span>
            <button type="button" className="studio-pill-btn" onClick={() => setCollapsed((v) => !v)}>
              {collapsed ? 'Expand (256px)' : 'Collapse (72px)'}
            </button>
          </div>
          <aside className={`ds-sidebar ${collapsed ? 'is-collapsed' : ''}`}>
            <div className="ds-sidebar-title">
              <Icon name="account_balance" size={18} />
              {!collapsed && <strong>{c.navSidebarTitle}</strong>}
            </div>
            {c.sidebarItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`ds-sidebar-item ${activeNav === item.id ? 'is-active' : ''}`}
                onClick={() => setActiveNav(item.id)}
              >
                <Icon name={item.icon} size={18} />
                {!collapsed && <span>{item.label}</span>}
              </button>
            ))}
          </aside>
        </div>

        <div className="ds-comp-box">
          <div className="ds-subhead">
            <span>Navigation/Breadcrumbs &amp; Profile Menu</span>
            <button type="button" className="studio-pill-btn" onClick={() => setProfileOpen((v) => !v)}>
              {profileOpen ? 'Close Menu' : 'Open Menu'}
            </button>
          </div>
          <nav className="ds-breadcrumbs" aria-label="Breadcrumb">
            {c.breadcrumbs.map((crumb, idx) => (
              <span key={crumb} className="ds-crumb">
                {idx > 0 && <Icon name="chevron_right" size={16} />}
                <span className={idx === c.breadcrumbs.length - 1 ? 'is-current' : ''}>{crumb}</span>
              </span>
            ))}
          </nav>

          <div className="ds-profile-wrap">
            <button
              type="button"
              className="ds-profile-trigger"
              onClick={() => setProfileOpen((v) => !v)}
            >
              <UserAvatar />
              <div>
                <strong>{c.profileName}</strong>
                <span>{c.profileTier}</span>
              </div>
              <KitGlyph kind="down" size={18} />
            </button>
            {profileOpen && (
              <ul className="ds-menu-list">
                {c.profileActions.map((act, idx) => (
                  <li key={act}>
                    <button type="button" className={idx === 2 ? 'is-danger' : ''}>
                      {act}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export function ButtonMatrixShowcase({ lang }: { lang: Lang }) {
  const c = COPY[lang]
  const [bType, setBType] = useState<BtnType>('primary')
  const [bState, setBState] = useState<BtnState>('default')
  const [bSize, setBSize] = useState<BtnSize>('md')
  const [bIcon, setBIcon] = useState<BtnIconPos>('leading')

  const renderLabel = () => {
    if (bType === 'icon') {
      return <KitGlyph kind={bState === 'loading' ? 'spinner' : 'plus'} size={20} />
    }
    return (
      <>
        {bIcon === 'leading' &&
          (bState === 'loading' ? <KitGlyph kind="spinner" size={18} /> : <Icon name="swap_horiz" size={18} />)}
        <span>
          {bState === 'loading'
            ? lang === 'ar'
              ? 'جارٍ التنفيذ...'
              : 'Processing...'
            : lang === 'ar'
              ? 'تنفيذ العملية'
              : 'Continue'}
        </span>
        {bIcon === 'trailing' && <Icon name="chevron_right" size={18} />}
      </>
    )
  }

  return (
    <div className="ds-kit-stack">
      <div className="ds-prop-controls">
        <div className="ds-prop-group">
          <span>Type:</span>
          {(['primary', 'secondary', 'tertiary', 'text', 'icon', 'destructive'] as BtnType[]).map((t) => (
            <button
              key={t}
              type="button"
              className="studio-pill-btn"
              aria-pressed={bType === t}
              onClick={() => setBType(t)}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="ds-prop-group">
          <span>State:</span>
          {(['default', 'hover', 'pressed', 'focus', 'disabled', 'loading'] as BtnState[]).map((st) => (
            <button
              key={st}
              type="button"
              className="studio-pill-btn"
              aria-pressed={bState === st}
              onClick={() => setBState(st)}
            >
              {st}
            </button>
          ))}
        </div>
        <div className="ds-prop-group">
          <span>Size / Icon:</span>
          {(['sm', 'md', 'lg'] as BtnSize[]).map((sz) => (
            <button
              key={sz}
              type="button"
              className="studio-pill-btn"
              aria-pressed={bSize === sz}
              onClick={() => setBSize(sz)}
            >
              {sz.toUpperCase()}
            </button>
          ))}
          {(['none', 'leading', 'trailing'] as BtnIconPos[]).map((ic) => (
            <button
              key={ic}
              type="button"
              className="studio-pill-btn"
              aria-pressed={bIcon === ic}
              onClick={() => setBIcon(ic)}
            >
              {ic}
            </button>
          ))}
        </div>
      </div>

      <div className="ds-btn-stage">
        <div className="ds-btn-preview">
          <button
            type="button"
            disabled={bState === 'disabled'}
            className={`ds-btn is-${bType} is-${bSize} is-state-${bState}`}
          >
            {renderLabel()}
          </button>
          <code>
            Actions/Button · Type={bType} · State={bState} · Size={bSize} · Icon={bIcon}
          </code>
        </div>
      </div>

      <div className="ds-btn-strip">
        {(['primary', 'secondary', 'tertiary', 'text', 'destructive', 'disabled'] as const).map((variant) => (
          <button
            key={variant}
            type="button"
            disabled={variant === 'disabled'}
            className={`ds-btn is-${variant === 'disabled' ? 'primary is-state-disabled' : variant} is-md`}
          >
            {variant[0].toUpperCase() + variant.slice(1)}
          </button>
        ))}
        <button type="button" className="ds-btn is-icon is-md" aria-label={c.buttonPlayground}>
          <KitGlyph kind="plus" size={20} />
        </button>
      </div>
    </div>
  )
}

export function BankingExtrasShowcase({ brand, lang, hidden }: { brand: Brand; lang: Lang; hidden: boolean }) {
  const c = COPY[lang]
  const [selectedAcct, setSelectedAcct] = useState<'savings' | 'current'>('savings')

  const fmt = (val: string) => (hidden ? 'AED ••••••' : val)

  return (
    <div className="ds-kit-stack">
      <div className="ds-subrow">
        <div className="ds-comp-box">
          <div className="ds-subhead">
            <span>{c.acctTypeLabel} (Default / Selected / Disabled)</span>
          </div>
          <div className="ds-acct-variants">
            <button
              type="button"
              className={`ds-acct-card ${selectedAcct === 'savings' ? 'is-selected' : ''}`}
              onClick={() => setSelectedAcct('savings')}
            >
              <div className="tile">
                <Icon name="savings" size={20} />
              </div>
              <div className="ds-acct-meta">
                <strong>
                  {brand === 'ei'
                    ? lang === 'ar'
                      ? 'حساب كنوز للتوفير'
                      : 'Kunooz Savings Account'
                    : lang === 'ar'
                      ? 'حساب التوفير'
                      : 'Savings Account'}
                </strong>
                <span>{selectedAcct === 'savings' ? 'State=Selected' : 'Type=Savings'}</span>
              </div>
              <b dir="ltr">{fmt('AED 25,000.00')}</b>
            </button>

            <button
              type="button"
              className={`ds-acct-card ${selectedAcct === 'current' ? 'is-selected' : ''}`}
              onClick={() => setSelectedAcct('current')}
            >
              <div className="tile">
                <Icon name="account_balance" size={20} />
              </div>
              <div className="ds-acct-meta">
                <strong>
                  {brand === 'ei'
                    ? lang === 'ar'
                      ? 'الحساب الجاري الإسلامي'
                      : 'Islamic Current Account'
                    : lang === 'ar'
                      ? 'الحساب الجاري'
                      : 'Current Account'}
                </strong>
                <span>{selectedAcct === 'current' ? 'State=Selected' : 'Type=Current'}</span>
              </div>
              <b dir="ltr">{fmt('AED 20,250.00')}</b>
            </button>

            <div className="ds-acct-card is-disabled" aria-disabled="true">
              <div className="tile">
                <Icon name="savings" size={20} />
              </div>
              <div className="ds-acct-meta">
                <strong>{lang === 'ar' ? 'وديعة لأجل (مغلقة)' : 'Term Deposit (Matured)'}</strong>
                <span>State=Disabled</span>
              </div>
              <b dir="ltr">{fmt('AED 0.00')}</b>
            </div>
          </div>
        </div>

        <div className="ds-comp-box">
          <div className="ds-subhead">
            <span>Banking/Card Payment Summary &amp; Beneficiary Item</span>
          </div>
          <div className="ds-card-pay">
            <div>
              <strong>{c.cardPayTitle}</strong>
              <span>{c.dueDate}</span>
            </div>
            <div className="ds-card-pay-grid">
              <div>
                <span>{c.minDue}</span>
                <b dir="ltr">{fmt('AED 175.00')}</b>
              </div>
              <div>
                <span>{c.stmtDue}</span>
                <b dir="ltr">{fmt('AED 3,480.50')}</b>
              </div>
            </div>
            <button type="button" className="ds-btn is-primary is-sm">
              {c.payDueBtn}
            </button>
          </div>

          <ul className="ds-beneficiary-list">
            {beneficiaries.slice(0, 2).map((b) => (
              <li key={b.id} className="ds-beneficiary-item">
                <span className="tile ds-ben-avatar">
                  <img src={b.avatar} alt="" />
                </span>
                <div className="ds-acct-meta">
                  <strong>{b.name}</strong>
                  <span dir="ltr">
                    {b.bank} · {b.iban}
                  </span>
                </div>
                <span className="ds-chip">{b.type}</span>
                <button type="button" className="text-button">
                  {c.sendMoney}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

export function FormsAndFeedbackShowcase({ lang }: { lang: Lang }) {
  const c = COPY[lang]
  const [nameVal, setNameVal] = useState('Sara Ahmed')
  const [purpose, setPurpose] = useState<string>(c.dropdownOptions[0])
  const [dropOpen, setDropOpen] = useState(false)
  const [checked, setChecked] = useState(true)
  const [rail, setRail] = useState(0)
  const [intlOn, setIntlOn] = useState(true)
  const [execDate, setExecDate] = useState('2026-12-28')
  const [showToast, setShowToast] = useState(false)

  return (
    <div className="ds-kit-stack">
      <div className="ds-subrow">
        <div className="ds-comp-box">
          <div className="ds-subhead">
            <span>Forms (Text Input · Dropdown · Date Picker · Selection Controls)</span>
          </div>

          <div className="ds-form-grid">
            <label className="ds-field">
              <span>{c.textInputLabel}</span>
              <input
                type="text"
                value={nameVal}
                onChange={(e) => setNameVal(e.target.value)}
                placeholder={c.textInputPlaceholder}
                className={!nameVal.trim() ? 'is-error' : ''}
              />
              <small className={!nameVal.trim() ? 'is-error' : ''}>
                {!nameVal.trim() ? c.textInputError : c.textInputHelper}
              </small>
            </label>

            <div className="ds-field">
              <span>{c.dropdownLabel}</span>
              <button
                type="button"
                className="ds-select-btn"
                aria-expanded={dropOpen}
                onClick={() => setDropOpen((v) => !v)}
              >
                <span>{purpose}</span>
                <KitGlyph kind="down" size={18} />
              </button>
              {dropOpen && (
                <ul className="ds-select-menu">
                  {c.dropdownOptions.map((opt) => (
                    <li key={opt}>
                      <button
                        type="button"
                        onClick={() => {
                          setPurpose(opt)
                          setDropOpen(false)
                        }}
                      >
                        {opt}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <label className="ds-field">
              <span>{c.dateLabel}</span>
              <input type="date" value={execDate} onChange={(e) => setExecDate(e.target.value)} />
            </label>

            <div className="ds-controls-stack">
              <label className="ds-check-row">
                <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
                <span>{c.checkboxLabel}</span>
              </label>

              <div className="ds-radio-group">
                {c.radioOptions.map((opt, idx) => (
                  <label key={opt} className="ds-check-row">
                    <input
                      type="radio"
                      name="ds-transfer-rail"
                      checked={rail === idx}
                      onChange={() => setRail(idx)}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>

              <div className="ds-toggle-row">
                <span>{c.toggleLabel}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={intlOn}
                  className={`ds-switch ${intlOn ? 'is-on' : ''}`}
                  onClick={() => setIntlOn((v) => !v)}
                >
                  <i />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="ds-comp-box">
          <div className="ds-subhead">
            <span>Feedback Alerts (Success · Warning · Error · Info · Toast)</span>
            <button type="button" className="studio-pill-btn" onClick={() => setShowToast(true)}>
              Trigger Toast
            </button>
          </div>

          <div className="ds-alert-list">
            {(
              [
                ['success', 'check', c.alerts.success],
                ['warning', 'warning', c.alerts.warning],
                ['error', 'error', c.alerts.error],
                ['info', 'info', c.alerts.info],
              ] as const
            ).map(([sev, glyph, [title, body]]) => (
              <div key={sev} className={`ds-alert is-${sev}`}>
                <KitGlyph kind={glyph} size={20} />
                <div>
                  <strong>{title}</strong>
                  <span>{body}</span>
                </div>
              </div>
            ))}
          </div>

          {showToast && (
            <div className="ds-toast" role="status">
              <KitGlyph kind="check" size={18} />
              <span>{c.toastMsg}</span>
              <button type="button" onClick={() => setShowToast(false)}>
                ×
              </button>
            </div>
          )}

          <div className="ds-dialog-pair">
            <div className="ds-dialog-preview">
              <small>Feedback/Modal (Desktop)</small>
              <strong>{c.modalTitle}</strong>
              <p>{c.modalBody}</p>
              <div className="ds-dialog-actions">
                <button type="button" className="ds-btn is-secondary is-sm">{c.cancelBtn}</button>
                <button type="button" className="ds-btn is-primary is-sm">{c.confirmBtn}</button>
              </div>
            </div>

            <div className="ds-dialog-preview is-sheet">
              <i className="ds-sheet-grab" />
              <small>Feedback/Bottom Sheet (iOS)</small>
              <strong>{c.sheetTitle}</strong>
              <p>{c.sheetBody}</p>
              <button type="button" className="ds-btn is-destructive is-sm">{c.confirmBtn}</button>
            </div>
          </div>
        </div>
      </div>

      <div className="ds-comp-box">
        <div className="ds-subhead">
          <span>{c.statesTitle}</span>
        </div>
        <div className="ds-three-states">
          <div className="ds-state-tile">
            <Icon name="search" size={24} />
            <strong>{c.emptyTitle}</strong>
            <span>{c.emptyBody}</span>
            <button type="button" className="ds-btn is-secondary is-sm">{c.emptyAction}</button>
          </div>
          <div className="ds-state-tile is-err">
            <KitGlyph kind="warning" size={24} />
            <strong>{c.errorTitle}</strong>
            <span>{c.errorBody}</span>
            <button type="button" className="ds-btn is-primary is-sm">{c.errorAction}</button>
          </div>
          <div className="ds-state-tile">
            <div className="ds-skel-stack">
              <span className="ds-skel is-w60" />
              <span className="ds-skel is-w100" />
              <span className="ds-skel is-w80" />
            </div>
            <span>{c.loadingTitle}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
