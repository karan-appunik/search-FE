import { useState } from "react";
import { Link, useLoaderData } from "react-router";

import { CoverFallback, PostCard } from "../../components/site/BlogCards";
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
  const [category, setCategory] = useState("All");

  const featured = page === 1 && category === "All" ? posts[0] : null;
  const categories = ["All", ...new Set(posts.map((p) => p.category))];
  const shown = posts.filter((p) => p !== featured && (category === "All" || p.category === category));

  return (
    <SiteChrome>
      <main className="site-wrap bl-page">
        <nav className="site-crumbs" aria-label="Breadcrumb">
          <Link to="/">Askmerce</Link> / <span aria-current="page">Blog</span>
        </nav>

        <header className="bl-top">
          <h1>The Askmerce blog</h1>
          <p>
            Practical guides for Shopify stores — how shoppers search, why
            searches fail, and how to help people find the right product.
          </p>
        </header>

        {!ok && (
          <p className="blog-empty">The blog is temporarily unavailable. Please try again in a moment.</p>
        )}

        {ok && posts.length === 0 && (
          <p className="blog-empty">Our first articles are on their way. Check back soon!</p>
        )}

        {featured && (
          <article className="bl-featured">
            <Link to={`/blog/${featured.slug}`} className="bl-featured-link">
              <div className="bl-featured-cover">
                {featured.coverImageUrl ? (
                  <img src={featured.coverImageUrl} alt={featured.coverImageAlt || ""} />
                ) : (
                  <CoverFallback category={featured.category} />
                )}
              </div>
              <div className="bl-featured-body">
                <span className="bl-chip bl-chip-static">{featured.category}</span>
                <h2>{featured.title}</h2>
                <p className="bl-excerpt">{featured.excerpt}</p>
                <p className="bl-meta">
                  <span className="bl-avatar" aria-hidden="true" />
                  {featured.author || "Askmerce team"}
                  <span aria-hidden="true">·</span>
                  <time dateTime={featured.publishedAt}>{featured.date}</time>
                  <span aria-hidden="true">·</span>
                  {featured.readingMinutes} min read
                </p>
                <span className="site-btn site-btn-lime bl-featured-btn">Read article</span>
              </div>
            </Link>
          </article>
        )}

        {posts.length > 1 && categories.length > 2 && (
          <div className="bl-cats" role="group" aria-label="Filter by category">
            {categories.map((c) => (
              <button key={c} type="button" className={c === category ? "on" : undefined} aria-pressed={c === category} onClick={() => setCategory(c)}>
                {c}
              </button>
            ))}
          </div>
        )}

        {shown.length > 0 && (
          <div className="bl-grid">
            {shown.map((post) => <PostCard key={post.slug} post={post} />)}
          </div>
        )}

        {(page > 1 || hasMore) && (
          <nav className="blog-pager" aria-label="Pages">
            {page > 1 ? <Link to={page === 2 ? "/blog" : `/blog?page=${page - 1}`}>← Newer posts</Link> : <span />}
            {hasMore ? <Link to={`/blog?page=${page + 1}`}>Older posts →</Link> : <span />}
          </nav>
        )}

        <section className="bl-band reveal" aria-labelledby="bl-band-title">
          <div>
            <h2 id="bl-band-title">Let shoppers search in their own words.</h2>
            <p>Askmerce adds AI search to your Shopify theme&apos;s search bar. No code, with a free plan.</p>
          </div>
          <div className="bl-band-ctas">
            <a className="site-btn site-btn-lime" href="https://apps.shopify.com/askmerce">Get it on the Shopify App Store</a>
            <a className="site-btn site-btn-glass" href="/how-it-works">How it works</a>
          </div>
        </section>
      </main>
    </SiteChrome>
  );
}
