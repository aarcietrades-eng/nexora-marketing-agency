import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.90.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://nexora-marketing-agency.pages.dev",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return json({ error: "Authentication required" }, 401);
  const url = Deno.env.get("SUPABASE_URL")!;
  const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
  const client = createClient(url, anon, { global: { headers: { Authorization: authHeader } }, auth: { persistSession: false } });
  const { data: { user }, error: userError } = await client.auth.getUser();
  if (userError || !user) return json({ error: "Invalid or expired session" }, 401);
  const { data: member, error: memberError } = await client.from("team_members").select("role,access_status").eq("user_id", user.id).maybeSingle();
  if (memberError || !member || member.access_status !== "active") return json({ error: "Active NEXORA team access is required" }, 403);

  const apiKey = Deno.env.get("GROQ_API_KEY");
  if (!apiKey) return json({ error: "AI provider is not configured yet. Add GROQ_API_KEY to Supabase Edge Function secrets, then retry. Your creative request has been saved." }, 503);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Invalid JSON body" }, 400); }
  const allowedModes = ["text_to_ad", "image_to_ad", "video_to_video"];
  const mode = String(body.mode || "");
  const brand = String(body.brand || "").trim().slice(0, 140);
  const brief = String(body.brief || "").trim().slice(0, 5000);
  const platform = String(body.platform || "Instagram Reels").slice(0, 80);
  if (!allowedModes.includes(mode) || brand.length < 1 || brief.length < 12) return json({ error: "Provide a valid mode, brand and campaign brief." }, 400);

  let mediaNote = "No source media was uploaded.";
  const assetPath = typeof body.asset_path === "string" ? body.asset_path : "";
  if (assetPath) {
    if (!assetPath.startsWith(user.id + "/") || assetPath.includes("..")) return json({ error: "Invalid source asset path" }, 400);
    const { data: signed, error: signedError } = await client.storage.from("agency-assets").createSignedUrl(assetPath, 120);
    if (signedError || !signed) return json({ error: "Could not access the private source asset" }, 400);
    mediaNote = "A source file was uploaded to private storage. Its temporary signed URL is available for a future media-aware provider, but this text generation step does not claim to analyse or render that file.";
  }
  const modeInstruction = mode === "text_to_ad"
    ? "Create a complete advertising concept from the brief."
    : mode === "image_to_ad"
    ? "Create an ad concept and a detailed image-to-ad production direction based on the supplied brief. Do not claim to have visually inspected the uploaded image."
    : "Create a practical video-to-video edit brief: opening hook, shot-by-shot edit plan, pacing, transitions, captions, sound direction and final CTA. Do not claim to render or transform the source video.";
  const prompt = `You are NEXORA, a senior performance creative director. ${modeInstruction}
Brand/product: ${brand}
Platform: ${platform}
Brief: ${brief}
Source media: ${mediaNote}
Return: campaign angle, 3 hook options, primary ad copy, short-form script with scene/timing notes, on-screen text, CTA, caption, and 3 variations. Be concrete, platform-native and truthful. Do not invent product claims, testimonials, guarantees or statistics. Keep output under 900 words.`;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: "Bearer " + apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({ model: Deno.env.get("GROQ_TEXT_MODEL") || "llama-3.3-70b-versatile", temperature: 0.7, max_tokens: 1300, messages: [{ role: "system", content: "You are a precise, ethical advertising creative strategist." }, { role: "user", content: prompt }] }),
    });
    const result = await response.json();
    if (!response.ok) return json({ error: "AI provider request failed", detail: result?.error?.message || "Provider unavailable" }, 502);
    const output = result?.choices?.[0]?.message?.content;
    if (!output) return json({ error: "The AI provider returned an empty response." }, 502);
    return json({ output, mode, rendered_media: false, note: mode === "video_to_video" ? "This is an edit plan, not a rendered video." : mode === "image_to_ad" ? "This is a creative direction; uploaded image analysis/rendering requires a vision/media provider." : "Text creative generated successfully." });
  } catch (error) {
    console.error("generate-ad provider error", error);
    return json({ error: "AI provider could not be reached. Try again shortly." }, 502);
  }
});
