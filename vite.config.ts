import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // This alias directs Vite to the correct file for jspdf,
      // resolving an issue where Vite's dependency scanner cannot
      // correctly process the package's entry points.
      'jspdf': 'jspdf/dist/jspdf.umd.js'
    }
  }
})
