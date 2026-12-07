# portfolio

Source for [tracepanic.com](https://tracepanic.com). A static Astro site with no client JavaScript.

```bash
pnpm install
pnpm dev      # http://localhost:3000
pnpm build    # type-check, then build to dist/
pnpm format   # format with Prettier
pnpm lint     # lint with Biome
pnpm start    # serve dist/ like production
```

## Content

- Site details, projects, work and changelog live in `src/data`.
- Posts are Markdown files in `src/content/blog`. Frontmatter takes `title`, `date`, `description`, `tags` and `draft`. Drafts show in `pnpm dev` only.
- Diagrams go in fenced ` ```mermaid ` blocks and render with the site colours.
- The RSS feed is at `/rss.xml` and the sitemap is at `/sitemap.xml`.

## Deploy

Hosted on Railway. Railway runs `pnpm build`, then `pnpm start`, which serves `dist/` on `$PORT` with clean URLs. Server settings are in `serve.json`.
