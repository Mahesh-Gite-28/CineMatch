import { useEffect, useRef, useState } from "react";
import { getResults } from "../utils/tmdb";
import { auth } from "../utils/firebase";
import lang from "../utils/languageConstants";
import MovieList from "./MovieList";

async function findTitles(query, signal) {
  const results = await getResults("search/multi", { query, signal });
  return results.filter(item => item.media_type === "movie" || item.media_type === "tv");
}

export default function GptSearch({ onSelect }) {
  const [language, setLanguage] = useState("en");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);

  async function search(event) {
    event.preventDefault();
    if (!query.trim() || busy) return;
    const controller = new AbortController();
    request.current = controller;
    const { signal } = controller;
    setBusy(true);
    setMessage("");
    setResults(null);
    try {
      let titles;
      try {
        const idToken = await auth.currentUser.getIdToken();
        const response = await fetch("/api/recommendations", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: "Bearer " + idToken },
          body: JSON.stringify({ query: query.trim() }),
          signal
        });
        if (!response.ok) throw new Error("Recommendations unavailable");
        const { names } = await response.json();
        const matches = await Promise.all(names.map(name => findTitles(name, signal)));
        titles = matches.map(items => items[0]).filter(Boolean);
      } catch {
        if (signal.aborted) return;
        setMessage("AI picks are unavailable. Showing title search results.");
      }
      if (!titles?.length) titles = await findTitles(query.trim(), signal);
      if (!signal.aborted) setResults([...new Map(titles.map(item => [item.media_type + item.id, item])).values()]);
    } catch (err) {
      if (!signal.aborted) setMessage(err.message);
    } finally {
      if (!signal.aborted) setBusy(false);
    }
  }

  return <main className="catalog search">
    <h1>Find a film for your mood.</h1>
    <form onSubmit={search}>
      <select aria-label="Search language" value={language} onChange={event => setLanguage(event.target.value)}>
        <option value="en">English</option><option value="hi">Hindi</option><option value="es">Spanish</option>
      </select>
      <input maxLength={500} aria-label="Search movies and television" value={query} onChange={event => setQuery(event.target.value)} placeholder={lang[language].gptSearchPlaceholder} />
      <button disabled={busy || !query.trim()}>{lang[language].search}</button>
    </form>
    {busy && <section className="shelf" role="status" aria-label="Searching for movies and TV shows">
      <h2 aria-hidden="true">Results</h2>
      <div className="grid" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="search-placeholder">
            <span className="placeholder-poster" />
            <span className="placeholder-title" />
            <span className="placeholder-year" />
          </div>
        ))}
      </div>
    </section>}
    {message && <p role="status">{message}</p>}
    {results && (results.length ? <MovieList title="Results" movies={results} onSelect={onSelect} /> : <p>No titles found. Try another search.</p>)}
  </main>;
}
