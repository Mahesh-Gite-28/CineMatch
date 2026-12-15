const { GoogleGenAI } = require("@google/genai");

module.exports = async function recommendations(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const query = req.body?.query;
  if (typeof query !== "string" || !query.trim() || query.length > 500) return res.status(400).end();
  const token = /^Bearer (\S+)$/.exec(req.headers.authorization || "")?.[1];
  if (!token) return res.status(401).end();
  const firebaseKey = process.env.REACT_APP_FIREBASE_API_KEY;
  if (!firebaseKey || !process.env.GEMINI_API_KEY) return res.status(503).end();

  try {
    const account = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + encodeURIComponent(firebaseKey), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: token }),
      signal: AbortSignal.timeout(8000)
    });
    if (!account.ok) return res.status(account.status === 400 ? 401 : 503).end();

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const result = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-flash-lite-latest",
      contents: query.trim(),
      config: {
        systemInstruction: "Recommend up to five movies or TV series for the user's request. Return only their titles.",
        responseMimeType: "application/json",
        responseSchema: { type: "ARRAY", items: { type: "STRING" } },
        abortSignal: AbortSignal.timeout(20000)
      }
    });
    const names = JSON.parse(result.text);
    if (!Array.isArray(names)) return res.status(502).end();
    res.setHeader("Cache-Control", "no-store");
    return res.json({ names: names.filter(name => typeof name === "string" && name.trim()).slice(0, 5) });
  } catch {
    return res.status(502).end();
  }
};
