import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      // docx-templates' default entry is the Node build; use the self-contained browser bundle.
      'docx-templates': fileURLToPath(
        new URL('./node_modules/docx-templates/lib/browser.js', import.meta.url),
      ),
    },
  },
})
