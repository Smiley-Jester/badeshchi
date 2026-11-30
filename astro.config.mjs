import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import netlify from '@astrojs/netlify';

export default defineConfig({
  output: 'server',
  // This app doesn't use Edge Functions; disabling their local emulation keeps
  // Astro's dev server usable without Netlify's Deno bridge.
  adapter: netlify({ devFeatures: { images: false, edgeFunctions: false } }),
  integrations: [react()],
});
