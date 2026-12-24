// Builds the enterprise "UAE Banking Design System" in Figma:
// 6 Variable Collections · 16 Bound Text Styles · 4 Effect Styles · Auto Layout Component Sets · 12 Organized Pages.
// ASSETS is prepended above this code by dashboards/figma-plugin/build.mjs.

const BRANDS = ['enbd', 'ei']
const T = ASSETS.tokens
const V = {} // variables by name
const STYLES = {} // text styles by name
const EFFECTS = {} // effect styles by name
const C = {} // components and component sets by name
const fills = new Set() // nodes that fill parent horizontal axis

let brandCollection
let typoCollection
let brandModes = []
let typoModes = []
let loadedArabicFonts = []

/* ---------- Low-level Primitives ---------- */

const rgb = (hex) => ({
  r: parseInt(hex.slice(1, 3), 16) / 255,
  g: parseInt(hex.slice(3, 5), 16) / 255,
  b: parseInt(hex.slice(5, 7), 16) / 255,
})

function paint(token) {
  const base = { type: 'SOLID', color: { r: 0, g: 0, b: 0 } }
  return figma.variables.setBoundVariableForPaint(base, 'color', V['color/' + token])
}

function solidPaint(hex, opacity) {
  return { type: 'SOLID', color: rgb(hex), opacity: opacity === undefined ? 1 : opacity }
}

const alias = (name) => figma.variables.createVariableAlias(V[name])
const fill = (node) => (fills.add(node), node)

function add(parent, kids) {
  for (const kid of kids) {
    parent.appendChild(kid)
    if (fills.has(kid)) kid.layoutSizingHorizontal = 'FILL'
  }
}

function setRadius(node, token) {
  for (const corner of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) {
    node.setBoundVariable(corner, V[token])
  }
}

/** Auto Layout container frame backed by Spacing, Color & Radius tokens. */
function box(name, o, kids) {
  const node = figma.createFrame()
  node.name = name
  node.layoutMode = o.dir === 'H' ? 'HORIZONTAL' : 'VERTICAL'
  node.fills = o.bg ? [paint(o.bg)] : o.hexBg ? [solidPaint(o.hexBg, o.hexOpacity)] : []
  node.clipsContent = Boolean(o.clip)
  node.resize(o.w || 100, o.h || 100)
  const horizontal = o.dir === 'H'
  node.primaryAxisSizingMode = (horizontal ? o.w : o.h) ? 'FIXED' : 'AUTO'
  node.counterAxisSizingMode = (horizontal ? o.h : o.w) ? 'FIXED' : 'AUTO'
  node.primaryAxisAlignItems = o.main || 'MIN'
  node.counterAxisAlignItems = o.cross || 'MIN'
  if (o.gap !== undefined) node.setBoundVariable('itemSpacing', V['spacing/' + o.gap])
  if (o.gapToken) node.setBoundVariable('itemSpacing', V[o.gapToken])
  const sides = ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft']
  ;(o.pad || []).forEach((size, i) => size && node.setBoundVariable(sides[i], V['spacing/' + size]))
  if (o.radius) setRadius(node, o.radius)
  if (o.elev && EFFECTS[o.elev]) node.effectStyleId = EFFECTS[o.elev].id
  if (o.line) {
    node.strokes = [paint(o.line)]
    node.strokeAlign = 'INSIDE'
    if (o.sides) {
      node.strokeTopWeight = o.sides[0]
      node.strokeRightWeight = o.sides[1]
      node.strokeBottomWeight = o.sides[2]
      node.strokeLeftWeight = o.sides[3]
    } else node.strokeWeight = 1
  }
  add(node, kids || [])
  if (o.fill) fill(node)
  return node
}

function text(characters, style, color, name) {
  const node = figma.createText()
  const ref = STYLES[style] || STYLES['body/medium']
  node.fontName = ref.fontName
  node.textStyleId = ref.id
  node.characters = characters
  node.fills = [paint(color)]
  node.name = name || characters
  return node
}

function rawText(characters, size, line, colorHex, weightName) {
  const node = figma.createText()
  const baseStyle = weightName === 'regular' ? STYLES['body/medium'] : STYLES['heading/h1']
  node.fontName = baseStyle.fontName
  node.characters = characters
  node.fontSize = size
  node.lineHeight = { unit: 'PIXELS', value: line }
  node.fills = [solidPaint(colorHex)]
  return node
}

function brandText(token, style, color) {
  const node = text(String(T.brand[token][0]), style, color, token)
  node.setBoundVariable('characters', V[token])
  return node
}

function right(node) {
  node.textAlignHorizontal = 'RIGHT'
  return node
}

function rect(name, w, h, color) {
  const node = figma.createRectangle()
  node.name = name
  node.resize(w, h)
  node.fills = [paint(color)]
  return node
}

function absolute(node, x, y) {
  node.layoutPositioning = 'ABSOLUTE'
  node.x = x
  node.y = y
  return node
}

/* ---------- Component Publishing Helpers ---------- */

let shelf // active page where components are authored
const sectionCursor = { x: 0, y: 0 }

function startSection(title, x) {
  sectionCursor.x = x
  sectionCursor.y = 88
  const banner = box(
    'Section / ' + title,
    { dir: 'H', w: 540, pad: [12, 16, 12, 16], bg: 'brand/primary', radius: 'radius/medium' },
    [text(title, 'heading/h3', 'text/inverse')],
  )
  shelf.appendChild(banner)
  banner.x = x
  banner.y = 0
}

function publish(name, node) {
  node.name = name
  shelf.appendChild(node)
  node.x = sectionCursor.x
  node.y = sectionCursor.y
  sectionCursor.y += node.height + 36
  C[name] = node
  return node
}

function component(name, node, props) {
  const result = figma.createComponentFromNode(node)
  linkProps(result, props)
  return publish(name, result)
}

function linkProps(target, props) {
  for (const layer of props || []) {
    const node = target.findOne((n) => n.type === 'TEXT' && n.name === layer)
    if (!node) continue
    const id = target.addComponentProperty(layer, 'TEXT', node.characters)
    node.componentPropertyReferences = { characters: id }
  }
}

function variants(name, items) {
  const parts = items.map(([label, node]) => {
    const part = node.type === 'COMPONENT' ? node : figma.createComponentFromNode(node)
    part.name = label
    return part
  })
  const set = figma.combineAsVariants(parts, shelf)
  set.layoutMode = 'HORIZONTAL'
  set.layoutWrap = 'WRAP'
  set.itemSpacing = 20
  set.counterAxisSpacing = 20
  set.paddingTop = set.paddingRight = set.paddingBottom = set.paddingLeft = 24
  set.primaryAxisSizingMode = 'AUTO'
  set.counterAxisSizingMode = 'AUTO'
  set.strokes = [paint('border/default')]
  set.strokeWeight = 1
  set.cornerRadius = 12
  return publish(name, set)
}

function linkVariantText(name, layers) {
  const set = C[name]
  for (const layer of layers) {
    const first = set.children[0].findOne((n) => n.type === 'TEXT' && n.name === layer)
    if (!first) continue
    const id = set.addComponentProperty(layer, 'TEXT', first.characters)
    for (const part of set.children) {
      const node = part.findOne((n) => n.type === 'TEXT' && n.name === layer)
      if (node) node.componentPropertyReferences = { characters: id }
    }
  }
}

function use(name, values) {
  const source = C[name]
  const node = source.type === 'COMPONENT_SET' ? source.defaultVariant.createInstance() : source.createInstance()
  const properties = {}
  for (const key of Object.keys(node.componentProperties)) {
    const plain = key.split('#')[0]
    if (values && values[plain] !== undefined) properties[key] = values[plain]
    if (plain === 'Brand') properties[key] = alias('brand/name')
  }
  if (Object.keys(properties).length) node.setProperties(properties)
  return node
}

const useFill = (name, values) => fill(use(name, values))

function tint(instance, color) {
  for (const vector of instance.findAll((n) => n.type === 'VECTOR')) vector.fills = [paint(color)]
  return instance
}

function icon(name, color, size) {
  const node = use('Icons/' + name)
  if (size) node.resize(size, size)
  tint(node, color || 'text/primary')
  node.name = 'Icon'
  return node
}

function withIcon(instance, name, color) {
  const slot = instance.findOne((n) => n.type === 'INSTANCE' && n.name === 'Icon')
  if (!slot) return instance
  slot.swapComponent(C['Icons/' + name].defaultVariant)
  slot.setProperties({ Brand: alias('brand/name') })
  tint(slot, color || 'text/primary')
  if (slot.name !== 'Icon') slot.name = 'Icon'
  return instance
}

const tile = () =>
  box(
    'Icon tile',
    { dir: 'H', w: 40, h: 40, main: 'CENTER', cross: 'CENTER', bg: 'background/secondary', radius: 'radius/medium' },
    [icon('savings')],
  )

/* ---------- 1. All 6 Variable Collections, Text Styles & Effect Styles ---------- */

