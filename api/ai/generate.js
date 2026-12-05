const json = (res, status, body) => res.status(status).json(body);

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 12;
const requests = globalThis.__orbitAiRequests || (globalThis.__orbitAiRequests = new Map());

function rateLimit(req) {
  const forwarded = req.headers["x-forwarded-for"];
  const ip = (Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(",")[0]) || "unknown";
  const now = Date.now();
  const record = requests.get(ip);
  if (!record || now - record.start > WINDOW_MS) {
    requests.set(ip, { start: now, count: 1 });
    return true;
  }
  if (record.count >= MAX_REQUESTS) return false;
  record.count += 1;
  return true;
}

async function callOpenAI(prompt, tone) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_NOT_CONFIGURED");
  const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: "You are an expert social media copywriter. Write platform-ready social copy with a strong hook, useful body, clear call to action, and relevant hashtags. Do not invent facts. Match the requested tone: " + tone + ". Return only the finished copy." },
        { role: "user", content: prompt }
      ],
      temperature: 0.8,
      max_tokens: 700
    })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error?.message || "OpenAI request failed (" + response.status + ").");
  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("OpenAI returned an empty response.");
  return text;
}

async function callGemini(prompt, tone) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_NOT_CONFIGURED");
  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
    method: "POST",
    headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      input: "You are an expert social media copywriter. Write platform-ready social copy with a strong hook, useful body, clear call to action, and relevant hashtags. Do not invent facts. Match this tone: " + tone + ". Return only the finished copy.\n\nBrief: " + prompt
    })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error?.message || "Gemini request failed (" + response.status + ").");
  const stepText = Array.isArray(data.steps)
    ? data.steps
        .filter(step => step.type === "model_output")
        .flatMap(step => Array.isArray(step.content) ? step.content : [])
        .filter(part => part.type === "text" && typeof part.text === "string")
        .map(part => part.text)
        .join("\n")
        .trim()
    : "";
  const outputText = Array.isArray(data.outputs)
    ? data.outputs.map(item => typeof item.text === "string" ? item.text : "").join("\n").trim()
    : "";
  const text = (typeof data.output_text === "string" ? data.output_text.trim() : "")
    || stepText
    || outputText;
  if (!text) {
    const state = data.status ? " (status: " + data.status + ")" : "";
    throw new Error("Gemini returned no text output" + state + ". Check the model response and API access.");
  }
  return text;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return json(res, 405, { error: "Method not allowed." });
  const origin = req.headers.origin;
  const host = req.headers.host;
  if (origin && host && new URL(origin).host !== host) return json(res, 403, { error: "Cross-origin requests are not allowed." });
  if (!rateLimit(req)) return json(res, 429, { error: "Too many AI requests. Please wait a few minutes." });

  const { prompt, tone = "Friendly", provider = "auto" } = req.body || {};
  if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 2000) {
    return json(res, 400, { error: "Prompt is required and must be under 2,000 characters." });
  }
  if (!["Friendly", "Professional", "Bold", "Educational", "Witty"].includes(tone)) {
    return json(res, 400, { error: "Invalid writing tone." });
  }
  if (!["auto", "openai", "gemini"].includes(provider)) return json(res, 400, { error: "Invalid AI provider." });

  const available = { openai: Boolean(process.env.OPENAI_API_KEY), gemini: Boolean(process.env.GEMINI_API_KEY) };
  const order = provider === "auto" ? ["openai", "gemini"] : [provider];
  const failures = [];
  for (const name of order) {
    if (!available[name]) { failures.push(name + " is not configured"); continue; }
    try {
      const text = name === "openai" ? await callOpenAI(prompt.trim(), tone) : await callGemini(prompt.trim(), tone);
      return json(res, 200, { text, provider: name });
    } catch (error) {
      failures.push(name + ": " + error.message);
      if (provider !== "auto") break;
    }
  }
  const hasAny = available.openai || available.gemini;
  return json(res, hasAny ? 502 : 503, {
    error: hasAny ? "AI provider request failed. " + failures.join(" | ") : "No AI provider is configured yet. Add OPENAI_API_KEY and/or GEMINI_API_KEY in Vercel."
  });
}
