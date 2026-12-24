import { getAllPublishedPosts } from "../utils/blog.server";

// askmerce.space/sitemap.xml — the fixed pages plus every published
// blog post, so new articles are found by Google and Bing.
const SITE = "https://askmerce.space";

// Fixed pages: [path, last changed].
const PAGES = [
  ["/", "2026-12-24"],
  ["/pricing", "2026-12-24"],
  ["/keyword-search-vs-ai-search", "2026-12-11"],
  ["/blog", null],
  ["/contact", "2026-12-11"],
  ["/privacy", "2026-12-11"],
];

const escapeXml = (value) =>
  String(value).replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c]));

const day = (value) => new Date(value).toISOString().slice(0, 10);

export const loader = async () => {
  let posts = [];

  try {
    posts = await getAllPublishedPosts();
  } catch {
    // Backend down: still list the fixed pages.
  }

  const newestPost = posts.reduce((latest, p) => (!latest || p.updatedAt > latest ? p.updatedAt : latest), null);

  const urls = [
    ...PAGES.map(([path, lastmod]) => ({
      loc: `${SITE}${path}`,
      lastmod: path === "/blog" ? (newestPost ? day(newestPost) : null) : lastmod,
    })),
    ...posts.map((p) => ({ loc: `${SITE}/blog/${p.slug}`, lastmod: day(p.updatedAt) })),
  ];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) =>
      `  <url>\n    <loc>${escapeXml(u.loc)}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ""}\n  </url>`,
    ),
    "</urlset>",
    "",
  ].join("\n");

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
};
