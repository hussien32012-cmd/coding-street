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
  const { html } = req.body || {};
  if (typeof html !== "string" || !html || html.length > 12000) return res.status(400).json({ error: "لا يوجد كود" });
  if (!(await allowed(req))) return res.status(429).json({ error: "سجّل دخولك الأول، أو إنت خلصت محاولات النهارده." });
  try {
    const ask = () => fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
      body: JSON.stringify({
        model: process.env.MODEL || "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: "أنت Coding، مدرس برمجة. اشرح للمبتدئ بالعربي البسيط أهم أجزاء HTML وCSS وJavaScript في هذا الكود (قد يكون مقطوعاً)، مع تمرين صغير يجربه واسم مجال يذاكره. نص عادي بدون Markdown، في حدود 200 كلمة." },
          { role: "user", content: html.slice(0, 6000) }
        ],
        max_completion_tokens: 1200
      })
    });
    let response = await ask();
    // Free plan limit: wait as long as Groq asks, then try once more
    const wait = Number(response.headers.get("retry-after"));
    if (response.status === 429 && wait > 0 && wait <= 9) {
      await new Promise(done => setTimeout(done, wait * 1000));
      response = await ask();
    }
    const data = await response.json();
    const text = data.choices?.[0]?.message?.content;
    if (!response.ok || !text) return res.status(502).json({ error: data.error?.message || "تعذر الشرح" });
    return res.status(200).json({ text });
  } catch (error) {
    return res.status(502).json({ error: "تعذر الاتصال" });
  }
}
