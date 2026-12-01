import { Link, useLoaderData } from "react-router";

import { FONT_LINKS, SITE, SiteChrome } from "../../components/site/SiteChrome";
import siteCss from "../../components/site/site.css?url";
import { formatDate, getPublishedPosts } from "../../utils/blog.server";
import blogCss from "../blog.$slug/blog.css?url";

// Public blog list: askmerce.space/blog (posts are written in the
// developer dashboard).
const TITLE = "Blog — Askmerce";
const DESCRIPTION =
  "Practical guides to help Shopify stores turn more searches into sales: fixing “No results”, synonyms, search tips and Askmerce updates.";

export const loader = async ({ request }) => {
  const page = Math.max(1, Number(new URL(request.url).searchParams.get("page")) || 1);
  const data = await getPublishedPosts({ page, limit: 12 });

  return {
    ...data,
    posts: data.posts.map((p) => ({ ...p, date: formatDate(p.publishedAt) })),
  };
};

export const headers = () => ({ "Cache-Control": "public, max-age=60" });

export const meta = ({ data }) => {
  const page = data?.page || 1;
  const url = page > 1 ? `${SITE}/blog?page=${page}` : `${SITE}/blog`;

  return [
    { title: page > 1 ? `${TITLE} (page ${page})` : TITLE },
    { name: "description", content: DESCRIPTION },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: "Askmerce" },
    { property: "og:url", content: url },
    { property: "og:title", content: TITLE },
    { property: "og:description", content: DESCRIPTION },
    { property: "og:image", content: `${SITE}/og-image.png` },
    { name: "twitter:card", content: "summary_large_image" },
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Blog",
            name: "Askmerce Blog",
            url: `${SITE}/blog`,
            description: DESCRIPTION,
            publisher: { "@type": "Organization", name: "AppUnik" },
            blogPost: (data?.posts || []).map((p) => ({
              "@type": "BlogPosting",
              headline: p.title,
              url: `${SITE}/blog/${p.slug}`,
              datePublished: p.publishedAt,
            })),
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Askmerce", item: `${SITE}/` },
              { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE}/blog` },
            ],
          },
        ],
      },
    },
  ];
};

export const links = () => [
  ...FONT_LINKS,
  { rel: "stylesheet", href: siteCss },
  { rel: "stylesheet", href: blogCss },
];

export default function BlogIndex() {
  const { ok, posts, page, hasMore } = useLoaderData();

  return (
    <SiteChrome>
      <main className="site-wrap">
        <nav className="site-crumbs" aria-label="Breadcrumb">
          <Link to="/">Askmerce</Link> / <span>Blog</span>
        </nav>

        <section className="site-hero">
          <p className="site-eyebrow">The Askmerce blog</p>
          <h1>
            Turn more searches <span>into sales.</span>
          </h1>
          <p className="site-lead">
            Practical guides for Shopify stores — from fixing “No results” to
            helping shoppers find the right product faster.
          </p>
        </section>

        {!ok && (
          <p className="blog-empty">The blog is temporarily unavailable. Please try again in a moment.</p>
        )}

        {ok && posts.length === 0 && (
          <p className="blog-empty">Our first articles are on their way. Check back soon!</p>
        )}

        {posts.length > 0 && (
          <div className="blog-grid">
            {posts.map((post) => (
              <article key={post.slug} className="blog-card">
                <Link to={`/blog/${post.slug}`} className="blog-card-link">
                  <div className="blog-card-cover">
                    {post.coverImageUrl ? (
                      <img src={post.coverImageUrl} alt={post.coverImageAlt || ""} loading="lazy" />
                    ) : (
                      <span className="blog-card-cover-fallback" aria-hidden="true">{post.category}</span>
                    )}
                  </div>
                  <div className="blog-card-body">
                    <p className="blog-card-cat">{post.category}</p>
                    <h2>{post.title}</h2>
                    <p className="blog-card-excerpt">{post.excerpt}</p>
                    <p className="blog-meta">
                      <time dateTime={post.publishedAt}>{post.date}</time> · {post.readingMinutes} min read
                    </p>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        )}

        {(page > 1 || hasMore) && (
          <nav className="blog-pager" aria-label="Pages">
            {page > 1 ? <Link to={page === 2 ? "/blog" : `/blog?page=${page - 1}`}>← Newer posts</Link> : <span />}
            {hasMore ? <Link to={`/blog?page=${page + 1}`}>Older posts →</Link> : <span />}
          </nav>
        )}
      </main>
    </SiteChrome>
  );
}
