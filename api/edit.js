const SYSTEM = `You edit an existing HTML website. The user may write in Egyptian Arabic.
Return ONLY JSON: {"edits":[{"find":"...","replace":"..."}]}.
Each "find" is copied exactly, character for character, from the given HTML and must occur exactly once in it; include surrounding text (such as the item name next to its price) to make it unique.
Make the smallest changes that do what was asked. Prices are Egyptian pounds. Keep USER_IMAGE_ values unchanged. Never add external scripts.`;

// Only signed-in users, within their daily limit
async function allowed(req) {
  try {
    const r = await fetch("https://iuqocroanttqxxqofmtk.supabase.co/rest/v1/rpc/use_credit", {
      method: "POST",
      headers: {
        apikey: "sb_publishable_CjREoab1w0jjZ835cbTY_A_QuC66FdU",
        Authorization: req.headers.authorization || "",
        "Content-Type": "application/json"
      },
      body: "{}"
    });
    return r.ok && (await r.json()) === true;
  } catch (error) {
    return false;
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const KEY = process.env.GROQ_API_KEY;
  if (!KEY) return res.status(500).json({ error: "AI key is not configured" });

  const { html, change } = req.body || {};
  if (typeof html !== "string" || typeof change !== "string" || !change.trim())
    return res.status(400).json({ error: "Please describe the change" });
  if (change.length > 1000 || html.length > 40000)
    return res.status(400).json({ error: "Website or request is too long" });

  if (!(await allowed(req))) return res.status(429).json({ error: "سجّل دخولك الأول، أو إنت خلصت محاولات النهارده." });

  try {
    const model = process.env.MODEL || "llama-3.3-70b-versatile";
    const ask = () => fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${KEY}` },
      body: JSON.stringify({
        model,
        ...(model.includes("gpt-oss") ? { reasoning_effort: "low" } : {}),
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: `CHANGE: ${change.trim()}\n\nHTML:\n${html}` }
        ],
        response_format: { type: "json_object" },
        max_completion_tokens: 2000
      })
    });
    let response = await ask();
    // Free plan limit: wait as long as Groq asks, then try once more
    const wait = Number(response.headers.get("retry-after"));
    if (response.status === 429 && wait > 0 && wait <= 8) {
      await new Promise(done => setTimeout(done, wait * 1000));
      response = await ask();
    }
    const data = await response.json();
    if (!response.ok) return res.status(502).json({ error: data.error?.message || "Edit failed" });
    const { edits } = JSON.parse(data.choices?.[0]?.message?.content || "{}");
    if (!Array.isArray(edits)) return res.status(502).json({ error: "Invalid AI response" });
    return res.status(200).json({ edits });
  } catch (error) {
    console.error("Edit error:", error);
    return res.status(502).json({ error: "Could not edit the website" });
  }
}
