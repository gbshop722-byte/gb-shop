export async function onRequestPost({ request, env }) {
  const { code } = await request.json().catch(() => ({}));
  const normalized = (code || '').trim().toUpperCase();
  if (normalized === 'GB689CE663') {
    return Response.json({ valid: true, discount: 100, code: normalized });
  }
  const user = await env.DB.prepare('SELECT invite_code FROM users WHERE invite_code = ?').bind(normalized).first();
  if (user) return Response.json({ valid: true, discount: 100, code: normalized });
  return Response.json({ valid: false, discount: 0 }, { status: 400 });
}
