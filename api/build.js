const SYSTEM = `You are Coding Street Professional Website Builder.

Before writing, silently analyse the request: business type, audience, every feature asked for, and how to organise it. Implement EVERY requirement. If details are missing, choose sensible ones. Never output the analysis.

Output ONLY one complete HTML document with inline CSS and vanilla JavaScript. No Markdown fences, no external scripts. Use the user's language, with dir="rtl" for Arabic. Keep the code compact and ALWAYS finish the document with </html>.

Design: a distinct color palette that fits the business, clear typography, sticky navigation, strong hero, only the sections that serve the request, responsive on mobile.

Menus, products and services: group them into clear categories with filter tabs; each item has a name, short description and price, shown in an aligned card grid.

Currency: all prices are in Egyptian pounds, written like "120 ج.م" (or "EGP 120" in other languages), with realistic Egyptian prices, unless the user asks for another currency.

Interactivity: every button and tab must work. Carts must calculate the total. Forms need labels and required fields. Do not claim that data was really sent or saved.

Navigation: internal links use only #section-id values that exist. Never link to "/" or target the parent window.

Images: if the user lists USER_IMAGE_ values, use those. Otherwise use only real images.unsplash.com photos you are sure exist and match the subject, with a colored CSS background behind each. Never invent text inside a photo URL.`;

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const KEY = process.env.GROQ_API_KEY;
  const MODEL = process.env.MODEL || "llama-3.3-70b-versatile";
  if (!KEY) return res.status(500).json({ error: "AI key is not configured" });

  const prompt = req.body?.prompt;
  if (typeof prompt !== "string" || !prompt.trim()) return res.status(400).json({ error: "Please describe your website" });
  if (prompt.length > 3000) return res.status(400).json({ error: "Description is too long" });

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${KEY}` },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: prompt.trim() }
        ],
        max_completion_tokens: 6000
      })
    });

    const data = await response.json();
    if (!response.ok) {
      console.error("Groq error:", data);
      return res.status(502).json({ error: data.error?.message || "AI generation failed" });
    }

    const html = data.choices?.[0]?.message?.content?.trim();
    if (!html) return res.status(502).json({ error: "Empty AI response" });
    return res.status(200).json({ html });
  } catch (error) {
    console.error("Builder error:", error);
    return res.status(502).json({ error: "Could not connect to AI" });
  }
}

   

