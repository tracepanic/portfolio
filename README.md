# portfolio

Source for [tracepanic.com](https://tracepanic.com). A static Astro site with no client JavaScript.

```bash
pnpm install
pnpm dev      # http://localhost:3000
pnpm build    # type-check, then build to dist/
pnpm check    # Biome lint and format check
```

## Content

- Site details, projects, work, stack and changelog live in `src/data`.
- Posts are Markdown files in `src/content/blog`. Frontmatter takes `title`, `date`, `description`, `tags` and `draft`. Drafts show in `pnpm dev` only.
- The RSS feed is at `/rss.xml` and the sitemap is at `/sitemap.xml`.
