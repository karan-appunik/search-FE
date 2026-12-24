import { useEffect, useState } from "react";
import { Link, isRouteErrorResponse, useLoaderData, useRouteError } from "react-router";

import { PostCard } from "../../components/site/BlogCards";
import { FONT_LINKS, SITE, SiteChrome } from "../../components/site/SiteChrome";
import siteCss from "../../components/site/site.css?url";
import { formatDate, getPublishedPost, getPublishedPosts } from "../../utils/blog.server";
import blogCss from "./blog.css?url";

// One blog article: askmerce.space/blog/<slug>. The HTML was
// rendered and cleaned by the backend when the post was saved.

const ENTITIES = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" };

// "On this page": the article's h2 headings (the backend gives
// each one an id).
function tableOfContents(html) {
  const items = [];
  const re = /<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g;
  let match;
  while ((match = re.exec(String(html || ""))) && items.length < 12) {
    const text = match[2].replace(/<[^>]+>/g, "").replace(/&(amp|lt|gt|quot|#39);/g, (e) => ENTITIES[e]).trim();
    if (text) items.push({ id: match[1], text });
  }
  return items;
}

export const loader = async ({ params }) => {
  const post = await getPublishedPost(params.slug);

  if (!post) {
    throw new Response("Not found", { status: 404 });
  }

  const latest = await getPublishedPosts({ limit: 4 });
  const more = latest.posts.filter((p) => p.slug !== post.slug).slice(0, 3);

  return {
    post: { ...post, date: formatDate(post.publishedAt), updated: formatDate(post.updatedAt) },
    toc: tableOfContents(post.contentHtml),
    more: more.map((p) => ({ ...p, date: formatDate(p.publishedAt) })),
  };
};

export const headers = () => ({ "Cache-Control": "public, max-age=60" });

export const meta = ({ data }) => {
  if (!data?.post) {
    return [{ title: "Post not found — Askmerce Blog" }, { name: "robots", content: "noindex" }];
  }

  const { post } = data;
  const url = `${SITE}/blog/${post.slug}`;
  const title = `${post.seoTitle || post.title} — Askmerce Blog`;
  const image = post.coverImageUrl || `${SITE}/og-image.png`;

  return [
    { title },
    { name: "description", content: post.excerpt },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:type", content: "article" },
    { property: "og:site_name", content: "Askmerce" },
    { property: "og:url", content: url },
    { property: "og:title", content: post.seoTitle || post.title },
    { property: "og:description", content: post.excerpt },
    { property: "og:image", content: image },
    { property: "article:published_time", content: post.publishedAt },
    { property: "article:modified_time", content: post.updatedAt },
    { property: "article:section", content: post.category },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: post.seoTitle || post.title },
    { name: "twitter:description", content: post.excerpt },
    { name: "twitter:image", content: image },
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "BlogPosting",
            headline: post.title,
            description: post.excerpt,
            image,
            datePublished: post.publishedAt,
            dateModified: post.updatedAt,
            author: { "@type": "Organization", name: post.author || "Askmerce team" },
            publisher: {
              "@type": "Organization",
              name: "AppUnik",
              logo: { "@type": "ImageObject", url: `${SITE}/apple-touch-icon.png` },
            },
            mainEntityOfPage: url,
            articleSection: post.category,
            keywords: (post.tags || []).join(", "),
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Askmerce", item: `${SITE}/` },
              { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE}/blog` },
              { "@type": "ListItem", position: 3, name: post.title, item: url },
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

// Reading progress (0–1) and the heading currently on screen.
function useReading(toc) {
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(toc[0]?.id);

  useEffect(() => {
    const body = document.querySelector(".post-body");
    if (!body) return undefined;
    const onScroll = () => {
      const r = body.getBoundingClientRect();
      const total = r.height - window.innerHeight * 0.6;
      setProgress(Math.min(1, Math.max(0, (-r.top + 120) / Math.max(total, 1))));
      let current = toc[0]?.id;
      for (const item of toc) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top < 140) current = item.id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [toc]);

  return [progress, active];
}

export default function BlogPost() {
  const { post, more, toc } = useLoaderData();
  const [progress, active] = useReading(toc);
  const [copied, setCopied] = useState(false);
  const url = `${SITE}/blog/${post.slug}`;

  function copyLink() {
    navigator.clipboard?.writeText(url).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }).catch(() => {});
  }

  return (
    <SiteChrome>
      <div className="bp-progress" aria-hidden="true"><span style={{ transform: `scaleX(${progress})` }} /></div>
      <main className="site-wrap bp-page">
        <nav className="site-crumbs" aria-label="Breadcrumb">
          <Link to="/">Askmerce</Link> / <Link to="/blog">Blog</Link> / <span>{post.category}</span>
        </nav>

        <article>
          <header className="bp-head">
            <span className="bl-chip bl-chip-static">{post.category}</span>
            <h1>{post.title}</h1>
            <p className="bp-excerpt">{post.excerpt}</p>
            <p className="bl-meta bp-meta">
              <span className="bl-avatar" aria-hidden="true" />
              <b>{post.author || "Askmerce team"}</b>
              <span aria-hidden="true">·</span>
              <time dateTime={post.publishedAt}>{post.date}</time>
              <span aria-hidden="true">·</span>
              {post.readingMinutes} min read
              {post.updated && post.updated !== post.date ? <><span aria-hidden="true">·</span>Updated {post.updated}</> : null}
            </p>
          </header>

          {post.coverImageUrl && (
            <img className="bp-cover" src={post.coverImageUrl} alt={post.coverImageAlt || ""} />
          )}

          <div className={`bp-layout${toc.length ? "" : " no-toc"}`}>
            <aside className="bp-side">
              {toc.length > 0 && (
                <nav className="bp-toc" aria-label="On this page">
                  <b>On this page</b>
                  {toc.map((item) => (
                    <a key={item.id} href={`#${item.id}`} className={item.id === active ? "on" : undefined}>{item.text}</a>
                  ))}
                </nav>
              )}
              <div className="bp-share">
                <b>Share</b>
                <div>
                  <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.2c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z" /></svg>
                  </a>
                  <a href={`https://x.com/intent/post?url=${encodeURIComponent(url)}&text=${encodeURIComponent(post.title)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on X">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z" /></svg>
                  </a>
                  <button type="button" onClick={copyLink} aria-label="Copy link">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>
                  </button>
                  <span className="bp-copied" role="status">{copied ? "Link copied" : ""}</span>
                </div>
              </div>
            </aside>

            <div className="bp-main">
              <div
                className="post-body"
                // Rendered from Markdown and cleaned by the backend
                // (raw HTML escaped, only safe links/images).
                // eslint-disable-next-line react/no-danger
                dangerouslySetInnerHTML={{ __html: post.contentHtml }}
              />

              {post.tags?.length > 0 && (
                <ul className="post-tags" aria-label="Tags">
                  {post.tags.map((tag) => <li key={tag}>#{tag}</li>)}
                </ul>
              )}

              <aside className="bp-cta">
                <span className="bp-cta-logo" aria-hidden="true" />
                <div>
                  <h2>Askmerce helps shoppers find the right products, whatever words they use.</h2>
                  <p>AI search inside your Shopify theme&apos;s search bar. No code, with a free plan.</p>
                </div>
                <a className="site-btn site-btn-lime" href="/how-it-works">See how it works</a>
              </aside>
            </div>
          </div>
        </article>

        {more.length > 0 && (
          <section className="bp-more">
            <div className="bp-more-head">
              <h2>Keep reading</h2>
              <Link to="/blog">All articles →</Link>
            </div>
            <div className="bl-grid">
              {more.map((p) => <PostCard key={p.slug} post={p} headingLevel="h3" />)}
            </div>
          </section>
        )}
      </main>
    </SiteChrome>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  const notFound = isRouteErrorResponse(error) && error.status === 404;

  return (
    <SiteChrome>
      <main className="site-wrap">
        <section className="site-hero">
          <h1>{notFound ? "This article doesn't exist." : "The blog is temporarily unavailable."}</h1>
          <p className="site-lead">
            {notFound ? "It may have moved or been removed." : "Please try again in a moment."}{" "}
            <Link to="/blog" style={{ color: "#c6f432" }}>See all articles</Link>
          </p>
        </section>
      </main>
    </SiteChrome>
  );
}
