# Dashboard redesign: research and UX foundation

Emirates NBD and Emirates Islamic · iOS and desktop web · Research date: 24 December 2026

**How to read the evidence labels**

| Label | Meaning |
|---|---|
| **Official** | Stated on the bank's own brand assets page |
| **Observed** | Read from the live website's code, or seen on the live website or App Store screenshots |
| **Proposed** | Our design decision. Not a brand rule |

Emirates NBD publishes brand rules. We found no equivalent public page for Emirates Islamic, so nothing about that brand is labelled Official.

---

## 1. Brand research comparison

| | Emirates NBD | Emirates Islamic | Evidence |
|---|---|---|---|
| Primary colour | Navy `#072447` (Pantone 2767 C) | Purple `#461E57` | Official / Observed |
| Accent | Blue `#2765FF` | Teal `#64BFB5` | Official / Observed |
| Neutral temperature | Cool: `#F0F2F5`, `#EEF3FF` | Warm: `#F5F3F1`, `#FAF9F8`, `#F7F6F4` | Observed |
| English typeface | Plus Jakarta Sans, fallback Roboto | Poppins | Official / Observed |
| Arabic typeface | Tajawal, fallback Myriad | Almarai | Official / Observed |
| Icons | Material Symbols Rounded, weight 200, grade 0 | Material Symbols Outlined is loaded, plus custom line icons | Official / Observed |
| Main button | Blue fill, white text, 12px radius | Purple fill, white text, 8px radius | Observed |
| Containers | 16px radius, large photo tiles, soft edges | 8px standard radius, white panel laid over solid purple | Observed |
| Navigation | Navy utility bar, transparent header over photography, pill-shaped Online Banking button | White utility bar, solid purple header, square teal Online Banking block | Observed |
| Photography | Cinematic: city at night, blue light, one person | Warm daylight: family, shared moments, national dress | Observed |
| Illustration | 3D objects in navy and blue | 3D objects in purple and teal (app) | Observed |
| Logo | Framed emblem | Solid geometric "EI" bars | Observed |
| Product language | Loans, interest | Finance, profit rates, Shariah-compliant | Observed |
| Personality | Confident, global, innovative | Warm, principled, community-minded | Our reading |

### Three findings that shape the work

1. **The current apps are near-identical.** The App Store screenshots show the same header, balance card, filter tabs, quick actions and tab bar in both. Only the colour, artwork and a few labels change. This is the problem the redesign should solve.
2. **The group already themes one codebase.** The Emirates Islamic stylesheet holds default Emirates NBD values and an `EI` theme that overrides them. A two-mode Figma system matches how the websites are built.
3. **Teal cannot carry text on white.** It has a contrast ratio of only 2.17:1, yet the current app uses it for "View all" links. WCAG AA needs 4.5:1.

---

## 2. Colour palette

### Emirates NBD

| Colour | HEX | Evidence | Role in this project |
|---|---|---|---|
| Emirates NBD Blue (navy) | `#072447` | Official | Brand surface, headings |
| White | `#FFFFFF` | Official | Surfaces |
| Accent blue | `#2765FF` | Official | Main button fill |
| Strong blue | `#1A54E8` | Observed | Text links |
| Blue wash | `#EEF3FF` | Observed | Selected background |
| Cool grey | `#F0F2F5` | Observed | Page background |
| Slate | `#455B75` | Observed (shared stylesheet) | Secondary text |
| Mid slate | `#6F8094` | Observed (shared stylesheet) | Input borders |

### Emirates Islamic

| Colour | HEX | Evidence | Role in this project |
|---|---|---|---|
| Purple | `#461E57` | Observed | Brand surface, main button, text links |
| Teal | `#64BFB5` | Observed | Accent on purple, never text on white |
| White | `#FFFFFF` | Observed | Surfaces |
| Light teal | `#EFF9F8` | Observed | Selected background |
| Warm grey | `#F5F3F1` | Observed | Page background |
| Muted purple | `#5E516A` | Observed | Secondary text |
| Mid purple | `#7D6487` | Observed | Input borders |
| Mid-light purple | `#835A97` | Observed | Hover |