function buildVariablesAndEffects() {
  // Collection 01 — Brand (2 Modes: Emirates NBD | Emirates Islamic)
  brandCollection = figma.variables.createVariableCollection('01 — Brand')
  brandModes = [brandCollection.modes[0].modeId]
  brandCollection.renameMode(brandModes[0], 'Emirates NBD')
  try {
    brandModes.push(brandCollection.addMode('Emirates Islamic'))
  } catch (error) {
    brandCollection.remove()
    throw new Error('This Figma plan requires a Paid Team/Org workspace for multiple Variable modes.')
  }

  for (const name of Object.keys(T.brand)) {
    const values = T.brand[name]
    const type = name.startsWith('color/') ? 'COLOR' : typeof values[0] === 'number' ? 'FLOAT' : 'STRING'
    const variable = figma.variables.createVariable(name, brandCollection, type)
    values.forEach((value, i) => variable.setValueForMode(brandModes[i], type === 'COLOR' ? rgb(value) : value))
    V[name] = variable
  }

  // Collection 02 — Spacing (4px base grid: 0..64)
  const spacing = figma.variables.createVariableCollection('02 — Spacing')
  spacing.renameMode(spacing.modes[0].modeId, '4px Scale')
  for (const key of Object.keys(T.spacing)) {
    const variable = figma.variables.createVariable('spacing/' + key, spacing, 'FLOAT')
    variable.setValueForMode(spacing.modes[0].modeId, T.spacing[key])
    V['spacing/' + key] = variable
  }

  // Collection 03 — Radius (aliases Brand geometric shapes)
  const radius = figma.variables.createVariableCollection('03 — Radius')
  radius.renameMode(radius.modes[0].modeId, 'Brand Geometry')
  for (const key of Object.keys(T.radius)) {
    const value = T.radius[key]
    const variable = figma.variables.createVariable('radius/' + key, radius, 'FLOAT')
    variable.setValueForMode(radius.modes[0].modeId, typeof value === 'number' ? value : alias(value))
    V['radius/' + key] = variable
  }

  // Collection 04 — Typography (2 Modes: English LTR | Arabic RTL cross-aliasing 01 — Brand)
  typoCollection = figma.variables.createVariableCollection('04 — Typography')
  typoModes = [typoCollection.modes[0].modeId]
  typoCollection.renameMode(typoModes[0], 'English (LTR)')
  typoModes.push(typoCollection.addMode('Arabic (RTL)'))

  const family = figma.variables.createVariable('type/family', typoCollection, 'STRING')
  family.setValueForMode(typoModes[0], alias('font/english'))
  family.setValueForMode(typoModes[1], alias('font/arabic'))
  V['type/family'] = family

  const weights = {
    regular: [400, 400],
    medium: [500, 500],
    heading: [alias('font/weight-heading'), 700],
    display: [alias('font/weight-display'), 700],
  }
  for (const role of Object.keys(weights)) {
    const variable = figma.variables.createVariable('type/weight-' + role, typoCollection, 'FLOAT')
    variable.setValueForMode(typoModes[0], weights[role][0])
    variable.setValueForMode(typoModes[1], weights[role][1])
    V['type/weight-' + role] = variable
  }

  for (const styleName of Object.keys(T.textStyles)) {
    const [size, line] = T.textStyles[styleName]
    const vSize = figma.variables.createVariable('type/size/' + styleName, typoCollection, 'FLOAT')
    const vLine = figma.variables.createVariable('type/line/' + styleName, typoCollection, 'FLOAT')
    vSize.setValueForMode(typoModes[0], size)
    vSize.setValueForMode(typoModes[1], size)
    vLine.setValueForMode(typoModes[0], line)
    vLine.setValueForMode(typoModes[1], line + 4)
    V['type/size/' + styleName] = vSize
    V['type/line/' + styleName] = vLine
  }

  // Collection 05 — Elevation (Tokens + Effect Styles)
  const elevCol = figma.variables.createVariableCollection('05 — Elevation')
  elevCol.renameMode(elevCol.modes[0].modeId, 'Light Theme')
  for (const key of Object.keys(T.elevation)) {
    const spec = T.elevation[key]
    const vBlur = figma.variables.createVariable('elevation/' + key, elevCol, 'FLOAT')
    vBlur.setValueForMode(elevCol.modes[0].modeId, spec.blur)
    V['elevation/' + key] = vBlur

    const eff = figma.createEffectStyle()
    eff.name = 'Elevation/' + key[0].toUpperCase() + key.slice(1)
    eff.effects =
      spec.blur === 0
        ? []
        : [
            {
              type: 'DROP_SHADOW',
              color: { r: 0.04, g: 0.08, b: 0.16, a: spec.opacity },
              offset: { x: 0, y: spec.y },
              radius: spec.blur,
              spread: spec.spread,
              visible: true,
              blendMode: 'NORMAL',
            },
          ]
    EFFECTS[key] = eff
  }

  // Collection 06 — Layout
  const layoutCol = figma.variables.createVariableCollection('06 — Layout')
  layoutCol.renameMode(layoutCol.modes[0].modeId, 'Responsive Specs')
  for (const key of Object.keys(T.layout)) {
    const variable = figma.variables.createVariable(key, layoutCol, 'FLOAT')
    variable.setValueForMode(layoutCol.modes[0].modeId, T.layout[key])
    V['layout/' + key] = variable
  }
}

async function buildTextStyles() {
  const available = await figma.listAvailableFontsAsync()
  const tryFind = (family, wantedList) => {
    for (const wanted of wantedList) {
      const match = available.find(
        (f) => f.fontName.family === family && f.fontName.style.replace(/\s/g, '').toLowerCase() === wanted,
      )
      if (match) return match.fontName
    }
    return null
  }

  const enFonts = {}
  for (const family of T.brand['font/english']) {
    const r = tryFind(family, ['regular'])
    const m = tryFind(family, ['medium', 'regular'])
    const s = tryFind(family, ['semibold', 'bold', 'medium'])
    if (!r) throw new Error('Required English font missing in Figma: ' + family)
    await figma.loadFontAsync(r)
    if (m) await figma.loadFontAsync(m)
    if (s) await figma.loadFontAsync(s)
    if (family === T.brand['font/english'][0]) {
      enFonts.regular = r
      enFonts.medium = m || r
      enFonts.semibold = s || m || r
    }
  }

  for (const family of T.brand['font/arabic']) {
    const ar = tryFind(family, ['regular'])
    const ab = tryFind(family, ['bold', 'medium', 'regular'])
    if (ar) {
      await figma.loadFontAsync(ar)
      if (ab) await figma.loadFontAsync(ab)
      loadedArabicFonts.push(family)
    }
  }

  for (const name of Object.keys(T.textStyles)) {
    const [size, line, role] = T.textStyles[name]
    const style = figma.createTextStyle()
    style.name = name
    style.fontName = enFonts[role === 'regular' || role === 'medium' ? role : 'semibold']
    style.fontSize = size
    style.lineHeight = { unit: 'PIXELS', value: line }
    style.setBoundVariable('fontFamily', V['type/family'])
    style.setBoundVariable('fontWeight', V['type/weight-' + role])
    style.setBoundVariable('fontSize', V['type/size/' + name])
    style.setBoundVariable('lineHeight', V['type/line/' + name])
    STYLES[name] = style
  }
}

/* ---------- 2. Build Component Library Across Categorized Pages ---------- */

function imageRect(name, data, w, h, mode) {
  const node = figma.createRectangle()
  node.name = name
  node.resize(w, h)
  node.fills = [{ type: 'IMAGE', scaleMode: mode, imageHash: figma.createImage(figma.base64Decode(data)).hash }]
  return node
}

function wrap(node, w, h) {
  const frame = figma.createFrame()
  frame.fills = []
  frame.resize(w, h)
  frame.appendChild(node)
  node.x = 0
  node.y = (h - node.height) / 2
  return frame
}

function buildComponentsPage() {
  startSection('01 — Brand & Media Assets', 0)

  const eiLogo = figma.createNodeFromSvg(ASSETS.eiLogo)
  eiLogo.rescale(28 / eiLogo.height)
  variants('Brand/Logo', [
    ['Brand=enbd', wrap(imageRect('Logo', ASSETS.enbdLogo, 131, 36, 'FIT'), 170, 36)],
    ['Brand=ei', wrap(eiLogo, 170, 36)],
  ])

  variants(
    'Offers/Offer Image',
    BRANDS.map((brand, i) => ['Brand=' + brand, wrap(imageRect('Photo', ASSETS.offers[i], 400, 300, 'FILL'), 400, 300)]),
  )
  for (const part of C['Offers/Offer Image'].children) {
    part.children[0].constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' }
  }

  const art = (kind, brand) => {
    const frame = figma.createFrame()
    frame.resize(88, 56)
    frame.clipsContent = true
    frame.cornerRadius = 6
    frame.fills = [paint('card/' + kind)]
    const place = (node, x, y) => {
      frame.appendChild(node)
      node.x = x
      node.y = y
    }
    if (brand === 'enbd') place(imageRect('Brand mark', ASSETS.enbdMark, 16, 22, 'FIT'), 7, 7)
    else {
      place(rect('Bar 1', 34, 10, kind === 'credit' ? 'brand/secondary' : 'brand/primary'), 0, 12)
      place(rect('Bar 2', 40, 10, kind === 'credit' ? 'brand/accent' : 'surface/default'), 14, 22)
    }
    place(text('VISA', 'label/medium', 'card/on-' + kind), 52, 36)
    return ['Brand=' + brand, frame]
  }
  variants('Banking/Card Art Credit', BRANDS.map((b) => art('credit', b)))
  variants('Banking/Card Art Debit', BRANDS.map((b) => art('debit', b)))

  component(
    'Identity/Avatar',
    box(
      '',
      { dir: 'H', w: 40, h: 40, main: 'CENTER', cross: 'CENTER', bg: 'avatar/background', radius: 'shape/avatar' },
      [text('S', 'button', 'avatar/content', 'Initial')],
    ),
    ['Initial'],
  )

  startSection('02 — Actions/Button Matrix (Type × State × Size)', 720)
  const buttons = []
  for (const type of ['Primary', 'Secondary', 'Tertiary', 'Text', 'Destructive']) {
    for (const state of ['Default', 'Hover', 'Pressed', 'Focus', 'Disabled', 'Loading']) {
      const off = state === 'Disabled'
      const focus = state === 'Focus'
      const o = { dir: 'H', h: 44, main: 'CENTER', cross: 'CENTER', pad: [0, 16, 0, 16], radius: 'radius/medium' }
      if (type === 'Primary') o.bg = off ? 'action/disabled' : state === 'Hover' ? 'action/hover' : state === 'Pressed' ? 'brand/primary' : 'action/primary'
      if (type === 'Secondary') Object.assign(o, { bg: state === 'Hover' ? 'action/secondary' : 'surface/default', line: off ? 'action/disabled' : 'border/strong' })
      if (type === 'Tertiary') o.bg = off ? 'action/disabled' : 'action/secondary'
      if (type === 'Destructive') o.bg = off ? 'action/disabled' : 'status/error'
      if (focus) o.line = 'border/focus'
      const color = off
        ? 'text/tertiary'
        : type === 'Primary' || type === 'Destructive'
          ? 'action/on-primary'
          : type === 'Secondary'
            ? 'text/primary'
            : 'text/link'
      const txt = state === 'Loading' ? 'Processing...' : 'Button'
      const btnNode = box('Button', o, [text(txt, 'button', color, 'Label')])
      if (focus) {
        btnNode.strokeWeight = 2
        btnNode.strokeAlign = 'OUTSIDE'
      }
      buttons.push([`Type=${type}, State=${state}`, btnNode])
    }
  }
  variants('Actions/Button', buttons)
  linkVariantText('Actions/Button', ['Label'])

  // Branded Icons set placed in dedicated column on Components page
  startSection('03 — Branded Iconography (33 ENBD Rounded / EI Outlined)', 1700)
  for (const name of Object.keys(ASSETS.icons)) {
    variants(
      'Icons/' + name,
      ASSETS.icons[name].map((svg, i) => {
        const source = figma.createNodeFromSvg(svg)
        source.rescale(24 / source.width)
        const vector = figma.flatten(source.findAll((n) => n.type === 'VECTOR'), source)
        vector.name = 'Shape'
        vector.fills = [paint('text/primary')]
        vector.constraints = { horizontal: 'SCALE', vertical: 'SCALE' }
        return ['Brand=' + BRANDS[i], source]
      }),
    )
  }
}

