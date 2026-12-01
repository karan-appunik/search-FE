// Tells Bing (and the other IndexNow search engines) that the
// public pages changed, so they are crawled soon instead of waiting.
// Run after deploying: npm run indexnow
// Sends every URL in the live sitemap (askmerce.space/sitemap.xml,
// which includes blog posts), or only the URLs given:
//   npm run indexnow -- https://askmerce.space/privacy
import process from "node:process";

const HOST = "askmerce.space";
const KEY = "da201de9c04a411b9f43aa0912645930";

async function sitemapUrls() {
  const res = await fetch(`https://${HOST}/sitemap.xml`);
  if (!res.ok) {
    throw new Error(`Could not read the sitemap: ${res.status}`);
  }
  const xml = await res.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}

const urlList = process.argv.length > 2 ? process.argv.slice(2) : await sitemapUrls();

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: `https://${HOST}/${KEY}.txt`,
    urlList,
  }),
});

console.log(`IndexNow: ${res.status} ${res.statusText} for ${urlList.length} URL(s)`);
urlList.forEach((u) => console.log(`  ${u}`));
if (res.status === 403) {
  console.log(`Key file not found — check https://${HOST}/${KEY}.txt is live.`);
}
if (!res.ok) {
  process.exitCode = 1;
}
