# Rebrandly Conversion Tracking — Sample App

This is a small React + Vite e-commerce sample app, already fully instrumented
with the **Rebrandly Conversion Tracking SDK**. Everything is wired up **except
the API key**.

---

## If the user asks to "configure conversion tracking" / "add my API key"

Two steps: set the API key, then start the app for them.

**1. Set the API key** in the SDK script tag:
1. Open `index.html`.
2. In the `<head>`, find this line:
   ```html
   <script src="https://cdn.rebrandly.com/analytics/sdk/v1-staging/rbly.min.js" data-api-key="YOUR_API_KEY"></script>
   ```
3. Replace `YOUR_API_KEY` with the key the user provided. **Change nothing else.**

**2. Run the app** so they can see it working:
```bash
npm install   # first run only
npm run dev
```
Then give the user the local dev URL with a test Rebrandly click id appended,
e.g. `http://localhost:5173/?rbly_click_id=test123`, and tell them to browse /
buy / sign up / save-for-later and watch events in the **Debug panel**
(bottom-right).

**Do NOT:**
- add a manual `rbly.init(...)` call anywhere — the SDK auto-initializes from
  this script tag;
- change the SDK URL, add `.env` files, or touch the event-tracking code;
- "improve" the tracking — it already follows the current conventions.

The Conversion Tracking API key is a **public, client-side key** (it ships in
the page by design), so embedding it in `index.html` is correct and safe.

---

## How tracking already works here (already implemented — don't redo it)

- **Page views** — tracked **automatically** by the SDK on load and on every
  client-side route change. No code needed.
- **Conversions** — `rbly.convert(label, value, currency, properties)`
  - `purchase` → `src/pages/ProductPage.tsx`
  - `signup` → `src/pages/SignupPage.tsx`
- **Custom events** — `rbly.track(event, properties)`
  - `save_for_later` → `src/pages/ProductPage.tsx`

All calls go through small logging wrappers in `src/hooks/useEventLog.ts` so the
in-app debug panel can show them.

---

## Run & verify

```bash
npm install
npm run dev
```

Open the printed URL **with a Rebrandly click id**, e.g.
`http://localhost:5173/?rbly_click_id=test123`, then browse / buy / sign up /
save-for-later and watch events stream in the **Debug panel** (bottom-right).

| Action | SDK call | Endpoint |
|---|---|---|
| Page navigation | automatic | `/v1/track/page-view` |
| Buy Now | `rbly.convert('purchase', …)` | `/v1/track/conversion` |
| Sign up | `rbly.convert('signup', …)` | `/v1/track/conversion` |
| Save for later | `rbly.track('save_for_later', …)` | `/v1/track` |

The **Config** tab of the debug panel shows whether the API key is configured.

---

## SDK conventions (Rebrandly CT SDK v1.2.0)

- Conversions use `rbly.convert()`; the **label** (first argument) is required.
- Custom/behavioral events use `rbly.track()`. Event names starting with `rb:`
  are reserved for the SDK.
- Page views are automatic — never call `rbly.track('page_view', …)`.
- Conversion tracking only fires when the visitor arrived via a Rebrandly link
  (a `rbly_click_id` is present), which is why the test uses `?rbly_click_id=…`.