function buildNavigationPage() {
  startSection('Navigation System & Search', 0)

  const searchDefault = box(
    '',
    { dir: 'H', w: 370, h: 48, gap: 8, cross: 'CENTER', pad: [0, 12, 0, 12], bg: 'hero/field', line: 'hero/field-border', radius: 'radius/medium' },
    [icon('search', 'hero/content'), fill(text('Search accounts, payees, cards', 'body/medium', 'hero/support', 'Placeholder'))],
  )
  const searchFocused = box(
    '',
    { dir: 'H', w: 370, h: 48, gap: 8, cross: 'CENTER', pad: [0, 12, 0, 12], bg: 'hero/field', line: 'border/focus', radius: 'radius/medium' },
    [icon('search', 'hero/content'), fill(text('DEWA electricity', 'body/medium', 'hero/content', 'Placeholder'))],
  )
  variants('Inputs/Search Field', [['State=Default', searchDefault], ['State=Focused', searchFocused]])
  linkVariantText('Inputs/Search Field', ['Placeholder'])

  const bell = (color, unread) => {
    const frame = box('Notifications', { dir: 'H', w: 44, h: 44, main: 'CENTER', cross: 'CENTER' }, [icon('notifications', color)])
    if (unread) {
      const badge = box('Unread', { dir: 'H', w: 18, h: 18, main: 'CENTER', cross: 'CENTER', bg: 'brand/accent', radius: 'radius/full' }, [text('3', 'label/small', 'brand/on-accent')])
      frame.appendChild(badge)
      absolute(badge, 23, 4)
    }
    return frame
  }
  variants('Navigation/Notification Icon', [
    ['Count=Unread, On=Surface', bell('text/primary', true)],
    ['Count=Unread, On=Hero', bell('hero/content', true)],
    ['Count=Unread, On=Header', bell('header/content', true)],
    ['Count=Zero, On=Surface', bell('text/primary', false)],
  ])

  const spacer = () => fill(box('Spacer', { dir: 'H', h: 1 }, []))
  const mobileHeader = box('', { dir: 'V', w: 402, gap: 8, pad: [0, 16, 16, 16] }, [
    box('Top', { dir: 'H', h: 52, gap: 8, cross: 'CENTER', fill: true }, [use('Brand/Logo'), spacer(), use('Navigation/Notification Icon', { Count: 'Unread', On: 'Hero' }), use('Identity/Avatar')]),
    text('Good morning, Shubham', 'heading/h2', 'hero/content', 'Greeting'),
    useFill('Inputs/Search Field'),
  ])
  const desktopSearch = use('Inputs/Search Field', { Placeholder: 'Search accounts, transactions, approvals and beneficiaries' })
  desktopSearch.resize(532, 48)
  const desktopHeader = box('', { dir: 'H', w: 1440, h: 72, gap: 24, cross: 'CENTER', bg: 'header/background' }, [
    use('Brand/Logo'),
    desktopSearch,
    spacer(),
    use('Navigation/Notification Icon', { Count: 'Unread', On: 'Header' }),
    icon('settings', 'header/content'),
    use('Identity/Avatar'),
    text('Shubham', 'button', 'header/content'),
    icon('logout', 'header/content'),
    text('Log out', 'button', 'header/content'),
  ])
  desktopHeader.paddingLeft = desktopHeader.paddingRight = 64
  variants('Navigation/Header', [['Device=Mobile', mobileHeader], ['Device=Desktop', desktopHeader]])

  const nav = box(
    '',
    { dir: 'H', w: 1440, h: 48, gap: 32, bg: 'header/background', line: 'header/border', sides: [0, 0, 1, 0] },
    ['Overview', 'Accounts', 'Cards', 'Transfer & Pay', 'Wealth', 'Services', 'Offers'].map((label, i) =>
      box(label, { dir: 'H', h: 48, cross: 'CENTER', line: i ? undefined : 'header/indicator', sides: [0, 0, 3, 0] }, [
        text(label, i ? 'body/medium' : 'button', 'header/content'),
      ]),
    ),
  )
  nav.paddingLeft = nav.paddingRight = 64
  component('Navigation/Desktop Nav', nav)

  const sidebarExpanded = box(
    '',
    { dir: 'V', w: 256, gap: 4, pad: [16, 12, 16, 12], bg: 'surface/default', line: 'border/default', radius: 'radius/medium' },
    ['Overview', 'Accounts', 'Cards', 'Transfer & Pay', 'Wealth'].map((lbl, i) =>
      box(lbl, { dir: 'H', gap: 12, pad: [8, 12, 8, 12], cross: 'CENTER', bg: i === 0 ? 'surface/selected' : undefined, radius: 'radius/small', fill: true }, [
        icon(i === 0 ? 'home' : i === 1 ? 'account_balance' : i === 2 ? 'credit_card' : i === 3 ? 'swap_horiz' : 'trending_up', i === 0 ? 'text/link' : 'text/secondary', 20),
        text(lbl, i === 0 ? 'button' : 'body/medium', i === 0 ? 'text/link' : 'text/secondary'),
      ]),
    ),
  )
  const sidebarCollapsed = box(
    '',
    { dir: 'V', w: 72, gap: 4, pad: [16, 12, 16, 12], cross: 'CENTER', bg: 'surface/default', line: 'border/default', radius: 'radius/medium' },
    ['home', 'account_balance', 'credit_card', 'swap_horiz', 'trending_up'].map((ic, i) =>
      box(ic, { dir: 'H', w: 44, h: 44, main: 'CENTER', cross: 'CENTER', bg: i === 0 ? 'surface/selected' : undefined, radius: 'radius/small' }, [
        icon(ic, i === 0 ? 'text/link' : 'text/secondary', 20),
      ]),
    ),
  )
  variants('Navigation/Desktop Sidebar', [['State=Expanded', sidebarExpanded], ['State=Collapsed', sidebarCollapsed]])

  const tabs = [['Home', 'home'], ['Wealth', 'bar_chart'], ['Transfer/Pay', 'swap_horiz'], ['Services', 'room_service'], ['Offers', 'sell']]
  const bottomBarVariant = (activeIdx) =>
    box(
      '',
      { dir: 'H', w: 402, h: 84, pad: [8, 8, 0, 8], bg: 'surface/default', line: 'border/default', sides: [1, 0, 0, 0] },
      tabs.map(([label, glyph], i) => {
        const active = i === activeIdx
        const color = active ? 'text/link' : 'text/secondary'
        const pill = { dir: 'H', w: 56, h: 28, main: 'CENTER', cross: 'CENTER', radius: 'radius/medium' }
        if (active) pill.bg = 'background/secondary'
        return box(label, { dir: 'V', h: 48, cross: 'CENTER', gap: 4, fill: true }, [box('Icon area', pill, [icon(glyph, color)]), text(label, 'label/medium', color)])
      }),
    )
  variants('Navigation/Bottom Bar', [
    ['Active=Home', bottomBarVariant(0)],
    ['Active=Wealth', bottomBarVariant(1)],
    ['Active=Transfer', bottomBarVariant(2)],
    ['Active=Services', bottomBarVariant(3)],
    ['Active=Offers', bottomBarVariant(4)],
  ])

  component(
    'Navigation/Breadcrumbs',
    box('', { dir: 'H', gap: 4, pad: [8, 12, 8, 12], cross: 'CENTER', bg: 'background/primary', radius: 'radius/small' }, [
      text('Home', 'body/small', 'text/secondary'),
      icon('chevron_right', 'text/secondary', 16),
      text('Accounts', 'body/small', 'text/secondary'),
      icon('chevron_right', 'text/secondary', 16),
      text('Savings •••• 7315', 'button', 'text/primary'),
    ]),
  )

  component(
    'Navigation/Profile Menu',
    box('', { dir: 'V', w: 260, gap: 8, pad: [12, 12, 12, 12], bg: 'surface/elevated', line: 'border/default', radius: 'radius/medium', elev: 'medium' }, [
      box('Trigger', { dir: 'H', gap: 12, cross: 'CENTER', fill: true }, [
        use('Identity/Avatar'),
        box('Meta', { dir: 'V', fill: true }, [text('Shubham Sah', 'button', 'text/primary'), text('Priority Banking', 'caption', 'text/secondary')]),
      ]),
      text('Profile & Emirates ID', 'body/medium', 'text/primary'),
      text('Security & Biometrics', 'body/medium', 'text/primary'),
      text('Log out', 'button', 'status/error'),
    ]),
  )
}

