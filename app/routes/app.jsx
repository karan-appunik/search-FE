import { Outlet, useLoaderData, useRouteError } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { AppProvider } from "@shopify/shopify-app-react-router/react";
import { authenticate } from "../shopify.server";
import { isBillingEnabled, syncShopPlan } from "../utils/plan.server";
import adminStyles from "../styles/admin-ui.css?url";

// Admin page design (see app/components/ui.jsx).
export const links = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&display=swap"
  },
  { rel: "stylesheet", href: adminStyles }
];

export const loader = async ({ request }) => {
  const { admin, session } = await authenticate.admin(request);

  // eslint-disable-next-line no-undef
  const apiKey = process.env.SHOPIFY_API_KEY || "";

  // The Plans page appears once plans are live (same switch as the backend).
  const billingEnabled = isBillingEnabled();

  // Plans on: keep the backend's copy of this store's plan current
  // (throttled, not awaited, never fails the page). Off: does nothing.
  syncShopPlan(admin, session?.shop);

  return { apiKey, billingEnabled };
};

export default function App() {
  const { apiKey, billingEnabled } = useLoaderData();

  return (
    <AppProvider embedded apiKey={apiKey}>
      <s-app-nav>
        {/* rel="home": opened by clicking the app name; not listed in the menu. */}
        <s-link href="/app" rel="home">Dashboard</s-link>
        <s-link href="/app/goal-products">Goals &amp; Rules</s-link>
        {/* Search Preview is hidden for now (the page and its API route still exist). */}
        <s-link href="/app/search-questions">Search Questions</s-link>
        {billingEnabled && <s-link href="/app/plans">Plans</s-link>}
      </s-app-nav>
      <Outlet />
    </AppProvider>
  );
}

// Shopify needs React Router to catch some thrown responses, so that their headers are included in the response.
export function ErrorBoundary() {
  return boundary.error(useRouteError());
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
