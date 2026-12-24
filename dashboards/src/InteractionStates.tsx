import { Icon } from './components'
import type { Lang } from './data'
import { type Brand } from './design/theme'

type GlyphKind = 'check' | 'warning' | 'error' | 'info' | 'spinner' | 'lock'

export function StateGlyph({ kind, size = 18 }: { kind: GlyphKind; size?: number }) {
  const paths: Record<GlyphKind, string> = {
    check: 'M20 6L9 17l-5-5',
    warning: 'M12 4L3 20h18L12 4zm0 6v4m0 3h.01',
    error: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zm0-14v4m0 4h.01',
    info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zm0-10v4m0-7h.01',
    spinner: 'M12 3a9 9 0 1 1-6.36 2.64',
    lock: 'M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5z',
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

const TEXT = {
  en: {
    btnLabels: {
      default: 'Continue',
      hover: 'Continue',
      pressed: 'Continue',
      focus: 'Continue',
      disabled: 'Continue',
      loading: 'Processing...',
    },
    inputMeta: {
      title: 'Beneficiary IBAN',
      emptyPh: 'AE00 0000 0000 0000 0000 000',
      emptyHint: 'Enter 23-character UAE IBAN.',
      filledVal: 'AE81 0260 0010 2048 4102',
      filledHint: '23 characters entered.',
      focusVal: 'AE81 0260 0010',
      focusHint: 'Focus ring: 2px --color-border-focus.',
      errVal: 'AE81 0260 99',
      errHint: 'UAE IBAN must be 23 characters.',
      disVal: 'AE81 0260 0010 2048 4102',
      disHint: 'Locked for verified standing order.',
      okVal: 'AE81 0260 0010 2048 4102',
      okHint: 'Verified via Central Bank UAE directory.',
    },
    cardTitle: {
      enbd: 'Signature Credit Card',
      ei: 'Cashback Plus Covered Card',
    },
    cardStatus: {
      default: ['Active · Due 5 Jan', 'Default', 'Manage'],
      selected: ['Selected for payment', 'Selected', 'Selected'],
      hover: ['Active · Due 5 Jan', 'Hover', 'Manage'],
      disabled: ['Account inactive', 'Disabled', 'Unavailable'],
      frozen: ['Temporary block active', 'Frozen', 'Unfreeze'],
      expired: ['Card expired 11/26', 'Expired', 'Replace'],
    },
    txItems: {
      completed: ['Meridian Trading LLC', 'Monthly salary · Completed', '+AED 18,500.00', 'Completed', 'work'],
      pending: ['Carrefour', 'POS purchase · Authorisation hold', '−AED 186.45', 'Pending', 'shopping_cart'],
      failed: ['Noon', 'Card purchase · Limit exceeded', '−AED 249.00', 'Failed', 'shopping_bag'],
      reversed: ['Amazon AE', 'Merchant refund · Reversed to card', '+AED 249.00', 'Reversed', 'credit_card'],
    },
    notifItems: {
      read: ['December statement is ready', 'Current Account •••• 2048 · 3 days ago', 'View'],
      unread: ['Local transfer received', 'AED 4,200.00 credited from Sara Ahmed · 2m ago', 'Receipt'],
      important: ['Card payment due 5 January', 'AED 3,480.50 due on card •••• 4821', 'Pay now'],
      dismissed: ['Holiday travel lounge pass update', 'Notification archived by user', 'Undo'],
    },
    feedbackItems: {
      success: ['Transfer completed', 'AED 1,500.00 sent to Sara Ahmed · Ref #UAE-8821'],
      error: ['Transaction declined', 'Card velocity limit reached. Adjust limit in Card controls.'],
      warning: ['Emirates ID expiring in 30 days', 'Renew your KYC profile to maintain uninterrupted transfers.'],
      info: ['Scheduled UAEFTS maintenance', 'Instant Aani transfers will pause Sunday 02:00–02:30 GST.'],
    },
  },
  ar: {
    btnLabels: {
      default: 'متابعة',
      hover: 'متابعة',
      pressed: 'متابعة',
      focus: 'متابعة',
      disabled: 'متابعة',
      loading: 'جارٍ التنفيذ...',
    },
    inputMeta: {
      title: 'رقم الآيبان للمستفيد',
      emptyPh: 'AE00 0000 0000 0000 0000 000',
      emptyHint: 'أدخل رقم آيبان إماراتي من 23 خانة.',
      filledVal: 'AE81 0260 0010 2048 4102',
      filledHint: 'تم إدخال 23 خانة.',
      focusVal: 'AE81 0260 0010',
      focusHint: 'حلقة التركيز: 2px --color-border-focus.',
      errVal: 'AE81 0260 99',
      errHint: 'يجب أن يتكون رقم الآيبان من 23 خانة.',
      disVal: 'AE81 0260 0010 2048 4102',
      disHint: 'مقفل لأمر دفع مستديم موثّق.',
      okVal: 'AE81 0260 0010 2048 4102',
      okHint: 'تم التحقق عبر دليل المصرف المركزي.',
    },
    cardTitle: {
      enbd: 'بطاقة سيجنتشر الائتمانية',
      ei: 'بطاقة كاش باك بلس المغطاة',
    },
    cardStatus: {
      default: ['نشطة · تستحق 5 يناير', 'افتراضي', 'إدارة'],
      selected: ['مختارة للسداد', 'محدد', 'محددة'],
      hover: ['نشطة · تستحق 5 يناير', 'تحويم', 'إدارة'],
      disabled: ['الحساب غير نشط', 'معطل', 'غير متاح'],
      frozen: ['تم تجميد المشتريات مؤقتاً', 'مجمّدة', 'إلغاء التجميد'],
      expired: ['انتهت الصلاحية 11/26', 'منتهية', 'استبدال'],
    },
    txItems: {
      completed: ['شركة ميريديان للتجارة', 'راتب شهري · مكتملة', '+AED 18,500.00', 'مكتملة', 'work'],
      pending: ['كارفور', 'مشتريات نقطة بيع · قيد التفويض', '−AED 186.45', 'قيد الانتظار', 'shopping_cart'],
      failed: ['نون', 'شراء بالبطاقة · تجاوز الحد اليومي', '−AED 249.00', 'مرفوضة', 'shopping_bag'],
      reversed: ['أمازون الإمارات', 'استرداد التاجر · عملية مستردة', '+AED 249.00', 'مستردة', 'credit_card'],
    },
    notifItems: {
      read: ['كشف حساب ديسمبر جاهز', 'الحساب الجاري •••• 2048 · قبل 3 أيام', 'عرض'],
      unread: ['تم استلام تحويل محلي', 'إيداع AED 4,200.00 من سارة أحمد · منذ دقيقتين', 'الإيصال'],
      important: ['دفعة البطاقة مستحقة 5 يناير', 'AED 3,480.50 على البطاقة •••• 4821', 'ادفع الآن'],
      dismissed: ['تحديث دخول صالات السفر', 'تم تجاهل الإشعار من قبل المستخدم', 'تراجع'],
    },
    feedbackItems: {
      success: ['تم التحويل بنجاح', 'تم إرسال AED 1,500.00 إلى سارة أحمد'],
      error: ['تم رفض المعاملة', 'تم بلوغ الحد اليومي للبطاقة. حدّث الحدود من إعدادات البطاقة.'],
      warning: ['تنتهي الهوية الإماراتية خلال 30 يوماً', 'حدّث بياناتك لاستمرار جميع التحويلات دون انقطاع.'],
      info: ['صيانة مجدولة لنظام التحويلات', 'تتوقف التحويلات الفورية الأحد 02:00–02:30 صباحاً.'],
    },
  },
} as const

export function ButtonStatesGrid({ lang }: { lang: Lang }) {
  const c = TEXT[lang]
  const states: {
    key: 'default' | 'hover' | 'pressed' | 'focus' | 'disabled' | 'loading'
    title: string
    tokenNote: string
  }[] = [
    { key: 'default', title: 'State=Default', tokenNote: 'action/primary · action/on-primary' },
    { key: 'hover', title: 'State=Hover', tokenNote: 'action/hover · secondary: action/secondary' },
    { key: 'pressed', title: 'State=Pressed', tokenNote: 'brand/primary · surface/selected · scale(0.98)' },
    { key: 'focus', title: 'State=Focus', tokenNote: '2px border/focus outline · 2px offset' },
    { key: 'disabled', title: 'State=Disabled', tokenNote: 'action/disabled · text/tertiary' },
    { key: 'loading', title: 'State=Loading', tokenNote: 'action/primary (85%) · spinner lock' },
  ]

  return (
    <div className="ds-states-grid cols-3">
      {states.map((st) => (
        <div key={st.key} className="ds-state-spec-card">
          <div className="ds-state-spec-head">
            <strong>{st.title}</strong>
            <code>{st.tokenNote}</code>
          </div>
          <div className="ds-state-spec-stage">
            <button
              type="button"
              disabled={st.key === 'disabled'}
              className={`ds-btn is-primary is-md is-state-${st.key}`}
            >
              {st.key === 'loading' ? (
                <StateGlyph kind="spinner" size={16} />
              ) : (
                <Icon name="swap_horiz" size={16} />
              )}
              <span>{c.btnLabels[st.key]}</span>
            </button>
            <button
              type="button"
              disabled={st.key === 'disabled'}
              className={`ds-btn is-secondary is-md is-state-${st.key}`}
            >
              <span>{c.btnLabels[st.key]}</span>
              <Icon name="chevron_right" size={16} />
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

export function InputStatesGrid({ lang }: { lang: Lang }) {
  const m = TEXT[lang].inputMeta
  const items: {
    key: 'empty' | 'filled' | 'focus' | 'error' | 'disabled' | 'success'
    title: string
    tokenNote: string
    value: string
    placeholder?: string
    hint: string
  }[] = [
    { key: 'empty', title: 'State=Empty', tokenNote: 'surface/default · border/strong · text/tertiary', value: '', placeholder: m.emptyPh, hint: m.emptyHint },
    { key: 'filled', title: 'State=Filled', tokenNote: 'surface/default · border/strong · text/primary', value: m.filledVal, hint: m.filledHint },
    { key: 'focus', title: 'State=Focus', tokenNote: 'border/focus (2px ring) · text/primary', value: m.focusVal, hint: m.focusHint },
    { key: 'error', title: 'State=Error', tokenNote: 'status/error (border + caption)', value: m.errVal, hint: m.errHint },
    { key: 'disabled', title: 'State=Disabled', tokenNote: 'surface/disabled · border/default · text/tertiary', value: m.disVal, hint: m.disHint },
    { key: 'success', title: 'State=Success', tokenNote: 'status/success (border + verified icon)', value: m.okVal, hint: m.okHint },
  ]

  return (
    <div className="ds-states-grid cols-3">
      {items.map((item) => (
        <div key={item.key} className="ds-state-spec-card">
          <div className="ds-state-spec-head">
            <strong>{item.title}</strong>
            <code>{item.tokenNote}</code>
          </div>
          <label className="ds-field">
            <span>{m.title}</span>
            <div className={`ds-input-wrap is-${item.key}`}>
              <input
                type="text"
                readOnly
                disabled={item.key === 'disabled'}
                value={item.value}
                placeholder={item.placeholder}
                dir="ltr"
              />
              {item.key === 'success' && <StateGlyph kind="check" size={16} />}
              {item.key === 'error' && <StateGlyph kind="error" size={16} />}
            </div>
            <small className={`is-${item.key}`}>{item.hint}</small>
          </label>
        </div>
      ))}
    </div>
  )
}

export function CardStatesGrid({ brand, lang }: { brand: Brand; lang: Lang }) {
  const c = TEXT[lang]
  const cardName = c.cardTitle[brand]
  const states: {
    key: 'default' | 'selected' | 'hover' | 'disabled' | 'frozen' | 'expired'
    title: string
    tokenNote: string
  }[] = [
    { key: 'default', title: 'State=Default', tokenNote: 'surface/default · border/default · card/credit' },
    { key: 'selected', title: 'State=Selected', tokenNote: 'surface/selected · 2px border/focus' },
    { key: 'hover', title: 'State=Hover', tokenNote: 'background/primary · border/strong · elevation/small' },
    { key: 'disabled', title: 'State=Disabled', tokenNote: 'surface/disabled · opacity 0.5 art · text/tertiary' },
    { key: 'frozen', title: 'State=Frozen', tokenNote: 'background/tertiary · status/info lock pill' },
    { key: 'expired', title: 'State=Expired', tokenNote: 'surface/default · status/error alert pill' },
  ]

  return (
    <div className="ds-states-grid cols-2">
      {states.map((st) => {
        const [sub, pill, cta] = c.cardStatus[st.key]
        return (
          <div key={st.key} className="ds-state-spec-card">
            <div className="ds-state-spec-head">
              <strong>{st.title}</strong>
              <code>{st.tokenNote}</code>
            </div>
            <div className={`ds-bank-state-row is-${st.key}`}>
              <div className={`bank-card is-credit is-card-${st.key}`}>
                {brand === 'enbd' ? (
                  <img src="/brand/enbd-mark-white.png" alt="" />
                ) : (
                  <>
                    <i />
                    <i />
                  </>
                )}
                <em>VISA</em>
              </div>
              <div className="ds-acct-meta">
                <div className="ds-card-title-row">
                  <strong>{cardName}</strong>
                  <span className={`ds-state-pill is-${st.key}`}>
                    {st.key === 'frozen' && <StateGlyph kind="lock" size={12} />}
                    {pill}
                  </span>
                </div>
                <span>{sub} · <span dir="ltr">•••• 4821</span></span>
              </div>
              <button
                type="button"
                disabled={st.key === 'disabled'}
                className={`ds-btn ${st.key === 'expired' ? 'is-destructive' : st.key === 'selected' ? 'is-primary' : 'is-secondary'} is-sm`}
              >
                {cta}
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function TransactionStatesGrid({ lang }: { lang: Lang }) {
  const tx = TEXT[lang].txItems
  const rows: {
    key: 'completed' | 'pending' | 'failed' | 'reversed'
    title: string
    tokenNote: string
  }[] = [
    { key: 'completed', title: 'Status=Completed', tokenNote: 'status/success (+In) · text/secondary' },
    { key: 'pending', title: 'Status=Pending', tokenNote: 'status/warning badge · text/primary amount' },
    { key: 'failed', title: 'Status=Failed', tokenNote: 'status/error badge · line-through text/secondary' },
    { key: 'reversed', title: 'Status=Reversed', tokenNote: 'status/info badge · refunded amount pill' },
  ]

  return (
    <div className="ds-states-grid cols-2">
      {rows.map((r) => {
        const [merchant, detail, amount, statusLabel, iconName] = tx[r.key]
        return (
          <div key={r.key} className="ds-state-spec-card">
            <div className="ds-state-spec-head">
              <strong>{r.title}</strong>
              <code>{r.tokenNote}</code>
            </div>
            <div className="ds-tx-state-row">
              <div className="tile">
                <Icon name={iconName} size={20} />
              </div>
              <div className="ds-acct-meta">
                <strong>{merchant}</strong>
                <span>{detail}</span>
              </div>
              <div className="row-end">
                <b className={`amount is-tx-${r.key}`} dir="ltr">
                  {amount}
                </b>
                <span className={`ds-tx-badge is-${r.key}`}>{statusLabel}</span>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function NotificationStatesGrid({ lang }: { lang: Lang }) {
  const n = TEXT[lang].notifItems
  const rows: {
    key: 'read' | 'unread' | 'important' | 'dismissed'
    title: string
    tokenNote: string
    glyph: string
  }[] = [
    { key: 'read', title: 'Status=Read', tokenNote: 'surface/default · regular title · text/secondary', glyph: 'mail' },
    { key: 'unread', title: 'Status=Unread', tokenNote: 'surface/selected · brand/accent dot · bold title', glyph: 'notifications' },
    { key: 'important', title: 'Status=Important', tokenNote: 'status/warning icon · action primary', glyph: 'event' },
    { key: 'dismissed', title: 'Status=Dismissed', tokenNote: 'surface/disabled · text/tertiary · Undo action', glyph: 'description' },
  ]

  return (
    <div className="ds-states-grid cols-2">
      {rows.map((r) => {
        const [title, detail, action] = n[r.key]
        return (
          <div key={r.key} className="ds-state-spec-card">
            <div className="ds-state-spec-head">
              <strong>{r.title}</strong>
              <code>{r.tokenNote}</code>
            </div>
            <div className={`ds-notif-row is-${r.key}`}>
              <div className="ds-notif-icon">
                <Icon name={r.glyph} size={20} />
                {r.key === 'unread' && <i className="ds-unread-dot" aria-hidden="true" />}
              </div>
              <div className="ds-acct-meta">
                <strong>{title}</strong>
                <span>{detail}</span>
              </div>
              <button type="button" className="text-button">
                {action}
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function FeedbackStatesGrid({ lang }: { lang: Lang }) {
  const f = TEXT[lang].feedbackItems
  const items: {
    key: 'success' | 'error' | 'warning' | 'info'
    glyph: GlyphKind
    title: string
    tokenNote: string
  }[] = [
    { key: 'success', glyph: 'check', title: 'Severity=Success', tokenNote: 'status/success · background/primary' },
    { key: 'error', glyph: 'error', title: 'Severity=Error', tokenNote: 'status/error · background/primary' },
    { key: 'warning', glyph: 'warning', title: 'Severity=Warning', tokenNote: 'status/warning · background/primary' },
    { key: 'info', glyph: 'info', title: 'Severity=Information', tokenNote: 'status/info · background/primary' },
  ]

  return (
    <div className="ds-states-grid cols-2">
      {items.map((it) => {
        const [heading, copy] = f[it.key]
        return (
          <div key={it.key} className="ds-state-spec-card">
            <div className="ds-state-spec-head">
              <strong>{it.title}</strong>
              <code>{it.tokenNote}</code>
            </div>
            <div className={`ds-alert is-${it.key}`}>
              <StateGlyph kind={it.glyph} size={20} />
              <div>
                <strong>{heading}</strong>
                <span>{copy}</span>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
