// Cloudflare Pages Function: POST /api/signup
// Needs a D1 binding named DB (Pages > Settings > Bindings) with schema.sql applied.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function onRequestPost({ request, env }) {
  let body;
  try { body = await request.json(); } catch { return json({ ok: false, error: 'bad_json' }, 400); }
  const email = String(body.email || '').trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 254) return json({ ok: false, error: 'bad_email' }, 400);
  const source = String(body.source || 'landing').slice(0, 32);
  await env.DB.prepare(
    'INSERT INTO signups (email, source, created_at) VALUES (?1, ?2, ?3) ON CONFLICT(email) DO NOTHING'
  ).bind(email, source, new Date().toISOString()).run();
  return json({ ok: true });
}

export function onRequest() {
  return json({ ok: false, error: 'method_not_allowed' }, 405);
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
}