### Status colours, shared by both brands

| Status | HEX | Evidence | Lowest contrast on white or page background |
|---|---|---|---|
| Success, money in | `#0B7A44` | Proposed. The site's `#0D8A4E` reaches 4.41:1 on white, just under AA | 4.82:1 |
| Warning | `#92400E` | Observed (Emirates NBD) | 6.32:1 |
| Error | `#991B1B` | Observed (Emirates NBD) | 7.40:1 |

Status is always shown with a word or icon as well as colour.

---

## 3. Typography

| | Emirates NBD | Emirates Islamic |
|---|---|---|
| English | Plus Jakarta Sans | Poppins |
| Arabic | Tajawal | Almarai |
| Heading weight (proposed) | 600 | 600 |
| Body weight (proposed) | 400 | 400 |

**Font caveat.** The Emirates Islamic code sets Poppins for English and Almarai for Arabic. The stylesheet also loads Plus Jakarta Sans, Roboto and Minerva Modern, but the brand's own rule selects Poppins. Our test browser displayed a fallback font, so confirm by inspecting the page in a normal browser. Both apps appear to use Apple's SF Pro. Using brand fonts in the app is a proposal.

**Type scale (proposed), size / line height in px**

| Token | Mobile | Desktop | Use |
|---|---|---|---|
| `balance` | 34 / 40 | 40 / 48 | Headline balance |
| `title` | 22 / 28 | 28 / 36 | Page title |
| `heading` | 17 / 24 | 20 / 28 | Section heading |
| `body` | 16 / 24 | 16 / 24 | Row titles, amounts |
| `support` | 14 / 20 | 14 / 20 | Secondary details |
| `caption` | 12 / 16 | 12 / 16 | Tab labels, legal text |

- Poppins is wider than Plus Jakarta Sans. Test long amounts and account names in Poppins first.
- Arabic uses the same sizes with 4px more line height, and no letter spacing.
- Use Latin numerals in Arabic. This is Official for Emirates NBD and proposed for Emirates Islamic.
- Use the new UAE dirham symbol. Both sites already load a font for it.
- Align amounts on the decimal point. Check that each font has fixed-width numerals; if not, right-align.

---

## 4. Mobile information architecture

**What the customer asks, in order:** How much do I have? Can I do the thing I came for? Did anything change? Is there anything I should act on?

| Order | Section | Content | Why here |
|---|---|---|---|
| 1 | Header | Profile, search field, combined inbox | Search and alerts stay available |
| 2 | Balance | Available cash, hide/show control | Answers the main question |
| 3 | Quick actions | Four actions, editable | Within thumb reach on first view |
| 4 | Needs attention | Only when something is due, such as a card payment | Hidden when empty |
| 5 | Accounts | Up to three rows with balances | |
| 6 | Cards | Up to three rows with amount owed and due date | |
| 7 | Recent transactions | Latest five, grouped by day | |
| 8 | Offers | One image offer and two text offers | After all banking tasks |
| 9 | Wealth and services | Investing, borrowing, foreign exchange, statements | Entry points; detail sits in each tab |

**Tab bar:** Home · Wealth · Transfer/Pay · Services · Offers

This keeps the order customers already know. The fifth tab is "Rewards" at Emirates NBD and "Explore" at Emirates Islamic today; "Offers" is proposed to match the brief.

---

## 5. Desktop information architecture

Designed at 1440px on a 12-column grid.

| Area | Content |
|---|---|
| Header | Logo, wide search, notifications and messages, settings, profile, log out |
| Top navigation | Overview, Accounts, Cards, Transfer & Pay, Wealth, Services, Offers. Both bank websites use top navigation, and it leaves the full width for content |
| Main column, 8 columns | Balance, quick actions, accounts beside cards, then recent transactions as a table |
| Side column, 4 columns | Messages and alerts, offers, wealth and services |

