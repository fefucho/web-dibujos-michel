// @ts-check
import { defineConfig } from 'astro/config';

// La dirección pública y la carpeta base se definen al publicar:
// - GitHub Pages: SITE_URL=https://fefucho.github.io  BASE_PATH=/web-dibujos-michel (ver .github/workflows/deploy.yml)
// - Dominio propio o Cloudflare Pages: alcanza con SITE_URL y BASE_PATH=/
export default defineConfig({
  site: process.env.SITE_URL ?? 'http://localhost:4321',
  base: process.env.BASE_PATH ?? '/',
  prefetch: { prefetchAll: true },
});