function buildBankingPage() {
  startSection('Banking Component System', 0)

  const row = (kids, extra) => box('', Object.assign({ dir: 'H', w: 370, gap: 12, cross: 'CENTER', pad: [12, 0, 12, 0], line: 'border/default', sides: [0, 0, 1, 0] }, extra), kids)
  const pair = (title, detail) =>
    box('Text', { dir: 'V', fill: true }, [fill(text(title, 'button', 'text/primary', 'Title')), fill(text(detail, 'caption', 'text/secondary', 'Detail'))])

  const status = [
    ['Completed', 'status/success'],
    ['Pending', 'status/warning'],
    ['Failed', 'status/error'],
    ['Reversed', 'status/info'],
  ]
  variants('Banking/Transaction Status', status.map(([label, color]) => ['Status=' + label, box('', { dir: 'H' }, [text(label, 'caption', color)])]))

  const acctVariant = (type, state, hidden) => {
    const bg = state === 'Selected' ? 'surface/selected' : state === 'Disabled' ? 'surface/disabled' : 'surface/default'
    const line = state === 'Selected' ? 'border/focus' : 'border/default'
    const amountText = hidden ? 'AED ••••••' : type === 'Savings' ? 'AED 25,000.00' : 'AED 20,250.00'
    const title = type === 'Savings' ? 'Savings Account' : 'Current Account'
    const detail = type === 'Savings' ? 'Savings •••• 7315' : 'Current •••• 2048'
    return [
      `Type=${type}, State=${state}, Visibility=${hidden ? 'Hidden' : 'Visible'}`,
      box('', { dir: 'H', w: 370, gap: 12, cross: 'CENTER', pad: [12, 12, 12, 12], bg, line, radius: 'radius/medium' }, [
        tile(),
        pair(title, detail),
        box('Balance', { dir: 'V', cross: 'MAX' }, [text(amountText, 'financial/amount', state === 'Disabled' ? 'text/tertiary' : 'text/primary', 'Amount'), text('Available', 'caption', 'text/secondary')]),
      ]),
    ]
  }
  variants('Banking/Account Card', [
    acctVariant('Savings', 'Default', false),
    acctVariant('Current', 'Default', false),
    acctVariant('Savings', 'Selected', false),
    acctVariant('Current', 'Disabled', false),
    acctVariant('Savings', 'Default', true),
  ])
  linkVariantText('Banking/Account Card', ['Title', 'Detail', 'Amount'])

  // Named specialization wrappers reusing Banking/Account Card
  component('Banking/Savings Account', box('', { dir: 'V' }, [use('Banking/Account Card', { Type: 'Savings', State: 'Default', Visibility: 'Visible' })]))
  component('Banking/Current Account', box('', { dir: 'V' }, [use('Banking/Account Card', { Type: 'Current', State: 'Default', Visibility: 'Visible' })]))

  for (const kind of ['Credit', 'Debit']) {
    const credit = kind === 'Credit'
    const name = credit ? 'Signature Credit / Covered Card' : 'Everyday Debit Card'
    const label = credit ? 'Outstanding · Due 5 Jan · Avail AED 21,519.50' : 'Available · Current Account'
    const amount = credit ? 'AED 3,480.50' : 'AED 20,250.00'
    const number = credit ? '•••• 4821' : '•••• 9067'
    const artwork = () => use('Banking/Card Art ' + kind)
    const mobile = box('', { dir: 'V', w: 370, gap: 8, pad: [12, 0, 12, 0], line: 'border/default', sides: [0, 0, 1, 0] }, [
      box('Card', { dir: 'H', gap: 12, cross: 'CENTER', fill: true }, [artwork(), pair(name, number)]),
      box('Balance', { dir: 'H', gap: 12, cross: 'CENTER', fill: true }, [
        box('Text', { dir: 'V', fill: true }, [text(label, 'caption', 'text/secondary', 'Balance label'), text(amount, 'financial/amount', 'text/primary', 'Amount')]),
        use('Actions/Button', { Type: 'Secondary', State: 'Default', Label: 'Manage' }),
      ]),
    ])
    const desktop = row([artwork(), pair(name, number), box('Balance', { dir: 'V', cross: 'MAX' }, [text(amount, 'financial/amount', 'text/primary', 'Amount'), text(label, 'caption', 'text/secondary', 'Balance label')]), text('Manage', 'button', 'text/link')], { w: 819 })
    variants('Banking/' + kind + ' Card', [['Device=Mobile', mobile], ['Device=Desktop', desktop]])
    linkVariantText('Banking/' + kind + ' Card', ['Title', 'Detail', 'Balance label', 'Amount'])
  }

  const cardStateVariant = (state) => {
    const bg =
      state === 'Selected'
        ? 'surface/selected'
        : state === 'Disabled'
          ? 'surface/disabled'
          : state === 'Frozen'
            ? 'background/tertiary'
            : state === 'Hover'
              ? 'background/primary'
              : 'surface/default'
    const line = state === 'Selected' ? 'border/focus' : state === 'Hover' ? 'border/strong' : 'border/default'
    const badgeColor =
      state === 'Expired'
        ? 'status/error'
        : state === 'Frozen'
          ? 'status/info'
          : state === 'Disabled'
            ? 'text/tertiary'
            : 'text/link'
    const node = box('', { dir: 'H', w: 420, gap: 12, cross: 'CENTER', pad: [12, 12, 12, 12], bg, line, radius: 'radius/medium', elev: state === 'Hover' ? 'small' : undefined }, [
      use('Banking/Card Art Credit'),
      box('Meta', { dir: 'V', gap: 4, fill: true }, [
        text('Credit / Covered Card', 'button', state === 'Disabled' ? 'text/tertiary' : 'text/primary'),
        text('Status: ' + state + ' · •••• 4821', 'label/medium', badgeColor),
      ]),
      use('Actions/Button', { Type: state === 'Expired' ? 'Destructive' : state === 'Selected' ? 'Primary' : 'Secondary', State: state === 'Disabled' ? 'Disabled' : 'Default', Label: state === 'Frozen' ? 'Unfreeze' : state === 'Expired' ? 'Replace' : 'Manage' }),
    ])
    if (state === 'Selected') node.strokeWeight = 2
    return ['State=' + state, node]
  }
  variants('Banking/Card States', ['Default', 'Selected', 'Hover', 'Disabled', 'Frozen', 'Expired'].map(cardStateVariant))

  component(
    'Banking/Card Payment Summary',
    box('', { dir: 'V', w: 370, gap: 12, pad: [16, 16, 16, 16], bg: 'background/tertiary', line: 'border/subtle', radius: 'radius/medium' }, [
      box('Head', { dir: 'H', fill: true }, [fill(text('Card Payment Summary', 'heading/h4', 'text/primary')), text('Due 5 Jan', 'label/medium', 'status/warning')]),
      box('Row', { dir: 'H', gap: 24, fill: true }, [
        box('Min', { dir: 'V', fill: true }, [text('Minimum due', 'caption', 'text/secondary'), text('AED 175.00', 'financial/amount', 'text/primary')]),
        box('Stmt', { dir: 'V', fill: true }, [text('Statement due', 'caption', 'text/secondary'), text('AED 3,480.50', 'financial/amount', 'text/primary')]),
      ]),
      use('Actions/Button', { Type: 'Primary', State: 'Default', Label: 'Pay statement' }),
    ]),
  )

  const flow = (type, color) => [
    'Type=' + type,
    row([tile(), pair('Merchant', 'Description'), box('Amount group', { dir: 'V', cross: 'MAX' }, [text('AED 0.00', 'button', color, 'Amount'), box('Date and status', { dir: 'H', gap: 4 }, [text('Today ·', 'caption', 'text/secondary', 'Date'), use('Banking/Transaction Status')])])]),
  ]
  variants('Banking/Transaction Row', [flow('Debit', 'text/primary'), flow('Credit', 'status/success')])
  linkVariantText('Banking/Transaction Row', ['Title', 'Detail', 'Amount', 'Date'])

  const tableRow = (type, color) => {
    const cell = (value, width) => {
      const node = text(value, 'body/medium', 'text/secondary', value)
      node.textAutoResize = 'HEIGHT'
      node.resize(width, 20)
      return node
    }
    const statusCell = box('Status cell', { dir: 'H', w: 110 }, [use('Banking/Transaction Status')])
    const merchant = box('Merchant cell', { dir: 'H', w: 223, gap: 12, cross: 'CENTER' }, [icon('shopping_cart'), text('Merchant', 'button', 'text/primary', 'Title')])
    return ['Type=' + type, row([merchant, cell('Description', 188), cell('Category', 80), cell('Date', 58), statusCell, right(fill(text('AED 0.00', 'button', color, 'Amount')))], { w: 819, h: 52, pad: [] })]
  }
  variants('Banking/Transaction Table Row', [tableRow('Debit', 'text/primary'), tableRow('Credit', 'status/success')])
  linkVariantText('Banking/Transaction Table Row', ['Title', 'Description', 'Category', 'Date', 'Amount'])

  component(
    'Banking/Transaction Table',
    box('', { dir: 'V', w: 819, gap: 4, pad: [16, 24, 16, 24], bg: 'surface/default', line: 'border/default', radius: 'radius/large' }, [
      useFill('Banking/Transaction Table Row', { Title: 'Carrefour', Description: 'Credit card purchase', Category: 'Groceries', Date: 'Today', Amount: '−AED 186.45', Type: 'Debit' }),
      useFill('Banking/Transaction Table Row', { Title: 'Meridian Trading', Description: 'Monthly salary', Category: 'Income', Date: '23 Dec', Amount: '+AED 18,500.00', Type: 'Credit' }),
    ]),
  )

  component(
    'Banking/Beneficiary Item',
    row([tile(), pair('Sara Ahmed', 'Emirates NBD · AE81 0260 •••• 4102'), text('Transfer', 'button', 'text/link')]),
    ['Title', 'Detail'],
  )

  const balance = (device, visible, loading) => {
    const mobile = device === 'Mobile'
    if (loading) {
      return [
        'Device=' + device + ', State=Loading',
        box('', { dir: 'V', w: mobile ? 370 : 867, gap: 12, pad: [24, 24, 24, 24], bg: 'balance/background', line: 'balance/border', radius: 'radius/large' }, [
          box('Skel 1', { dir: 'H', w: 140, h: 16, bg: 'border/subtle', radius: 'radius/small' }, []),
          box('Skel 2', { dir: 'H', w: 240, h: 36, bg: 'border/default', radius: 'radius/small' }, []),
        ]),
      ]
    }
    const value = (amount) => (visible ? amount : 'AED ••••••')
    const main = box('Total', { dir: 'V', gap: 8, fill: true }, [
      box('Label', { dir: 'H', fill: true, cross: 'CENTER', gap: 8 }, [mobile ? fill(text('Total available balance', 'body/medium', 'balance/support')) : text('Total available balance', 'body/medium', 'balance/support'), icon(visible ? 'visibility' : 'visibility_off', 'balance/support')]),
      text(value('AED 45,250.00'), 'display/large', 'balance/content', 'Total amount'),
      box('Action', { dir: 'H', cross: 'CENTER' }, [text(mobile ? 'View details' : 'View all accounts', 'button', 'balance/action'), icon('chevron_right', 'balance/action', 20)]),
    ])
    const line = (name, amount, border) => box(name, { dir: 'H', fill: true, pad: [12, 0, 12, 0], line: 'balance/divider', sides: [0, 0, border, 0] }, [fill(text(name, 'body/medium', 'balance/support')), text(value(amount), 'button', 'balance/content')])
    const kids = mobile ? [main] : [main, box('Account summary', { dir: 'V', fill: true, pad: [0, 0, 0, 24], line: 'balance/divider', sides: [0, 0, 0, 1] }, [line('Card payment due (5 Jan)', 'AED 3,480.50', 1), line('Available card credit', 'AED 21,519.50', 0)])]
    const panel = box('', { dir: 'H', w: mobile ? 370 : 867, cross: 'CENTER', pad: mobile ? [16, 16, 16, 16] : [24, 24, 24, 24], bg: 'balance/background', line: 'balance/border', radius: 'radius/large', elev: 'medium' }, kids)
    return ['Device=' + device + ', State=' + (visible ? 'Visible' : 'Hidden'), panel]
  }
  variants('Banking/Balance Overview', [
    balance('Mobile', true, false),
    balance('Mobile', false, false),
    balance('Mobile', true, true),
    balance('Desktop', true, false),
    balance('Desktop', false, false),
  ])
}

