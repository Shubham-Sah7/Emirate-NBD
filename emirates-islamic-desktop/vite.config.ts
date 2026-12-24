import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // '..' lets the page read the shared token file in ../dashboards and packages in ../node_modules
  server: { port: 5175, strictPort: true, fs: { allow: ['..'] } },
})
