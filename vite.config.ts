import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
// "embed" builds one self-contained HTML file; the normal build goes to dist/ for static hosting.
// SITE_URL may contain a path, e.g. https://name.github.io/project
export default defineConfig(({ mode }) => ({
  base: mode === 'embed' ? './' : `${new URL(process.env.SITE_URL ?? 'http://localhost').pathname.replace(/\/$/, '')}/`,
  plugins: [react(), ...(mode === 'embed' ? [{ name: 'no-icon', transformIndexHtml: (h: string) => h.replace(/<link rel="icon"[^>]*>\n/, '') }] : []), ...(mode === 'embed' ? [viteSingleFile()] : [])],
  publicDir: mode === 'embed' ? false : 'public',
  // Preview serves the same security policy as the real hosting.
  preview: { headers: { 'Content-Security-Policy': readFileSync('public/_headers', 'utf8').match(/Content-Security-Policy: (.*)/)![1] } },
  build: { outDir: mode === 'embed' ? 'dist-embed' : 'dist', emptyOutDir: true },
}));
