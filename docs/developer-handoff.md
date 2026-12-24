# UAE Banking Design System — Developer Handoff Specification

**Covered Dashboards (8 Variants):**
1. Emirates NBD — English Mobile (`402 × 874`, LTR)
2. Emirates NBD — Arabic Mobile (`402 × 874`, RTL)
3. Emirates NBD — English Desktop (`1440 × 1024`, LTR)
4. Emirates NBD — Arabic Desktop (`1440 × 1024`, RTL)
5. Emirates Islamic — English Mobile (`402 × 874`, LTR)
6. Emirates Islamic — Arabic Mobile (`402 × 874`, RTL)
7. Emirates Islamic — English Desktop (`1440 × 1024`, LTR)
8. Emirates Islamic — Arabic Desktop (`1440 × 1024`, RTL)

**Primary Source of Truth:**
- Tokens JSON: `dashboards/src/design/tokens.json`
- Runtime CSS Variable Mapper: `dashboards/src/design/theme.ts` (`themeVariables(brand, lang)`)
- Core Components & Layout Shells: `dashboards/src/components.tsx`, `Mobile.tsx`, `Desktop.tsx`, `SubScreens.tsx`, `InteractionStates.tsx`, `index.css`
- State Context: `dashboards/src/DashboardStateContext.tsx`
- Figma Generator (13 Pages / 6 Variable Collections): `dashboards/figma-plugin/source.js` (bundled to `code.js` via `node dashboards/figma-plugin/build.mjs`)

> **Verification Scope & Non-Invention Note:** All prototype interactions run client-side against static demo state in `DashboardStateContext.tsx`. Live core-banking APIs, CBUAE/UAEFTS settlement, OTP/UAE Pass KYC, dynamic multi-currency FX rates, server credit limit rules, and live Figma Desktop cloud execution are **not implemented** and must be wired to backend domain services in production. Known WCAG 2.2 AA remediation items are documented in Section 11.

---

## 1. Design Token Definitions (6 Variable Collections)

All tokens follow `collection/group/role`. Never reference raw hex values inside UI components.

| Collection | Figma Modes | Purpose | Code Output (`theme.ts`) |
| --- | --- | --- | --- |
| `01 — Brand` | `Emirates NBD` \| `Emirates Islamic` | Semantic colours, corner geometry shapes, domain strings, font selection tokens | `--color-*`, `--shape-*`, `--font-*`, `--label-*` |
| `02 — Spacing` | `4px Scale` | `11` spacing steps (`0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64`) | `--spacing-0` … `--spacing-64` |
| `03 — Radius` | `Brand Geometry` | `none (0)`, `small/medium/large` aliased to Brand `shape/*`, `xlarge (24)`, `full (999)` | `--radius-none` … `--radius-full` |
| `04 — Typography` | `English (LTR)` \| `Arabic (RTL)` | Cross-aliases `font/english` ↔ `font/arabic`, weights, and `+4px` Arabic line heights | `--type-*`, `--font-family` |
| `05 — Elevation` | `Light Theme` | `4` blur/elevation steps (`none, small, medium, large`) + `4` Effect Styles | `--elevation-none` … `--elevation-large` |
| `06 — Layout` | `Responsive Specs` | `20` breakpoint, column, margin, gutter, max-width, and sidebar tokens | `--layout-*` (`cols` unitless, sizes in `px`) |

**Evidence Provenance Distinction:**
- **Emirates NBD Official (`emiratesnbd.com/en/brand-assets`):** `#072447`, `#FFFFFF`, `#2765FF`, `#4C515A`, `#9295A0`, `#D7D2CB`, `#D9D9D6`; `Plus Jakarta Sans` (fallback `Roboto`), `Tajawal` (fallback `Myriad`); Material Symbols Rounded (`Weight 200`, `Grade 0`).
- **Emirates Islamic Live Website (`emiratesislamic.ae`):** `#461E57`, `#64BFB5` (teal accent), `Poppins` (EN), `Almarai` (AR), Material Symbols Outlined.
- **Proposed UI Supporting Tokens:** ENBD link blue `#1A54E8` (`5.53:1` AA on light tint vs `#2765FF` at `4.38:1`), `#EBF0F7` hero band; EI `#684477` purple, `#EAE2ED` light purple, `#F6F3F7` canvas, `#39313D` dark text, `#8D6E99` header divider (`3.05:1` on `#461E57`).

---

## 2. Colour Variables (`Collection 01 — Brand`)

