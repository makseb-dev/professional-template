# Makseb Travel website and dashboard

One Vite + React + TypeScript app for every agency. It renders two designs, chosen by the agency's template:

- `template_02` Flagship: "Departures". Boarding-pass offers, split-flap board, cobalt and vermilion. Everything is in `src/flagship`.
- `template_03` Premium: horseshoe arch photos, deep green and brass.

`src/components` holds what both designs share, plus Premium's sections. Premium's styles are in `src/site.css`. `src/styles.css` holds the base and the dashboard.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build
npm run preview    # serve the production build
```

## Environment

Copy `.env.example` to `.env.local` and set:

| Variable          | Value                                                        |
| ----------------- | ------------------------------------------------------------ |
| `VITE_API_URL`    | Backend base URL (e.g. `http://localhost:3000`)              |
| `VITE_AGENCY_ID`  | Agency to show. Blank: the agency is found by hostname       |

The app reads `frontend/.env.global` for defaults; a non-blank value in this
app's `.env.local` overrides it.

## Endpoints consumed

- Public: `GET /agency/website-content/:agencyId` or `?domain=`, `POST /public/bookings/:agencyId`
- Dashboard: `/auth/signin`, `/auth/logout`, `/auth/me`, `/agency/sections`,
  `/agency/section-details/:id`, `/bookings`, `/uploads`

## Hosted admin

Live site: https://professional-template-dun.vercel.app

Admin paths (client-side routes, SPA fallback via `vercel.json`):

- `/admin/login` — sign in
- `/admin` — overview
- `/admin/bookings` — booking requests
- `/admin/website-sections` — sections manager (reorder, toggle, live preview)
- `/admin/offers` — offers add, edit, publish
- `/admin/sections/:templateSectionId` — section editor
- `/preview` — live preview window (updates while editing)
