import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const backendTarget = 'http://127.0.0.1:5000'

function spaHtmlBypass(req) {
  const isBridge = req.headers['x-easymart-bridge'] === '1'
  if (!isBridge && req.headers.accept && req.headers.accept.includes('text/html')) {
    return '/index.html'
  }
}

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/auth': {
        target: backendTarget,
        changeOrigin: true,
      },
      '/store': {
        target: backendTarget,
        changeOrigin: true,
        bypass: spaHtmlBypass,
      },
      '/categories': {
        target: backendTarget,
        changeOrigin: true,
        bypass: spaHtmlBypass,
      },
      '/cart': {
        target: backendTarget,
        changeOrigin: true,
        bypass: spaHtmlBypass,
      },
      '/address': {
        target: backendTarget,
        changeOrigin: true,
        bypass: spaHtmlBypass,
      },
      '/order': {
        target: backendTarget,
        changeOrigin: true,
        bypass: spaHtmlBypass,
      },
      '/login': {
        target: backendTarget,
        changeOrigin: true,
        bypass: spaHtmlBypass,
      },
      '/register': {
        target: backendTarget,
        changeOrigin: true,
        bypass: spaHtmlBypass,
      },
      '/forgot-password': {
        target: backendTarget,
        changeOrigin: true,
        bypass: spaHtmlBypass,
      },
      '/dashboard': {
        target: backendTarget,
        changeOrigin: true,
        bypass: spaHtmlBypass,
      },
      '/logout': {
        target: backendTarget,
        changeOrigin: true,
      },
    },
  },
})
