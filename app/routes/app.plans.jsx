import { useFetcher, useLoaderData } from "react-router";

import { authenticate } from "../shopify.server";
import { backendInternalFetch } from "../utils/backend.server";
import { isBillingEnabled } from "../utils/plan.server";
import { Banner, Button, Page, PageHeader, Switch } from "../components/ui";

// =========================================================
// PLANS
// =========================================================
//
// Shows the store's plan and monthly searches, the AI search
// switch and the plans. Choosing, changing and cancelling a plan
// happens on Shopify's own plan page (Shopify App Pricing), so no
// payment code lives here. Limits come from the backend
// (src/config/plans.js).
// =========================================================

const CONTACT_EMAIL = "hello@appunik.com";

export const loader = async ({ request }) => {
  const { admin, session, redirect } = await authenticate.admin(request);

  // Plans not live yet: there is no Plans page.
  if (!isBillingEnabled()) {
    throw redirect("/app");
  }

  const response = await admin.graphql(`#graphql
    query PlansShop {
      shop {
        id
      }
    }
  `);
  const { data } = await response.json();

  const result = await backendInternalFetch("/api/internal/plan", {
    searchParams: { shop: session.shop, shopGid: data?.shop?.id },
    signal: request.signal
  });

  const store = session.shop.replace(".myshopify.com", "");
  // Must equal the live app's handle (the part after /apps/ in the
  // Shopify admin address), or Shopify shows a 404 instead of the plan
  // page. The live Askmerce app is "askmerce-1" ("askmerce" was taken).
  // SHOPIFY_APP_HANDLE overrides it, e.g. for the dev app.
  // eslint-disable-next-line no-undef
  const appHandle = process.env.SHOPIFY_APP_HANDLE || "askmerce-1";

  return {
    shop: session.shop,
    plansUrl: `https://admin.shopify.com/store/${store}/charges/${appHandle}/pricing_plans`,
    plan: result.ok ? result.data?.data : null
  };
};

export const action = async ({ request }) => {
  const { session } = await authenticate.admin(request);

  if (!isBillingEnabled()) {
    return { ok: false };
  }
  const form = await request.formData();

  const result = await backendInternalFetch("/api/internal/plan/ai-enabled", {
    method: "POST",
    body: { shop: session.shop, enabled: form.get("enabled") === "true" },
    signal: request.signal
  });

  return { ok: result.ok };
};

const number = (value) => Number(value).toLocaleString("en-US");
const searches = (limit) => (limit === null ? "Unlimited" : number(limit));

function formatDay(value) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    timeZone: "UTC"
  });
}

/* eslint-disable react/prop-types */
function Usage({ label, used, limit, atLimit }) {
  const share = limit === null ? 0 : Math.min(100, (used / limit) * 100);
  const reached = limit !== null && used >= limit;

  return (
    <div className="plans-usage">
      <div className="plans-usage__head">
        <span>{label}</span>
        <span>
          <strong>{number(used)}</strong> {limit === null ? "used, unlimited" : `of ${number(limit)}`}
        </span>
      </div>
      {limit !== null && (
        <div
          className="ui-progress__bar"
          role="progressbar"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={limit}
          aria-valuenow={Math.min(used, limit)}
        >
          <div
            className={`ui-progress__fill${reached ? " plans-usage__fill--full" : ""}`}
            style={{ width: `${share}%` }}
          />
        </div>
      )}
      {reached && <p className="plans-usage__note">{atLimit}</p>}
    </div>
  );
}

