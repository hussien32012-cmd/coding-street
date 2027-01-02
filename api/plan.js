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
  const { idea } = req.body || {};
  if (typeof idea !== "string" || !idea.trim() || idea.length > 2500) return res.status(400).json({ error: "اكتب فكرتك" });
  if (!(await allowed(req))) return res.status(429).json({ error: "سجّل دخولك الأول، أو إنت خلصت محاولات النهارده." });
  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
      body: JSON.stringify({
        model: process.env.MODEL || "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: "اكتب خطة قصيرة لموقع أو تطبيق ويب من صفحة واحدة حسب طلب المستخدم وبلغته: الأقسام أو الشاشات، والمميزات، والألوان. نقاط بسيطة تبدأ بشرطة، بدون Markdown أو كود، في حدود 100 كلمة. لا تعد بدفع إلكتروني أو سيرفر." },
          { role: "user", content: idea }
        ],
        max_completion_tokens: 1500
      })
    });
    const data = await response.json();
    const text = data.choices?.[0]?.message?.content;
    if (!response.ok || !text) return res.status(502).json({ error: data.error?.message || "تعذر عمل الخطة" });
    return res.status(200).json({ text });
  } catch (error) {
    return res.status(502).json({ error: "تعذر الاتصال" });
  }
}
