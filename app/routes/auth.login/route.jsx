import { redirect } from "react-router";
import { login } from "../../shopify.server";

// Merchants install and open Askmerce from Shopify, never by typing
// their store address (App Store requirement 2.3.1), so this page
// has no "Shop domain" form.
//
// - A link from Shopify that already names the shop goes straight
//   on to Shopify's login (login() redirects there).
// - Anything else (someone opening /auth/login directly, or an
//   invalid shop) goes to the website, where the Install button
//   leads to Shopify.
async function continueToShopify(request) {
  const url = new URL(request.url);

  if (url.searchParams.get("shop")) {
    await login(request);
  }

  throw redirect("/");
}

export const loader = ({ request }) => continueToShopify(request);

export const action = ({ request }) => continueToShopify(request);
