// Publica AURA desde este equipo con un túnel gratuito de Cloudflare (sin cuenta).
// Uso (en frontend/):  npm run compartir            → usa el dist/ ya compilado
//                      npm run compartir -- --compilar  → compila antes
// Requiere cloudflared:  winget install --id Cloudflare.cloudflared
//
// Levanta tres procesos y los cierra juntos con Ctrl+C:
//   · API     (backend, 127.0.0.1:4054, lee backend/.env)
//   · web     (servidor de producción, 127.0.0.1:4046; solo el túnel llega a él)
//   · túnel   (https://<aleatorio>.trycloudflare.com → web)
// La URL del túnel cambia en cada arranque; se pasa sola al API como origen permitido.
// Los datos (backend/datos/aura.db) y los videos se quedan en este equipo: debe seguir encendido.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const FRONTEND = fileURLToPath(new URL('../', import.meta.url));
const BACKEND = join(FRONTEND, '../backend');
const PUERTO_WEB = Number(process.env.PUERTO_WEB ?? 4046);
const PUERTO_API = Number(process.env.PUERTO_API ?? 4054);
const esWindows = process.platform === 'win32';

const procesos = [];
let cerrando = false;
function cerrar(codigo = 0) {
  if (cerrando) return;
  cerrando = true;
  for (const p of procesos) if (p.exitCode === null) p.kill();
  setTimeout(() => process.exit(codigo), 500);
}
process.on('SIGINT', () => cerrar(0));
process.on('SIGTERM', () => cerrar(0));

function lanzar(nombre, comando, args, opciones) {
  const p = spawn(comando, args, { ...opciones, stdio: ['ignore', 'pipe', 'pipe'] });
  procesos.push(p);
  const prefijo = (d) => String(d).split(/\r?\n/).filter(Boolean).forEach((l) => console.log(`[${nombre}] ${l}`));
  p.stdout.on('data', prefijo);
  p.stderr.on('data', prefijo);
  p.on('exit', (c) => {
    if (!cerrando) {
      console.error(`\n[${nombre}] terminó (código ${c}). Cerrando todo.`);
      cerrar(1);
    }
  });
  return p;
}

// 1 · cloudflared instalado
if (spawnSync('cloudflared', ['--version'], { stdio: 'ignore', shell: esWindows }).status !== 0) {
  console.error('Falta cloudflared. Instálalo con:\n  winget install --id Cloudflare.cloudflared\ny abre una terminal nueva.');
  process.exit(1);
}

// 2 · Compilación (opcional)
if (process.argv.includes('--compilar') || !existsSync(join(FRONTEND, 'dist/index.html'))) {
  console.log('Compilando el frontend…');
  const r = spawnSync('npm', ['run', 'build'], { cwd: FRONTEND, stdio: 'inherit', shell: esWindows });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

// 3 · Túnel: se arranca primero para conocer la URL pública
const tunel = lanzar('túnel', 'cloudflared', ['tunnel', '--no-autoupdate', '--url', `http://127.0.0.1:${PUERTO_WEB}`], { shell: esWindows });
const url = await new Promise((ok, falla) => {
  const t = setTimeout(() => falla(new Error('cloudflared no entregó una URL en 60 s.')), 60_000);
  const buscar = (d) => {
    const m = /https:\/\/[a-z0-9-]+\.trycloudflare\.com/.exec(String(d));
    if (m) {
      clearTimeout(t);
      ok(m[0]);
    }
  };
  tunel.stdout.on('data', buscar);
  tunel.stderr.on('data', buscar);
}).catch((e) => {
  console.error(e.message);
  cerrar(1);
});
if (!url) await new Promise(() => {});

// 4 · API: solo local; el origen público es la URL del túnel (HTTPS → cookie segura)
lanzar('api', process.execPath, ['--env-file-if-exists=.env', 'src/servidor.ts'], {
  cwd: BACKEND,
  env: {
    ...process.env,
    PUERTO: String(PUERTO_API),
    HOST: '127.0.0.1',
    ORIGENES_PERMITIDOS: url,
    COOKIE_SEGURA: 'true',
    CONFIAR_PROXY: 'true',
    NODE_ENV: 'production',
    // Varias personas pueden registrarse a la vez durante una demostración
    LIMITE_REGISTRO: process.env.LIMITE_REGISTRO ?? '30',
  },
});

// 5 · Web: solo en 127.0.0.1 (nadie llega sin pasar por el túnel), con la IP real del visitante
lanzar('web', process.execPath, ['servidor/servidor.mjs'], {
  cwd: FRONTEND,
  env: {
    ...process.env,
    PUERTO: String(PUERTO_WEB),
    HOST: '127.0.0.1',
    API_URL: `http://127.0.0.1:${PUERTO_API}`,
    BASE_PATH: '/',
    HTTPS_PUBLICO: 'true',
    CABECERA_IP_CLIENTE: 'cf-connecting-ip',
  },
});

// 6 · Espera a que todo responda (si algo falla, no se anuncia la URL)
let listo = false;
for (let i = 0; i < 60 && !listo && !cerrando; i++) {
  try {
    listo = (await fetch(`http://127.0.0.1:${PUERTO_WEB}/api/salud`)).ok;
  } catch {}
  if (!listo) await new Promise((r) => setTimeout(r, 500));
}
if (!listo) {
  if (!cerrando) console.error('El API o la web no respondieron. Revisa los mensajes de arriba (¿puerto ocupado? usa PUERTO_API / PUERTO_WEB).');
  cerrar(1);
  await new Promise(() => {});
}
console.log(`\n  AURA está publicada en:\n\n    ${url}\n\n  (puede tardar unos segundos en responder la primera vez)`);
console.log('  Deja esta terminal abierta y el equipo encendido. Ctrl+C para cerrar.\n');
