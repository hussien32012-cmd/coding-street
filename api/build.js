
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const KEY = process.env.GROQ_API_KEY;
  const MODEL = process.env.MODEL || "llama-3.3-70b-versatile";

  if (!KEY) {
    return res.status(500).json({ error: "AI key is not configured" });
  }

  const prompt = req.body?.prompt;

  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({ error: "Please describe your website" });
  }

  if (prompt.length > 3000) {
    return res.status(400).json({ error: "Description is too long" });
  }

  try {
    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${KEY}`
        },
        body: JSON.stringify({
          model: MODEL,
          messages: [
            {
              role: "system",
              content: `
You are Coding Street Professional AI Website Builder.

Create a complete, premium-quality, production-style responsive website using HTML, CSS and JavaScript.

OUTPUT:
- Return ONLY a complete HTML document.
- Include all CSS and JavaScript inside the HTML.
- Never return Markdown code fences.
- Use the same language as the user's request.
- Use beautiful typography, spacing, colors, animations and professional layouts.
- Make the design responsive for mobile, tablet and desktop.

PROFESSIONAL DESIGN:
- Create a strong hero section with a clear headline and call-to-action.
- Use a professional navigation bar.
- Add relevant sections, cards, buttons, testimonials and footer.
- Use consistent colors, shadows, borders and spacing.
- Add smooth scrolling and working interactive buttons.
- Avoid empty sections, emoji-only designs and plain text layouts.

REAL IMAGES:
- Use real photographic images, not emoji placeholders.
- Use image URLs from images.unsplash.com.
- For restaurant websites, use these real food photo URLs:
  https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1200
  https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900
  https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900
  https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=900
  https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=900
- Use relevant photos for the requested business type.
- Include image galleries or image cards where appropriate.
- Add descriptive alt text and lazy loading.
- Never use broken or invented image URLs.

NAVIGATION RULES — VERY IMPORTANT:
- The generated website must work independently inside an iframe preview.
- Every internal navigation link MUST use a section ID, such as #home, #menu, #about and #contact.
- Every navigation link must point to an existing section.
- Never use href="/", href="/index.html" or links to the host website.
- Never navigate the parent window or the top frame.
- Do not use target="_top" or target="_parent".
- Navigation must scroll inside the generated website only.
- Buttons must perform actions within the generated website.

TECHNICAL:
- Use semantic HTML5.
- Use clean, organized CSS.
- Use vanilla JavaScript.
- Do not include external scripts or external libraries.
- Ensure all sections and buttons work.
- Make the final result visually impressive and complete.

`
            },
            { role: "user", content: prompt.trim() }
          ],
          max_completion_tokens: 10000
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Groq error:", data);
      return res.status(502).json({ error: "AI generation failed" });
    }

    const html = data.choices?.[0]?.message?.content?.trim();

    if (!html) {
      return res.status(502).json({ error: "Empty AI response" });
    }

    return res.status(200).json({ html });

  } catch (error) {
    console.error("Builder error:", error);
    return res.status(502).json({ error: "Could not connect to AI" });
  }
}
