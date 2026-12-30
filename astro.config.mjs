import { defineConfig } from 'astro/config';
import siteIndex from './src/family/site-index.mjs';
// Project pages of this account are served under the account's own domain. No CNAME file is needed or allowed here.
export default defineConfig({ integrations: [siteIndex()],
  site: 'https://sahillab.com', base: '/theorem-drive', trailingSlash: 'always', output: 'static',
  build: { inlineStylesheets: 'auto' }, vite: { worker: { format: 'es' } },
});