function buildDashboardComponentsPage() {
  startSection('Dashboard Pattern Components & States', 0)

  const link = box('Action', { dir: 'H', cross: 'CENTER', h: 44 }, [text('View all', 'button', 'text/link', 'Action label'), icon('chevron_right', 'text/link', 20)])
  component('Layout/Section Header', box('', { dir: 'H', w: 370, h: 44, cross: 'CENTER' }, [fill(text('Title', 'heading/h3', 'text/primary', 'Title')), link]), ['Title', 'Action label'])
  const showId = C['Layout/Section Header'].addComponentProperty('Show action', 'BOOLEAN', true)
  C['Layout/Section Header'].findOne((n) => n.name === 'Action').componentPropertyReferences = { visible: showId }

  const qaDefault = box('', { dir: 'V', w: 88, h: 84, gap: 8, main: 'CENTER', cross: 'CENTER', bg: 'surface/default', radius: 'shape/quick-item' }, [icon('swap_horiz'), text('Transfer', 'label/medium', 'text/primary', 'Label')])
  const qaUrgent = box('', { dir: 'V', w: 88, h: 84, gap: 4, main: 'CENTER', cross: 'CENTER', bg: 'surface/default', radius: 'shape/quick-item' }, [box('Due pill', { dir: 'H', pad: [4, 8, 4, 8], bg: 'background/secondary', radius: 'radius/full' }, [text('Due 5 Jan', 'label/small', 'status/warning')]), icon('event', 'status/warning'), text('Pay card due', 'label/medium', 'text/link', 'Label')])
  variants('Actions/Quick Action', [['Priority=Default', qaDefault], ['Priority=Urgent', qaUrgent]])
  linkVariantText('Actions/Quick Action', ['Label'])

  const offer = (device) => {
    const mobile = device === 'Mobile'
    const photo = use('Offers/Offer Image')
    photo.resize(mobile ? 370 : 128, mobile ? 148 : 128)
    if (mobile) fill(photo)
    const copy = box('Text', { dir: 'V', gap: 4, pad: [12, 16, 16, 16], fill: true }, [
      fill(text('Travel', 'body/small', 'text/inverse', 'Tag')),
      fill(text('10% cashback on winter travel', 'heading/h3', 'text/inverse', 'Title')),
      fill(text('With your card, until 31 January', 'body/small', 'text/inverse', 'Detail')),
    ])
    return ['Device=' + device, box('', { dir: mobile ? 'V' : 'H', w: mobile ? 370 : 421, cross: mobile ? 'MIN' : 'CENTER', bg: 'brand/primary', radius: 'radius/large', clip: true }, [photo, copy])]
  }
  variants('Offers/Offer Card', [offer('Mobile'), offer('Desktop')])
  linkVariantText('Offers/Offer Card', ['Tag', 'Title', 'Detail'])

  const row = (kids) => box('', { dir: 'H', w: 370, gap: 12, cross: 'CENTER', pad: [12, 0, 12, 0], line: 'border/default', sides: [0, 0, 1, 0] }, kids)
  const pair = (title, detail) => box('Text', { dir: 'V', fill: true }, [fill(text(title, 'button', 'text/primary', 'Title')), fill(text(detail, 'caption', 'text/secondary', 'Detail'))])

  component('Navigation/Link Row', row([tile(), pair('Title', 'Detail'), icon('chevron_right', 'text/primary', 20)]), ['Title', 'Detail'])
  C['Navigation/Link Row'].children[2].name = 'Arrow'

  for (const [name, title, detail] of [['Navigation/Wealth Link', 'label/invest', 'label/invest-detail'], ['Navigation/Borrowing Link', 'label/borrow', 'label/borrow-detail']]) {
    const arrow = icon('chevron_right', 'text/primary', 20)
    arrow.name = 'Arrow'
    component(name, row([tile(), box('Text', { dir: 'V', fill: true }, [fill(brandText(title, 'button', 'text/primary')), fill(brandText(detail, 'caption', 'text/secondary'))]), arrow]))
    withIcon(C[name], name === 'Navigation/Wealth Link' ? 'trending_up' : 'real_estate_agent')
  }

  component(
    'Dashboard/Wealth Summary',
    box('', { dir: 'V', w: 421, gap: 4, pad: [12, 16, 12, 16], bg: 'surface/default', line: 'border/default', radius: 'radius/large' }, [
      useFill('Layout/Section Header', { Title: 'Wealth and services', 'Show action': false }),
      useFill('Navigation/Wealth Link'),
      useFill('Navigation/Borrowing Link'),
    ]),
  )

  const notifVariant = (statusName) => {
    const bg = statusName === 'Unread' ? 'surface/selected' : statusName === 'Dismissed' ? 'surface/disabled' : 'surface/default'
    const line = statusName === 'Important' ? 'status/warning' : 'border/default'
    const iconColor = statusName === 'Important' ? 'status/warning' : statusName === 'Dismissed' ? 'text/tertiary' : 'text/primary'
    const sides = statusName === 'Important' ? [0, 0, 1, 4] : [0, 0, 1, 0]
    return [
      'Status=' + statusName,
      box('', { dir: 'H', w: 370, gap: 12, cross: 'CENTER', pad: [12, 8, 12, 8], bg, line, sides }, [
        icon('event', iconColor),
        pair('Title', 'Detail'),
        text(statusName === 'Dismissed' ? 'Undo' : 'Action', statusName === 'Dismissed' ? 'caption' : 'button', statusName === 'Dismissed' ? 'text/tertiary' : 'text/link', 'Action label'),
      ]),
    ]
  }
  variants('Feedback/Notification', ['Read', 'Unread', 'Important', 'Dismissed'].map(notifVariant))
  linkVariantText('Feedback/Notification', ['Title', 'Detail', 'Action label'])

  component('Dashboard/Message Item', box('', { dir: 'V' }, [use('Feedback/Notification', { Title: 'December statement is ready', Detail: 'Current Account •••• 2048', 'Action label': 'View', Status: 'Read' })]))

  component(
    'Dashboard/Empty State',
    box('', { dir: 'V', w: 370, gap: 8, pad: [24, 24, 24, 24], cross: 'CENTER', bg: 'background/primary', line: 'border/default', radius: 'radius/medium' }, [
      icon('search', 'text/secondary', 24),
      text('No matching transactions', 'heading/h4', 'text/primary'),
      text('Try clearing filters or widening the date range.', 'caption', 'text/secondary'),
      use('Actions/Button', { Type: 'Secondary', State: 'Default', Label: 'Reset filters' }),
    ]),
  )
  component(
    'Dashboard/Error State',
    box('', { dir: 'V', w: 370, gap: 8, pad: [24, 24, 24, 24], cross: 'CENTER', bg: 'background/primary', line: 'status/error', radius: 'radius/medium' }, [
      icon('bolt', 'status/error', 24),
      text('Unable to refresh card limits', 'heading/h4', 'status/error'),
      text('The gateway timed out. Balances remain safe.', 'caption', 'text/secondary'),
      use('Actions/Button', { Type: 'Primary', State: 'Default', Label: 'Retry connection' }),
    ]),
  )
  component(
    'Dashboard/Loading State',
    box('', { dir: 'V', w: 370, gap: 8, pad: [24, 24, 24, 24], bg: 'surface/default', line: 'border/default', radius: 'radius/medium' }, [
      box('Skel 1', { dir: 'H', w: 180, h: 14, hexBg: '#CBD5E1', radius: 'radius/small' }, []),
      box('Skel 2', { dir: 'H', w: 320, h: 18, hexBg: '#E2E8F0', radius: 'radius/small' }, []),
      box('Skel 3', { dir: 'H', w: 260, h: 14, hexBg: '#E2E8F0', radius: 'radius/small' }, []),
    ]),
  )
}

function buildFormsAndFeedbackPage() {
  startSection('Forms & Interactive Feedback Components', 0)

  const inputVariant = (state) => {
    const border =
      state === 'Focus'
        ? 'border/focus'
        : state === 'Error'
          ? 'status/error'
          : state === 'Success'
            ? 'status/success'
            : state === 'Disabled'
              ? 'border/default'
              : 'border/strong'
    const bg = state === 'Disabled' ? 'surface/disabled' : 'surface/default'
    const valueMap = {
      Empty: 'AE00 0000 0000 0000 0000 000',
      Filled: 'AE81 0260 0010 2048 4102',
      Focus: 'AE81 0260 0010|',
      Error: 'AE81 0260 99',
      Disabled: 'AE81 0260 0010 2048 4102',
      Success: 'AE81 0260 0010 2048 4102 ✓',
    }
    const helperMap = {
      Empty: ['Enter 23-character UAE IBAN.', 'text/secondary'],
      Filled: ['23 characters entered.', 'text/secondary'],
      Focus: ['Focus ring active (border/focus).', 'text/link'],
      Error: ['UAE IBAN must be 23 characters.', 'status/error'],
      Disabled: ['Locked for verified standing order.', 'text/tertiary'],
      Success: ['Verified via CBUAE directory.', 'status/success'],
    }
    const field = box('Field', { dir: 'H', h: 44, pad: [0, 12, 0, 12], cross: 'CENTER', bg, line: border, radius: 'radius/small', fill: true }, [
      fill(text(valueMap[state], 'body/medium', state === 'Empty' || state === 'Disabled' ? 'text/tertiary' : 'text/primary')),
    ])
    if (state === 'Focus') field.strokeWeight = 2
    return [
      'State=' + state,
      box('', { dir: 'V', w: 340, gap: 4 }, [
        text('Beneficiary IBAN', 'label/large', 'text/primary'),
        field,
        text(helperMap[state][0], 'caption', helperMap[state][1]),
      ]),
    ]
  }
  variants('Forms/Text Input', ['Empty', 'Filled', 'Focus', 'Error', 'Disabled', 'Success'].map(inputVariant))
  component('Forms/Search Input', box('', { dir: 'V' }, [use('Inputs/Search Field')]))
  component(
    'Forms/Dropdown',
    box('', { dir: 'V', w: 340, gap: 4 }, [
      text('Transfer purpose', 'label/large', 'text/primary'),
      box('Select', { dir: 'H', h: 44, pad: [0, 12, 0, 12], cross: 'CENTER', bg: 'surface/default', line: 'border/strong', radius: 'radius/small', fill: true }, [
        fill(text('Family support', 'body/medium', 'text/primary')),
        icon('chevron_right', 'text/secondary', 18),
      ]),
    ]),
  )
  variants('Forms/Checkbox', [
    ['Checked=False', box('', { dir: 'H', gap: 8, cross: 'CENTER' }, [box('Box', { dir: 'H', w: 18, h: 18, bg: 'surface/default', line: 'border/strong', radius: 'radius/small' }, []), text('Verify payee IBAN', 'body/medium', 'text/primary')])],
    ['Checked=True', box('', { dir: 'H', gap: 8, cross: 'CENTER' }, [box('Box', { dir: 'H', w: 18, h: 18, main: 'CENTER', cross: 'CENTER', bg: 'action/primary', radius: 'radius/small' }, [text('✓', 'label/small', 'action/on-primary')]), text('Verify payee IBAN', 'body/medium', 'text/primary')])],
  ])
  variants('Forms/Radio Button', [
    ['Selected=False', box('', { dir: 'H', gap: 8, cross: 'CENTER' }, [box('Dot', { dir: 'H', w: 18, h: 18, bg: 'surface/default', line: 'border/strong', radius: 'radius/full' }, []), text('Standard Transfer', 'body/medium', 'text/primary')])],
    ['Selected=True', box('', { dir: 'H', gap: 8, cross: 'CENTER' }, [box('Dot', { dir: 'H', w: 18, h: 18, main: 'CENTER', cross: 'CENTER', bg: 'surface/default', line: 'action/primary', radius: 'radius/full' }, [box('Core', { dir: 'H', w: 10, h: 10, bg: 'action/primary', radius: 'radius/full' }, [])]), text('Instant Aani Transfer', 'body/medium', 'text/primary')])],
  ])
  variants('Forms/Toggle', [
    ['Checked=False', box('', { dir: 'H', w: 46, h: 26, pad: [4, 4, 4, 4], cross: 'CENTER', bg: 'border/default', radius: 'radius/full' }, [box('Knob', { dir: 'H', w: 18, h: 18, bg: 'surface/default', radius: 'radius/full' }, [])])],
    ['Checked=True', box('', { dir: 'H', w: 46, h: 26, pad: [4, 4, 4, 4], main: 'MAX', cross: 'CENTER', bg: 'action/primary', radius: 'radius/full' }, [box('Knob', { dir: 'H', w: 18, h: 18, bg: 'surface/default', radius: 'radius/full' }, [])])],
  ])
  component(
    'Forms/Date Picker',
    box('', { dir: 'V', w: 340, gap: 4 }, [
      text('Execution date', 'label/large', 'text/primary'),
      box('Picker', { dir: 'H', h: 44, pad: [0, 12, 0, 12], cross: 'CENTER', bg: 'surface/default', line: 'border/strong', radius: 'radius/small', fill: true }, [
        fill(text('28 Dec 2026', 'body/medium', 'text/primary')),
        icon('event', 'text/secondary', 18),
      ]),
    ]),
  )

  startSection('Alerts, Toast, Modal & Bottom Sheet', 620)
  const alertColors = [['Success', 'status/success', 'Transfer completed'], ['Warning', 'status/warning', 'Emirates ID expiring'], ['Error', 'status/error', 'Transaction declined'], ['Info', 'status/info', 'Scheduled UAEFTS maintenance']]
  variants('Feedback/Alert', alertColors.map(([sev, token, title]) => [
    'Severity=' + sev,
    box('', { dir: 'H', w: 420, gap: 12, pad: [12, 16, 12, 16], bg: 'background/primary', radius: 'radius/small' }, [
      box('Copy', { dir: 'V', gap: 4, fill: true }, [text(title, 'label/large', token), text('Status feedback aligned to semantic token.', 'caption', 'text/secondary')]),
    ]),
  ]))
  component('Feedback/Toast Notification', box('', { dir: 'H', gap: 8, pad: [8, 16, 8, 16], bg: 'brand/primary', radius: 'radius/full', elev: 'medium' }, [text('Beneficiary preferences saved', 'label/large', 'text/inverse')]))
  component(
    'Feedback/Modal',
    box('', { dir: 'V', w: 440, gap: 16, pad: [24, 24, 24, 24], bg: 'surface/elevated', line: 'border/default', radius: 'radius/large', elev: 'large' }, [
      text('Confirm Standing Order', 'heading/h3', 'text/primary'),
      text('Monthly transfer of AED 8,500.00 to Al Noor Properties starts 1 Jan 2027.', 'body/medium', 'text/secondary'),
      box('Actions', { dir: 'H', gap: 8, main: 'MAX', fill: true }, [use('Actions/Button', { Type: 'Secondary', Label: 'Cancel' }), use('Actions/Button', { Type: 'Primary', Label: 'Confirm' })]),
    ]),
  )
  component(
    'Feedback/Bottom Sheet',
    box('', { dir: 'V', w: 402, gap: 12, pad: [16, 16, 24, 16], bg: 'surface/elevated', line: 'border/default', radius: 'radius/large', elev: 'large' }, [
      text('Freeze Card Temporarily', 'heading/h3', 'text/primary'),
      text('Blocks new POS and online purchases while allowing active autopay.', 'body/small', 'text/secondary'),
      use('Actions/Button', { Type: 'Destructive', Label: 'Freeze Card' }),
    ]),
  )
}

