import type { APIRoute } from "astro";
import { site } from "@/data/site";
import { getPosts, isoDate } from "@/lib/posts";

const pages = [
	"",
	"/projects",
	"/work",
	"/stack",
	"/writing",
	"/changelog",
	"/contact",
];

export const GET: APIRoute = async () => {
	const posts = await getPosts();
	const urls = [
		...pages.map((path) => `<url><loc>${site.url}${path}</loc></url>`),
		...posts.map(
			(post) =>
				`<url><loc>${site.url}/writing/${post.id}</loc><lastmod>${isoDate(post.data.date)}</lastmod></url>`,
		),
	];
	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
	return new Response(body, {
		headers: { "Content-Type": "application/xml; charset=utf-8" },
	});
};
