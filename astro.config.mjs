import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// GitHub Actions names the repository it builds, so a fork publishes to its own address with no edits:
// <owner>.github.io for a repository of that name, <owner>.github.io/<repository> for any other.
// A custom domain goes in the SITE_URL repository variable (Settings > Secrets and variables > Actions > Variables).
const repository = process.env.GITHUB_REPOSITORY ?? 'canyon/canyon.github.io';
const [owner, name] = repository.split('/');
const userSite = name.toLowerCase() === `${owner.toLowerCase()}.github.io`;
const custom = process.env.SITE_URL?.trim();

export default defineConfig({
  site: custom || `https://${owner.toLowerCase()}.github.io`,
  base: custom || userSite ? '/' : `/${name}`,
  devToolbar: { enabled: false },
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    // The repository the dashboard commits to.
    define: { 'import.meta.env.PUBLIC_REPOSITORY': JSON.stringify(repository) },
  },
});
