# products-frontend

The frontend half of a small two-repo learning project: a deliberately minimal
CRUD app for "products". Vite + React, plain JavaScript, no router, no state
library, no UI kit. The goal is to make each layer legible.

The other half — the Express + Postgres API — lives in `~/projects/products-backend`.

## How the pieces fit together

Development (Vite proxies, so the browser only ever talks to one origin):

```
  Browser                Vite dev server           Express API            Postgres
  :5173                  :5173                     :3000
  ┌──────────┐  fetch    ┌──────────────┐  proxy   ┌───────────┐   SQL   ┌────────┐
  │ React app│──/api/──▶ │ /api/* → :3000│────────▶ │ /api/...  │───────▶ │products│
  └──────────┘           └──────────────┘          └───────────┘         └────────┘
                          same origin → no CORS
```

Production (static files on a CDN, API on its own host):

```
  Browser                                          Express API            Postgres
  ┌──────────┐   fetch VITE_API_URL (absolute)     ┌───────────┐   SQL   ┌────────┐
  │ React app│────────────────────────────────────▶│ /api/...  │───────▶ │products│
  └──────────┘        cross-origin → API sends     └───────────┘         └────────┘
   (static site)         CORS headers
```

## Quickstart

```bash
npm install
npm run dev          # http://localhost:5173
```

The app needs the API running on **http://localhost:3000** — start
`~/projects/products-backend` first, or every request will fail (and you'll see
the error in the red banner, which is intentional).

Other scripts:

```bash
npm run build        # production build into dist/
npm run preview      # serve dist/ locally
```

## The API contract

This is the only coupling between the two repos, and it lives entirely in
[`src/api.js`](src/api.js) — no other file calls `fetch`.

| Method | Path | Request body | Response |
|---|---|---|---|
| GET | `/api/products` | — | `200` array of products, newest first |
| GET | `/api/products/:id` | — | `200` product, or `404` |
| POST | `/api/products` | `{name, description, price}` | `201` + created product |
| PUT | `/api/products/:id` | `{name, description, price}` | `200` + updated product, or `404` |
| DELETE | `/api/products/:id` | — | `204` no content, or `404` |

Product shape:

```json
{
  "id": 1,
  "name": "Widget",
  "description": "A widget.",
  "price": 9.99,
  "created_at": "2026-01-01T00:00:00.000Z"
}
```

Errors come back in two shapes, and `src/api.js` turns both into a thrown
`Error` that the UI displays:

- `400 { "errors": ["name is required", "price must be a number"] }` — validation
- `{ "error": "Product not found" }` — everything else

## `VITE_API_URL` — the genuinely confusing part

Two environments, two completely different ways of reaching the same API.

**Dev.** Leave `VITE_API_URL` unset. `src/api.js` falls back to the relative path
`/api`, so the browser sends requests to the Vite dev server, and Vite forwards
them server-side to `http://localhost:3000` (see `vite.config.js`). The browser
thinks everything is same-origin, so CORS never comes up.

**Production.** There is no Vite server — `dist/` is just static files. So the app
must know the API's absolute address: set `VITE_API_URL` to e.g.
`https://products-api.onrender.com/api`. That's a real cross-origin request, which
is why the backend sets CORS headers.

Two things to remember:

1. **The value includes the `/api` suffix.** `api.js` appends only `/products`, so
   don't write `/api` twice and don't leave a trailing slash.
2. **Vite inlines `VITE_*` variables at build time**, not runtime. Changing the
   value in the Render dashboard does nothing until you redeploy.

See `.env.example`.

## Deploying to Render

`render.yaml` describes a single static site (`products-web`).

1. Deploy the backend first and note its URL — you'll need it in step 4.
2. Push this repo to GitHub.
3. In Render: **New → Blueprint**, and point it at this repo. Render reads
   `render.yaml`.
4. It will prompt for `VITE_API_URL` (declared `sync: false`, so it isn't stored in
   the repo). Enter the deployed API base URL *including* `/api`, e.g.
   `https://products-api.onrender.com/api`.
5. Apply. Render runs `npm ci && npm run build` and publishes `./dist`.
6. Make sure the backend's CORS config allows this site's origin.

Changing `VITE_API_URL` later requires a manual redeploy to rebuild with the new value.