| Token (`color/*`) | Emirates NBD | Emirates Islamic | UI Application |
| --- | --- | --- | --- |
| `brand/primary` | `#072447` | `#461E57` | Brand anchor, offer banners, primary toast, active icons |
| `brand/secondary` | `#4C515A` | `#684477` | Supporting dark chrome, EI Debit card base |
| `brand/accent` | `#2765FF` | `#64BFB5` | Notification badge backing, active desktop nav underline (`64BFB5` non-text only on white) |
| `brand/on-accent` | `#FFFFFF` | `#461E57` | Badge numeral (`3`) on `brand/accent` (`6.10:1` EI) |
| `background/primary` | `#F4F5F6` | `#F6F3F7` | Main viewport canvas |
| `background/secondary` | `#EEF3FF` | `#EAE2ED` | Selected quick nav pill, icon tile backing, tertiary buttons |
| `background/tertiary` | `#EBF0F7` | `#F5F3F1` | Subtle card payment summary panel, secondary surfaces |
| `surface/default` / `elevated` | `#FFFFFF` | `#FFFFFF` | Cards, panels, modals, sheets |
| `surface/selected` | `#EEF3FF` | `#EAE2ED` | Active sidebar item, selected account/card, unread alert |
| `surface/disabled` | `#F4F5F6` | `#F2EDF5` | Disabled input fields, disabled cards, dismissed alerts |
| `text/primary` | `#072447` | `#39313D` | Primary headings, labels, amounts (`15.53:1` ENBD / `12.49:1` EI) |
| `text/secondary` | `#4C515A` | `#5E516A` | Metadata, helper copy (`7.98:1` / `7.34:1`) |
| `text/tertiary` | `#9295A0` | `#7D6487` | Disabled text only on ENBD (`2.99:1` — do not use for readable placeholders on ENBD) |
| `text/link` | `#1A54E8` | `#461E57` | Interactive links (`6.04:1` / `13.26:1`) |
| `border/default` / `strong` | `#D9D9D6` / `#4C515A` | `#E2DAE6` / `#684477` | Hairlines (`1px`), active input outlines |
| `border/focus` | `#2765FF` | `#461E57` | Focus rings on light surfaces (**use white/accent halo on dark `#461E57` headers**) |
| `action/primary` / `hover` | `#2765FF` / `#1A54E8` | `#461E57` / `#684477` | Filled CTA fills |
| `status/success` / `warning` / `error` / `info` | `#0B7A44` / `#92400E` / `#991B1B` / `#1A54E8` | `#0B7A44` / `#92400E` / `#991B1B` / `#461E57` | Transaction & banner states (`>= 5.4:1` on `#FFFFFF`) |
| `hero/background` / `content` | `#EBF0F7` / `#072447` | `#461E57` / `#FFFFFF` | Desktop hero strip & Mobile top band |
| `header/background` / `border` | `#FFFFFF` / `#D9D9D6` | `#461E57` / `#8D6E99` | Top header & nav rail |
| `balance/background` / `content` | `#072447` / `#FFFFFF` | `#FFFFFF` / `#39313D` | Hero balance panel polarity inversion across brands |
| `card/credit` / `debit` | `#072447` / `#2765FF` | `#461E57` / `#684477` | Mini VISA card artwork fills |

---

## 3. Typography Specifications (`Collection 04 — Typography`)

Font resolution in CSS via `themeVariables(brand, lang)`:
- **ENBD English:** `'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', 'Roboto', sans-serif`
- **ENBD Arabic:** `'Tajawal', 'Myriad Pro', 'Myriad', sans-serif` (`letter-spacing: 0`)
- **EI English:** `'Poppins', 'Roboto', sans-serif`
- **EI Arabic:** `'Almarai', 'Tajawal', sans-serif` (`letter-spacing: 0`)

