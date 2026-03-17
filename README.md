# stock-surya

## Overview

`stock-surya` is an Expo React Native app (Expo Router) that provides a mobile stock screener and portfolio/watchlist experience with Supabase-backed authentication and lightweight LLM-assisted stock query parsing. The app is designed for rapid experimentation: it includes UI components for stock lists and charts, server-side scripts for parsing/filtering stock queries, and simple backend helpers for auth and data ingestion.

## Quick Start

- **Install dependencies:**

```bash
npm install
```

- **Run the app (development):**

```bash
npm run start
# or platform-specific: npm run android | npm run ios | npm run web
```

- **Lint:**

```bash
npm run lint
```

## Required environment

Set these environment variables (e.g., in a `.env` file used by Expo):

- `EXPO_PUBLIC_SUPABASE_URL` — your Supabase project URL
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` — your Supabase anon/public key

Missing these values will cause runtime auth failures.

## Architecture Summary

- **Frontend:** Expo Router app under `app/` (file-based routing). The root layout (`app/_layout.tsx`) wraps screens in `AuthProvider` from `app/contexts/AuthContext.tsx`.
- **Auth:** Implemented with Supabase (`supabaseClient.ts`). Auth screens live in `app/auth/` and include `login.tsx`, `signup.tsx`, and `verify-email.tsx`.
- **Session state:** Managed by `AuthContext` which exposes `session`, `user`, and `loading` and listens for Supabase auth changes.
- **Route protection:** Use `ProtectedRoute.tsx` for authenticated screens and `PublicRoute.tsx` for public-only screens.
- **Stock UI:** Components for stock display and charts are in `app/components/` (for example `cards.tsx`, `hero.tsx`, `ProfileCard.tsx`).
- **Server / scripts:** Lightweight Node/Express-like scripts and helpers live in `script/` for parsing stock queries and integrating with LLM helpers: `script/llmservicess/` contains `llmparser.js`, `queryselector.js`, and related files.

## Key Files & Locations

- **App root & routing:** `app/_layout.tsx`, `app/index.tsx`
- **Auth context:** `app/contexts/AuthContext.tsx`
- **Supabase client:** `supabaseClient.ts`
- **Auth screens:** `app/auth/login.tsx`, `app/auth/signup.tsx`, `app/auth/verify-email.tsx`
- **Protected/Public route helpers:** `app/components/ProtectedRoute.tsx`, `app/components/PublicRoute.tsx`
- **Stock parsing & backend scripts:** `script/llmservicess/`, `script/stocks/`
- **Database schema / triggers:** `database/authentication.psql`, `database/portfolio_watchlist.psql`, `database/chat_history.psql`

## Auth & Session Patterns

- All auth logic is centralized in `supabaseClient.ts` and `app/contexts/AuthContext.tsx`. Avoid placing direct Supabase calls inside screen components; extend helpers in `supabaseClient.ts` instead.
- User metadata (fields like `first_name`, `last_name`, `display_name`) is set at signup and read from `user.user_metadata` across the app.
- On login, the app triggers an RPC (e.g., `update_last_login`) to update activity logs in the DB.

## Developer Workflows

- Install dependencies: `npm install`
- Start development server: `npm run start`
- Platform runs: `npm run android`, `npm run ios`, `npm run web`
- Reset project (starter template): `npm run reset-project` (moves starter code to `app-example/` and creates a blank `app/`)

## Backend & Scripts

- The `script/` folder contains small Node scripts used for parsing LLM queries and stock data processing. Key files:
  - `script/llmservicess/llmparser.js` — DSL parsing helpers
  - `script/llmservicess/queryselector.js` — query selection and filtering logic
  - `script/stocks/` — stock validation and utilities

## Notes & Project-Specific Guidance

- README references to Clerk are outdated; this project uses Supabase for auth. Ignore Clerk instructions.
- Keep the shape of `user.user_metadata` consistent when adding fields. If you add DB fields or triggers, update `database/authentication.psql` accordingly.
- Route redirects and protection use client-side logic in the app; preserve the redirect pattern in `app/index.tsx` when adding new screens.

## Where to Look Next

- UI components: `app/components/`
- Auth + session flow: `supabaseClient.ts` and `app/contexts/AuthContext.tsx`
- Stock parsing logic: `script/llmservicess/`

## Images

### image.png

![image](images/image.png)

### fi.png

![fi](images/fi.png)

### e1.png

![e1](images/e1.png)

### f2.png

![f2](images/f2.png)

If you want, I can also:

- run lint and basic static checks, or
- open a short developer guide with example flows for adding a new screen and registering a new DB field.
