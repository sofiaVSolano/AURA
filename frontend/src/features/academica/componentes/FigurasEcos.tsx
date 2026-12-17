// Figuras del ejemplo de ECOS, dibujadas de verdad (no un marco con su descripción).
// Usan la paleta de la sustentación de ejemplo (descargas/ecos-sustentacion-ejemplo.pptx)
// para que la tesis y las diapositivas cuenten lo mismo con el mismo lenguaje visual.
import { useId, type ReactNode } from 'react';

const C = {
  navy: '#262352',
  morado: '#842082',
  ambar: '#B86E00',
  ambarClaro: '#F5A623',
  verde: '#1F9D5A',
  azul: '#2F6DB5',
  texto: '#2B2A3A',
  suave: '#5E5C6E',
  borde: '#C9C6D6',
  tinte: '#F8F7FB',
  lila: '#F4ECF6',
  crema: '#FFF4DF',
  blanco: '#FFFFFF',
};

/** Texto de varias líneas centrado verticalmente en `cy`. */
function Texto({
  x,
  cy,
  lineas,
  size = 13,
  peso = 400,
  color = C.texto,
  ancla = 'middle',
}: {
  x: number;
  cy: number;
  lineas: string[];
  size?: number;
  peso?: number;
  color?: string;
  ancla?: 'start' | 'middle' | 'end';
}) {
  const alto = size * 1.25;
  const y0 = cy - ((lineas.length - 1) * alto) / 2 + size * 0.35;
  return (
    <text x={x} y={y0} fontSize={size} fontWeight={peso} fill={color} textAnchor={ancla}>
      {lineas.map((l, i) => (
        <tspan key={i} x={x} dy={i ? alto : 0}>
          {l}
        </tspan>
      ))}
    </text>
  );
}