| Text Style | Size (px) | EN Line (px) | AR Line (`+4px`) | Weight Token (`EN / AR`) | Usage |
| --- | --- | --- | --- | --- | --- |
| `display/large` | `34` | `40` | `44` | `display` (`600` ENBD / `500` EI / `700` AR) | Mobile balance headline (Desktop expands to `40px/48px`) |
| `display/medium` | `28` | `36` | `40` | `display` | Modal hero amounts |
| `heading/h1` | `24` | `32` | `36` | `heading` (`600` EN / `700` AR) | Desktop page greeting, documentation H1 |
| `heading/h2` | `20` | `28` | `32` | `heading` | Mobile page greeting |
| `heading/h3` | `17` | `24` | `28` | `heading` | Section titles, offer titles |
| `heading/h4` | `15` | `22` | `26` | `heading` | Sub-panels (`Card Payment Summary`) |
| `body/large` | `16` | `24` | `28` | `regular` (`400`) | Long-form copy |
| `body/medium` | `14` | `20` | `24` | `regular` (`400`) | Table cells, row headlines (`600` bold override), search |
| `body/small` | `13` | `20` | `24` | `regular` (`400`) | Offer body text, empty notices |
| `label/large` | `14` | `20` | `24` | `medium` (`500`) | Input labels, status alert titles |
| `label/medium` | `12` | `16` | `20` | `medium` (`500`) | Quick action labels, table column headers |
| `label/small` | `11` | `16` | `20` | `medium` (`500`) | Unread pills (bump to `12px` for production readability) |
| `caption` | `12` | `16` | `20` | `regular` (`400`) | Account numbers, rate notes, dates |
| `button` | `14` | `20` | `24` | `heading` | Primary/Secondary/Text CTA labels |
| `financial/amount` | `20` | `28` | `32` | `heading` + `tabular-nums` | Monospace-aligned balances |
| `financial/currency` | `14` | `20` | `24` | `medium` + `tabular-nums` | Currency labels (`AED`) |

---

## 4. Spacing, Radius & Elevation Values

- **Spacing (`02 — Spacing`, `4px` base grid):** `0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64` px.
- **Radius (`03 — Radius`):**
  - `none`: `0px`
  - `small`: `shape/small` (`8px` ENBD / `4px` EI)
  - `medium`: `shape/medium` (`12px` ENBD / `8px` EI) — buttons, search inputs, icon tiles
  - `large`: `shape/large` (`16px` ENBD / `12px` EI) — balance panel, desktop panels, offer cards
  - `xlarge`: `24px`
  - `full`: `999px` — badges, urgent pills, toast notifications, switches
  - Brand-specific shape tokens: `shape/avatar` (`22px` circle ENBD / `8px` rounded-square EI), `shape/quick-item` (`16px` separate tiles ENBD / `0px` joined bar EI), `layout/quick-gap` (`8px` ENBD / `1px` hairline EI).
- **Elevation (`05 — Elevation`):**
  - `none`: `none`
  - `small`: `0 2px 6px 0 rgb(10 20 40 / 0.06)`
  - `medium`: `0 8px 18px -2px rgb(10 20 40 / 0.10)` (balance panel, dropdowns, modals)
  - `large`: `0 16px 32px -6px rgb(10 20 40 / 0.16)` (overlays, toast banners, bottom sheets)

---

## 5. Component Properties & Variant Architecture

Shared React implementation lives in `dashboards/src/components.tsx`, `DesignSystemKit.tsx`, and `InteractionStates.tsx`, mirrored 1:1 to Figma Component Sets in `figma-plugin/source.js`:

- **`Actions/Button`:** `Type` (`Primary | Secondary | Tertiary | Text | Icon | Destructive`), `State` (`Default | Hover | Pressed | Focus | Disabled | Loading`), `Size` (`SM 36px | MD 44px | LG 52px`), `Icon` (`None | Leading | Trailing`).
- **`Forms/Text Input` & `Inputs/Search Field`:** `State` (`Empty | Filled | Focus | Error | Disabled | Success` / `Default | Focused`), boolean clear trigger, `helper` & error slot.
- **`Navigation/Notification Icon`:** `Count` (`Unread | Zero`), `On` (`Surface | Hero | Header` — preserves badge ring contrast across dark purple EI and white ENBD headers).
- **`Navigation/Header` & `Bottom Bar` & `Desktop Sidebar`:** `Device` (`Mobile | Desktop`), `Active` (`Home | Wealth | Transfer | Services | Offers`), `State` (`Expanded 256px | Collapsed 72px`).
- **`Banking/Balance Overview`:** `Device` (`Mobile | Desktop`), `State` (`Visible | Hidden | Loading`) + optional `<dl className="balance-summary">` child slot on Desktop/Tablet.
- **`Banking/Account Card` & `Credit / Debit Card` & `Card States`:** `Type` (`Savings | Current`), `Device` (`Mobile | Desktop`), `Visibility` (`Visible | Hidden`), `State` (`Default | Selected | Hover | Disabled | Frozen | Expired`).
- **`Banking/Transaction Row` & `Table Row` & `Status`:** `Type` (`Debit | Credit`), `Status` (`Completed | Pending | Failed | Reversed`).
- **`Feedback/Notification` & `Alert`:** `Status` (`Read | Unread | Important | Dismissed`), `Severity` (`Success | Error | Warning | Info`).

---

## 6. Component Interaction States

