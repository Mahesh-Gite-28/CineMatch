const catalog = /^(?:trending\/movie\/week|movie\/(?:now_playing|popular|top_rated|upcoming)|tv\/(?:popular|top_rated|airing_today|on_the_air)|(?:movie|tv)\/\d+\/videos|search\/multi)$/;

module.exports = async function handler(req, res) {
  const { path, query } = req.query;
  if (req.method !== "GET") return res.status(405).end();
  if (typeof path !== "string" || !catalog.test(path)) return res.status(400).end();
  const credential = process.env.TMDB_KEY?.trim();
  if (!credential) return res.status(503).end();
  const url = new URL("https://api.themoviedb.org/3/" + path);
  const headers = {};
  if (/^[a-f0-9]{32}$/i.test(credential)) url.searchParams.set("api_key", credential);
  else headers.Authorization = "Bearer " + credential;
  if (path === "search/multi") {
    if (typeof query !== "string" || !query.trim() || query.length > 500) return res.status(400).end();
    url.searchParams.set("query", query);
    url.searchParams.set("include_adult", "false");
  }
  try {
    const response = await fetch(url, { headers, signal: AbortSignal.timeout(10000) });
    if (!response.ok) return res.status(response.status).end();
    const data = await response.json();
    if (path !== "search/multi") res.setHeader("Cache-Control", "s-maxage=600");
    return res.json({ results: data.results });
  } catch {
    return res.status(502).end();
  }
};