/* ---------- 3. Screen Templates & Responsive Flows (Page 11) ---------- */

const TRANSACTIONS = [
  ['Carrefour', 'Credit card purchase', 'Groceries', 'Today', '−AED 186.45', 'Pending', 'shopping_cart'],
  ['Meridian Trading LLC', 'Monthly salary', 'Income', '23 Dec', '+AED 18,500.00', 'Completed', 'work'],
  ['DEWA', 'Electricity and water bill', 'Utilities', '22 Dec', '−AED 642.30', 'Completed', 'bolt'],
  ['Sara Ahmed', 'Local transfer', 'Transfer', '21 Dec', '−AED 1,500.00', 'Completed', 'person'],
  ['Careem', 'Debit card purchase', 'Transport', '20 Dec', '−AED 38.50', 'Completed', 'local_taxi'],
  ['Noon', 'Credit card purchase', 'Shopping', '19 Dec', '−AED 249.00', 'Failed', 'shopping_bag'],
]
const MESSAGES = [
  ['Card payment due 5 January', 'AED 3,480.50 on card •••• 4821', 'Pay now', 'event', 'Urgent'],
  ['Emirates ID expires in 30 days', 'Update it to keep full access', 'Update', 'description', 'Default'],
  ['December statement is ready', 'Current Account •••• 2048', 'View', 'mail', 'Default'],
]

const header = (title, action) => useFill('Layout/Section Header', { Title: title, 'Show action': action !== false })
const accountRows = () => [
  withIcon(useFill('Banking/Account Card', { Title: 'Savings Account', Detail: 'Savings •••• 7315', Amount: 'AED 25,000.00' }), 'savings'),
  withIcon(useFill('Banking/Account Card', { Title: 'Current Account', Detail: 'Current •••• 2048', Amount: 'AED 20,250.00' }), 'account_balance'),
]
const cardRows = (device) => [useFill('Banking/Credit Card', { Device: device }), useFill('Banking/Debit Card', { Device: device })]
const notices = (count) =>
  MESSAGES.slice(0, count).map(([Title, Detail, action, glyph, priority]) =>
    withIcon(useFill('Feedback/Notification', { Title, Detail, 'Action label': action, Status: priority === 'Urgent' ? 'Important' : 'Unread' }), glyph, priority === 'Urgent' ? 'status/warning' : 'text/primary'),
  )
const linkRow = (Title, Detail, glyph) => withIcon(useFill('Navigation/Link Row', { Title, Detail }), glyph)
const offerBlock = (device) => [
  header('Offers for you'),
  useFill('Offers/Offer Card', { Device: device }),
  linkRow('Buy one, get one free dining', 'At 40 restaurants across the UAE', 'restaurant'),
  linkRow('5% cashback on groceries', 'Every weekend in January', 'redeem'),
]
const wealthBlock = () => [
  header('Wealth and services', false),
  useFill('Navigation/Wealth Link'),
  useFill('Navigation/Borrowing Link'),
  linkRow('Foreign exchange', 'Live rates and transfers abroad', 'currency_exchange'),
  linkRow('Statements and letters', 'Request, track and download', 'description'),
]

function transactionRows(name, limit, mobile) {
  return TRANSACTIONS.slice(0, limit).map(([Title, detail, Category, date, Amount, status, glyph]) => {
    const node = useFill(name, { Title, Detail: detail, Description: detail, Category, Date: mobile ? date + ' ·' : date, Amount, Type: Amount[0] === '+' ? 'Credit' : 'Debit' })
    const badge = node.findOne((n) => n.type === 'INSTANCE' && n.name === 'Banking/Transaction Status')
    if (badge) badge.setProperties({ Status: status })
    return withIcon(node, glyph)
  })
}

const quickRow = (items) =>
  box(
    'Quick actions',
    { dir: 'H', gapToken: 'layout/quick-gap', bg: 'quick/divider', radius: 'radius/large', clip: true, fill: true },
    items.map(([Label, glyph, urgent]) => withIcon(useFill('Actions/Quick Action', { Label, Priority: urgent ? 'Urgent' : 'Default' }), glyph, urgent ? 'status/warning' : 'text/primary')),
  )

function makeMobileContent(amountsVisible) {
  const block = (name, bg, kids) => box(name, { dir: 'V', pad: [8, 16, 8, 16], bg, fill: true }, kids)
  const statusBar = box('Status bar', { dir: 'H', w: 402, h: 62, cross: 'CENTER', fill: true }, [fill(text('9:41', 'heading/h3', 'hero/content')), text('5G  100%', 'button', 'hero/content')])
  statusBar.paddingLeft = 50
  statusBar.paddingRight = 30
  const summary = box('Summary', { dir: 'V', gap: 12, pad: [0, 16, 16, 16], fill: true }, [
    useFill('Banking/Balance Overview', { Device: 'Mobile', State: amountsVisible ? 'Visible' : 'Hidden' }),
    quickRow([['Pay card due', 'event', true], ['Transfer', 'swap_horiz', false], ['Pay bills', 'receipt_long', false], ['Cards', 'credit_card', false]]),
  ])
  const top = box('Top', { dir: 'V', fill: true }, [statusBar, useFill('Navigation/Header', { Device: 'Mobile' }), summary])
  const band = rect('Brand band', 402, 290, 'hero/background')
  top.insertChild(0, band)
  absolute(band, 0, 0)

  return box('Dashboard', { dir: 'V', w: 402, bg: 'background/primary' }, [
    top,
    block('Needs attention', 'surface/default', notices(2)),
    block('Accounts', 'surface/default', [header('Accounts')].concat(accountRows())),
    block('Cards', 'surface/default', [header('Cards')].concat(cardRows('Mobile'))),
    block('Recent transactions', 'surface/default', [header('Recent transactions')].concat(transactionRows('Banking/Transaction Row', 6, true))),
    block('Offers', undefined, offerBlock('Mobile')),
    block('Wealth and services', undefined, wealthBlock()),
    useFill('Navigation/Bottom Bar', { Active: 'Home' }),
  ])
}

function buildTemplatesOnResponsivePage() {
  startSection('Master Responsive Templates (Mobile 402 · Tablet 834 · Desktop 1440)', 0)
  const mobileDash = makeMobileContent(true)
  mobileDash.layoutGrids = [{ pattern: 'COLUMNS', alignment: 'STRETCH', count: 4, gutterSize: 16, offset: 16, visible: true, color: { r: 0.15, g: 0.4, b: 1, a: 0.08 } }]
  component('Templates/Dashboard Mobile', mobileDash)

  const panel = (name, dir, kids) => box(name, { dir, gap: dir === 'H' ? 32 : undefined, pad: [8, 24, 8, 24], bg: 'surface/default', line: 'border/default', radius: 'radius/large', fill: true }, kids)
  const greeting = box('Greeting', { dir: 'H', w: 1312, h: 72, cross: 'CENTER' }, [fill(text('Good morning, Shubham', 'heading/h1', 'hero/content')), text('Thursday, 24 December 2026', 'body/medium', 'hero/support')])
  const main = box('Main column', { dir: 'V', w: 867, gap: 16 }, [
    useFill('Banking/Balance Overview', { Device: 'Desktop', State: 'Visible' }),
    quickRow([['Pay card due', 'event', true], ['Transfer money', 'swap_horiz', false], ['Pay bills', 'receipt_long', false], ['Manage cards', 'credit_card', false], ['Add payee', 'person_add', false]]),
    panel('Accounts', 'V', [header('Accounts')].concat(accountRows())),
    panel('Cards', 'V', [header('Cards')].concat(cardRows('Desktop'))),
    panel('Recent transactions', 'V', [header('Recent transactions')].concat(transactionRows('Banking/Transaction Table Row', 6, false))),
  ])
  const side = box('Side column', { dir: 'V', w: 421, gap: 16 }, [
    panel('Messages and alerts', 'V', [header('Messages and alerts')].concat(notices(3))),
    box('Wealth and services', { dir: 'V', fill: true }, wealthBlock()),
    box('Offers', { dir: 'V', fill: true }, offerBlock('Desktop')),
  ])
  const body = box('Body', { dir: 'V', w: 1440, pad: [0, 0, 48, 0] }, [greeting, box('Columns', { dir: 'H', gap: 24 }, [main, side])])
  body.paddingLeft = body.paddingRight = 64
  const band = rect('Brand band', 1440, 108, 'hero/background')
  body.insertChild(0, band)
  absolute(band, 0, 0)
  const page = box('Dashboard', { dir: 'V', w: 1440, bg: 'background/primary' }, [use('Navigation/Header', { Device: 'Desktop' }), use('Navigation/Desktop Nav'), body])
  page.minHeight = 1024
  page.layoutGrids = [{ pattern: 'COLUMNS', alignment: 'STRETCH', count: 12, gutterSize: 24, offset: 64, visible: true, color: { r: 0.15, g: 0.4, b: 1, a: 0.08 } }]
  component('Templates/Dashboard Desktop', page)

  // Tablet Responsive Master Template (834 × 1194 · 8-col grid · 32px margin · 24px gutter)
  const tabHeader = useFill('Navigation/Header', { Device: 'Desktop' })
  tabHeader.resize(834, 72)
  const tabNav = useFill('Navigation/Desktop Nav')
  tabNav.resize(834, 48)
  const tabGreet = box('Greeting', { dir: 'H', w: 770, h: 64, cross: 'CENTER', fill: true }, [
    fill(text('Good morning, Shubham', 'heading/h1', 'hero/content')),
    text('Thursday, 24 December 2026', 'body/medium', 'hero/support'),
  ])
  const tabMain = box('Tablet Main (8 cols)', { dir: 'V', w: 770, gap: 16, fill: true }, [
    useFill('Banking/Balance Overview', { Device: 'Desktop', State: 'Visible' }),
    quickRow([['Pay card due', 'event', true], ['Transfer', 'swap_horiz', false], ['Pay bills', 'receipt_long', false], ['Cards', 'credit_card', false], ['Add payee', 'person_add', false]]),
    panel('Accounts', 'V', [header('Accounts')].concat(accountRows())),
    panel('Cards', 'V', [header('Cards')].concat(cardRows('Desktop'))),
  ])
  const tabAsideRow = box('Tablet Aside (2 cols)', { dir: 'H', w: 770, gap: 24, fill: true }, [
    box('Wealth', { dir: 'V', w: 373, fill: true }, wealthBlock()),
    box('Offers', { dir: 'V', w: 373, fill: true }, offerBlock('Desktop')),
  ])
  const tabBody = box('Tablet Body', { dir: 'V', w: 834, gap: 20, pad: [0, 0, 32, 0] }, [tabGreet, tabMain, panel('Messages and alerts', 'V', [header('Messages and alerts')].concat(notices(3))), tabAsideRow])
  tabBody.paddingLeft = tabBody.paddingRight = 32
  const tabBand = rect('Brand band', 834, 96, 'hero/background')
  tabBody.insertChild(0, tabBand)
  absolute(tabBand, 0, 0)
  const tabletDash = box('Dashboard Tablet', { dir: 'V', w: 834, bg: 'background/primary' }, [tabHeader, tabNav, tabBody])
  tabletDash.minHeight = 1194
  tabletDash.layoutGrids = [{ pattern: 'COLUMNS', alignment: 'STRETCH', count: 8, gutterSize: 24, offset: 32, visible: true, color: { r: 0.15, g: 0.4, b: 1, a: 0.08 } }]
  component('Templates/Dashboard Tablet', tabletDash)
}

