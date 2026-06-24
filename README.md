# Conversion Tracking — Training Sample App

A ready-to-use sample web app to practice setting up **Rebrandly Conversion
Tracking**. The app is fully built and already instrumented — the only missing
piece is your **API key**.

## The exercise

1. Unzip this folder.
2. Open it in **Claude Desktop** (or Claude Code) — add this folder to the
   conversation/project.
3. Tell Claude:

   ```
   1. Help me set up conversion tracking on my app, adding my API Key: <YOUR_API_KEY>.

   2. Once you add it, run the app, start it for me, and share the link I need to see the app.

   3. Then help me to put the localhost URL on a tunnel link, so I can create a short link in rebrandly and try the conversion tracking while having the app in local.
   ```

   Claude will insert your key into the SDK script tag in `index.html`.

   > Manual alternative: open `index.html` and replace `YOUR_API_KEY` inside the
   > `<script … data-api-key="YOUR_API_KEY">` tag in the `<head>`.

## Run it

```bash
npm install
npm run dev
```

Open the printed URL adding a test click id (so the SDK has a Rebrandly click to
attribute events to):

```
http://localhost:5173/?rbly_click_id=test123
```

Then browse products, click **Buy Now** / **Save this for later**, or **Sign
up**, and watch events appear live in the **Debug panel** (bottom-right).

| Action | SDK call | Endpoint |
|---|---|---|
| Page navigation | automatic | `/v1/track/page-view` |
| Buy Now | `rbly.convert('purchase', …)` | `/v1/track/conversion` |
| Sign up | `rbly.convert('signup', …)` | `/v1/track/conversion` |
| Save for later | `rbly.track('save_for_later', …)` | `/v1/track` |

## Notes

- The Conversion Tracking key is a **public client-side key** — it is meant to
  live in the page, so embedding it is safe.
- Before a valid key is set, events are still sent but rejected by the API; once
  the real key is in place they succeed (visible in the debug panel).
- `node_modules` is not included in this zip — `npm install` recreates it.

## Tech stack

React 19 · TypeScript · Vite 7 · Tailwind CSS 4 · React Router 7
