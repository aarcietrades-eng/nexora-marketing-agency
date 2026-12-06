const ALLOWED_ORIGINS = new Set(["https://nexora-marketing-agency.pages.dev"]);
const ALLOWED_MODELS = new Set(["llama-3.3-70b-versatile"]);
const json = (body, status = 200, origin = "") => new Response(JSON.stringify(body), {
  status,
  headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Vary": "Origin",
    ...(origin ? { "Access-Control-Allow-Origin": origin } : {})
  }
});

export async function onRequest({ request, env }) {
  const origin = request.headers.get("Origin") || "";
  if (origin && !ALLOWED_ORIGINS.has(origin)) return json({ error: "Origin not allowed." }, 403);
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Authorization, Content-Type",
      "Access-Control-Max-Age": "600",
      "Vary": "Origin"
    }});
  }
  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405, origin);
  if (!env.GROQ_API_KEY) return json({ error: "Groq backend secret is not configured for this deployment." }, 503, origin);

  const authorization = request.headers.get("Authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token || token.length > 4096) return json({ error: "Sign in is required." }, 401, origin);

  const supabaseUrl = (env.SUPABASE_URL || "https://etysivmqjtlappnqxrzw.supabase.co").replace(/\/$/, "");
  const supabaseKey = env.SUPABASE_ANON_KEY || "sb_publishable_uphxxo5va21JPZjaM2LKrQ_jZ__eq9x";
  let user;
  try {
    const authRes = await fetch(supabaseUrl + "/auth/v1/user", {
      headers: { "apikey": supabaseKey, "Authorization": "Bearer " + token }
    });
    if (!authRes.ok) return json({ error: "Your session is invalid or expired. Sign in again." }, 401, origin);
    user = await authRes.json();
  } catch {
    return json({ error: "Could not verify your account session." }, 503, origin);
  }
  if (!user?.id) return json({ error: "Account verification failed." }, 401, origin);

  try {
    const memberRes = await fetch(supabaseUrl + "/rest/v1/team_members?select=role,access_status&user_id=eq." + encodeURIComponent(user.id) + "&limit=1", {
      headers: { "apikey": supabaseKey, "Authorization": "Bearer " + token }
    });
    if (!memberRes.ok) return json({ error: "Could not verify workspace access." }, 403, origin);
    const members = await memberRes.json();
    const member = members?.[0];
    if (!member || member.access_status !== "active" || !["owner", "admin", "staff"].includes(member.role)) {
      return json({ error: "Active NEXORA workspace access is required." }, 403, origin);
    }
  } catch {
    return json({ error: "Workspace access check failed." }, 503, origin);
  }

  let input;
  try {
    const raw = await request.text();
    if (raw.length > 2048) return json({ error: "Request is too large." }, 413, origin);
    input = JSON.parse(raw || "{}");
  } catch {
    return json({ error: "Invalid JSON request." }, 400, origin);
  }
  if (input.provider !== "groq") return json({ error: "The Groq key is configured. Select Groq to test this connection." }, 400, origin);
  const model = String(input.model || "llama-3.3-70b-versatile");
  if (!ALLOWED_MODELS.has(model)) return json({ error: "This model is not enabled on the Groq test endpoint yet." }, 400, origin);

  try {
    const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + env.GROQ_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: "Connection health check. Reply with exactly: NEXORA GROQ ONLINE" }],
        temperature: 0,
        max_tokens: 20
      }),
      signal: AbortSignal.timeout(15000)
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const message = upstream.status === 401 ? "Groq rejected the configured API key. Check the Cloudflare secret." :
        upstream.status === 429 ? "Groq rate limit or quota reached. Try again later." :
        "Groq API request failed (" + upstream.status + ").";
      return json({ error: message }, 502, origin);
    }
    const reply = String(data.choices?.[0]?.message?.content || "").trim().slice(0, 160);
    if (!reply) return json({ error: "Groq returned an empty response." }, 502, origin);
    return json({ ok: true, provider: "groq", model, reply }, 200, origin);
  } catch {
    return json({ error: "Could not reach Groq. Check the backend connection and try again." }, 502, origin);
  }
}