**How desktop differs from mobile**

| | Mobile | Desktop |
|---|---|---|
| Purpose | Check and act quickly | Review, compare and manage |
| Navigation | Five tabs | Seven visible destinations |
| Transactions | Five rows | Six rows with description, category, date, status and amount columns |
| Messages and alerts | Most urgent one, rest behind the bell | Latest three always visible |

At 1240px and below, the side column moves under the main column. At 900px and below, sections stack and the navigation scrolls sideways.

---

## 6. Layout and components

### One structure, two characters (proposed)

| Element | Emirates NBD | Emirates Islamic |
|---|---|---|
| Header | Light, navy text | Solid purple, full width |
| Quick actions | Separate rounded tiles | One joined strip with dividers |
| Card art | Brand emblem | Offset bars, taken from the bank's own campaign graphics |
| Balance | Navy panel with white figures, as on the site's loan calculator | White panel overlapping the purple header, as on the site's homepage banner |
| Main action | Blue | Purple |
| Selected item | Blue icon and label on blue wash | Purple icon and label on light teal |
| Page background | Cool grey | Warm grey |
| Corners | Rounder: 12 and 16px | Crisper: 8 and 12px |
| Icons | Rounded, weight 200 | Outlined, weight 300 |
| Offer image | Cinematic, blue light | Warm daylight, people together |
| Words | Loans, interest | Finance, profit |

### Components

| Component | Variants |
|---|---|
| App header | Mobile, desktop |
| Navigation item | Tab, top; default, selected |
| Search | Collapsed, active, results, no results |
| Balance summary | Visible, hidden, loading, unavailable |
| Quick action | Default, pressed, disabled, edit |
| Attention banner | Info, warning, error |
| Account row | Current, savings, foreign currency |
| Card row | Credit, debit, prepaid; active, locked, payment due |
| Transaction row | Compact, table; money in, money out, pending, declined |
| Wealth summary | Has investments, no investments |
| Offer | Compact, with image |
| Button | Primary, secondary, text; medium, large; all states |
| Section header | With or without an action |
| Amount | Balance, row, small; with currency and sign |

Use lists with dividers inside a section. Only the balance and the offer get their own container, which avoids a page full of cards.

---

## 7. Design token architecture

The live values are in `dashboards/src/design/tokens.json`. The web screens and the Figma plugin both read that file.

### Figma collections

| Collection | Modes | Contents |
|---|---|---|
| **Brand** | **Emirates NBD, Emirates Islamic** | Semantic colours, corner shapes, fonts, logo selector, wording |
| Spacing | One | 4 to 48 |
| Radius | One | Small, medium, large, full. Points to Brand, so corners switch too |
| Typography | One | Font family and weights. Points to Brand, so fonts switch too |

Setting the Brand mode on the outer frame changes everything inside it.

### Main Brand tokens

| Token | Emirates NBD | Emirates Islamic |
|---|---|---|
| `color/brand/primary` | `#072447` | `#461E57` |
| `color/brand/accent` | `#2765FF` | `#64BFB5` |
| `color/background/primary` | `#F0F2F5` | `#F5F3F1` |
| `color/background/secondary` | `#EEF3FF` | `#EFF9F8` |
| `color/text/primary` | `#072447` | `#461E57` |
| `color/text/secondary` | `#455B75` | `#5E516A` |
| `color/text/link` | `#1A54E8` | `#461E57` |
| `color/action/primary` | `#2765FF` | `#461E57` |
| `color/hero/background` | `#F0F2F5` | `#461E57` |
| `color/balance/background` | `#072447` | `#FFFFFF` |
| `shape/medium` (buttons) | 12 | 8 |
| `shape/large` (containers) | 16 | 12 |
| `font/english` | Plus Jakarta Sans | Poppins |
| `font/arabic` | Tajawal | Almarai |
| `label/borrow` | Loans | Finance |

