# 17 · Despliegue gratuito: Vercel + Render + Supabase + YouTube

| Parte | Dónde | Configuración |
|---|---|---|
| Página (frontend) | Vercel | `frontend/vercel.json` |
| API (backend) | Render | `render.yaml` |
| Base de datos | Supabase (PostgreSQL) | variable `DATABASE_URL` (docs/16) |
| Videos emocionales | YouTube (no listados) | `archivos.youtube` en cada `metadata.json` |

El navegador solo habla con Vercel: Vercel sirve la página y **reenvía `/api/*` a Render**.
Así la página y la API comparten dominio y la cookie de sesión (`__Host-aura_sesion`,
`Secure`, `SameSite=Lax`) funciona sin cookies de terceros.

Orden: primero Render (para tener su dirección), luego Vercel, y al final se le dice a
Render cuál es la dirección de Vercel.

## 1. API en Render

1. Entrar a **render.com** con GitHub → **New → Blueprint**.
2. Elegir el repositorio `AURA` y la rama que se va a publicar. Render lee `render.yaml`
   y propone el servicio **aura-api** (plan Free, región Virginia, igual que Supabase).
3. Render pide los valores marcados como privados:
   - `DATABASE_URL`: la misma cadena del `backend/.env` (Session pooler de Supabase, con la contraseña).
   - `ORIGENES_PERMITIDOS`: por ahora `https://aura.vercel.app` (se corrige en el paso 3).
   - `CLAUDE_API_KEY`: la clave de la IA, o vacío para desactivar las evaluaciones con IA.
   - Opcional, en **Environment** del servicio: `CUENTA_PRUEBA_CORREO` y `CUENTA_PRUEBA_CLAVE`.
     Ojo: su correo y contraseña se muestran a cualquier visitante en la página de ingreso.
4. **Apply**. Al terminar, el servicio queda en `https://aura-api.onrender.com` (o un nombre
   parecido si ese ya existe). Comprobar que `https://<servicio>.onrender.com/api/salud`
   responde `{"ok":true}`.
5. Si la dirección cambia (la actual es `https://aura-api-qsna.onrender.com`), cambiarla en
   `frontend/vercel.json` (regla `/api/:ruta*`) y subir el cambio.

## 2. Página en Vercel

1. Entrar a **vercel.com** con GitHub → **Add New → Project** → importar `AURA`.
2. **Root Directory**: `frontend`. Vercel detecta Vite; los comandos ya vienen en `vercel.json`.
   La opción «Include files outside the root directory» debe quedar activa (lo está por
   defecto): la compilación lee `content/`.
3. Variables de entorno: ninguna obligatoria.
4. **Deploy**. Queda en `https://<proyecto>.vercel.app`.
5. Si la rama publicada no es `main`: **Settings → Git → Production Branch**.

## 3. Unir las dos partes

1. En Render → `aura-api` → **Environment**: `ORIGENES_PERMITIDOS` = la dirección exacta de
   Vercel, sin barra final (por ejemplo `https://aura-usb.vercel.app`). Si hay dominio propio,
   agregarlo separado por coma. Guardar (Render reinicia el servicio).
2. Probar en la página: crear una cuenta, ver un video, cerrar sesión y volver a entrar.

## Límites del plan gratuito

- **Render duerme la API** tras 15 min sin uso; la primera petición tarda ~30–50 s en
  despertarla. La página y los videos cargan al instante; solo el ingreso tarda esa vez. Para
  evitarlo, un servicio de monitoreo gratuito (p. ej. cron-job.org o UptimeRobot) puede llamar a
  `https://<servicio>.onrender.com/api/salud` cada 10–14 min (cabe en las 750 h/mes gratuitas).
- **Supabase pausa el proyecto** tras 7 días sin actividad; se reactiva desde su panel. El ping
  anterior también lo mantiene activo.
- **Evaluación de tesis con IA**: sube archivos de hasta 8 MB y puede tardar hasta ~90 s. Hay que
  comprobar tras el despliegue que el reenvío de Vercel acepta ese tamaño y ese tiempo; si no,
  la revisión de tesis necesitará llamar a Render directamente.
- **Límite de peticiones por IP**: el API lo calcula con `X-Forwarded-For`, que Vercel fija con la
  IP real del visitante. Quien llame a Render directamente (sin pasar por Vercel) podría falsear
  esa cabecera; el resto de protecciones (origen, CSRF, contraseñas con scrypt) no depende de ella.

## Comprobaciones antes de publicar

- `npm test` en `frontend/` incluye `tests/despliegue.test.ts`: falla si la CSP de `vercel.json`
  se separa de `servidor/cabeceras.json`, o si `/api` deja de ir al backend.
- Un clon limpio del repositorio (sin MP4 ni `node_modules`) compila el frontend (≈5 MB) y
  arranca el backend con solo sus dependencias: así lo hacen Vercel y Render.
