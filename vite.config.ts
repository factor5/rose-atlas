import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { VitePWA } from 'vite-plugin-pwa';
import pkg from './package.json' with { type: 'json' };

// Served by GitHub Pages at https://factor5.github.io/rose-atlas/
const base = '/rose-atlas/';

export default defineConfig(({ mode }) => ({
  base,
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  plugins: [
    svelte(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon-180.png'],
      manifest: {
        id: base,
        name: 'Розов атлас',
        short_name: 'Розов атлас',
        description: 'Каталог на розите, съвети за отглеждане и твоята градина',
        lang: 'bg',
        dir: 'ltr',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#FBF7F4',
        theme_color: '#B23A5B',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // The app shell, the catalogue and the guides (data/catalogue.json and data/guides.json, from
        // npm run build:data) and only the Latin and Cyrillic font files: the app is Bulgarian only.
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}', 'data/*.json', '**/*-{latin,cyrillic}-*.woff2'],
        globIgnores: ['**/*-{latin-ext,cyrillic-ext,greek,greek-ext,vietnamese}-*'],
        navigateFallback: `${base}index.html`,
        cleanupOutdatedCaches: true,
        // Catalogue photos from Wikimedia Commons, kept on first view so roses she has looked at show offline
        // (docs/specs/catalogue-ui.md). Cards use ~50 KB thumbnails, the full-screen viewer ~300 KB copies;
        // 1,500 of them stay well under the plan's 300 MB. The app asks for them with CORS, so only real
        // 200 answers are kept, never opaque ones.
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.hostname === 'upload.wikimedia.org' || url.hostname === 'thumb.wikimedia.org',
            handler: 'CacheFirst',
            options: {
              cacheName: 'commons-photos',
              expiration: { maxEntries: 1500, purgeOnQuotaError: true },
              cacheableResponse: { statuses: [200] },
            },
          },
          // Her own photos from Firebase Storage (docs/specs/notes.md), by their download address, kept on first
          // view so the ones she has seen show offline. In emulator builds (tests), the Storage emulator instead. At most 1600 px
          // WebP, a few hundred KB each.
          {
            // Written out whole: Workbox copies the function into the service worker, without this file around it.
            urlPattern: mode === 'emulator'
              ? ({ url, request }) => request.method === 'GET' && url.port === '9199' && url.pathname.startsWith('/v0/b/')
                && url.searchParams.get('alt') === 'media'
              : ({ url, request }) => request.method === 'GET' && url.hostname === 'firebasestorage.googleapis.com'
                && url.pathname.startsWith('/v0/b/') && url.searchParams.get('alt') === 'media',
            handler: 'CacheFirst',
            options: {
              cacheName: 'my-photos',
              expiration: { maxEntries: 1000, purgeOnQuotaError: true },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
    }),
  ],
}));