function screen(page, title, source, brandMode, typoMode, x, y) {
  const frame = box(title, { dir: 'V' }, [use(source)])
  frame.setExplicitVariableModeForCollection(brandCollection, brandModes[brandMode])
  if (typoMode !== undefined) frame.setExplicitVariableModeForCollection(typoCollection, typoModes[typoMode])
  page.appendChild(frame)
  frame.x = x || 0
  frame.y = y || 0
  return frame
}

/* ---------- 4. Overview, Foundations, Variables, Typography, RTL & Documentation Pages ---------- */

function notes(page, title, lines, x, y, width) {
  const frame = box(title, { dir: 'V', w: width || 720, gap: 16, pad: [32, 32, 32, 32], bg: 'surface/default', radius: 'radius/large', line: 'border/default' }, [
    fill(text(title, 'heading/h1', 'text/primary')),
    ...lines.map((line) => fill(text(line, 'body/large', 'text/secondary'))),
  ])
  page.appendChild(frame)
  frame.x = x
  frame.y = y
  return frame
}

function buildOverview(page) {
  const cover = figma.createFrame()
  cover.name = 'Cover — UAE Banking Design System'
  cover.resize(3600, 2025)
  cover.fills = [solidPaint('#091930')]
  cover.clipsContent = true

  const wrapRaw = (str, size, line, colorHex, weightName) => {
    const t = rawText(str, size, line, colorHex, weightName)
    t.textAutoResize = 'HEIGHT'
    return fill(t)
  }

  const sidebar = box('Architecture Summary', { dir: 'V', w: 1080, h: 2025, gap: 32, pad: [48, 48, 48, 48], hexBg: '#072447' }, [
    box('Badge', { dir: 'H', pad: [8, 16, 8, 16], hexBg: '#2765FF', radius: 'radius/full' }, [rawText('ENTERPRISE DESIGN SYSTEM ARCHITECTURE', 14, 20, '#FFFFFF')]),
    wrapRaw('UAE Banking Design System', 64, 74, '#FFFFFF'),
    wrapRaw('Emirates NBD & Emirates Islamic · EN & AR · iOS & Desktop Web', 28, 38, '#9FC2FF', 'regular'),
    wrapRaw('6 Variable Collections, 16 Bound Text Styles, 4 Effect Styles, Auto Layout Component Sets, and 12 structured Figma pages powering all 8 banking dashboards with zero redesign.', 20, 30, '#C6D4E8', 'regular'),
    box('Collections', { dir: 'V', gap: 12, pad: [24, 24, 24, 24], hexBg: '#0D2F59', radius: 'radius/large', fill: true }, [
      wrapRaw('System Collections', 20, 28, '#FFFFFF'),
      wrapRaw('01 — Brand (Modes: Emirates NBD | Emirates Islamic)', 16, 24, '#C6D4E8', 'regular'),
      wrapRaw('02 — Spacing (4px base: 0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64)', 16, 24, '#C6D4E8', 'regular'),
      wrapRaw('03 — Radius (none, small, medium, large, xlarge, full)', 16, 24, '#C6D4E8', 'regular'),
      wrapRaw('04 — Typography (Modes: English LTR | Arabic RTL)', 16, 24, '#C6D4E8', 'regular'),
      wrapRaw('05 — Elevation (none, small, medium, large + Effect styles)', 16, 24, '#C6D4E8', 'regular'),
      wrapRaw('06 — Layout (Mobile 402px / Desktop 1440px tokens)', 16, 24, '#C6D4E8', 'regular'),
    ]),
  ])
  cover.appendChild(sidebar)
  sidebar.x = 0
  sidebar.y = 0

  const previewCard = (title, source, mode, w, h, x, y) => {
    const card = figma.createFrame()
    card.name = title
    card.resize(w, h)
    card.cornerRadius = 24
    card.clipsContent = true
    card.fills = [solidPaint('#FFFFFF')]
    const inst = use(source)
    inst.setExplicitVariableModeForCollection(brandCollection, brandModes[mode])
    card.appendChild(inst)
    inst.x = 0
    inst.y = 48
    const bar = box('Label', { dir: 'H', w, h: 48, pad: [12, 24, 12, 24], hexBg: mode ? '#461E57' : '#0A3060' }, [rawText(title, 18, 24, '#FFFFFF')])
    card.appendChild(bar)
    bar.x = 0
    bar.y = 0
    cover.appendChild(card)
    card.x = x
    card.y = y
  }
  previewCard('01 · Emirates NBD — Mobile', 'Templates/Dashboard Mobile', 0, 402, 922, 1140, 80)
  previewCard('02 · Emirates Islamic — Mobile', 'Templates/Dashboard Mobile', 1, 402, 922, 1580, 80)
  previewCard('03 · Emirates NBD — Desktop', 'Templates/Dashboard Desktop', 0, 1440, 860, 2040, 80)
  previewCard('04 · Emirates Islamic — Desktop', 'Templates/Dashboard Desktop', 1, 1440, 860, 2040, 990)
  page.appendChild(cover)
}

function buildFoundationsPage(page) {
  notes(page, 'Emirates NBD — Verified Official Specifications', [
    'Official Primary: Navy #072447 (15.53:1 on #FFFFFF), White #FFFFFF, Accent Blue #2765FF (4.78:1 on white), Charcoal #4C515A (7.98:1), Grey #9295A0, Warm Grey #D7D2CB, Cool Grey #D9D9D6.',
    'Proposed UI Refinement: Link Blue #1A54E8 (5.53:1 AA on #F4F5F6 tinted tiles), Hero Tint #EBF0F7.',
    'Typography: Plus Jakarta Sans (EN, fallback Roboto), Tajawal (AR, fallback Myriad). Material Symbols Rounded w200 g0.',
  ], 0, 0)
  const ei = notes(page, 'Emirates Islamic — Live Website Verified + Proposed UI Tokens', [
    'Verified Live Site (emiratesislamic.ae): Deep Purple #461E57 (13.26:1 on white), Teal Accent #64BFB5 (2.17:1 on white -> paired with #461E57 at 6.10:1 only!), Poppins (EN), Almarai (AR), Material Symbols Outlined.',
    'Proposed Supporting UI: Purple #684477 (7.83:1), Light Purple #EAE2ED, Canvas #F6F3F7, Dark Text #39313D (11.35:1 on canvas), Header Divider #8D6E99 (3.05:1 on purple).',
  ], 760, 0)
  ei.setExplicitVariableModeForCollection(brandCollection, brandModes[1])
}

function buildVariablesPage(page) {
  BRANDS.forEach((_, i) => {
    const swatches = Object.keys(T.brand).filter((n) => n.startsWith('color/')).map((name) =>
      box(name, { dir: 'H', gap: 16, cross: 'CENTER', fill: true }, [
        box('Swatch', { dir: 'H', w: 48, h: 28, bg: name.slice(6), line: 'border/default', radius: 'radius/small' }, []),
        fill(text(name, 'body/medium', 'text/primary')),
        text(T.brand[name][i], 'body/medium', 'text/secondary'),
      ]),
    )
    const frame = box(i ? 'Collection 01 — Emirates Islamic Mode' : 'Collection 01 — Emirates NBD Mode', { dir: 'V', w: 660, gap: 12, pad: [32, 32, 32, 32], bg: 'surface/default', line: 'border/default', radius: 'radius/large' }, [
      text(i ? '01 — Brand (Emirates Islamic)' : '01 — Brand (Emirates NBD)', 'heading/h1', 'text/primary'),
      ...swatches,
    ])
    frame.setExplicitVariableModeForCollection(brandCollection, brandModes[i])
    page.appendChild(frame)
    frame.x = i * 704
  })
  notes(page, 'Collections 02–06 Reference', [
    '02 — Spacing: ' + Object.keys(T.spacing).map((k) => 'spacing/' + k).join(', '),
    '03 — Radius: ' + Object.keys(T.radius).map((k) => 'radius/' + k).join(', '),
    '05 — Elevation: ' + Object.keys(T.elevation).map((k) => 'elevation/' + k).join(', '),
    '06 — Layout: ' + Object.keys(T.layout).map((k) => k + '=' + T.layout[k]).join(', '),
  ], 1408, 0, 720)
}

function buildTypographyPage(page) {
  const buildCol = (brandIdx, langIdx, x) => {
    const label = `${brandIdx ? 'Emirates Islamic' : 'Emirates NBD'} · ${langIdx ? 'Arabic (RTL +4px line)' : 'English (LTR)'}`
    const rows = Object.keys(T.textStyles).map((name) => {
      const [sz, ln] = T.textStyles[name]
      return box(name, { dir: 'V', gap: 4, fill: true }, [
        text(`${name} (${sz}/${langIdx ? ln + 4 : ln})`, name, 'text/primary'),
      ])
    })
    const frame = box(label, { dir: 'V', w: 600, gap: 16, pad: [32, 32, 32, 32], bg: 'surface/default', line: 'border/default', radius: 'radius/large' }, [
      text(label, 'heading/h2', 'text/link'),
      ...rows,
    ])
    frame.setExplicitVariableModeForCollection(brandCollection, brandModes[brandIdx])
    frame.setExplicitVariableModeForCollection(typoCollection, typoModes[langIdx])
    page.appendChild(frame)
    frame.x = x
  }
  buildCol(0, 0, 0)
  buildCol(0, 1, 640)
  buildCol(1, 0, 1280)
  buildCol(1, 1, 1920)
}

