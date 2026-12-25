import { useRef } from 'react'
import { Amount, Icon } from './components'
import { useDashboard } from './DashboardStateContext'
import { Tick } from './Details'
import { useArrival } from './Fine'
import { BusyButton } from './motion'
import { initialOffers, uiText, type TransactionItem } from './data'
import './opens.css'

/* What a row or an offer opens into. On the phone, the piece you tapped travels into place. */

export function Receipt({ tx }: { tx: TransactionItem }) {
  const { brand, lang, setActiveModal, showToast } = useDashboard()
  const t = (en: string, ar: string) => (lang === 'ar' ? ar : en)
  const tile = useRef<HTMLSpanElement>(null)
  const sum = useRef<HTMLSpanElement>(null)
  useArrival(tile, 'tile')
  useArrival(sum, 'sum')
  return (
    <>
      <div className="modal-head">
        <span ref={tile} className="tile receipt-tile">
          <Icon name={tx.icon} />
        </span>
        <h3>{t(tx.party, tx.partyAr ?? tx.party)}</h3>
        <button type="button" className="text-button" onClick={() => setActiveModal(null)}>
          {t('Close', 'إغلاق')}
        </button>
      </div>
      <p className="modal-sub">
        {tx.detail[brand][lang]} · {tx.date[lang]}
      </p>
      <div className="modal-amount">
        <span ref={sum} className="receipt-sum">
          <Amount value={tx.amount} signed declined={tx.status === 'Declined'} />
        </span>
      </div>
      <div className="modal-meta-box">
        <div>
          <span>{t('Account or card', 'الحساب أو البطاقة')}</span>
          <strong><bdi dir="ltr">{lang === 'ar' ? tx.cardOrAccount.replace(/^[^•]*/, '') : tx.cardOrAccount}</bdi></strong>
        </div>
        <div>
          <span>{t('Status', 'الحالة')}</span>
          <strong>{uiText[lang].statusMap[tx.status]}</strong>
        </div>
        <div>
          <span>{t('Category', 'الفئة')}</span>
          <strong>{tx.category[lang]}</strong>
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
  )
}

export function OfferPage({ id }: { id: string }) {
  const { brand, lang, activeOffers, activateOffer, setActiveModal } = useDashboard()
  const t = (en: string, ar: string) => (lang === 'ar' ? ar : en)
  const photo = useRef<HTMLDivElement>(null)
  const tile = useRef<HTMLSpanElement>(null)
  useArrival(photo, 'photo')
  useArrival(tile, 'tile')
  const { main, more } = initialOffers
  const other = more.find((o) => o.id === id)
  const active = activeOffers.includes(id)
  return (
    <div className="offer-page">
      {other ? (
        <div className="offer-hero is-icon">
          <span ref={tile} className="tile"><Icon name={other.icon} size={40} /></span>
        </div>
      ) : (
        <div ref={photo} className="offer-hero"><img src={`/brand/${brand}-offer.jpg`} alt="" /></div>
      )}
      <button type="button" className="offer-page-close" aria-label={t('Close', 'إغلاق')} onClick={() => setActiveModal(null)}>✕</button>
      <div className="offer-page-body">
        <div>
          {!other && <span className="offer-page-tag">{main.tag[lang]}</span>}
          <h3>{(other ?? main).title[lang]}</h3>
          <p>{other ? other.detail[lang] : main.detail[brand][lang]}</p>
        </div>
        <ol>
          {(other ?? main).steps[lang].map((step, i) => (
            <li key={step} data-done={(active && i === 0) || undefined}>
              <i>{active && i === 0 ? '✓' : i + 1}</i>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        {active ? (
          <div className="sheet-paid"><Tick />{t('Offer activated', 'تم تفعيل العرض')}</div>
        ) : (
          <BusyButton onDone={() => activateOffer(id)}>{t('Activate offer', 'تفعيل العرض')}</BusyButton>
        )}
      </div>
    </div>
  )
}