/** Lienzo común: fuente, punta de flecha propia (ids únicos por figura) y descripción accesible. */
function Lienzo({ ancho, alto, etiqueta, children }: { ancho: number; alto: number; etiqueta: string; children: (flecha: string) => ReactNode }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg
      viewBox={`0 0 ${ancho} ${alto}`}
      role="img"
      aria-label={etiqueta}
      style={{
        fontFamily: 'Calibri, Carlito, "Segoe UI", system-ui, sans-serif',
      }}
    >
      <defs>
        <marker id={`f${id}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={C.navy} />
        </marker>
      </defs>
      {children(`url(#f${id})`)}
    </svg>
  );
}

// ——— Fig. 1 · Problemática: entradas → decisión sin apoyo → salidas ———
function Problematica({ etiqueta }: { etiqueta: string }) {
  const columnas = [
    {
      titulo: 'ENTRADAS',
      color: C.navy,
      items: [['Residuo en la mano'], ['Duda: ¿aprovechable', 'u ordinario?'], ['Rótulos con', 'categorías generales']],
    },
    {
      titulo: 'DECISIÓN SIN APOYO',
      color: C.ambar,
      items: [
        ['Segundos frente', 'a la caneca'],
        ['Campañas puntuales que', 'no acompañan la decisión'],
      ],
    },
    {
      titulo: 'SALIDAS',
      color: C.morado,
      items: [['Caneca equivocada'], ['Material contaminado', '(41 %)'], ['Más residuos al', 'relleno sanitario']],
    },
  ];
  return (
    <Lienzo ancho={760} alto={330} etiqueta={etiqueta}>
      {(flecha) =>
        columnas.map((col, k) => {
          const x = 20 + k * 255;
          const desfase = col.items.length === 2 ? 38 : 0;
          return (
            <g key={col.titulo}>
              <rect x={x} y={20} width={210} height={36} rx={8} fill={col.color} />
              <Texto x={x + 105} cy={38} lineas={[col.titulo]} size={13} peso={700} color={C.blanco} />
              <rect x={x} y={66} width={210} height={244} rx={10} fill={C.tinte} stroke={C.borde} />
              {col.items.map((it, j) => (
                <g key={j}>
                  <rect x={x + 12} y={80 + desfase + j * 76} width={186} height={64} rx={8} fill={C.blanco} stroke={C.borde} />
                  <Texto x={x + 105} cy={112 + desfase + j * 76} lineas={it} />
                </g>
              ))}
              {k < 2 && <line x1={x + 214} y1={188} x2={x + 251} y2={188} stroke={C.navy} strokeWidth={2} markerEnd={flecha} />}
            </g>
          );
        })
      }
    </Lienzo>
  );
}

// ——— Fig. 2 · Diagrama de flujo PRISMA 2020 ———
function Prisma({ etiqueta }: { etiqueta: string }) {
  const fases = [
    { nombre: 'Identificación', y: 20, h: 100 },
    { nombre: 'Cribado', y: 130, h: 200 },
    { nombre: 'Inclusión', y: 340, h: 90 },
  ];
  const principales = [
    {
      y: 35,
      lineas: ['Registros identificados (n = 214)', 'IEEE Xplore, Scopus y ScienceDirect'],
      fondo: C.blanco,
    },
    {
      y: 145,
      lineas: ['Registros cribados por título', 'y resumen (n = 162)'],
      fondo: C.blanco,
    },
    {
      y: 245,
      lineas: ['Textos completos evaluados', 'para elegibilidad (n = 53)'],
      fondo: C.blanco,
    },
    {
      y: 350,
      lineas: ['Estudios incluidos en la', 'revisión (n = 28)'],
      fondo: C.crema,
    },
  ];
  const exclusiones = [
    { y: 42, lineas: ['Duplicados eliminados', '(n = 52)'] },
    { y: 152, lineas: ['Excluidos por título', 'y resumen (n = 109)'] },
    { y: 252, lineas: ['Excluidos en texto', 'completo (n = 25)'] },
  ];
  return (
    <Lienzo ancho={760} alto={440} etiqueta={etiqueta}>
      {(flecha) => (
        <>
          {fases.map((f) => (
            <g key={f.nombre}>
              <rect x={10} y={f.y} width={36} height={f.h} rx={6} fill={C.lila} />
              <text
                x={28}
                y={f.y + f.h / 2}
                fontSize={12}
                fontWeight={700}
                fill={C.morado}
                textAnchor="middle"
                transform={`rotate(-90 28 ${f.y + f.h / 2})`}
                dy={4}
              >
                {f.nombre}
              </text>
            </g>
          ))}
          {principales.map((b, k) => (
            <g key={k}>
              <rect x={75} y={b.y} width={330} height={70} rx={6} fill={b.fondo} stroke={k === 3 ? C.ambar : C.navy} strokeWidth={1.5} />
              <Texto x={240} cy={b.y + 35} lineas={b.lineas} size={14} peso={k === 3 ? 700 : 400} />
              {k < 3 && <line x1={240} y1={b.y + 70} x2={240} y2={principales[k + 1]!.y - 2} stroke={C.navy} strokeWidth={1.75} markerEnd={flecha} />}
            </g>
          ))}
          {exclusiones.map((e, k) => (
            <g key={k}>
              <line x1={405} y1={e.y + 28} x2={478} y2={e.y + 28} stroke={C.navy} strokeWidth={1.75} markerEnd={flecha} />
              <rect x={480} y={e.y} width={265} height={56} rx={6} fill={C.tinte} stroke={C.borde} />
              <Texto x={612} cy={e.y + 28} lineas={e.lineas} size={13} color={C.suave} />
            </g>
          ))}
        </>
      )}
    </Lienzo>
  );
}

// ——— Fig. 3 · Arquitectura de software en tres capas ———
function Persona({ x, y, lineas }: { x: number; y: number; lineas: string[] }) {
  return (
    <g>
      <circle cx={x} cy={y} r={16} fill={C.navy} />
      <path d={`M${x - 26} ${y + 62} q0 -38 26 -38 q26 0 26 38 z`} fill={C.navy} />
      <Texto x={x} cy={y + 88} lineas={lineas} size={12} color={C.suave} />
    </g>
  );
}

function Arquitectura({ etiqueta }: { etiqueta: string }) {
  const capas = [
    {
      titulo: 'Cliente web',
      detalle: 'React + Vite · en el navegador del celular',
      color: C.navy,
      fondo: C.lila,
    },
    {
      titulo: 'Servidor de aplicación',
      detalle: 'FastAPI (api/routers) · clasificador ONNX Runtime · orientación',
      color: C.morado,
      fondo: C.lila,
    },
    {
      titulo: 'Datos',
      detalle: 'PostgreSQL · consultas, puntos ecológicos, clases y reportes',
      color: C.ambar,
      fondo: C.crema,
    },
  ];
  return (
    <Lienzo ancho={760} alto={350} etiqueta={etiqueta}>
      {(flecha) => (
        <>
          <Persona x={62} y={120} lineas={['Persona en el', 'punto ecológico']} />
          <Persona x={700} y={150} lineas={['Oficina', 'ambiental']} />
          <rect x={140} y={18} width={480} height={316} rx={10} fill="none" stroke={C.morado} strokeWidth={1.5} strokeDasharray="7 5" />
          <text x={156} y={40} fontSize={12} fontWeight={700} fill={C.morado}>
            Frontera del sistema ECOS
          </text>
          {capas.map((c, k) => {
            const y = 56 + k * 92;
            return (
              <g key={c.titulo}>
                <rect x={165} y={y} width={430} height={70} rx={8} fill={c.fondo} stroke={c.color} strokeWidth={1.5} />
                <text x={182} y={y + 27} fontSize={15} fontWeight={700} fill={c.color}>
                  {c.titulo}
                </text>
                <text x={182} y={y + 51} fontSize={12.5} fill={C.texto}>
                  {c.detalle}
                </text>
                {k < 2 && <line x1={380} y1={y + 70} x2={380} y2={y + 90} stroke={C.navy} strokeWidth={1.75} markerEnd={flecha} />}
              </g>
            );
          })}
          <line x1={92} y1={140} x2={162} y2={95} stroke={C.navy} strokeWidth={1.75} markerEnd={flecha} />
          <text x={104} y={104} fontSize={11} fill={C.suave}>
            foto
          </text>
          <line x1={597} y1={183} x2={668} y2={183} stroke={C.navy} strokeWidth={1.75} strokeDasharray="5 4" markerEnd={flecha} />
          <text x={628} y={174} fontSize={11} fill={C.suave}>
            reportes
          </text>
        </>
      )}
    </Lienzo>
  );
}

// ——— Fig. 4 · Tablero Kanban del frente de clasificación (sprint 4) ———
const FASES_CRISP = [
  { id: 'comprension', nombre: 'Comprensión', color: C.navy },
  { id: 'datos', nombre: 'Datos', color: C.azul },
  { id: 'modelado', nombre: 'Modelado', color: C.morado },
  { id: 'evaluacion', nombre: 'Evaluación', color: C.ambar },
  { id: 'despliegue', nombre: 'Despliegue', color: C.verde },
  { id: 'monitoreo', nombre: 'Monitoreo', color: C.suave },
] as const;
type Fase = (typeof FASES_CRISP)[number]['id'];
const colorFase = (f: Fase) => FASES_CRISP.find((x) => x.id === f)!.color;

function Kanban({ etiqueta }: { etiqueta: string }) {
  const columnas: { titulo: string; tarjetas: [string, string, Fase][] }[] = [
    {
      titulo: 'Pendiente',
      tarjetas: [
        ['US-10', 'Exportar a ONNX', 'despliegue'],
        ['US-11', 'Endpoint /clasificar', 'despliegue'],
        ['US-12', 'Registro de confianza', 'monitoreo'],
      ],
    },
    {
      titulo: 'En desarrollo · 3/3',
      tarjetas: [
        ['US-07', 'Entrenar MobileNetV3', 'modelado'],
        ['US-08', 'Entrenar EfficientNet', 'modelado'],
        ['US-09', 'Curvas de pérdida', 'evaluacion'],
      ],
    },
    {
      titulo: 'En revisión',
      tarjetas: [['US-06', 'Métricas ResNet-50', 'evaluacion']],
    },
    {
      titulo: 'En pruebas',
      tarjetas: [['US-05', 'Entrenar ResNet-50', 'modelado']],
    },
    {
      titulo: 'Finalizado',
      tarjetas: [
        ['US-01', 'Criterios de éxito', 'comprension'],
        ['US-02', 'Revisar etiquetas', 'datos'],
        ['US-03', 'Aumento de datos', 'datos'],
        ['US-04', 'División 70/15/15', 'datos'],
      ],
    },
  ];
  return (
    <Lienzo ancho={760} alto={370} etiqueta={etiqueta}>
      {() => (
        <>
          {columnas.map((col, k) => {
            const x = 8 + k * 150;
            return (
              <g key={col.titulo}>
                <rect x={x} y={8} width={142} height={300} rx={8} fill={C.tinte} stroke={C.borde} />
                <rect x={x} y={8} width={142} height={36} rx={8} fill={k === 4 ? C.crema : k === 1 ? C.lila : '#ECEAF3'} />
                <Texto x={x + 71} cy={26} lineas={[col.titulo]} size={12.5} peso={700} color={k === 4 ? C.ambar : k === 1 ? C.morado : C.navy} />
                {col.tarjetas.map(([id, texto, fase], j) => (
                  <g key={id}>
                    <rect x={x + 9} y={54 + j * 62} width={124} height={52} rx={6} fill={C.blanco} stroke={colorFase(fase)} strokeWidth={1.75} />
                    <circle cx={x + 22} cy={70 + j * 62} r={5} fill={colorFase(fase)} />
                    <text x={x + 32} y={74 + j * 62} fontSize={12} fontWeight={700} fill={C.texto}>
                      {id}
                    </text>
                    <text x={x + 17} y={94 + j * 62} fontSize={11} fill={C.suave}>
                      {texto}
                    </text>
                  </g>
                ))}
              </g>
            );
          })}
          <text x={8} y={338} fontSize={11.5} fontWeight={700} fill={C.suave}>
            Fase de CRISP-ML(Q):
          </text>
          {FASES_CRISP.map((f, k) => (
            <g key={f.id}>
              <circle cx={140 + k * 103} cy={334} r={5} fill={f.color} />
              <text x={150 + k * 103} y={338} fontSize={11.5} fill={C.texto}>
                {f.nombre}
              </text>
            </g>
          ))}
        </>
      )}
    </Lienzo>
  );
}

// ——— Fig. 5 · Fases de CRISP-ML(Q) aplicadas a ECOS ———
function Crisp({ etiqueta }: { etiqueta: string }) {
  const fases: [string[], string, string][] = [
    [['Comprensión', 'del negocio'], 'F1 ≥ 0,85 y < 1 s', C.navy],
    [['Preparación', 'de los datos'], '4.200 imágenes', C.azul],
    [['Modelado'], '3 arquitecturas', C.morado],
    [['Evaluación'], 'Tabla VI · Fig. 6', C.ambar],
    [['Despliegue'], 'ONNX + FastAPI', C.verde],
    [['Monitoreo'], 'confianza < 0,6', C.suave],
  ];
  return (
    <Lienzo ancho={760} alto={250} etiqueta={etiqueta}>
      {(flecha) => (
        <>
          <text x={380} y={22} fontSize={12} fontWeight={700} fill={C.morado} textAnchor="middle">
            Aseguramiento de la calidad (Q) en cada fase
          </text>
          <path d="M16 34 v-6 h736 v6" fill="none" stroke={C.morado} strokeWidth={1.25} />
          {fases.map(([nombre, detalle, color], k) => {
            const x = 16 + k * 126;
            return (
              <g key={k}>
                <rect x={x} y={50} width={106} height={70} rx={8} fill={C.blanco} stroke={color} strokeWidth={1.75} />
                <circle cx={x + 16} cy={64} r={9} fill={color} />
                <text x={x + 16} y={68} fontSize={11} fontWeight={700} fill={C.blanco} textAnchor="middle">
                  {k + 1}
                </text>
                <Texto x={x + 57} cy={92} lineas={nombre} size={13} peso={700} color={C.texto} />
                <Texto x={x + 53} cy={140} lineas={[detalle]} size={11.5} color={C.suave} />
                {k < 5 && <line x1={x + 107} y1={85} x2={x + 124} y2={85} stroke={C.navy} strokeWidth={1.75} markerEnd={flecha} />}
              </g>
            );
          })}
          <path d="M699 156 V190 H6 V85 H14" fill="none" stroke={C.navy} strokeWidth={1.5} strokeDasharray="6 4" markerEnd={flecha} />
          <text x={380} y={212} fontSize={12} fill={C.suave} textAnchor="middle">
            Retroalimentación: lo que se observa en evaluación y monitoreo vuelve a la comprensión del negocio
          </text>
        </>
      )}
    </Lienzo>
  );
}

// ——— Fig. 6 · Curvas de pérdida (mismos datos que la diapositiva 14 de la sustentación) ———
function curvas(epocas: number, inicio: number, finEnt: number, finPru: number, minimo?: number, sube = 0) {
  const ent: number[] = [];
  const pru: number[] = [];
  for (let e = 1; e <= epocas; e++) {
    const t = (e - 1) / Math.max(1, epocas - 1);
    ent.push(finEnt + (inicio - finEnt) * Math.exp(-5.2 * t));
    if (minimo) {
      const piso = finPru - sube;
      pru.push(
        e <= minimo ? piso + (inicio + 0.08 - piso) * Math.exp((-4.6 * (e - 1)) / (minimo - 1)) : piso + sube * ((e - minimo) / (epocas - minimo)) ** 1.1,
      );
    } else pru.push(finPru + (inicio + 0.08 - finPru) * Math.exp(-5 * t));
  }
  return { ent, pru };
}

const MODELOS: { nombre: string; ent: number[]; pru: number[]; marca?: number }[] = [
  { nombre: 'ResNet-50', ...curvas(31, 1.62, 0.11, 0.35, 23, 0.09), marca: 23 },
  { nombre: 'MobileNetV3', ...curvas(50, 1.7, 0.38, 0.47) },
  { nombre: 'EfficientNet-B0', ...curvas(42, 1.66, 0.22, 0.29) },
];

function Perdidas({ etiqueta }: { etiqueta: string }) {
  const ancho = 236;
  const [x0, x1, y0, y1] = [36, 226, 34, 196];
  const MAX_Y = 1.8;
  return (
    <Lienzo ancho={760} alto={262} etiqueta={etiqueta}>
      {() => (
        <>
          {MODELOS.map((m, k) => {
            const ox = k * (ancho + 26);
            const n = m.ent.length;
            const px = (e: number) => ox + x0 + ((e - 1) / (n - 1)) * (x1 - x0);
            const py = (v: number) => y1 - (v / MAX_Y) * (y1 - y0);
            const ruta = (vals: number[]) => vals.map((v, i) => `${i ? 'L' : 'M'}${px(i + 1).toFixed(1)} ${py(v).toFixed(1)}`).join(' ');
            const marcas = [1, ...[10, 20, 30, 40, 50].filter((e) => e < n - 3), n];
            return (
              <g key={m.nombre}>
                <text x={ox + x0} y={18} fontSize={14} fontWeight={700} fill={C.navy}>
                  {m.nombre}
                </text>
                {[0, 0.6, 1.2, 1.8].map((v) => (
                  <g key={v}>
                    <line x1={ox + x0} x2={ox + x1} y1={py(v)} y2={py(v)} stroke={v ? '#E4E2EC' : C.borde} />
                    <text x={ox + x0 - 6} y={py(v) + 4} fontSize={10} fill={C.suave} textAnchor="end">
                      {v.toFixed(1).replace('.', ',')}
                    </text>
                  </g>
                ))}
                {marcas.map((e) => (
                  <text key={e} x={px(e)} y={y1 + 16} fontSize={10} fill={C.suave} textAnchor="middle">
                    {e}
                  </text>
                ))}
                {m.marca && (
                  <g>
                    <line x1={px(m.marca)} x2={px(m.marca)} y1={y0} y2={y1} stroke="#B4232F" strokeDasharray="4 3" />
                    <text x={px(m.marca) - 4} y={y0 + 12} fontSize={10.5} fontWeight={700} fill="#B4232F" textAnchor="end">
                      época 23
                    </text>
                  </g>
                )}
                <path d={ruta(m.ent)} fill="none" stroke={C.navy} strokeWidth={2.25} strokeLinejoin="round" />
                <path d={ruta(m.pru)} fill="none" stroke={C.ambarClaro} strokeWidth={2.25} strokeLinejoin="round" />
              </g>
            );
          })}
          <text x={380} y={232} fontSize={11} fill={C.suave} textAnchor="middle">
            Época
          </text>
          <line x1={270} x2={296} y1={252} y2={252} stroke={C.navy} strokeWidth={2.5} />
          <text x={302} y={256} fontSize={12} fill={C.texto}>
            Pérdida de entrenamiento
          </text>
          <line x1={460} x2={486} y1={252} y2={252} stroke={C.ambarClaro} strokeWidth={2.5} />
          <text x={492} y={256} fontSize={12} fill={C.texto}>
            Pérdida de prueba
          </text>
        </>
      )}
    </Lienzo>
  );
}

// ——— Fig. 7 · Vista física: contenedores con Docker Compose ———
function VistaFisica({ etiqueta }: { etiqueta: string }) {
  const contenedor = (x: number, y: number, w: number, h: number, titulo: string, detalle: string[], color: string) => (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={6} fill={C.blanco} stroke={color} strokeWidth={1.75} />
      <text x={x + 12} y={y + 22} fontSize={13.5} fontWeight={700} fill={color}>
        {titulo}
      </text>
      {detalle.map((d, i) => (
        <text key={i} x={x + 12} y={y + 42 + i * 16} fontSize={11.5} fill={C.texto}>
          {d}
        </text>
      ))}
    </g>
  );
  return (
    <Lienzo ancho={760} alto={320} etiqueta={etiqueta}>
      {(flecha) => (
        <>
          {/* Dispositivo de la persona */}
          <rect x={24} y={92} width={150} height={120} rx={10} fill={C.tinte} stroke={C.navy} strokeWidth={1.5} />
          <text x={99} y={114} fontSize={12.5} fontWeight={700} fill={C.navy} textAnchor="middle">
            «dispositivo»
          </text>
          <text x={99} y={132} fontSize={12.5} fontWeight={700} fill={C.navy} textAnchor="middle">
            Celular
          </text>
          <rect x={44} y={146} width={110} height={46} rx={6} fill={C.blanco} stroke={C.borde} />
          <Texto x={99} cy={169} lineas={['Navegador', '(Android / iOS)']} size={11.5} />
          <line x1={176} y1={152} x2={262} y2={152} stroke={C.navy} strokeWidth={1.75} markerEnd={flecha} />
          <text x={203} y={144} fontSize={11.5} fontWeight={700} fill={C.suave} textAnchor="middle">
            HTTPS
          </text>

          {/* Servidor virtual con Docker Compose */}
          <rect x={232} y={10} width={518} height={300} rx={10} fill={C.tinte} stroke={C.navy} strokeWidth={1.5} />
          <text x={248} y={32} fontSize={12.5} fontWeight={700} fill={C.navy}>
            «servidor virtual» Linux
          </text>
          <rect x={250} y={44} width={484} height={252} rx={8} fill="none" stroke={C.morado} strokeWidth={1.25} strokeDasharray="7 5" />
          <text x={264} y={64} fontSize={12} fontWeight={700} fill={C.morado}>
            Docker Compose
          </text>
          {contenedor(266, 112, 136, 80, 'nginx', ['Proxy inverso', 'TLS (HTTPS)'], C.navy)}
          {contenedor(436, 76, 140, 64, 'web', ['React compilado'], C.navy)}
          {contenedor(436, 164, 140, 96, 'api', ['FastAPI', 'ONNX Runtime (CPU)', 'EfficientNet-B0'], C.morado)}
          {contenedor(604, 164, 120, 96, 'db', ['PostgreSQL', 'volumen', 'persistente'], C.ambar)}
          <line x1={402} y1={138} x2={433} y2={112} stroke={C.navy} strokeWidth={1.5} markerEnd={flecha} />
          <line x1={402} y1={168} x2={433} y2={200} stroke={C.navy} strokeWidth={1.5} markerEnd={flecha} />
          <line x1={576} y1={212} x2={601} y2={212} stroke={C.navy} strokeWidth={1.5} markerEnd={flecha} />
        </>
      )}
    </Lienzo>
  );
}

const DIBUJOS: Record<string, (p: { etiqueta: string }) => ReactNode> = {
  'ecos-problematica': Problematica,
  'ecos-prisma': Prisma,
  'ecos-arquitectura': Arquitectura,
  'ecos-kanban': Kanban,
  'ecos-crisp': Crisp,
  'ecos-perdidas': Perdidas,
  'ecos-vista-fisica': VistaFisica,
};

export const dibujosDisponibles = Object.keys(DIBUJOS);

/** La figura dibujada, o null si el contenido nombra un dibujo que no existe. */
export function DibujoFigura({ dibujo, etiqueta }: { dibujo: string; etiqueta: string }) {
  const Dibujo = DIBUJOS[dibujo];
  return Dibujo ? <Dibujo etiqueta={etiqueta} /> : null;
}
