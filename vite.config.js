import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 5198,
    strictPort: true,
    watch: {
      ignored: ['**/docs/**', '**/dist/**', '**/graphify-out/**'],
    },
  },
})
