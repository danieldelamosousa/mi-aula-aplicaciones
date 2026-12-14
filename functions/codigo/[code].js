import { ensureDb } from '../_lib/db.js';

export async function onRequestGet(context) {
  const { env, params, request } = context;
  const origin = new URL(request.url).origin;

  try {
    await ensureDb(env.DB);
    const raw = decodeURIComponent(String(params.code || '')).trim().toUpperCase().replace(/\s+/g, '');
    const code = raw.includes('-') ? raw : (raw.length === 6 ? `${raw.slice(0, 3)}-${raw.slice(3)}` : raw);

    const session = await env.DB.prepare(
      'SELECT token, app_id, expires_at, ended_at FROM sessions WHERE code = ?'
    ).bind(code).first();

    if (!session || session.ended_at || new Date(session.expires_at).getTime() < Date.now()) {
      return Response.redirect(`${origin}/?codigo_invalido=1`, 302);
    }

    // Use canonical trailing-slash URL to avoid a 302 -> 308 redirect chain on Cloudflare Pages
    const activity = new URL(request.url).searchParams.get('actividad');
    const suffix = activity ? '&actividad=' + encodeURIComponent(activity) : '';
    const dest = `${origin}/apps/${encodeURIComponent(await env.DB.prepare("SELECT ref FROM planning WHERE kind='session' AND ref=?").bind(session.token).first() ? 'guia' : session.app_id)}/?aula=1${suffix}#sesion=${encodeURIComponent(session.token)}`;
    return Response.redirect(dest, 302);
  } catch {
    return Response.redirect(`${origin}/?codigo_invalido=1`, 302);
  }
}
