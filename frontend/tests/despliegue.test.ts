// La configuración de Vercel debe ofrecer las mismas cabeceras de seguridad que el
// servidor propio (servidor/cabeceras.json es la fuente única) y reenviar /api al backend.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const leer = (r: string) => JSON.parse(readFileSync(new URL(r, import.meta.url), 'utf8'));
const cabeceras = leer('../servidor/cabeceras.json') as { csp: string[]; otras: Record<string, string> };
const vercel = leer('../vercel.json') as {
  rewrites: Array<{ source: string; destination: string }>;
  headers: Array<{ source: string; headers: Array<{ key: string; value: string }> }>;
};

test('vercel.json: mismas cabeceras de seguridad que servidor/cabeceras.json', () => {
  const todas = vercel.headers.find((h) => h.source === '/(.*)');
  assert.ok(todas, 'falta la regla /(.*)');
  const mapa = Object.fromEntries(todas.headers.map((h) => [h.key, h.value]));
  assert.equal(mapa['Content-Security-Policy'], cabeceras.csp.join('; '), 'CSP desincronizada: copia la de servidor/cabeceras.json');
  for (const [k, v] of Object.entries(cabeceras.otras)) assert.equal(mapa[k], v, k);
  assert.match(mapa['Strict-Transport-Security'] ?? '', /max-age=\d+/);
});

test('vercel.json: /api va al backend por HTTPS y antes que el fallback de la SPA', () => {
  const api = vercel.rewrites.findIndex((r) => r.source.startsWith('/api'));
  const spa = vercel.rewrites.findIndex((r) => r.destination === '/index.html');
  assert.ok(api >= 0 && spa > api, 'la regla de /api debe ir primero');
  assert.match(vercel.rewrites[api]!.destination, /^https:\/\/[^/]+\/api\/:ruta\*$/);
  assert.ok(!new RegExp(vercel.rewrites[spa]!.source.replace(/^\//, '^/')).test('/api/salud'), 'el fallback no debe capturar /api');
});
