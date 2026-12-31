import { backendInternalFetch, backendInternalFetchBinary } from "./backend.server";

// Live blog posts, read from the backend (server-side only). The backend
// only returns posts that are published AND whose publish date has come,
// so scheduled posts never reach the website, the sitemap or search engines.

const TIMEOUT_MS = 8000;

export async function getPublishedPosts({ page = 1, limit = 12 } = {}) {
  const result = await backendInternalFetch("/api/internal/blog/posts", {
    searchParams: { status: "published", page, limit },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (!result.ok) {
    return { ok: false, posts: [], total: 0, page: 1, hasMore: false };
  }

  return { ok: true, ...result.data.data };
}

// null = not found (or not published); throws only if the
// backend is unreachable, so the page can show a proper error.
export async function getPublishedPost(slug) {
  const result = await backendInternalFetch(
    `/api/internal/blog/published/${encodeURIComponent(slug)}`,
    { signal: AbortSignal.timeout(TIMEOUT_MS) },
  );

  if (result.status === 404) {
    return null;
  }

  if (!result.ok) {
    throw new Response("Blog is temporarily unavailable", { status: 503 });
  }

  return result.data.data;
}

// Every published post (for the sitemap).
export async function getAllPublishedPosts() {
  const all = [];

  for (let page = 1; page <= 20; page += 1) {
    const batch = await getPublishedPosts({ page, limit: 100 });
    all.push(...batch.posts);

    if (!batch.ok || !batch.hasMore) {
      break;
    }
  }

  return all;
}

// Dates are shown in India time (the dashboard's publish date is midnight IST),
// so a post dated 5 March never shows as 4 March.
export function formatDate(value) {
  return value
    ? new Date(value).toLocaleDateString("en-US", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      })
    : "";
}

// Cover image uploaded in the dashboard. null = not found.
export async function getBlogImage(id) {
  const result = await backendInternalFetchBinary(`/api/internal/blog/images/${id}`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (result.status === 404) {
    return null;
  }

  if (!result.ok) {
    throw new Response("Image is temporarily unavailable", { status: 503 });
  }

  return result;
}
