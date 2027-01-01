import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig, type Plugin } from 'vite'

function contentSecurityPolicy(): Plugin {
  const content = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "connect-src 'self'",
    // Lesson media comes from signed HTTPS links, previews use blob URLs.
    "img-src 'self' data: blob: https:",
    "media-src 'self' blob: https:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ')
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: () => [
      { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content }, injectTo: 'head-prepend' },
    ],
  }
}

export default defineConfig({
  plugins: [vue(), contentSecurityPolicy()],
  build: {
    license: { fileName: 'dependency-licenses.md' },
    // Three.js is one chunk that only the battle pages load.
    chunkSizeWarningLimit: 700,
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    port: 5173,
    watch: { ignored: ['**/voice/*/*.mp3'] },
    proxy: {
      '/api': {
        target: 'https://localhost:7017',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  // Browser tests answer the API themselves. A page that closes can still send its last progress.
  preview: process.env.E2E ? { proxy: {} } : {},
})