Documented interactively under **`States`** (`?section=states`, `InteractionStates.tsx`) and Figma Page `13 — Interaction States`:
1. **Buttons (6):** `Default`, `Hover` (`action/hover`), `Pressed` (`brand/primary` + `scale(0.98)`), `Focus` (`2px` outline `--color-border-focus`), `Disabled` (`action/disabled` + `not-allowed`), `Loading` (spinner + `0.85` opacity).
2. **Inputs (6):** `Empty`, `Filled`, `Focus` (`2px` `border/focus` ring), `Error` (`status/error` border/icon/message), `Disabled` (`surface/disabled`), `Success` (`status/success` border/check/hint).
3. **Cards (6):** `Default`, `Selected` (`2px` `border/focus` + `surface/selected`), `Hover` (`elevation/small`), `Disabled` (`0.5` art opacity + inactive CTA), `Frozen` (`background/tertiary` + `status/info` freeze pill + `Unfreeze`), `Expired` (`status/error` pill + `Replace`).
4. **Transactions (4):** `Completed`, `Pending` (`status/warning`), `Failed` (`status/error` + line-through amount), `Reversed` (`status/info` + refunded credit).
5. **Notifications (4):** `Read` (regular title), `Unread` (`surface/selected` + `brand/accent` dot + bold title), `Important` (`status/warning` inline-start bar), `Dismissed` (`surface/disabled` + `Undo`).
6. **Banking Feedback (4):** `Success`, `Error`, `Warning`, `Information` inline-start accent banners.

---

## 7. Responsive Layout Rules (`Collection 06 — Layout`)

- **Mobile (`0–767px`, `402 × 874` ref):** `4` columns, `16px` margins (`mobile/page-padding`), `16px` gutter, `370px` inner container (`100%` fluid), `84px` sticky 5-tab Bottom Bar.
- **Tablet (`768–1023px`, `834 × 1194` ref):** `8` columns, `32px` margins (`tablet/page-padding`), `24px` gutter, `20px` section gap, `770px` container (`100%` fluid), flex Header + scrollable 7-tab Top Bar; `aside` folds below `main` (`Messages` full span above `2`-col `Wealth` + `Offers`); `@media (max-width: 900px)` stacks `BalanceOverview` and hides `Logout` text visually.
- **Desktop (`>= 1024px`, `1440 × 1024` ref):** `12` columns, `64px` margins (`<= 1240px`: `32px`), `24px` gutter, `1312px` max content width (`867px` main + `421px` aside), `72px` header + `48px` top nav, optional `256px` / `72px` portal sidebar.
- **Resizing Constraints:** Shell panels use `FILL` horizontal × `HUG` vertical; `BankCard` (`88×56` / `64×42`), `UserAvatar` (`44` / `36`), and icon tiles (`40×40`) stay `FIXED`. Offer cards switch `VERTICAL` (`Mobile`/`Tablet`) <-> `HORIZONTAL` (`Desktop`).

---

## 8. RTL and LTR Behaviour

- Set `<html dir="rtl" lang="ar">` when Arabic is active (`dir="ltr"` for English).
- **CSS Logical Properties:** Always use `padding-inline`, `margin-inline`, `inset-inline-start/end`, and `border-inline-start` (used by `.desktop-greeting`, `.badge`, `.offer-dismiss-btn`, `.quick-customize-btn`, `.ds-alert`, and `.balance-summary`). Never use physical `left`/`right` for directional layout offsets.
- **Icon Mirroring Rules:** Directional icons (`chevron_right`, `arrow_forward`) carry `.icon.is-directional` -> `[dir='rtl'] .icon.is-directional { transform: scaleX(-1); }`. Product glyphs (`savings`, `credit_card`, `notifications`, `settings`), brand logos, and VISA marks **never** flip.
- **Numeric Isolation:** Physical `.bank-card` containers lock `direction: ltr`; amounts (`<Amount />`), card last-4 masks (`•••• 4821`), and UAE IBANs lock `dir="ltr"` with `font-variant-numeric: tabular-nums`.

---

## 9. Brand Switching Architecture

Brand switching works through **one parent context + variable stylesheet injection**:

```tsx
// Parent Dashboard Wrapper (App.tsx)
<DashboardStateProvider brand={brand} lang={lang} hidden={hidden} toggleHidden={toggle} dataState={dataState}>
  <div className="theme view-desktop" dir={lang === 'ar' ? 'rtl' : 'ltr'} style={themeVariables(brand, lang)}>
    <Desktop />
  </div>
</DashboardStateProvider>
```