function buildArabicRtlPage(page) {
  notes(page, 'Arabic (RTL) Rules & 4-Combination Verification', [
    '1. Bidirectional Icons: Mirror chevron_right, arrow_forward, and back arrows. Keep physical icons (savings, credit_card, bell, lock), logos, and VISA marks upright.',
    '2. Numeric Protection: Currency values (AED 45,250.00) stay left-to-right (tabular-nums) inside right-aligned Arabic cards and table columns.',
    '3. Arabic Font Matrix: ENBD switches to Tajawal (+4px line-height, 0 letter-spacing); Emirates Islamic switches to Almarai (+4px line-height, 0 letter-spacing).',
    'Loaded Arabic Fonts in Figma session: ' + (loadedArabicFonts.length ? loadedArabicFonts.join(', ') : 'Enable Tajawal & Almarai in Figma to preview glyphs natively.'),
  ], 0, 0, 1080)

  screen(page, 'ENBD + English (LTR) Mobile', 'Templates/Dashboard Mobile', 0, 0, 0, 380)
  screen(page, 'ENBD + Arabic (RTL) Mobile', 'Templates/Dashboard Mobile', 0, 1, 450, 380)
  screen(page, 'EI + English (LTR) Mobile', 'Templates/Dashboard Mobile', 1, 0, 900, 380)
  screen(page, 'EI + Arabic (RTL) Mobile', 'Templates/Dashboard Mobile', 1, 1, 1350, 380)
  screen(page, 'ENBD + Arabic (RTL) Desktop', 'Templates/Dashboard Desktop', 0, 1, 0, 2120)
  screen(page, 'EI + Arabic (RTL) Desktop', 'Templates/Dashboard Desktop', 1, 1, 1520, 2120)
}

function buildDocumentationPage(page) {
  notes(page, '1. Architecture, Modes & Parent Brand Switching', [
    '• Parent-Level Switching: Bind Collection 01 (Brand) on any top-level screen frame to swap fills, strokes, corner radii aliases, domain copy, and fonts across all nested components.',
    '• Independent Language Mode: Bind Collection 04 (Typography) to switch font/english ↔ font/arabic across Brand modes while automatically adding +4px Arabic line-height.',
    '• Where Variables Stop: Structural layout direction (Dir=LTR|RTL), Brand Logo vector/raster swap, and card subtype use explicit Component Variant Properties.',
  ], 0, 0, 820)
  notes(page, '2. WCAG 2.1 AA Accessibility & Responsive Rules', [
    '• Contrast Guardrails: #64BFB5 is blocked from carrying text on white (2.17:1) and paired solely with #461E57 (6.10:1). ENBD uses #1A54E8 on tinted tiles (5.53:1 AA).',
    '• Mobile (402px): 16px margins, >=44px touch targets on all buttons/rows, 5-tab bottom navigation, compact transaction rows.',
    '• Desktop (1440px): 64px margins, 12-col grid (24px gutter), 1312px max content width, optional 256px sidebar, 6-column transaction table.',
  ], 860, 0, 820)
  notes(page, '3. Content & UAE Bilingual Localisation Standard (ENBD vs EI)', [
    '• Brand Lexicon: Emirates NBD uses Loans / Interest / Credit Card (القروض / فائدة / بطاقة ائتمانية); Emirates Islamic uses Finance / Expected profit / Covered Card (التمويل / ربح متوقع / البطاقة المغطاة).',
    '• Currency, Numbers & Dates: Format amounts as AED 45,250.00 (Western digits 0–9, tabular-nums, LTR isolated inside RTL frames); IBAN/card masks (•••• 4821) stay LTR; spell months (5 Jan / 5 يناير).',
    '• Messaging & Security: Humanise merchant/notification copy with explicit verb CTAs; security warnings clearly prohibit sharing OTPs without alarming tone.',
  ], 0, 420, 1680)
}

function buildInteractionStatesPage(page) {
  notes(page, 'Interaction States Documentation — Semantic Behaviour Spec', [
    '• Focus Ring Standard: All interactive Buttons, Inputs, and Selected Cards use 2px border/focus (#2765FF ENBD / #461E57 EI).',
    '• Restraint Policy: Zero decorative bounce, glow, or confetti animations; state shifts map strictly to fills, borders, text tokens, and crisp badges.',
    '• Dual Brand & Bilingual Parity: Parent modes (01 — Brand & 04 — Typography) govern all 30 interaction states across ENBD/EI and EN/AR.',
  ], 0, 0, 1760)

  const addGroup = (title, items, x, y, w) => {
    const col = box(title, { dir: 'V', w: w || 480, gap: 16, pad: [24, 24, 24, 24], bg: 'surface/default', line: 'border/default', radius: 'radius/large' }, [
      text(title, 'heading/h2', 'text/primary'),
      ...items,
    ])
    page.appendChild(col)
    col.x = x
    col.y = y
    return col
  }

  addGroup('1. Buttons (6 States)', ['Default', 'Hover', 'Pressed', 'Focus', 'Disabled', 'Loading'].map((st) =>
    box(st, { dir: 'H', gap: 12, cross: 'CENTER', fill: true }, [
      fill(text('State=' + st, 'label/large', 'text/secondary')),
      use('Actions/Button', { Type: 'Primary', State: st, Label: st === 'Loading' ? 'Processing...' : st }),
    ]),
  ), 0, 260, 420)

  addGroup('2. Inputs (6 States)', ['Empty', 'Filled', 'Focus', 'Error', 'Disabled', 'Success'].map((st) =>
    use('Forms/Text Input', { State: st }),
  ), 460, 260, 400)

  addGroup('3. Cards (6 States)', ['Default', 'Selected', 'Hover', 'Disabled', 'Frozen', 'Expired'].map((st) =>
    use('Banking/Card States', { State: st }),
  ), 900, 260, 480)

  addGroup('4. Transactions (4 States)', [
    use('Banking/Transaction Status', { Status: 'Completed' }),
    use('Banking/Transaction Status', { Status: 'Pending' }),
    use('Banking/Transaction Status', { Status: 'Failed' }),
    use('Banking/Transaction Status', { Status: 'Reversed' }),
  ], 1420, 260, 340)

  addGroup('5. Notifications (4 States)', ['Read', 'Unread', 'Important', 'Dismissed'].map((st) =>
    use('Feedback/Notification', { Status: st, Title: st + ' alert notice', Detail: 'Updated just now', 'Action label': st === 'Dismissed' ? 'Undo' : 'View' }),
  ), 1420, 560, 430)

  addGroup('6. Banking Feedback (4 States)', ['Success', 'Error', 'Warning', 'Info'].map((sev) =>
    use('Feedback/Alert', { Severity: sev }),
  ), 0, 900, 480)

  // Mirror showcase in Emirates Islamic mode beside ENBD
  const eiStates = addGroup('Emirates Islamic Mode Preview (Buttons & Cards)', [
    use('Actions/Button', { Type: 'Primary', State: 'Focus', Label: 'Focus' }),
    use('Banking/Card States', { State: 'Selected' }),
    use('Banking/Card States', { State: 'Frozen' }),
  ], 520, 900, 480)
  eiStates.setExplicitVariableModeForCollection(brandCollection, brandModes[1])
}

/* ---------- 5. Main Entry Point ---------- */

async function main() {
  if (figma.root.children.some((page) => page.name === '03 — Variables & Tokens')) {
    throw new Error('This file already contains UAE Banking Design System. Run inside an empty Figma file.')
  }
  buildVariablesAndEffects()
  await buildTextStyles()

  const pageNames = [
    '01 — Overview',
    '02 — Foundations',
    '03 — Variables & Tokens',
    '04 — Typography',
    '05 — Components',
    '06 — Navigation',
    '07 — Banking Components',
    '08 — Dashboard Components',
    '09 — Forms & Feedback',
    '10 — Arabic & RTL',
    '11 — Responsive Patterns',
    '12 — Documentation',
    '13 — Interaction States',
  ]
  const pages = pageNames.map((name, i) => {
    const p = i ? figma.createPage() : figma.currentPage
    p.name = name
    return p
  })

  // Build Component Libraries directly into their designated pages
  shelf = pages[4]; await figma.setCurrentPageAsync(shelf); buildComponentsPage()
  shelf = pages[5]; await figma.setCurrentPageAsync(shelf); buildNavigationPage()
  shelf = pages[6]; await figma.setCurrentPageAsync(shelf); buildBankingPage()
  shelf = pages[7]; await figma.setCurrentPageAsync(shelf); buildDashboardComponentsPage()
  shelf = pages[8]; await figma.setCurrentPageAsync(shelf); buildFormsAndFeedbackPage()
  shelf = pages[10]; await figma.setCurrentPageAsync(shelf); buildTemplatesOnResponsivePage()

  // Populate Reference, Showcase & Screen Pages
  buildOverview(pages[0])
  buildFoundationsPage(pages[1])
  buildVariablesPage(pages[2])
  buildTypographyPage(pages[3])
  buildArabicRtlPage(pages[9])
  screen(pages[10], 'Emirates NBD — Tablet (834px · 8-col)', 'Templates/Dashboard Tablet', 0, 0, 0, 1950)
  screen(pages[10], 'Emirates Islamic — Tablet (834px · 8-col)', 'Templates/Dashboard Tablet', 1, 0, 900, 1950)
  screen(pages[10], 'Emirates NBD — Desktop (1440px · 12-col)', 'Templates/Dashboard Desktop', 0, 0, 0, 3260)
  screen(pages[10], 'Emirates Islamic — Desktop (1440px · 12-col)', 'Templates/Dashboard Desktop', 1, 0, 1520, 3260)
  notes(pages[10], 'Responsive Grid, Auto Layout & Resizing Rules (Mobile · Tablet · Desktop)', [
    '• Breakpoints: Mobile < 768px (402×874 ref, 4 cols, 16px margin/gutter) | Tablet 768–1023px (834×1194 ref, 8 cols, 32px margin, 24px gutter) | Desktop >= 1024px (1440×1024 ref, 12 cols, 64px margin, 24px gutter, 1312px max width).',
    '• Sidebar Rail: Hidden on Mobile (84px Bottom Bar); optional Drawer / 72px collapsed rail on Tablet; 256px expanded / 72px collapsed on Desktop (mirrors inline-end in Arabic RTL).',
    '• Auto Layout Constraints: Structural shells use FILL horizontal × HUG vertical; BankCard (88×56 / 64×42), UserAvatar (44/36), Icon Tiles (40×40) remain FIXED.',
  ], 1060, 0, 1080)
  buildDocumentationPage(pages[11])
  buildInteractionStatesPage(pages[12])

  await figma.setCurrentPageAsync(pages[0])
  figma.viewport.scrollAndZoomIntoView([pages[0].children[0]])
}

main().then(
  () => figma.closePlugin('Created 13-page UAE Banking Design System with 6 variable collections.'),
  (error) => {
    console.error(error)
    figma.closePlugin('Stopped: ' + error.message)
  },
)
