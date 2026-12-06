// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
// Netlify sets URL to the site's main address at build time. (Read this way so the type check
// needs no Node type package.)
const netlifyUrl = /** @type {any} */ (globalThis).process?.env?.URL;

export default defineConfig({
	// The site's public address, used for the link preview tags (src/components/Meta.astro).
	// The planned domain stands in when the build is not on Netlify.
	site: netlifyUrl || 'https://juluzu.com',
});
