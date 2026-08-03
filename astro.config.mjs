import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://tool-site-liart.vercel.app',
  output: 'static',
  vite: {
    build: {
      minify: false
    }
  }
});

