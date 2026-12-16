import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer'

const apiProxy = {
  '/api': {
    target: 'http://localhost:3001',
    changeOrigin: true,
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    ViteImageOptimizer({
      test: /\.png$/i,
      includePublic: true,
      logStats: true,
      png: {
        quality: 80,
        palette: true,
        compressionLevel: 9,
      },
    }),
  ],
  server: { proxy: apiProxy },
  preview: { proxy: apiProxy },
})
