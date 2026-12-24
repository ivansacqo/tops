import { copyFileSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url))

/** The Android build opens the app itself, so its page moves to the root and the website stays out. */
const appAtRoot = (): Plugin => ({
  name: 'app-at-root',
  closeBundle() {
    copyFileSync(at('./dist-android/app/index.html'), at('./dist-android/index.html'))
    for (const extra of ['app', 'site']) rmSync(at(`./dist-android/${extra}`), { recursive: true, force: true })
  },
})

const pwa = () => VitePWA({
  // A new version waits for takeNewVersion() or until the app is closed, so it never reloads in the middle of a match.
  registerType: 'prompt',
  injectRegister: 'script-defer',
  manifest: {
    id: '/app/', name: 'Tops', short_name: 'Tops', description: 'Pikado brojač', lang: 'hr',
    start_url: '/app/', scope: '/app/', display: 'standalone', orientation: 'any', background_color: '#0C2A22', theme_color: '#0C2A22',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  },
  workbox: {
    globPatterns: ['**/*.{html,js,css,woff2,svg,png}'],
    navigateFallback: '/app/index.html',
    navigateFallbackAllowlist: [/^\/app\//],
    cleanupOutdatedCaches: true,
  },
})

export default defineConfig(({ mode }) => {
  const android = mode === 'android'
  return {
    plugins: [react(), tailwindcss(), android ? appAtRoot() : pwa()],
    resolve: { alias: { '@': at('./src') } },
    build: {
      outDir: android ? 'dist-android' : 'dist',
      chunkSizeWarningLimit: 900,
      rollupOptions: { input: [at('./app/index.html'), ...(android ? [] : [at('./index.html')])] },
    },
    test: { include: ['src/**/*.test.ts'] },
  }
})
