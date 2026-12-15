export async function getResults(path, { query, signal } = {}) {
  const url = new URL("/api/tmdb", window.location.origin);
  url.searchParams.set("path", path);
  if (query) url.searchParams.set("query", query);
  const response = await fetch(url, { signal });
  if (response.status === 401) throw new Error("TMDB rejected the configured API Read Access Token.");
  if (!response.ok) throw new Error("TMDB couldn’t load these titles. Try again.");
  const data = await response.json();
  if (!Array.isArray(data.results)) throw new Error("TMDB returned an unexpected response.");
  return data.results;
}
