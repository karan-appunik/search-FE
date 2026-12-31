import { Link } from "react-router";

// Blog cards shared by the blog list and the article page.
// Plain JS like the rest of the app (no prop-types).
/* eslint-disable react/prop-types */

// Branded cover shown when a post has no image of its own.
export function CoverFallback({ category }) {
  return (
    <span className="bl-fallback" aria-hidden="true">
      <span className="bl-fallback-bar"><i />{category}</span>
    </span>
  );
}

export function PostCard({ post, headingLevel = "h2" }) {
  const Heading = headingLevel;
  return (
    <article className="bl-card">
      <Link to={`/blog/${post.slug}`} className="bl-card-link">
        <div className="bl-card-cover">
          {post.coverImageUrl ? (
            <img src={post.coverImageUrl} alt={post.coverImageAlt || ""} width="1200" height="630" loading="lazy" />
          ) : (
            <CoverFallback category={post.category} />
          )}
          <span className="bl-chip">{post.category}</span>
        </div>
        <div className="bl-card-body">
          <p className="bl-meta">
            <time dateTime={post.publishedAt}>{post.date}</time>
            <span aria-hidden="true">·</span>
            {post.readingMinutes} min read
          </p>
          <Heading>{post.title}</Heading>
          <p className="bl-excerpt">{post.excerpt}</p>
          <span className="bl-read" aria-hidden="true">Read article →</span>
        </div>
      </Link>
    </article>
  );
}
