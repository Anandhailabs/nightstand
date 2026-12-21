// First-party visit counts for the landing page (no cookies). POST /api/t with a small JSON body.
// Adds the visitor's country/region/city from Cloudflare and a coarse device type, then stores it in Supabase `visits`.
const SB = "https://xzdntxfgfxrehetkreno.supabase.co/rest/v1/visits";
const KEY = "sb_publishable_F89z3GqB8Mirj5AK8eoIKA_m7tRFO96";
const s = (v, n) => (typeof v === "string" && v ? v.slice(0, n) : null);
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp|telegram/i;

export async function onRequestPost({ request, waitUntil }) {
  const ua = request.headers.get("user-agent") || "";
  if (BOT.test(ua)) return new Response(null, { status: 204 });
  let b = {};
  try { b = JSON.parse(await request.text()); } catch { return new Response(null, { status: 400 }); }
  const cf = request.cf || {};
  const site = new URL(request.url).hostname.replace(/^www\./, "");
  const meta = b.meta && typeof b.meta === "object" ? JSON.stringify(b.meta).slice(0, 900) : null;
  const row = {
    site: s(site, 40), event: s(b.event, 40) || "view", path: s(b.path, 300), ref: s(b.ref, 300),
    utm_source: s(b.us, 80), utm_medium: s(b.um, 80), utm_campaign: s(b.uc, 80),
    country: s(cf.country, 8), region: s(cf.region, 80), city: s(cf.city, 80),
    device: /ipad|tablet/i.test(ua) ? "tablet" : /mobi|android|iphone/i.test(ua) ? "mobile" : "desktop",
    vid: s(b.vid, 40), meta: meta ? JSON.parse(meta) : null,
  };
  waitUntil(fetch(SB, {
    method: "POST",
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(row),
  }).catch(() => {}));
  return new Response(null, { status: 204 });
}
