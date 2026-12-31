import { getBlogImage } from "../utils/blog.server";

// askmerce.space/blog-images/<id>.<png|jpg|webp>
// Cover images uploaded in the developer dashboard. The bytes are
// fetched from the backend on the server and served with a long
// cache time (an image's id never changes what it shows).

const FILE = /^([a-f0-9]{24})\.(png|jpg|webp)$/;
const TYPE_BY_EXT = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" };

export const loader = async ({ params }) => {
  const match = FILE.exec(params.file || "");

  if (!match) {
    throw new Response("Not found", { status: 404 });
  }

  const image = await getBlogImage(match[1]);

  // Also 404 when the address says one type but the file is another.
  if (!image || image.contentType.split(";")[0] !== TYPE_BY_EXT[match[2]]) {
    throw new Response("Not found", { status: 404 });
  }

  return new Response(image.body, {
    headers: {
      "Content-Type": image.contentType,
      "Content-Length": String(image.body.byteLength),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
};
