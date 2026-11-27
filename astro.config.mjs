import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Yayına aldığında burayı kendi alan adınla değiştir
export default defineConfig({
  site: 'https://mutemetkafasi.netlify.app',
  integrations: [sitemap()],
});
