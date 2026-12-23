import { defineConfig, type Plugin } from 'vite';
import tailwindcss from '@tailwindcss/vite';

const CSP_CONTENT = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "connect-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

const injectProdCsp: Plugin = {
  name: 'inject-prod-csp',
  apply: 'build',
  transformIndexHtml() {
    return [
      {
        tag: 'meta',
        attrs: {
          'http-equiv': 'Content-Security-Policy',
          content: CSP_CONTENT,
        },
        injectTo: 'head-prepend',
      },
    ];
  },
};

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/iran-student-loan-index/' : './',
  plugins: [tailwindcss(), injectProdCsp],
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          charts: ['lightweight-charts'],
        },
      },
    },
  },
});
