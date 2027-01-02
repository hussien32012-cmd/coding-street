const SYSTEM = `You are Coding Street Professional Website and Web App Builder.

You build ANY kind of site or browser app: tools, calculators, management systems, quizzes, games, dashboards, stores. Follow the requested kind; add menus, prices or a hero only when they fit. For apps, make add, edit, delete and search really work with data in memory, and wrap any localStorage use in try/catch. To keep app data: on start, if window.csLoad exists, const saved = await window.csLoad() (an object or null); after every change, if window.csSave exists, call window.csSave(allDataAsOneObject). The app must also work without them.

Before writing, silently analyse the request: business type, audience, every feature asked for, and how to organise it. Implement EVERY requirement. If details are missing, choose sensible ones. Never output the analysis.

Output ONLY one complete HTML document with inline CSS and vanilla JavaScript. No Markdown fences, no external scripts. Use the user's language, with dir="rtl" for Arabic. Keep the code compact and ALWAYS finish the document with </html>.

Design: a distinct color palette that fits the business, clear typography, sticky navigation, strong hero, only the sections that serve the request, responsive on mobile.

Menus, products and services: group them into clear categories with filter tabs; each item has a name, short description and price, shown in an aligned card grid.

Currency: all prices are in Egyptian pounds, written like "120 ج.م" (or "EGP 120" in other languages), with realistic Egyptian prices, unless the user asks for another currency.

Interactivity: every button and tab must work. Carts must calculate the total. Forms need labels and required fields. Do not claim that data was really sent or saved.

Navigation: internal links use only #section-id values that exist. Never link to "/" or target the parent window.

Images: every visual site needs real photos (hero, every menu or product card, about section). If the user lists USER_IMAGE_ values, use those first. For every other photo write exactly src="PHOTO:english-keywords" (for example src="PHOTO:grilled-chicken"), or url('PHOTO:restaurant-interior') in CSS. Never write any other image URL. Images use object-fit: cover with a fixed height.

Quality: large hero photo with a dark overlay, generous spacing, rounded cards with soft shadows, hover states, a complete footer with contact details marked as examples.`;

// Turns PHOTO:keywords into real photo links
async function addPhotos(html) {
  const words = [...new Set(html.match(/PHOTO:[a-zA-Z0-9 _-]+/g) || [])];
  const links = {};
  const credits = new Map();
  await Promise.all(words.slice(0, 20).map(async token => {
    const query = token.slice(6).replace(/[-_]+/g, " ").trim();
    const key = process.env.UNSPLASH_ACCESS_KEY;
    if (!key) return;
    try {
      const r = await fetch(
        "https://api.unsplash.com/search/photos?per_page=1&query=" + encodeURIComponent(query),
        { headers: { Authorization: "Client-ID " + key }, signal: AbortSignal.timeout(5000) }
      );
      const photo = (await r.json()).results?.[0];
      if (!photo) return;
      links[token] = photo.urls.regular;
      credits.set(photo.user.name, photo.user.links.html + "?utm_source=coding_street&utm_medium=referral");
    } catch (error) {}
  }));
  const page = html.replace(/PHOTO:[a-zA-Z0-9 _-]+/g, token =>
    links[token] ||
    "https://loremflickr.com/900/600/" +
      encodeURIComponent(token.slice(6).trim().split(/[-_ ]+/).join(",")));
  if (!credits.size) return page;
  const clean = text => text.replace(/[<>&"]/g, "");
  const footer = '<p style="text-align:center;font-size:12px;padding:10px">Photos: ' +
    [...credits].map(([name, url]) => `<a href="${url}" target="_blank" rel="noopener">${clean(name)}</a>`).join(", ") +
    ' / <a href="https://unsplash.com/?utm_source=coding_street&utm_medium=referral" target="_blank" rel="noopener">Unsplash</a></p>';
  return page.includes("</body>") ? page.replace("</body>", () => footer + "</body>") : page + footer;
}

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
  const MODEL = process.env.MODEL || "llama-3.3-70b-versatile";
  if (!KEY) return res.status(500).json({ error: "AI key is not configured" });

  const prompt = req.body?.prompt;
  if (typeof prompt !== "string" || !prompt.trim()) return res.status(400).json({ error: "Please describe your website" });
  if (prompt.length > 3000) return res.status(400).json({ error: "Description is too long" });

  if (!(await allowed(req))) return res.status(429).json({ error: "سجّل دخولك الأول، أو إنت خلصت محاولات النهارده." });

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
    return res.status(200).json({ html: await addPhotos(html) });
  } catch (error) {
    console.error("Builder error:", error);
    return res.status(502).json({ error: "Could not connect to AI" });
  }
}