Most values come from the palette above. Assigning them to these roles is proposed.

### Contrast check

| Pair | Emirates NBD | Emirates Islamic |
|---|---|---|
| Primary text on page | 13.84:1 | 11.98:1 |
| Secondary text on page | 6.23:1 | 6.63:1 |
| Link on page | 5.38:1 | 11.98:1 |
| Button text on button | 4.78:1 | 13.26:1 |
| Accent on brand surface | 7.07:1 | 6.10:1 |
| Input border on white (needs 3:1) | 4.04:1 | 5.19:1 |

### Shared tokens (proposed)

- **Spacing:** 4, 8, 12, 16, 24, 32, 40, 48
- **Page margin:** 16 mobile, 64 desktop
- **Minimum touch target:** 44 × 44
- **Elevation:** no shadows. Surfaces are separated by borders and background colour.

### Making the switch work in Figma

- **Logo and artwork:** build a component with a `brand` variant and bind that property to `brand/name`, so it swaps with the mode.
- **Fonts:** bind font family and weight to variables in the text styles.
- **Icons:** Rounded and Outlined are separate icon families, so use the same `brand` variant approach.
- **Right-to-left:** a variable mode cannot mirror a layout. Arabic frames need a right-to-left version of the components.
- **Plan:** confirm your Figma plan allows multiple variable modes.
- **Dark mode:** both current apps offer it. It is outside the four requested screens, but these token names allow it to be added later.

---

## 8. UX hypotheses and design decisions

These are hypotheses. No user research has been done yet.

| # | We believe | Because | Test |
|---|---|---|---|
| 1 | Showing accounts and cards together will speed up balance checks | Today, cards sit behind a filter tab | Time to find a card's amount owed |
| 2 | Available cash is clearer than one combined total | Mixing cash, credit and investments can mislead | Ask people what the headline figure means |
| 3 | A visible search field will be used more than an icon | The app offers over 150 services | Search use, and success finding a service |
| 4 | Four editable quick actions will cover most visits | Needs differ by customer | Share of visits completed from quick actions |
| 5 | An attention section will reduce missed card payments | Due dates are currently not prominent | Late payment rate |
| 6 | One relevant offer after transactions will not harm trust | It never interrupts a task | Offer taps, dismissals and trust rating |
| 7 | Structural brand differences will improve recognition | Today's apps differ mainly by colour | Show screens without logos and ask which bank |

### Key decisions

| Decision | Trade-off |
|---|---|
| Never subtract card debt from the headline balance | Customers wanting net worth go to Wealth |
| Show "amount owed" and "available credit" as separate labels | Slightly longer rows |
| Remove "Get a new product" from the balance area | Less sales exposure in the best position |
| Keep the existing five-tab order | Fewer novel ideas, but no relearning |
| Hide all amounts with one control and remember the choice | One extra tap for people who prefer privacy |
| Show money in with a plus sign and green, money out in normal text | Avoids making everyday spending look like an error |
| Give Emirates Islamic its own wording as well as its own look | Both brands need content review |

### To confirm before final design

1. Emirates Islamic's official guidelines, especially its typeface, teal and icon rules.
2. The current desktop online banking screens. They sit behind a login and were not reviewed.
3. Islamic finance wording, with a Shariah or compliance reviewer.
4. Whether brand fonts are preferred over SF Pro in the iOS app.

---

## Sources

- [Emirates NBD website](https://www.emiratesnbd.com/en)
- [Emirates NBD brand assets](https://www.emiratesnbd.com/en/brand-assets)
- [Emirates Islamic website](https://www.emiratesislamic.ae/en) and [Arabic site](https://www.emiratesislamic.ae/ar)
- [ENBD X on the App Store](https://apps.apple.com/ae/app/id1497518128)
- [EI+ on the App Store](https://apps.apple.com/ae/app/id1499264261)
