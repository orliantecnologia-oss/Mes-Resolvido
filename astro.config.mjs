// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

// Lê o .env local (se existir) além das variáveis do sistema; as do sistema têm prioridade.
const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');

/**
 * URL pública do site, usada no canonical, no Open Graph e no sitemap.
 *
 * Ordem de prioridade:
 * 1. Variável SITE_URL (no .env local ou na Vercel: Settings → Environment Variables).
 * 2. Domínio de produção que a Vercel informa no build (VERCEL_PROJECT_PRODUCTION_URL).
 * 3. Endereço local, para desenvolvimento.
 */
const siteUrl = (
  env.SITE_URL ||
  (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:4321')
).replace(/\/+$/, '');

export default defineConfig({
  site: siteUrl,
  output: 'static',
  trailingSlash: 'never',
  build: {
    // Gera /termos.html em vez de /termos/index.html (URLs limpas com cleanUrls da Vercel).
    format: 'file',
    // Página única e leve: o CSS vai embutido no HTML e não bloqueia a primeira pintura.
    inlineStylesheets: 'always',
  },
  compressHTML: true,
  devToolbar: { enabled: false },
});
