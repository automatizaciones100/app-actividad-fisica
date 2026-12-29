# Worker de Strava

Servidor pequeño en Cloudflare que guarda el Client Secret de Strava y hace solo tres cosas por la app:
conectar (`/token`), renovar el acceso (`/refresh`) y desconectar (`/revoke`). `/config` devuelve el Client ID,
que no es secreto.

- Solo acepta peticiones desde `https://automatizaciones100.github.io`.
- No guarda actividades ni llaves: la app pide las actividades directamente a Strava.
- No escribe llaves, códigos ni el secreto en los registros.

## Valores en Cloudflare

En el Worker, **Settings › Variables and Secrets**:

| Nombre | Tipo | Valor |
|---|---|---|
| `STRAVA_CLIENT_ID` | Text | Client ID de strava.com/settings/api |
| `STRAVA_CLIENT_SECRET` | Secret | Client Secret de strava.com/settings/api |

El Client Secret no va nunca en este repositorio.

## Aplicación en Strava

En strava.com/settings/api:

- Sitio web: `https://automatizaciones100.github.io/app-actividad-fisica/`
- Dominio de devolución de llamada: `automatizaciones100.github.io`

## Comprobar

Al abrir la dirección del Worker en el navegador debe responder `{"error":"origen no permitido"}`:
rechaza todo lo que no venga de la app.
