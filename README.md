# Netflix GPT

Discover movies and TV shows by title or by mood. Ask for “a funny mystery for a rainy evening,” open a recommendation to read its synopsis, and watch an available trailer in the same view.

**Live demo (placeholder)** · [Netflix GPT](https://netflix-gpt.example.com)

## How it works

- **Sign in with Google.** Firebase Authentication manages the session and access to the browse screen.
- **Browse the catalog.** Switch between movie and television collections, including trending movies, top-rated titles, and shows airing today.
- **Search by mood.** Gemini suggests titles and TMDB supplies their posters and details. The results grid shows loading placeholders while the request runs. If recommendations are unavailable, search falls back to a title lookup.

React and Redux Toolkit power the interface. The two Node.js handlers in `api/` serve catalog and recommendation requests both locally and on Vercel.

## Run locally

1. Install Node.js 24 and run `npm ci` from the repository root.
2. In Firebase Authentication, enable the Google sign-in provider and add `localhost` under **Settings → Authorized domains**. The current app uses Firebase project `netflix-gpt-16455`.
3. Create one file named `.env` beside `package.json` and fill in the values below. Git ignores this file.

   ```dotenv
   TMDB_KEY=your_tmdb_read_access_token_or_v3_api_key
   GEMINI_API_KEY=your_gemini_api_key
   REACT_APP_FIREBASE_API_KEY=your_firebase_web_api_key
   ```

4. Run `npm start` and open [localhost:3000](http://localhost:3000). Restart the server after changing `.env`.

The server reads the TMDB and Gemini credentials. The Firebase web API key is public client configuration for Google sign-in.

## Checks

| Command | Purpose |
| --- | --- |
| `npm test -- --watchAll=false --runInBand` | Run the interaction tests once |
| `npm run build` | Create the production frontend in `build/` |

## Deploy on Vercel

Push the current code to GitHub. In the Vercel dashboard, select **Add New → Project**, choose the GitHub repository, and click **Import**. Select **Create React App**, use the repository root, run `npm run build`, and publish `build`. Vercel also serves the functions in `api/`. The rewrite in `vercel.json` supports refreshing `/browse`.

Set the three variables listed above in the project's **Production** environment before deploying. Add the assigned production hostname to Firebase Authentication's **Authorized domains**, then test Google sign-in and a recommendation search. Replace the placeholder live demo link above with your production URL.
