# Emirates NBD and Emirates Islamic dashboards

A banking dashboard redesign for two brands, on mobile and desktop, in English and Arabic (right to left). Both brands share one component library and one set of design tokens.

This is a design assignment. Customer names, balances, transactions and offers are sample content.

## Run it

```
npm install
npm run dev
```

Open http://localhost:5174. Use the bar at the top to change the brand, screen size and language, or to open the component library.

`npm run build` writes the finished site to `dist/`.

## What is in the repo

| Folder | Contents |
| --- | --- |
| `dashboards/` | The main app: dashboards, components, states and design tokens |
| `dashboards/figma-plugin/` | Figma plugin that builds the design system and screens |
| `dashboards-arabic/` | A separate Arabic version of the four dashboards, with exported images |
| `emirates-islamic-desktop/` | An earlier Emirates Islamic desktop version |
| `docs/` | Design rationale, UX foundation and developer handoff |
