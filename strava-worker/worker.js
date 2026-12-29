// Worker de Cloudflare para conectar la app "Diario de entrenamiento" con Strava.
//
// Qué hace, y nada más:
//   POST /config   -> devuelve el Client ID (no es secreto) para armar el enlace de "Conectar".
//   POST /token    -> cambia el código de autorización de Strava por las llaves de acceso.
//   POST /refresh  -> renueva la llave de acceso cuando caduca (cada 6 horas).
//   POST /revoke   -> desconecta la app de tu cuenta de Strava.
//
// Reglas:
//   - Solo acepta peticiones que vengan de https://automatizaciones100.github.io.
//   - No guarda nada: ni actividades ni llaves. Las actividades las pide la app directamente a Strava.
//   - No escribe llaves, códigos ni el secreto en los registros.
//
// Necesita dos valores en Cloudflare (Settings > Variables and Secrets):
//   STRAVA_CLIENT_ID      tipo Text    (el Client ID de strava.com/settings/api)
//   STRAVA_CLIENT_SECRET  tipo Secret  (el Client Secret; nunca en este archivo ni en GitHub)

const ALLOWED_ORIGIN = 'https://automatizaciones100.github.io';
const STRAVA_TOKEN_URL = 'https://www.strava.com/oauth/token';
const STRAVA_REVOKE_URL = 'https://www.strava.com/oauth/revoke';
// Códigos y llaves de Strava: letras, números y pocos signos, longitud razonable.
const TOKEN_RE = /^[A-Za-z0-9._~-]{10,200}$/;

function cors() {
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '600',
    Vary: 'Origin',
  };
}

function reply(status, body, origin) {
  const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  if (origin === ALLOWED_ORIGIN) Object.assign(headers, cors());
  return new Response(JSON.stringify(body), { status, headers });
}

// Solo lo que la app necesita; nunca se devuelve nada del secreto.
function tokensOut(d) {
  return {
    access_token: d.access_token,
    refresh_token: d.refresh_token,
    expires_at: d.expires_at,
    scope: typeof d.scope === 'string' ? d.scope : undefined,
  };
}

async function readJson(request) {
  const type = request.headers.get('Content-Type') || '';
  if (!type.includes('application/json')) return null;
  const text = await request.text();
  if (text.length > 2000) return null;
  try { const o = JSON.parse(text); return o && typeof o === 'object' ? o : null; } catch { return null; }
}

async function callStrava(url, init) {
  let res;
  try { res = await fetch(url, init); } catch { return { ok: false, status: 502 }; }
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  return { ok: res.ok, status: res.status, data };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';

    // Cualquier petición que no venga de la app se rechaza, sin pistas.
    if (origin !== ALLOWED_ORIGIN) return reply(403, { error: 'origen no permitido' }, origin);

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors() });
    if (request.method !== 'POST') return reply(405, { error: 'método no permitido' }, origin);

    const id = env.STRAVA_CLIENT_ID, secret = env.STRAVA_CLIENT_SECRET;
    if (!id || !secret) {
      console.log('Falta configurar STRAVA_CLIENT_ID o STRAVA_CLIENT_SECRET');
      return reply(500, { error: 'worker sin configurar' }, origin);
    }

    const path = new URL(request.url).pathname;

    if (path === '/config') return reply(200, { client_id: String(id) }, origin);

    const body = await readJson(request);
    if (!body) return reply(400, { error: 'petición no válida' }, origin);

    if (path === '/token' || path === '/refresh') {
      const isCode = path === '/token';
      const value = isCode ? body.code : body.refresh_token;
      if (typeof value !== 'string' || !TOKEN_RE.test(value)) return reply(400, { error: 'petición no válida' }, origin);
      const form = new URLSearchParams({ client_id: String(id), client_secret: String(secret), grant_type: isCode ? 'authorization_code' : 'refresh_token' });
      form.set(isCode ? 'code' : 'refresh_token', value);
      const r = await callStrava(STRAVA_TOKEN_URL, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: form });
      if (!r.ok || !r.data || !r.data.access_token) {
        console.log(`Strava rechazó ${isCode ? 'la conexión' : 'la renovación'} (estado ${r.status})`);
        return reply(r.status === 400 || r.status === 401 ? 401 : 502, { error: 'strava no aceptó la petición' }, origin);
      }
      return reply(200, tokensOut(r.data), origin);
    }

    if (path === '/revoke') {
      const token = body.token;
      if (typeof token !== 'string' || !TOKEN_RE.test(token)) return reply(400, { error: 'petición no válida' }, origin);
      const basic = btoa(`${id}:${secret}`);
      const r = await callStrava(STRAVA_REVOKE_URL, { method: 'POST', headers: { Authorization: `Basic ${basic}`, 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ token }) });
      if (!r.ok) {
        console.log(`Strava no confirmó la desconexión (estado ${r.status})`);
        return reply(502, { error: 'strava no confirmó la desconexión' }, origin);
      }
      return reply(200, { ok: true }, origin);
    }

    return reply(404, { error: 'no existe' }, origin);
  },
};
