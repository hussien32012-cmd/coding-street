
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
              content: `You are Coding Street AI Builder.
Create a complete, beautiful, responsive website using HTML, CSS and JavaScript.
Return ONLY a complete HTML document, with CSS and JavaScript included.
Do not use Markdown code fences.
Make the design modern and mobile friendly.
Use the same language as the user's description.
Do not include external scripts or external dependencies.
`
            },
            { role: "user", content: prompt.trim() }
          ],
          max_completion_tokens: 6000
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