1. **CSS Custom Properties (`themeVariables(brand, lang)`):** Iterates `tokens.json` for `brand === 'enbd' ? 0 : 1`, writing all `--color-*`, `--shape-*`, `--spacing-*`, `--radius-*`, `--elevation-*`, `--layout-*`, and `--font-family` (`+4px` line-height in Arabic). Every child inherits variables automatically—zero prop drilling for colours or typography.
2. **Where Variables Cannot Swap Structure (`DashboardStateContext`):** `<Logo />`, `<BankCard />` artwork (`mark` vs `3+1 bars`), `<OfferCard />` photo (`enbd-offer.jpg` vs `ei-offer.jpg`), SVG icon weight sets (`icons/enbd` Rounded vs `icons/ei` Outlined), and domain product strings (`Loans/Credit Card` vs `Finance/Covered Card`) read `brand` via `useDashboard()`.

---

## 10. Interactive Specifications (Expected Component Behaviour)

Implemented in `DashboardStateContext.tsx`:
- **Privacy Toggle:** Tapping eye icon (`BalanceOverview`) sets `hidden=true`, replacing balances across Hero, Account rows, Cards, and Card Payment Summary with `AED ••••••` without mutating stored numeric state.
- **Global Search (`SearchField`):** Typing filters `accounts`, `cards`, `pendingApprovals`, `beneficiaries`, `transactions`, and `serviceCatalog` client-side in real time; selecting opens Transfers (`beneficiary`), Card modal (`card`), Transaction receipt modal (`tx`), or Accounts/Services tab.
- **Quick Actions (`QuickActions`):** Renders `4` tiles (`Mobile`) or `5` tiles (`Desktop`) prioritizing `qa-pay-card` when credit card balance `> 0`; `Customise` modal enforces minimum `4` selected tiles.
- **Card Settlement (`payCardDue`) & Transfer (`submitTransfer`):** Updates React state for Current/Debit balances (`creditCard.amount` reduction, marks Urgent notice read on settlement, prepends a new `Completed` transaction row, closes modal, shows `2400ms` toast).
- **Card Freeze (`toggleCardFreeze`):** Toggles `card.frozen`, updates badge (`Frozen`), dims decorative card frame (`opacity: 0.55`).
- **UI States (`dataState`):** Global toggle exercises `ready`, `loading` (`SkeletonRows`), and `empty` (`EmptyStateNotice`) states across list panels.

---

## 11. Accessibility Requirements & Current Remediation Backlog

Target standard: **WCAG 2.2 Level AA**. The following code-level gaps were identified during our audit and **must** be fixed during production engineering handoff:

1. **P0 — Dark-Surface Focus Rings:** Override `border/focus` (`#461E57` on `#461E57` = `1.00:1`) inside `.mobile-header`, `.desktop-header`, `.balance`, and `.offer` to high-contrast light focus halos (`#FFFFFF` + contrast buffer).
2. **P0 — Keyboard-Focusable Desktop Table Rows:** Replace `<tr onClick>` inside `TransactionTable` with interactive `<button>` triggers and add table `<caption>`.
3. **P0 — Document Language Sync:** Synchronise `document.documentElement.lang` (`en`/`ar`) and `dir` on mode switch; localise remaining English-only `aria-label` attributes and all copy/validation in `SubScreens.tsx`.
4. **P0 — Modal & Popover Focus Trap + Validation:** Add `aria-labelledby`, focus trap, `Escape` closing, and trigger focus restoration to `DashboardModal`; add `aria-invalid` / `role="alert"` error messaging on `TransferSubScreen`.
5. **P1 — Touch Targets & Live Regions:** Increase `.quick-customize-btn` (`~16px`), `.offer-dismiss-btn` (`28px`), and `.search-clear` (`28px`) hit areas to `>= 44×44px`; add `role="status" aria-live="polite"` to `ToastBanner`; swap `#9295A0` (`2.99:1`) ENBD placeholder/hint text for `#4C515A` (`7.98:1`); add `@media (prefers-reduced-motion: reduce)` around `shimmer`.

---

## 12. Banking Data Formatting Summary

- **Currency:** `AED 45,250.00` (signed `−AED 186.45` / `+AED 18,500.00`), `2` decimal precision, comma separators, `dir="ltr"` + `tabular-nums`.
- **Dates:** Weekday header `Thursday, 24 December 2026` / `الخميس، 24 ديسمبر 2026`; named short months (`5 Jan` / `5 يناير`); relative `Today` / `اليوم`.
- **Masks & IBAN:** Last 4 digits `•••• 4821` and 4-char grouped IBAN `AE81 0260 0010 2048 4102` wrapped in `dir="ltr"`.
- **Domain Copy Lexicon:** Strict brand boundary — never display `Loans`, `Interest`, or `Credit Card` in Emirates Islamic mode, and avoid literal machine translations in Arabic.
