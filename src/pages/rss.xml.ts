import type { APIRoute } from "astro";

import { site } from "@/data/site";
import { getPosts } from "@/lib/posts";
import { escapeXml } from "@/lib/xml";

export const GET: APIRoute = async () => {
  const posts = await getPosts();
  const items = posts
    .map((post) => {
      const link = `${site.url}/blog/${post.id}`;
      return `<item>
<title>${escapeXml(post.data.title)}</title>
<link>${link}</link>
<guid>${link}</guid>
<pubDate>${post.data.date.toUTCString()}</pubDate>${
        post.data.description
          ? `\n<description>${escapeXml(post.data.description)}</description>`
          : ""
      }${post.data.tags.map((tag) => `\n<category>${escapeXml(tag)}</category>`).join("")}
</item>`;
    })
    .join("\n");

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${escapeXml(`${site.name} — Blog`)}</title>
<link>${site.url}/blog</link>
<description>${escapeXml(site.bio)}</description>
<language>en</language>
<atom:link href="${site.url}/rss.xml" rel="self" type="application/rss+xml" />
${items}
</channel>
</rss>
`;
  return new Response(body, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
};
