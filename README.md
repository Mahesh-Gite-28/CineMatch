# CineMatch

An AI-powered movie & TV discovery app. Sign in with Google, browse curated catalog
collections, or describe a mood ("a funny mystery for a rainy evening") and get
personalized picks with posters, synopses, and trailers.

**Live demo:** https://cinematch-app-navy.vercel.app

## Features

- **Google sign-in** — Firebase Authentication manages the session; the browse screen is gated behind it.
- **Browse the catalog** — switch between Movies and TV, with collections like Trending, Now Playing, Popular, Top Rated, Upcoming, Airing Today, and On The Air.
- **Mood-based search** — describe what you want in plain language; Gemini suggests titles and TMDB supplies their posters and details. UI strings available in English, Hindi, and Spanish.
- **Graceful fallback** — if AI picks are unavailable, the search falls back to a title lookup.
- **Details & trailers** — open any title for its synopsis and watch an available YouTube trailer in the same view.
- **Caching & loading states** — catalog collections are cached in Redux to avoid refetching, and mood search shows skeleton placeholders while it loads.

## Tech stack

| Layer | Technology |
| --- | --- |
| UI | React 19, React Router 7 |
| State | Redux Toolkit 2 (user + movies slices) |
| Auth | Firebase Authentication (Google provider) |
| AI | Google Gemini via `@google/genai` |
| Catalog data | The Movie Database (TMDB) API |
| Backend | Vercel serverless functions (`api/`) |
| Tooling | Create React App (`react-scripts` 5), React Testing Library |

## Architecture

Secrets never reach the browser. The client talks to two thin serverless handlers,
which run on Vercel in production and via the dev proxy (`src/setupProxy.js`) locally:

```
Browser ──▶ /api/tmdb            ──▶ TMDB API        (server-side key)
        └─▶ /api/recommendations ──▶ Gemini API      (server-side key)
                                     ▲
                                     └─ verifies the Firebase ID token first
```

- **`api/tmdb.js`** — a GET proxy with a strict path allowlist and cache headers. Reads `TMDB_KEY`.
- **`api/recommendations.js`** — a POST handler that verifies the caller's Firebase ID token
  (via the Identity Toolkit `accounts:lookup` endpoint) before calling Gemini. Reads
  `GEMINI_API_KEY` and `REACT_APP_FIREBASE_API_KEY`.
- **`src/setupProxy.js`** — mounts the same two handlers on the CRA dev server, so local and
  deployed behavior match.

## Getting started

**Prerequisites:** Node.js 18+ and npm.

1. **Install dependencies**

   ```bash
   npm ci
   ```

2. **Configure Firebase**
   - Enable the **Google** sign-in provider.
   - Add `localhost` (and your production host, e.g. `your-app.vercel.app`) under
     **Authentication → Settings → Authorized domains**.

3. **Create `.env`** beside `package.json` (it's git-ignored):

   ```dotenv
   TMDB_KEY=your_tmdb_read_access_token_or_v3_api_key
   GEMINI_API_KEY=your_gemini_api_key
   REACT_APP_FIREBASE_API_KEY=your_firebase_web_api_key
   # optional
   GEMINI_MODEL=gemini-flash-lite-latest
   ```

4. **Run the dev server**

   ```bash
   npm start
   ```

   Open http://localhost:3000. Restart the server after editing `.env`.

### Environment variables

| Variable | Required | Scope | Notes |
| --- | --- | --- | --- |
| `TMDB_KEY` | Yes | Server | TMDB v4 read access token **or** 32-char v3 API key. |
| `GEMINI_API_KEY` | Yes | Server | Used only by `api/recommendations.js`. |
| `REACT_APP_FIREBASE_API_KEY` | Yes | Public | Firebase web config; safe to expose (see below). |
| `GEMINI_MODEL` | No | Server | Overrides the default Gemini model. |

> **On the Firebase key:** Firebase web API keys are public client configuration, not secrets —
> they ship in every Firebase web app. Enforce real protection in the Firebase console with
> **Authorized domains**, locked-down security rules, and an API-key restriction (HTTP referrer).
> Server-only secrets (`TMDB_KEY`, `GEMINI_API_KEY`) intentionally carry **no** `REACT_APP_` prefix
> so Create React App never bundles them.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm start` | Run the dev server at http://localhost:3000 |
| `npm run build` | Produce the production bundle in `build/` |
| `npm test -- --watchAll=false` | Run the test suite once |

## Deploy on Vercel

1. Push the repository to GitHub.
2. In Vercel, **Add New → Project**, import the repo.
3. Framework preset: **Create React App** · Build command: `npm run build` · Output directory: `build`.
   Vercel also serves the functions in `api/` automatically.
4. Add the environment variables above in **Settings → Environment Variables**
   (at minimum `REACT_APP_FIREBASE_API_KEY`, `TMDB_KEY`, `GEMINI_API_KEY`).
   `REACT_APP_*` values are inlined **at build time**, so redeploy after changing them.
5. Add the assigned production hostname to Firebase Authentication's **Authorized domains**.

The rewrite in `vercel.json` serves `index.html` for `/browse`, so deep links work on refresh.

## Project structure

```
api/                Serverless handlers (tmdb proxy, AI recommendations)
public/             Static assets (index.html, favicon, hero image)
src/
  components/        Login, Browse, GptSearch, MovieList, TitleDetails, Trailer, Head
  hooks/             useCollection (fetch + cache collections)
  utils/             firebase, tmdb client, Redux store + slices, language strings
  setupProxy.js      Dev server mounts the same api/ handlers
vercel.json          SPA rewrite for /browse
```

## Roadmap

- Persist a watchlist per user.
- Add more locales beyond English / Hindi / Spanish.

## Acknowledgements

Catalog data from [TMDB](https://www.themoviedb.org/). This product uses the TMDB API but is
not endorsed or certified by TMDB. Recommendations are generated with Google Gemini.
