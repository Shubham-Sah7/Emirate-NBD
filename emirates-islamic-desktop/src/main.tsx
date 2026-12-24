import '@fontsource/poppins/latin-400.css'
import '@fontsource/poppins/latin-500.css'
import '@fontsource/poppins/latin-600.css'
import '@fontsource-variable/plus-jakarta-sans'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Dashboard } from './Dashboard.tsx'
import { pageVariables } from './theme.ts'
import './desktop.css'

const root = document.documentElement
for (const [name, value] of Object.entries(pageVariables())) root.style.setProperty(name, String(value))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Dashboard />
  </StrictMode>,
)
