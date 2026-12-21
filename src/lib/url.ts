// Site paths with the base the site is built for: '' for <owner>.github.io or a custom domain, '/<repository>'
// for a project site (astro.config.mjs). Every internal link goes through href().
const BASE = import.meta.env.BASE_URL.replace(/\/+$/, '');

export const href = (path: string) => `${BASE}${path}`;
