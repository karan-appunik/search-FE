import { backendInternalFetch } from "./backend.server";

// =========================================================
// PLANS (server-side only)
// =========================================================
//
// BILLING_ENABLED is the same switch as the backend's. While it is
// off, nothing here runs: no GraphQL query, no backend call.
// =========================================================

/* eslint-disable no-undef */
export function isBillingEnabled() {
  return String(process.env.BILLING_ENABLED || "").trim().toLowerCase() === "true";
}

// How often one app process tells the backend about a shop.
const SYNC_EVERY_MS = 15 * 60 * 1000;
// After a failure, try again sooner.
const RETRY_AFTER_MS = 60 * 1000;
const BACKEND_TIMEOUT_MS = 3000;
const MAX_SHOPS = 5000;

// shop -> time the next sync may run
const nextSyncAt = new Map();

async function sendShopGid(admin, shop) {
  const response = await admin.graphql(`#graphql
    query PlanSyncShop {
      shop {
        id
      }
    }
  `);
  const { data } = await response.json();
  const shopGid = data?.shop?.id;

  if (!shopGid) {
    throw new Error("Shop id missing from the Admin API answer");
  }

  const result = await backendInternalFetch("/api/internal/plan/ensure", {
    method: "POST",
    body: { shop, shopGid },
    signal: AbortSignal.timeout(BACKEND_TIMEOUT_MS)
  });

  if (!result.ok) {
    throw new Error(`Backend answered ${result.status}`);
  }
}

/*
 * Makes sure the backend knows the shop's GID and re-checks its plan,
 * so a paying store is not left on Free until the Plans page is
 * opened. Called from the app.jsx loader on every admin page, but
 * runs at most once per shop every SYNC_EVERY_MS in this process,
 * never delays the page (not awaited) and never throws.
 */
export function syncShopPlan(admin, shop) {
  if (!isBillingEnabled() || !admin || !shop) {
    return;
  }

  const now = Date.now();

  if ((nextSyncAt.get(shop) || 0) > now) {
    return;
  }

  // Keep the map small: forget shops whose wait is over.
  if (nextSyncAt.size >= MAX_SHOPS) {
    for (const [key, at] of nextSyncAt) {
      if (at <= now) {
        nextSyncAt.delete(key);
      }
    }
  }

  // Set before the call, so pages opening together send one request.
  nextSyncAt.set(shop, now + SYNC_EVERY_MS);

  sendShopGid(admin, shop).catch((error) => {
    nextSyncAt.set(shop, Date.now() + RETRY_AFTER_MS);
    console.warn("[PLAN] Could not sync the shop's plan:", error?.message || error);
  });
}
