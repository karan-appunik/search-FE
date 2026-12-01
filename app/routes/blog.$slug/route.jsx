import { Link, isRouteErrorResponse, useLoaderData, useRouteError } from "react-router";

import { FONT_LINKS, SITE, SiteChrome } from "../../components/site/SiteChrome";
import siteCss from "../../components/site/site.css?url";
import { formatDate, getPublishedPost, getPublishedPosts } from "../../utils/blog.server";
import blogCss from "./blog.css?url";

// One blog article: askmerce.space/blog/<slug>. The HTML was
// rendered and cleaned by the backend when the post was saved.

export const loader = async ({ params }) => {
  const post = await getPublishedPost(params.slug);

  if (!post) {
    throw new Response("Not found", { status: 404 });
  }

  const latest = await getPublishedPosts({ limit: 4 });
  const more = latest.posts.filter((p) => p.slug !== post.slug).slice(0, 3);

  return {
    post: { ...post, date: formatDate(post.publishedAt), updated: formatDate(post.updatedAt) },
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

export default function BlogPost() {
  const { post, more } = useLoaderData();

  return (
    <SiteChrome>
      <main className="site-wrap">
        <nav className="site-crumbs" aria-label="Breadcrumb">
          <Link to="/">Askmerce</Link> / <Link to="/blog">Blog</Link> / <span>{post.category}</span>
        </nav>

        <article className="post">
          <header className="post-head">
            <p className="blog-card-cat">{post.category}</p>
            <h1>{post.title}</h1>
            <p className="post-excerpt">{post.excerpt}</p>
            <p className="blog-meta">
              {post.author} · <time dateTime={post.publishedAt}>{post.date}</time> · {post.readingMinutes} min read
              {post.updated && post.updated !== post.date ? ` · Updated ${post.updated}` : ""}
            </p>
          </header>

          {post.coverImageUrl && (
            <img className="post-cover" src={post.coverImageUrl} alt={post.coverImageAlt || ""} />
          )}

          <div
            className="post-body"
            // Rendered from Markdown and cleaned by the backend
            // (raw HTML escaped, only safe links/images).
            // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{ __html: post.contentHtml }}
          />

          {post.tags?.length > 0 && (
            <ul className="post-tags" aria-label="Tags">
              {post.tags.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
          )}

          <aside className="post-cta">
            <h2>Say goodbye to “No results”.</h2>
            <p>Askmerce helps shoppers find the right products, whatever words they use.</p>
            <a className="site-btn site-btn-lime" href="/how-it-works">See how Askmerce works</a>
          </aside>
        </article>

        {more.length > 0 && (
          <section className="post-more">
            <h2>More from the blog</h2>
            <div className="blog-grid">
              {more.map((p) => (
                <article key={p.slug} className="blog-card">
                  <Link to={`/blog/${p.slug}`} className="blog-card-link">
                    <div className="blog-card-body">
                      <p className="blog-card-cat">{p.category}</p>
                      <h3>{p.title}</h3>
                      <p className="blog-meta">{p.date} · {p.readingMinutes} min read</p>
                    </div>
                  </Link>
                </article>
              ))}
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
          <p className="site-eyebrow">{notFound ? "404" : "Something went wrong"}</p>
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