function PlansView({ shop, plansUrl, plan, aiEnabled, saveFailed, onAiChange }) {
  const { usage, limits, plans, planId } = plan;
  const listed = plans.filter((item) => item.id !== "enterprise");
  const currentIndex = plans.findIndex((item) => item.id === planId);
  const largestAiLimit = Math.max(...listed.map((item) => item.aiLimit));
  const inTrial = plan.trialEndsAt && new Date(plan.trialEndsAt) > new Date();

  const mail =
    `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Askmerce Enterprise plan")}` +
    `&body=${encodeURIComponent(`Store: ${shop}\nAI searches we need each month: `)}`;

  return (
    <Page>
      <PageHeader
        title="Plans"
        subtitle={
          `You're on ${plan.planName}.` +
          (inTrial ? ` Your free trial ends on ${formatDay(plan.trialEndsAt)}.` : "")
        }
      />

      {plan.checkFailed && (
        <Banner tone="warning">
          We couldn&apos;t confirm your plan with Shopify just now, so this is the last plan we
          know of. Reload the page in a minute.
        </Banner>
      )}

      <section className="dash-card" aria-labelledby="plans-usage">
        <div className="dash-card__head">
          <h2 id="plans-usage" className="dash-card__title">Searches this month</h2>
          <span className="dash-card__meta">Resets on {formatDay(plan.resetsAt)}</span>
        </div>

        <div className="plans-usages">
          <Usage
            label="AI searches"
            used={usage.ai}
            limit={limits.aiLimit}
            atLimit="Limit reached. Keyword search now answers every search. Upgrade to get AI search back."
          />
          <Usage
            label="Keyword searches"
            used={usage.keyword}
            limit={limits.keywordLimit}
            atLimit="Limit reached. Shopify's own search is running in your store. Upgrade to get Askmerce back."
          />
        </div>

        <div className="plans-switch">
          <Switch
            label="AI search"
            description="When this is off, keyword search answers every search."
            checked={aiEnabled}
            onChange={onAiChange}
          />
          {saveFailed && <p className="ui-field-error">Couldn&apos;t save. Please try again.</p>}
        </div>
      </section>

      <div className="plans-grid">
        {listed.map((item) => {
          const isCurrent = item.id === planId;
          const isUpgrade = plans.indexOf(item) > currentIndex;

          return (
            <section
              key={item.id}
              className={`dash-card plans-card${isCurrent ? " plans-card--current" : ""}`}
              aria-labelledby={`plan-${item.id}`}
            >
              <h2 id={`plan-${item.id}`} className="plans-card__name">{item.name}</h2>
              <p className="plans-card__price">
                {item.price} <span>a month</span>
              </p>
              <ul className="plans-card__list">
                <li><strong>{searches(item.aiLimit)}</strong> AI searches</li>
                <li><strong>{searches(item.keywordLimit)}</strong> keyword searches</li>
                <li>{item.trialDays ? `${item.trialDays}-day free trial` : "Free, no trial needed"}</li>
              </ul>
              {isCurrent ? (
                <p className="plans-card__current">Your current plan</p>
              ) : (
                <Button variant={isUpgrade ? "primary" : "secondary"} href={plansUrl} target="_top">
                  {isUpgrade ? `Upgrade to ${item.name}` : `Switch to ${item.name}`}
                </Button>
              )}
            </section>
          );
        })}
      </div>

      <section className="dash-card plans-contact" aria-labelledby="plans-contact">
        <div>
          <h2 id="plans-contact" className="dash-card__title">
            Need more than {number(largestAiLimit)} AI searches?
          </h2>
          <p>
            Tell us how many searches you get each month and we&apos;ll set up an Enterprise plan
            for your store. You can also write to {CONTACT_EMAIL}.
          </p>
        </div>
        <Button variant="dark" href={mail} target="_blank">Contact us</Button>
      </section>

      <section className="dash-card" aria-labelledby="plans-counts">
        <div className="dash-card__head">
          <h2 id="plans-counts" className="dash-card__title">What counts as a search?</h2>
        </div>
        <dl className="plans-counts">
          <dt>AI search</dt>
          <dd>
            Searches that describe a need, a person, a budget or something to avoid, such as
            &quot;gift for dad&quot; or &quot;shoes under $80&quot;. Suggested questions count too,
            and so do plain searches that only AI could answer.
          </dd>
          <dt>Keyword search</dt>
          <dd>Product words that match your catalog, such as &quot;blue running shoes&quot;.</dd>
        </dl>
        <p className="ui-help">
          Results appear while shoppers type, so one shopper who pauses can use more than one
          search.
        </p>
      </section>
    </Page>
  );
}

export default function Plans() {
  const { shop, plansUrl, plan } = useLoaderData();
  const fetcher = useFetcher();

  if (!plan) {
    return (
      <Page>
        <PageHeader title="Plans" />
        <Banner tone="critical">We couldn&apos;t load your plan. Please reload the page.</Banner>
      </Page>
    );
  }

  const aiEnabled = fetcher.formData
    ? fetcher.formData.get("enabled") === "true"
    : plan.aiEnabled;

  return (
    <PlansView
      shop={shop}
      plansUrl={plansUrl}
      plan={plan}
      aiEnabled={aiEnabled}
      saveFailed={fetcher.data?.ok === false}
      onAiChange={(enabled) => fetcher.submit({ enabled: String(enabled) }, { method: "POST" })}
    />
  );
}
