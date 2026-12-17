// Imágenes explicativas de cada guía. Cada una muestra cómo se ve de verdad esa parte
// (una hoja de la tesis, un tablero, un diagrama, una gráfica) y lleva puntos numerados
// que se explican debajo. Mismo ejemplo de las guías: una aplicación que clasifica residuos.
import { createContext, useContext, useId, type CSSProperties, type ReactNode } from 'react';
import { TONOS } from './EjemploDesglosado.tsx';
import estilos from './Ilustracion.module.css';

const W = 640;
const Marca = createContext('');
const H = (h: number) => ({ '--h': h }) as CSSProperties;
const lineas = (v: string | string[] | readonly string[] | undefined): readonly string[] => (v === undefined ? [] : typeof v === 'string' ? [v] : v);
const [MORADO, AZUL, VERDE, AMBAR, ROSA, CORAL] = TONOS as [number, number, number, number, number, number, number, number];
const TURQUESA = TONOS[6]!;
const MARRON = 28;

// — Íconos (cuadrícula de 24) —
const ICONOS = {
  doc: 'M6 3h8l4 4v14H6z M14 3v4h4 M9 12h6 M9 16h6',
  db: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6 M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  usuario: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21c0-4 3.6-6 8-6s8 2 8 6',
  usuarios: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M2 20c0-3.5 3-5 7-5s7 1.5 7 5 M16 4.5a3.5 3.5 0 0 1 0 6.5 M18 15c2.5.5 4 2 4 5',
  engrane: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M4.9 4.9 7 7 M17 17l2.1 2.1 M4.9 19.1 7 17 M17 7l2.1-2.1',
  grafica: 'M4 20V4 M4 20h16 M8 16v-4 M12 16V8 M16 16v-6',
  check: 'M5 12l5 5 9-10',
  x: 'M6 6l12 12 M18 6 6 18',
  reloj: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2',
  lupa: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M16 16l5 5',
  codigo: 'M8 7l-5 5 5 5 M16 7l5 5-5 5',
  servidor: 'M4 4h16v6H4z M4 14h16v6H4z M8 7h.01 M8 17h.01',
  escudo: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  bandera: 'M5 21V4 M5 4h11l-2 4 2 4H5',
  foco: 'M9 18h6 M10 21h4 M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z',
  hoja: 'M5 19c0-8 6-14 15-14 0 9-6 15-14 15 M5 19l7-7',
  diana: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M12 12h.01',
  capas: 'M12 3 21 8l-9 5-9-5z M3 12l9 5 9-5 M3 16l9 5 9-5',
  libro: 'M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2z M4 19V5',
  pantalla: 'M3 4h18v12H3z M8 20h8 M12 16v4',
  alerta: 'M12 3l10 18H2z M12 10v5 M12 18h.01',
  ciclo: 'M20 12a8 8 0 0 1-14 5.3 M4 12a8 8 0 0 1 14-5.3 M18 3v4h-4 M6 21v-4h4',
  dialogo: 'M4 5h16v11H9l-5 4z',
} as const;
type NombreIcono = keyof typeof ICONOS;

function Icono({ n, x, y, s = 24, claro, tono }: { n: NombreIcono; x: number; y: number; s?: number; claro?: boolean | undefined; tono?: number | undefined }) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${s / 24})`}
      className={claro ? estilos.icoClaro : tono !== undefined ? estilos.icoTono : estilos.ico}
      style={tono !== undefined ? H(tono) : undefined}
    >
      <path d={ICONOS[n]} />
    </g>
  );
}

type Clase = 't' | 'ts' | 'tb' | 'ta' | 'monoClaro' | 'monoAcento';
function Texto({ x, y, children, a = 'middle', c = 't', s = 13, peso }: { x: number; y: number; children: ReactNode; a?: 'start' | 'middle' | 'end'; c?: Clase; s?: number; peso?: number | undefined }) {
  return (
    <text x={x} y={y} textAnchor={a} className={estilos[c]} fontSize={s} fontWeight={peso}>
      {children}
    </text>
  );
}

/** Tarjeta con sombra: caja blanca, con tono de color o fuerte; ícono opcional a la izquierda. */
function Tarjeta({
  x, y, w, h, t, s, v = 'caja', tono = MORADO, icono, ts = 14,
}: {
  x: number; y: number; w: number; h: number; t: string | readonly string[]; s?: string | readonly string[] | undefined;
  v?: 'caja' | 'tono' | 'fuerte'; tono?: number; icono?: NombreIcono | undefined; ts?: number;
}) {
  const tl = lineas(t);
  const sl = lineas(s);
  const lhT = ts * 1.25;
  const lhS = 16;
  const alto = tl.length * lhT + sl.length * lhS;
  const y0 = y + h / 2 - alto / 2;
  const tx = icono ? x + 50 : x + w / 2;
  const a = icono ? 'start' : 'middle';
  const fuerte = v === 'fuerte';
  return (
    <g className={estilos.sombra}>
      <rect x={x} y={y} width={w} height={h} rx={14} className={v === 'caja' ? estilos.caja : v === 'tono' ? estilos.tono : estilos.tonoFuerte} style={H(tono)} />
      {icono && <Icono n={icono} x={x + 14} y={y + h / 2 - 13} s={26} claro={fuerte} tono={v === 'tono' ? tono : undefined} />}
      {tl.map((l, i) => (
        <Texto key={`t${i}`} x={tx} y={y0 + lhT * (i + 1) - lhT * 0.25} a={a} c={fuerte ? 'tb' : 't'} s={ts} peso={680}>
          {l}
        </Texto>
      ))}
      {sl.map((l, i) => (
        <Texto key={`s${i}`} x={tx} y={y0 + tl.length * lhT + lhS * (i + 1) - lhS * 0.25} a={a} c={fuerte ? 'tb' : 'ts'} s={12.5}>
          {l}
        </Texto>
      ))}
    </g>
  );
}

/** Una hoja de la tesis, con sombra y esquina doblada. */
function Hoja({ x, y, w, h, titulo }: { x: number; y: number; w: number; h: number; titulo?: string | undefined }) {
  return (
    <g>
      <g className={estilos.sombra}>
        <path d={`M${x} ${y + 4} q0 -4 4 -4 H${x + w - 18} L${x + w} ${y + 18} V${y + h - 4} q0 4 -4 4 H${x + 4} q-4 0 -4 -4 z`} className={estilos.hoja} />
      </g>
      <path d={`M${x + w - 18} ${y} V${y + 18} H${x + w} Z`} className={estilos.dobles} />
      {titulo && (
        <Texto x={x + w / 2} y={y + 26} s={12} peso={750} c="ts">
          {titulo}
        </Texto>
      )}
    </g>
  );
}

/** Renglones de texto simulados (con color si se indica). */
function Renglones({ x, y, w, n, paso = 9, tono }: { x: number; y: number; w: number; n: number; paso?: number; tono?: number | undefined }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <rect key={i} x={x} y={y + i * paso} width={i === n - 1 && n > 1 ? w * 0.62 : w} height={4.5} rx={2.25} className={tono === undefined ? estilos.renglon : estilos.renglonTono} style={tono === undefined ? undefined : H(tono)} />
      ))}
    </g>
  );
}

/** Bloque de texto resaltado con el color de su parte. */
function Bloque({ x, y, w, n, tono, paso = 9 }: { x: number; y: number; w: number; n: number; tono: number; paso?: number }) {
  return (
    <g>
      <rect x={x - 6} y={y - 6} width={w + 12} height={n * paso + 7} rx={6} className={estilos.tono} style={H(tono)} />
      <Renglones x={x} y={y} w={w} n={n} paso={paso} tono={tono} />
    </g>
  );
}

/** Punto numerado que se explica debajo de la imagen. */
function Pin({ n, x, y }: { n: number; x: number; y: number }) {
  return (
    <g className={estilos.pin}>
      <circle cx={x} cy={y} r={12} />
      <text x={x} y={y + 4.5} textAnchor="middle" fontSize={13} fontWeight={800}>
        {n}
      </text>
    </g>
  );
}

function Flecha({ d, x1 = 0, y1 = 0, x2 = 0, y2 = 0, curva = 0, tenue }: { d?: string; x1?: number; y1?: number; x2?: number; y2?: number; curva?: number; tenue?: boolean }) {
  const marca = useContext(Marca);
  const mx = (x1 + x2) / 2 - (y2 - y1) * curva;
  const my = (y1 + y2) / 2 + (x2 - x1) * curva;
  const ruta = d ?? `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`;
  return <path d={ruta} className={tenue ? estilos.flechaTenue : estilos.flecha} markerEnd={`url(#${marca})`} />;
}

function Figura({ titulo, alto, notas, children }: { titulo: string; alto: number; notas: string[]; children: ReactNode }) {
  const id = useId().replace(/:/g, '');
  return (
    <figure className={estilos.figura}>
      <div className={estilos.marco}>
        <svg viewBox={`0 0 ${W} ${alto}`} className={estilos.svg} role="img" aria-labelledby={`${id}-t`}>
          <title id={`${id}-t`}>{titulo}</title>
          <defs>
            <marker id={`${id}-m`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" className={estilos.punta} />
            </marker>
          </defs>
          <Marca.Provider value={`${id}-m`}>{children}</Marca.Provider>
        </svg>
      </div>
      <figcaption>
        <span className="visualmente-oculto">{titulo}. </span>
        <ol className={estilos.notas}>
          {notas.map((n, i) => (
            <li key={i}>
              <span className={estilos.notaNumero} aria-hidden="true">
                {i + 1}
              </span>
              <span>{n}</span>
            </li>
          ))}
        </ol>
      </figcaption>
    </figure>
  );
}

/** Teléfono con la aplicación del ejemplo (foto + resultado). */
function Telefono({ x, y, w = 120, h = 228 }: { x: number; y: number; w?: number; h?: number }) {
  const cx = x + w / 2;
  return (
    <g>
      <g className={estilos.sombra}>
        <rect x={x} y={y} width={w} height={h} rx={20} className={estilos.telefono} />
      </g>
      <rect x={x + 7} y={y + 18} width={w - 14} height={h - 36} rx={8} className={estilos.pantallaTel} />
      <rect x={cx - 14} y={y + 8} width={28} height={4} rx={2} className={estilos.ranura} />
      <rect x={x + 16} y={y + 30} width={w - 32} height={92} rx={8} className={estilos.foto} />
      <path d={`M${cx - 6} ${y + 42} h12 v10 q10 6 10 18 v38 q0 6 -6 6 h-20 q-6 0 -6 -6 v-38 q0 -12 10 -18 z`} className={estilos.botella} />
      <rect x={x + 12} y={y + 132} width={w - 24} height={30} rx={15} className={estilos.tonoFuerte} style={H(VERDE)} />
      <Icono n="check" x={x + 18} y={y + 139} s={16} claro />
      <Texto x={cx + 9} y={y + 151} c="tb" s={11.5} peso={700}>
        Aprovechables
      </Texto>
      <Texto x={cx} y={y + 180} c="ts" s={11}>
        Confianza 94 %
      </Texto>
      <Renglones x={x + 22} y={y + 192} w={w - 44} n={2} paso={8} />
    </g>
  );
}

/** Ciclo de CRISP-ML(Q): una subsección por fase. */
const CICLO_CRISP = () => {
    const fases: Array<[string, NombreIcono]> = [
      ['1 · Negocio', 'diana'],
      ['2 · Datos', 'db'],
      ['3 · Preparación', 'engrane'],
      ['4 · Modelado', 'capas'],
      ['5 · Evaluación', 'grafica'],
      ['6 · Despliegue', 'servidor'],
    ];
    const R = 118;
    const C = [320, 172] as const;
    const pos = (i: number, r = R) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 3;
      return [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)] as const;
    };
    const arco = (i: number) => {
      const a1 = -Math.PI / 2 + (i * Math.PI) / 3 + 0.36;
      const a2 = -Math.PI / 2 + ((i + 1) * Math.PI) / 3 - 0.36;
      return `M${C[0] + R * Math.cos(a1)} ${C[1] + R * Math.sin(a1)} A${R} ${R} 0 0 1 ${C[0] + R * Math.cos(a2)} ${C[1] + R * Math.sin(a2)}`;
    };
    return (
      <Figura
        titulo="El ciclo de CRISP-ML(Q) dentro de los sprints"
        alto={350}
        notas={[
          'Cada fase es una subsección de tu metodología. En Negocio fijas los criterios de éxito (por ejemplo, F1 ≥ 0,85).',
          'En Evaluación comparas todos los modelos: métricas, épocas y curvas de pérdida. Aquí sí van las gráficas.',
          'El modelo elegido pasa a Despliegue, dentro de tu herramienta.',
          'El ciclo se recorre dentro de los sprints de Scrum, y se puede volver atrás.',
        ]}
      >
        <circle cx={C[0]} cy={C[1]} r={R} className={estilos.pista} />
        {fases.map((_, i) => (
          <Flecha key={i} d={arco(i)} />
        ))}
        <g className={estilos.sombra}>
          <circle cx={C[0]} cy={C[1]} r={54} className={estilos.caja} />
        </g>
        <Icono n="ciclo" x={C[0] - 14} y={C[1] - 36} s={28} tono={MORADO} />
        <Texto x={C[0]} y={C[1] + 12} s={13} peso={720}>
          Sprints
        </Texto>
        <Texto x={C[0]} y={C[1] + 28} s={12} c="ts">
          de Scrum
        </Texto>
        {fases.map(([t, ic], i) => {
          const [x, y] = pos(i);
          const lado = i % 3 === 0;
          const [lx, ly] = lado ? [x + 40, y] : pos(i, R + 66);
          const fuerte = i === 4;
          return (
            <g key={t}>
              <g className={estilos.sombra}>
                <circle cx={x} cy={y} r={30} className={fuerte ? estilos.tonoFuerte : estilos.tono} style={H(TONOS[i]!)} />
              </g>
              <Icono n={ic} x={x - 13} y={y - 13} s={26} claro={fuerte} tono={fuerte ? undefined : TONOS[i]!} />
              <Texto x={lx} y={ly + 5} a={lado ? 'start' : 'middle'} s={13.5} peso={720} c={fuerte ? 'ta' : 't'}>
                {t}
              </Texto>
            </g>
          );
        })}
        <Pin n={1} x={pos(0)[0] - 30} y={pos(0)[1] - 22} />
        <Pin n={2} x={pos(4)[0] + 30} y={pos(4)[1] - 22} />
        <Pin n={3} x={pos(5)[0] + 30} y={pos(5)[1] - 22} />
        <Pin n={4} x={C[0] + 46} y={C[1] - 40} />
      </Figura>
    );
  };

/** Curvas de pérdida de entrenamiento y de prueba. */
const CURVAS_PERDIDA = () => {
    const x = (e: number) => 74 + e * 10.4;
    const y = (l: number) => 262 - l * 108;
    const ent = (e: number) => 0.15 + 1.6 * Math.exp(-e / 9);
    const pru = (e: number) => 0.34 + 1.5 * Math.exp(-e / 8) + Math.max(0, e - 23) * 0.014;
    const curva = (f: (e: number) => number, desde = 0, hasta = 50) =>
      Array.from({ length: hasta - desde + 1 }, (_, k) => `${k ? 'L' : 'M'}${x(desde + k).toFixed(1)} ${y(f(desde + k)).toFixed(1)}`).join(' ');
    const brecha = `${curva(pru, 23, 50)} ${Array.from({ length: 28 }, (_, k) => `L${x(50 - k).toFixed(1)} ${y(ent(50 - k)).toFixed(1)}`).join(' ')} Z`;
    return (
      <Figura
        titulo="Cómo leer las curvas de pérdida (ResNet-50)"
        alto={320}
        notas={[
          'Pérdida de entrenamiento: baja siempre; por sí sola no dice si el modelo generaliza.',
          'Pérdida de prueba: la que importa. Va en la misma gráfica.',
          'Cuando la de prueba sube mientras la de entrenamiento baja, el modelo se sobreajusta: la zona sombreada.',
          'La mejor época es el mínimo de la pérdida de prueba: ahí actúa la parada temprana.',
        ]}
      >
        {[0, 0.5, 1, 1.5].map((l) => (
          <g key={l}>
            <path d={`M74 ${y(l)} H600`} className={estilos.rejilla} />
            <Texto x={64} y={y(l) + 4} a="end" s={11} c="ts">
              {String(l).replace('.', ',')}
            </Texto>
          </g>
        ))}
        {[0, 10, 20, 30, 40, 50].map((e) => (
          <Texto key={e} x={x(e)} y={282} s={11} c="ts">
            {e}
          </Texto>
        ))}
        <path d="M74 24 V262 H604" className={estilos.eje} />
        <Texto x={340} y={306} s={12.5} c="ts">
          Épocas
        </Texto>
        <Texto x={30} y={150} s={12.5} c="ts">
          Pérdida
        </Texto>
        <path d={brecha} className={estilos.zona} style={H(CORAL)} />
        <path d={curva(ent)} className={estilos.curvaA} />
        <path d={curva(pru)} className={estilos.curvaB} />
        <circle cx={x(23)} cy={y(pru(23))} r={7} className={estilos.puntoMin} />
        <Texto x={x(23)} y={y(pru(23)) + 28} s={12} peso={700} c="ta">
          época 23
        </Texto>
        <Texto x={x(40)} y={y(pru(40)) - 30} s={13} peso={750} c="ta">
          sobreajuste
        </Texto>
        <path d="M440 46 h28" className={estilos.curvaA} />
        <Texto x={476} y={51} a="start" s={12.5}>
          Entrenamiento
        </Texto>
        <path d="M440 70 h28" className={estilos.curvaB} />
        <Texto x={476} y={75} a="start" s={12.5}>
          Prueba
        </Texto>
        <Pin n={1} x={x(9)} y={y(ent(9)) + 20} />
        <Pin n={2} x={x(9)} y={y(pru(9)) - 20} />
        <Pin n={3} x={x(46)} y={y(pru(46)) - 46} />
        <Pin n={4} x={x(23) + 20} y={y(pru(23)) - 16} />
      </Figura>
    );
  };

const ILUSTRACIONES: Record<string, () => ReactNode> = {
  idea: () => {
    const niveles: Array<[number, string, string[], number, string]> = [
      [128, 'Contexto general', ['Campus sostenibles [1]', 'Reto: separación en la fuente [2]'], MORADO, 'mundo'],
      [62, 'Contexto específico', ['Sede Cali: rótulos y revisión manual', '41 % del aprovechable contaminado [3]'], CORAL, 'caso'],
    ];
    const C = [168, 150] as const;
    return (
      <Figura
        titulo="El contexto: del contexto general al contexto específico"
        alto={300}
        notas={[
          'Contexto general: el escenario amplio en que se inscribe tu tema y el reto que se desprende de él, con sus citas.',
          'Contexto específico: cómo se presenta esa situación en tu caso, con cifras citadas. Ahí empieza el planteamiento del problema.',
        ]}
      >
        {niveles.map(([r, , , h], i) => (
          <g key={r} className={estilos.sombra}>
            <circle cx={C[0]} cy={C[1]} r={r} className={i === 1 ? estilos.tonoFuerte : estilos.tono} style={H(h)} />
          </g>
        ))}
        <Icono n="lupa" x={C[0] - 14} y={C[1] - 14} s={28} claro />
        {niveles.map(([r, t, lineasN, h], i) => {
          const y = 34 + i * 128;
          return (
            <g key={t}>
              <path d={`M${C[0] + r * 0.72} ${C[1] - r * 0.69 + i * 60} Q${330} ${y + 30} ${352} ${y + 40}`} className={estilos.linea} />
              <Tarjeta x={356} y={y} w={264} h={96} t={t} s={lineasN} v={i === 1 ? 'fuerte' : 'tono'} tono={h} ts={15} />
              <Pin n={i + 1} x={358} y={y} />
            </g>
          );
        })}
      </Figura>
    );
  },
  problema: () => {
    // Copa: varios círculos que se funden en una sola masa (sin bordes internos)
    const copa: Array<[number, number, number]> = [
      [320, 96, 92], [212, 112, 66], [428, 112, 66], [262, 60, 58], [378, 60, 58], [320, 38, 50], [160, 138, 44], [480, 138, 44], [250, 140, 52], [390, 140, 52],
    ];
    const raices: Array<[string, number]> = [
      ['M306 236 C290 250 200 254 125 286', 10],
      ['M320 238 C320 256 320 266 320 286', 11],
      ['M334 236 C350 250 440 254 515 286', 10],
      ['M300 240 C276 256 268 262 252 270', 4],
      ['M340 240 C364 256 372 262 388 270', 4],
      ['M314 240 C300 262 284 272 270 276', 3],
    ];
    return (
      <Figura
        titulo="Árbol de problemas"
        alto={360}
        notas={[
          'Raíces = causas: por qué ocurre. Cada una puede volverse un objetivo o un requisito.',
          'Tronco = el problema, con un dato del contexto.',
          'Copa = efectos: por qué importa resolverlo. Después del árbol, el planteamiento cierra con la pregunta de investigación.',
        ]}
      >
        {/* Suelo */}
        <rect x={0} y={238} width={W} height={122} className={estilos.suelo} />
        <path d="M0 240 Q80 232 160 240 T320 240 T480 240 T640 240" className={estilos.pasto} />
        {/* Copa con volumen: sombra desplazada y luz arriba */}
        {copa.map(([cx, cy, r], k) => (
          <circle key={`s${k}`} cx={cx} cy={cy + 8} r={r} className={estilos.copaSombra} />
        ))}
        {copa.map(([cx, cy, r], k) => (
          <circle key={`c${k}`} cx={cx} cy={cy} r={r} className={estilos.copa} />
        ))}
        {copa.slice(0, 6).map(([cx, cy, r], k) => (
          <circle key={`l${k}`} cx={cx - r * 0.25} cy={cy - r * 0.3} r={r * 0.45} className={estilos.copaLuz} />
        ))}
        {/* Ramas que salen del tronco hacia la copa */}
        <path d="M318 176 C300 150 262 134 222 126" className={estilos.rama} />
        <path d="M322 170 C340 146 380 132 420 126" className={estilos.rama} />
        <path d="M320 160 C320 130 320 100 320 82" className={estilos.rama} />
        {/* Tronco */}
        <path d="M298 150 C302 186 296 214 282 240 L358 240 C344 214 338 186 342 150 Z" className={estilos.tronco} />
        <path d="M312 170 C314 196 310 214 304 232 M328 178 C328 200 332 218 338 234" className={estilos.vetas} />
        {/* Raíces bajo tierra */}
        {raices.map(([d, g], k) => (
          <path key={k} d={d} className={estilos.raiz} style={{ ...H(MARRON), strokeWidth: g } as CSSProperties} />
        ))}
        {/* Efectos en la copa */}
        {(
          [
            [138, 104, ['Menos', 'reciclaje']],
            [250, 26, ['Más costos de', 'disposición']],
            [362, 104, ['Recicladores', 'afectados']],
          ] as const
        ).map(([x, y, t]) => (
          <Tarjeta key={t[0]} x={x} y={y} w={140} h={50} t={[...t]} ts={13} />
        ))}
        {/* Problema en el tronco */}
        <Tarjeta x={196} y={184} w={248} h={50} t="Problema" s="41 % del aprovechable, contaminado" v="fuerte" tono={MARRON} ts={13.5} />
        {/* Causas en las raíces */}
        {['Rótulos poco claros', 'Decisión en segundos', 'Campañas puntuales'].map((t, i) => (
          <Tarjeta key={t} x={40 + i * 195} y={290} w={170} h={50} t={t} s="causa" v="tono" tono={CORAL} ts={13} />
        ))}
        {/* Rótulos de cada parte */}
        {(
          [
            [44, 'EFECTOS'],
            [214, 'PROBLEMA'],
            [276, 'CAUSAS'],
          ] as const
        ).map(([y, t]) => (
          <Texto key={t} x={18} y={y} a="start" s={11} peso={800} c="ts">
            {t}
          </Texto>
        ))}
        <Pin n={1} x={42} y={290} />
        <Pin n={2} x={198} y={184} />
        <Pin n={3} x={140} y={104} />
      </Figura>
    );
  },
  pregunta: () => {
    const pieza = (x: number, y: number, w: number, h: number) =>
      `M${x} ${y} H${x + w} V${y + 24} A12 12 0 1 1 ${x + w} ${y + 48} V${y + h} H${x} V${y + 48} A12 12 0 1 0 ${x} ${y + 24} Z`;
    const piezas = [
      ['Solución', '¿Cómo puede una', 'aplicación web…'],
      ['Problema', '…apoyar la', 'separación…'],
      ['Contexto', '…en la sede', 'Cali…'],
      ['Medible', '…aumentando la', 'proporción?'],
    ] as const;
    return (
      <Figura
        titulo="La pregunta de investigación se arma con cuatro piezas"
        alto={240}
        notas={[
          'La solución: el tipo de herramienta, sin amarrarla a un modelo si aún vas a comparar.',
          'El problema concreto, el mismo del planteamiento.',
          'El contexto: dónde y para quién.',
          'Algo medible: lo que comprobarás en el capítulo 4. Unidas, las piezas forman la pregunta; el objetivo general es esa pregunta escrita como meta.',
        ]}
      >
        {piezas.map(([t, a, b], i) => (
          <g key={t}>
            <g className={estilos.sombra}>
              <path d={pieza(30 + i * 145, 30, 145, 74)} className={estilos.tono} style={H(TONOS[i]!)} />
            </g>
            <Texto x={30 + i * 145 + 70} y={56} s={14} peso={700}>
              {t}
            </Texto>
            <Texto x={30 + i * 145 + 70} y={75} s={12} c="ts">
              {a}
            </Texto>
            <Texto x={30 + i * 145 + 70} y={91} s={12} c="ts">
              {b}
            </Texto>
          </g>
        ))}
        {[0, 1, 2, 3].map((i) => (
          <Pin key={i} n={i + 1} x={32 + i * 145} y={30} />
        ))}
        <Flecha x1={320} y1={114} x2={320} y2={150} />
        <Tarjeta x={120} y={156} w={400} h={60} t="Objetivo general" s="la misma pregunta, escrita como meta" icono="diana" v="fuerte" />
      </Figura>
    );
  },

  justificacion: () => (
    <Figura
      titulo="Las preguntas que responde la justificación"
      alto={268}
      notas={[
        'Por qué importa: datos del problema y su relevancia hoy.',
        'Por qué con software: qué aporta la tecnología frente a otras alternativas.',
        'Para quién: beneficiarios directos e indirectos.',
        'Qué cambia: los impactos esperados, que se evalúan en el capítulo 4. Cierra con el aporte al programa.',
      ]}
    >
      {(
        [
          [20, 24, 'Por qué importa', 'datos del problema', 'grafica', AZUL],
          [390, 24, 'Por qué con software', 'qué aporta', 'codigo', VERDE],
          [20, 166, 'Para quién', 'beneficiarios', 'usuarios', AMBAR],
          [390, 166, 'Qué cambia', 'impactos → Cap. 4', 'hoja', ROSA],
        ] as const
      ).map(([x, y, t, s, i, h], k) => (
        <g key={t}>
          <path d={`M${x < 300 ? x + 230 : x} ${y + 39} L${x < 300 ? 272 : 368} ${y < 100 ? 106 : 162}`} className={estilos.linea} />
          <Tarjeta x={x} y={y} w={230} h={78} t={t} s={s} icono={i} v="tono" tono={h} />
          <Pin n={k + 1} x={x + 2} y={y} />
        </g>
      ))}
      <g className={estilos.sombra}>
        <circle cx={320} cy={134} r={62} className={estilos.tonoFuerte} style={H(MORADO)} />
      </g>
      <Texto x={320} y={130} c="tb" s={15} peso={750}>
        ¿Vale la
      </Texto>
      <Texto x={320} y={150} c="tb" s={15} peso={750}>
        pena?
      </Texto>
    </Figura>
  ),

  propuesta: () => (
    <Figura
      titulo="La propuesta: qué es, de qué se compone y sus frentes"
      alto={268}
      notas={[
        'Qué se propone: la herramienta en una frase y cómo la usa la persona.',
        'Sus módulos principales, en el orden en que trabajan.',
        'Los aspectos fundamentales del proyecto, que anticipan los objetivos específicos.',
      ]}
    >
      <Telefono x={20} y={20} />
      {(
        [
          ['Captura', 'pantalla'],
          ['Clasificación', 'capas'],
          ['Orientación', 'check'],
          ['Registro', 'db'],
        ] as const
      ).map(([t, ic], i) => (
        <g key={t}>
          <g className={estilos.sombra}>
            <rect x={168 + i * 114} y={30} width={104} height={74} rx={14} className={estilos.tono} style={H(TONOS[i]!)} />
          </g>
          <Icono n={ic} x={168 + i * 114 + 40} y={40} s={24} tono={TONOS[i]!} />
          <Texto x={168 + i * 114 + 52} y={88} s={13} peso={700}>
            {t}
          </Texto>
          {i < 3 && <Flecha x1={168 + i * 114 + 105} y1={67} x2={168 + (i + 1) * 114 - 2} y2={67} />}
        </g>
      ))}
      <Texto x={168} y={146} a="start" s={12} peso={800} c="ts">
        ASPECTOS FUNDAMENTALES
      </Texto>
      {(
        [
          ['Componente de IA', 'entrenar y comparar', 'grafica'],
          ['Integración web', 'API + navegador', 'servidor'],
          ['Validación real', 'usuarios en la sede', 'usuarios'],
        ] as const
      ).map(([t, d, ic], i) => (
        <g key={t}>
          <Tarjeta x={168 + i * 152} y={154} w={144} h={92} t={t} s={d} ts={12.5} />
          <Icono n={ic} x={168 + i * 152 + 62} y={162} s={20} />
        </g>
      ))}
      <Pin n={1} x={22} y={20} />
      <Pin n={2} x={170} y={30} />
      <Pin n={3} x={170} y={158} />
    </Figura>
  ),
  objetivos: () => {
    const pasos = [
      ['OE1 · Caracterizar', 'el estado del arte', 'Cap. 2', 'lupa'],
      ['OE2 · Diseñar', 'la arquitectura', 'Cap. 3', 'capas'],
      ['OE3 · Implementar', 'la herramienta', 'Cap. 3', 'codigo'],
      ['OE4 · Validar', 'con usuarios', 'Cap. 4', 'usuarios'],
    ] as const;
    return (
      <Figura
        titulo="Los objetivos específicos, siempre en el mismo orden"
        alto={300}
        notas={[
          'El objetivo general: un verbo verificable, qué se desarrolla, con qué, para qué y dónde.',
          'OE1 siempre es caracterizar: entender lo que se venía haciendo (estado del arte o situación actual).',
          'Luego diseñar e implementar: la arquitectura y la herramienta.',
          'Por último validar: con datos o usuarios reales. Cada OE se cumple en un capítulo.',
        ]}
      >
        <Tarjeta x={20} y={16} w={380} h={58} t="Objetivo general" s="Desarrollar una aplicación web que…" icono="bandera" v="fuerte" />
        {pasos.map(([v, q, cap, ic], i) => {
          const x = 20 + i * 152;
          const top = 200 - i * 40;
          return (
            <g key={v}>
              <g className={estilos.sombra}>
                <rect x={x} y={top} width={146} height={288 - top} rx={10} className={estilos.tono} style={H(TONOS[i]!)} />
              </g>
              <Icono n={ic} x={x + 12} y={top + 10} s={24} tono={TONOS[i]!} />
              <rect x={x + 90} y={top + 12} width={46} height={18} rx={9} className={estilos.tonoFuerte} style={H(TONOS[i]!)} />
              <Texto x={x + 113} y={top + 25} s={10.5} c="tb" peso={750}>
                {cap}
              </Texto>
              <Texto x={x + 73} y={top + 54} s={13} peso={760}>
                {v}
              </Texto>
              <Texto x={x + 73} y={top + 71} s={12} c="ts">
                {q}
              </Texto>
            </g>
          );
        })}
        <path d="M598 80 V26" className={estilos.mastil} />
        <path d="M598 26 h26 l-7 9 7 9 h-26 z" className={estilos.tonoFuerte} style={H(CORAL)} />
        <Flecha d="M404 45 Q560 34 590 50" tenue />
        <Pin n={1} x={22} y={16} />
        <Pin n={2} x={22} y={200} />
        <Pin n={3} x={326} y={120} />
        <Pin n={4} x={478} y={80} />
      </Figura>
    );
  },
  alcance: () => (
    <Figura
      titulo="Lo que entra, lo que no y si es viable"
      alto={276}
      notas={[
        'Dentro del alcance: lo que tu herramienta sí hace.',
        'Fuera: lo que no hará. Decirlo te protege: el jurado evalúa contra lo que delimitaste.',
        'Viabilidad técnica, económica, operativa y legal, cada una con argumentos y cifras.',
      ]}
    >
      <rect x={20} y={20} width={380} height={160} rx={22} className={estilos.cerca} style={H(VERDE)} />
      <Texto x={44} y={46} a="start" s={12.5} peso={780} c="ts">
        DENTRO DEL ALCANCE
      </Texto>
      {['Clasificar desde una foto', 'Indicar la caneca', 'Registrar las consultas'].map((t, i) => (
        <g key={t}>
          <Icono n="check" x={44} y={62 + i * 36} s={20} tono={VERDE} />
          <Texto x={74} y={78 + i * 36} a="start" s={14}>
            {t}
          </Texto>
        </g>
      ))}
      <Texto x={430} y={46} a="start" s={12.5} peso={780} c="ts">
        FUERA
      </Texto>
      {['Canecas con sensores', 'Funcionar sin conexión', 'Reemplazar la medición'].map((t, i) => (
        <g key={t}>
          <Icono n="x" x={430} y={62 + i * 36} s={18} tono={CORAL} />
          <Texto x={456} y={77 + i * 36} a="start" s={13.5} c="ts">
            {t}
          </Texto>
        </g>
      ))}
      {['Técnica', 'Económica', 'Operativa', 'Legal'].map((t, k) => {
        const cx = 95 + k * 150;
        return (
          <g key={t}>
            <path d={`M${cx - 30} 236 A30 30 0 0 1 ${cx + 30} 236`} className={estilos.medidorFondo} />
            <path d={`M${cx - 30} 236 A30 30 0 0 1 ${cx + 21} 214.8`} className={estilos.medidor} style={H(VERDE)} />
            <Icono n="check" x={cx - 9} y={220} s={18} tono={VERDE} />
            <Texto x={cx} y={262} s={13} peso={680}>
              {t}
            </Texto>
          </g>
        );
      })}
      <Pin n={1} x={22} y={20} />
      <Pin n={2} x={418} y={40} />
      <Pin n={3} x={52} y={206} />
    </Figura>
  ),

  'marco-teorico': () => {
    const capas: Array<[string, string, number]> = [
      ['Temas generales', 'residuos · IA · visión por computadora', MORADO],
      ['Temas específicos', 'redes convolucionales · transferencia', AZUL],
      ['Métricas y métodos', 'F1 · pérdida · CRISP-ML(Q)', VERDE],
      ['Tu proyecto', '', AMBAR],
    ];
    return (
      <Figura
        titulo="El marco teórico baja de lo general a lo específico"
        alto={290}
        notas={[
          'Empieza por los grandes temas de tu trabajo: cada uno es una subsección.',
          'Dentro de cada tema, los conceptos que tu solución usa directamente.',
          'Las métricas y métodos, con sus fórmulas, porque luego eligen tu modelo.',
          'Todo termina en tu proyecto, y cada concepto lleva su cita IEEE.',
        ]}
      >
        {capas.map(([t, s, h], i) => {
          const y = 18 + i * 58;
          const a = 300 - i * 72;
          const b = 300 - (i + 1) * 72;
          return (
            <g key={t}>
              <g className={estilos.sombra}>
                <path d={`M${320 - a} ${y} H${320 + a} L${320 + b + 6} ${y + 52} H${320 - b - 6} Z`} className={i === 3 ? estilos.tonoFuerte : estilos.tono} style={H(h)} />
              </g>
              <Texto x={320} y={y + (s ? 22 : 31)} s={14} peso={720} c={i === 3 ? 'tb' : 't'}>
                {t}
              </Texto>
              {s && (
                <Texto x={320} y={y + 40} s={12.5} c="ts">
                  {s}
                </Texto>
              )}
            </g>
          );
        })}
        {['[17]', '[21]', '[24]'].map((c, i) => (
          <g key={c}>
            <g className={estilos.sombra}>
              <rect x={232 + i * 62} y={252} width={54} height={26} rx={13} className={estilos.caja} />
            </g>
            <Icono n="libro" x={240 + i * 62} y={258} s={14} />
            <Texto x={268 + i * 62} y={270} s={12} peso={700}>
              {c}
            </Texto>
          </g>
        ))}
        <Pin n={1} x={26} y={18} />
        <Pin n={2} x={98} y={76} />
        <Pin n={3} x={170} y={134} />
        <Pin n={4} x={232} y={196} />
      </Figura>
    );
  },

  'revision-sistematica': () => {
    const filas: Array<[string, string, string | null]> = [
      ['IDENTIFICACIÓN', 'Identificados: 214 (IEEE 71 · Scopus 88 · SD 55)', null],
      ['', 'Sin duplicados: 162', 'Duplicados: 52'],
      ['CRIBADO', 'Cribados por título y resumen: 162', 'Excluidos: 109'],
      ['ELEGIBILIDAD', 'Textos completos evaluados: 53', 'Excluidos: 25'],
      ['INCLUIDOS', 'Estudios incluidos: 28 → Anexo E', null],
    ];
    return (
      <Figura
        titulo="El método de la revisión sistemática (PRISMA 2020)"
        alto={322}
        notas={[
          'Identificación: las cadenas de búsqueda en cada base de datos, con su fecha.',
          'Se eliminan los duplicados entre bases.',
          'Cribado y elegibilidad: los criterios de inclusión y exclusión, primero por título y resumen y luego por texto completo.',
          'Los incluidos son el corpus del estado del arte; su tabla de extracción va en el Anexo E.',
        ]}
      >
        {filas.map(([fase, t, lado], i) => {
          const y = 14 + i * 62;
          return (
            <g key={t}>
              {fase && (
                <g>
                  <rect x={14} y={y + 4} width={104} height={38} rx={8} className={estilos.columna} />
                  <Texto x={66} y={y + 27} s={10.5} peso={800} c="ts">
                    {fase}
                  </Texto>
                </g>
              )}
              <Tarjeta x={132} y={y} w={300} h={46} t={t} v={i === 4 ? 'fuerte' : 'tono'} tono={i === 4 ? VERDE : AZUL} ts={12.5} />
              {i < filas.length - 1 && <Flecha x1={282} y1={y + 47} x2={282} y2={y + 60} />}
              {lado && (
                <g>
                  <Flecha x1={434} y1={y + 23} x2={460} y2={y + 23} />
                  <Tarjeta x={464} y={y + 4} w={160} h={38} t={lado} ts={12.5} />
                </g>
              )}
            </g>
          );
        })}
        <Pin n={1} x={134} y={14} />
        <Pin n={2} x={466} y={80} />
        <Pin n={3} x={134} y={138} />
        <Pin n={4} x={134} y={262} />
      </Figura>
    );
  },
  antecedentes: () => {
    const izq = (y: number) => 70 + (y - 20) * (170 / 180);
    const der = (y: number) => 570 - (y - 20) * (170 / 180);
    const bandas: Array<[number, number, string, number]> = [
      [20, 80, '214 encontrados en IEEE Xplore y Scopus', AZUL],
      [80, 140, '60 tras leer título y resumen', TURQUESA],
      [140, 200, '18 incluidos', VERDE],
    ];
    const filas = [
      ['[12]', '0,94', '✗', '✗'],
      ['[14]', '0,83', '✗', '✓'],
      ['[15]', '0,82', '✓', '✗'],
    ];
    return (
      <Figura
        titulo="Del embudo de búsqueda a la brecha"
        alto={340}
        notas={[
          'La búsqueda documentada: bases de datos, cadena y años (PRISMA en el Anexo E).',
          'Los filtros: por título y resumen, y luego por lectura completa.',
          'La tabla comparativa, con los criterios que usarás en la discusión.',
          'La brecha: lo que ningún trabajo hace y tu herramienta sí.',
        ]}
      >
        {bandas.map(([a, b, t, h]) => (
          <g key={t}>
            <g className={estilos.sombra}>
              <path d={`M${izq(a)} ${a} H${der(a)} L${der(b)} ${b} H${izq(b)} Z`} className={estilos.tono} style={H(h)} />
            </g>
            <Texto x={320} y={(a + b) / 2 + 5} s={14} peso={700}>
              {t}
            </Texto>
          </g>
        ))}
        <Flecha x1={320} y1={202} x2={320} y2={222} />
        <g className={estilos.sombra}>
          <rect x={150} y={226} width={340} height={104} rx={10} className={estilos.caja} />
        </g>
        {['Trabajo', 'F1', 'Usuarios', 'Desplegada'].map((t, j) => (
          <Texto key={t} x={192 + j * 85} y={246} s={12} peso={720} c="ts">
            {t}
          </Texto>
        ))}
        {filas.map((f, i) =>
          f.map((c, j) => (
            <Texto key={`${i}${j}`} x={192 + j * 85} y={272 + i * 22} s={13} peso={j === 0 ? 700 : undefined}>
              {c}
            </Texto>
          )),
        )}
        <rect x={318} y={256} width={164} height={68} rx={8} className={estilos.brecha} />
        <Texto x={565} y={290} s={13} peso={750} c="ta">
          Nadie hace
        </Texto>
        <Texto x={565} y={308} s={13} peso={750} c="ta">
          ambas: la brecha
        </Texto>
        <Flecha x1={508} y1={296} x2={486} y2={292} />
        <Pin n={1} x={80} y={22} />
        <Pin n={2} x={140} y={86} />
        <Pin n={3} x={152} y={228} />
        <Pin n={4} x={612} y={270} />
      </Figura>
    );
  },

  estandares: () => {
    const est: Array<[string, string, string, number]> = [
      ['ISO/IEC/IEEE 12207', 'Procesos del ciclo de vida', 'Aplica en: procesos técnicos (Cap. 3)', MORADO],
      ['ISO/IEC 25010', 'Calidad del producto', 'Aplica en: RNF y su evaluación (Cap. 4)', AZUL],
      ['OWASP Top 10', 'Riesgos de seguridad web', 'Aplica en: STRIDE y controles', CORAL],
      ['ISO/IEC 27001', 'Seguridad de la información', 'Aplica en: datos y restricciones', VERDE],
    ];
    return (
      <Figura
        titulo="Cada estándar: qué es y dónde se aplica"
        alto={268}
        notas={[
          'Un subtítulo por estándar, con su nombre completo y su cita.',
          'Qué define el estándar, en una o dos frases.',
          'Cómo se aplica en tu proyecto y en qué sección se ve; no se busca certificación.',
          'Lo declarado aquí se verifica en la Evaluación de la Seguridad y Estándares del capítulo 4.',
        ]}
      >
        {est.map(([n, q, a, h], i) => {
          const x = 20 + (i % 2) * 304;
          const y = 16 + Math.floor(i / 2) * 120;
          return (
            <g key={n}>
              <g className={estilos.sombra}>
                <rect x={x} y={y} width={296} height={108} rx={14} className={estilos.caja} />
              </g>
              <path d={`M${x} ${y + 14} q0 -14 14 -14 h268 q14 0 14 14 v22 h-296 z`} className={estilos.tonoFuerte} style={H(h)} />
              <Icono n="escudo" x={x + 12} y={y + 6} s={22} claro />
              <Texto x={x + 42} y={y + 24} a="start" c="tb" s={13.5} peso={780}>
                {n}
              </Texto>
              <Texto x={x + 16} y={y + 60} a="start" s={13} peso={650}>
                {q}
              </Texto>
              <Icono n="check" x={x + 14} y={y + 72} s={16} tono={h} />
              <Texto x={x + 36} y={y + 85} a="start" s={12} c="ts">
                {a}
              </Texto>
            </g>
          );
        })}
        <Pin n={1} x={22} y={16} />
        <Pin n={2} x={22} y={62} />
        <Pin n={3} x={320} y={96} />
        <Pin n={4} x={612} y={216} />
      </Figura>
    );
  },
  metodologia: () => {
    const carril = (y: number, titulo: string, sub: string, grupos: Array<[string, string[], string]>, h: number) => (
      <g>
        <g className={estilos.sombra}>
          <rect x={20} y={y} width={600} height={104} rx={16} className={estilos.caja} />
        </g>
        <rect x={20} y={y} width={8} height={104} rx={4} className={estilos.tonoFuerte} style={H(h)} />
        <Texto x={40} y={y + 24} a="start" s={14} peso={780}>
          {titulo}
        </Texto>
        <Texto x={40} y={y + 42} a="start" s={12} c="ts">
          {sub}
        </Texto>
        {grupos.map(([g, chips, elegido], gi) => {
          let x = 40 + gi * 290;
          return (
            <g key={g}>
              <Texto x={x} y={y + 66} a="start" s={10.5} peso={800} c="ts">
                {g.toUpperCase()}
              </Texto>
              {chips.map((c) => {
                const w = c.length * 6.6 + 18;
                const cx0 = x;
                x += w + 6;
                return (
                  <g key={c}>
                    <rect x={cx0} y={y + 74} width={w} height={22} rx={11} className={c === elegido ? estilos.tonoFuerte : estilos.tono} style={H(h)} />
                    <Texto x={cx0 + w / 2} y={y + 89} s={11} peso={c === elegido ? 800 : 600} c={c === elegido ? 'tb' : 't'}>
                      {c}
                    </Texto>
                  </g>
                );
              })}
            </g>
          );
        })}
      </g>
    );
    return (
      <Figura
        titulo="Dos niveles: gestionar el proyecto y conducir el ciclo de vida"
        alto={300}
        notas={[
          'Gestión: cómo y cuándo se hace el trabajo. Puede ser un marco tradicional o uno ágil; se justifica frente a las alternativas.',
          'Ciclo de vida: qué se hace y en qué orden. Con IA, CRISP-DM, CRISP-ML(Q), TDSP o KDD; sin IA, el ciclo de vida de software.',
          'Ambos se unen en el trabajo diario (por ejemplo, cada fase se vuelve tarjetas del tablero). En el ejemplo, la elección resaltada.',
        ]}
      >
        {carril(14, 'Gestión del proyecto', 'cómo y cuándo se ejecuta', [['Tradicionales', ['Cascada', 'Modelo en V', 'RUP', 'PMBOK'], ''], ['Ágiles', ['Scrum', 'Kanban', 'Scrumban', 'XP'], 'Scrumban']], MORADO)}
        <Flecha x1={262} y1={120} x2={262} y2={148} />
        <Flecha x1={244} y1={148} x2={244} y2={120} />
        <Texto x={334} y={139} a="start" s={11.5} peso={700} c="ta">
          se unen en la tarjeta del tablero
        </Texto>
        {carril(150, 'Ciclo de vida', 'qué se hace y en qué orden', [['Con IA', ['CRISP-DM', 'CRISP-ML(Q)', 'TDSP', 'KDD'], 'CRISP-ML(Q)'], ['Sin IA', ['Ciclo de software (12207)'], '']], VERDE)}
        <Pin n={1} x={22} y={14} />
        <Pin n={2} x={22} y={150} />
        <Pin n={3} x={300} y={134} />
      </Figura>
    );
  },
  experimentacion: () => (
    <>
      {CICLO_CRISP()}
      {CURVAS_PERDIDA()}
    </>
  ),
  'datos-y-resultados': () => (
    <Figura
      titulo="Qué va en el capítulo 3 y qué en el capítulo 4"
      alto={300}
      notas={[
        'Capítulo 3: la tabla con todos los modelos comparados…',
        '…y sus curvas de pérdida. Las gráficas viven aquí.',
        'Capítulo 4: solo el mejor modelo, descrito con sus métricas en texto.',
        'Y la herramienta funcionando, con sus pruebas y la validación. No se repiten las gráficas.',
      ]}
    >
      <Hoja x={20} y={14} w={250} h={272} titulo="CAPÍTULO 3 · EVALUACIÓN" />
      {[0.86, 0.81, 0.89].map((f, i) => (
        <g key={i}>
          <rect x={44} y={46 + i * 22} width={150} height={14} rx={3} className={estilos.renglon} />
          <rect x={44} y={46 + i * 22} width={(f - 0.4) * 300} height={14} rx={3} className={i === 2 ? estilos.tonoFuerte : estilos.tono} style={H(MORADO)} />
          <Texto x={210} y={57 + i * 22} a="start" s={11} c="ts">
            {String(f).replace('.', ',')}
          </Texto>
        </g>
      ))}
      <rect x={44} y={124} width={202} height={96} rx={6} className={estilos.caja} />
      <path d="M54 134 C80 186 130 200 236 206" className={estilos.curvaMiniA} />
      <path d="M54 130 C82 182 120 192 150 190 S210 178 236 166" className={estilos.curvaMiniB} />
      <Renglones x={44} y={236} w={202} n={4} paso={9} />
      <g className={estilos.sombra}>
        <path d="M280 140 H336 V124 L364 150 L336 176 V160 H280 Z" className={estilos.tonoFuerte} style={H(VERDE)} />
      </g>
      <Texto x={320} y={196} s={12} peso={750} c="ta">
        solo el mejor
      </Texto>
      <Hoja x={370} y={14} w={250} h={272} titulo="CAPÍTULO 4 · RESULTADOS" />
      <Renglones x={392} y={44} w={206} n={3} />
      <g className={estilos.sombra}>
        <rect x={392} y={76} width={206} height={34} rx={17} className={estilos.tonoFuerte} style={H(MORADO)} />
      </g>
      <Texto x={495} y={98} c="tb" s={12.5} peso={720}>
        EfficientNet-B0 · F1 0,89
      </Texto>
      <Renglones x={392} y={124} w={206} n={3} />
      <rect x={392} y={160} width={56} height={100} rx={10} className={estilos.telefono} />
      <rect x={398} y={170} width={44} height={70} rx={4} className={estilos.pantallaTel} />
      <rect x={404} y={222} width={32} height={10} rx={5} className={estilos.tonoFuerte} style={H(VERDE)} />
      <Renglones x={462} y={166} w={136} n={5} />
      <Icono n="grafica" x={468} y={222} s={26} />
      <path d="M464 220 L498 252 M498 220 L464 252" className={estilos.tachado} />
      <Texto x={506} y={240} a="start" s={11} c="ts">
        sin gráficas
      </Texto>
      <Pin n={1} x={30} y={46} />
      <Pin n={2} x={30} y={128} />
      <Pin n={3} x={382} y={76} />
      <Pin n={4} x={382} y={166} />
    </Figura>
  ),

  discusion: () => {
    const filas = [
      ['[12]', 'CNN propia', 0.94, '✓', '✗', '✗'],
      ['[14]', 'MobileNetV2', 0.83, '✗', '✗', '✓'],
      ['[15]', 'ResNet-34', 0.82, '✗', '✓', '✗'],
      ['Tu herramienta', 'EfficientNet-B0', 0.89, '✗', '✓', '✓'],
    ] as const;
    return (
      <Figura
        titulo="Tu herramienta frente al estado del arte"
        alto={290}
        notas={[
          'Los mismos trabajos y criterios de la tabla del estado del arte.',
          'Tu herramienta como última fila.',
          'Si alguien te supera, explica por qué: aquí [12] usó fotos con fondo blanco.',
          'Cierra con la brecha: eres el único que la probó con usuarios y la desplegó.',
        ]}
      >
        <g className={estilos.sombra}>
          <rect x={20} y={20} width={480} height={250} rx={12} className={estilos.caja} />
        </g>
        {(
          [
            ['Trabajo', 65],
            ['Modelo', 175],
            ['F1', 280],
            ['Usuarios', 365],
            ['Desplegada', 455],
          ] as const
        ).map(([t, cx]) => (
          <Texto key={t} x={cx} y={46} s={12} peso={750} c="ts">
            {t}
          </Texto>
        ))}
        {filas.map((f, i) => {
          const yy = 62 + i * 50;
          const tuya = i === 3;
          return (
            <g key={i}>
              {tuya ? (
                <g className={estilos.sombra}>
                  <rect x={26} y={yy} width={468} height={44} rx={10} className={estilos.tonoFuerte} style={H(MORADO)} />
                </g>
              ) : (
                <path d={`M30 ${yy + 47} H490`} className={estilos.rejilla} />
              )}
              <Texto x={72} y={yy + 27} s={tuya ? 12 : 13} peso={720} c={tuya ? 'tb' : 't'}>
                {f[0]}
              </Texto>
              <Texto x={175} y={yy + 27} s={12.5} c={tuya ? 'tb' : 't'}>
                {f[1]}
              </Texto>
              <rect x={250} y={yy + 16} width={60} height={12} rx={6} className={tuya ? estilos.barraClara : estilos.renglon} />
              <rect x={250} y={yy + 16} width={(f[2] - 0.7) * 250} height={12} rx={6} className={tuya ? estilos.barraBlanca : estilos.tonoFuerte} style={H(AZUL)} />
              {[f[4], f[5]].map((c, j) => (
                <Icono key={j} n={c === '✓' ? 'check' : 'x'} x={355 + j * 90} y={yy + 12} s={20} claro={tuya} tono={tuya ? undefined : c === '✓' ? VERDE : CORAL} />
              ))}
            </g>
          );
        })}
        <g className={estilos.sombra}>
          <rect x={514} y={56} width={112} height={74} rx={12} className={estilos.tono} style={H(AMBAR)} />
        </g>
        <Texto x={570} y={80} s={12} peso={720}>
          ¿Por qué 0,94?
        </Texto>
        <Texto x={570} y={98} s={11.5} c="ts">
          fondo blanco,
        </Texto>
        <Texto x={570} y={114} s={11.5} c="ts">
          no fotos reales
        </Texto>
        <Flecha x1={514} y1={92} x2={318} y2={84} curva={0.08} tenue />
        <g className={estilos.sombra}>
          <rect x={514} y={196} width={112} height={74} rx={12} className={estilos.tono} style={H(VERDE)} />
        </g>
        <Texto x={570} y={222} s={12} peso={720}>
          La brecha
        </Texto>
        <Texto x={570} y={240} s={11.5} c="ts">
          solo tú tienes
        </Texto>
        <Texto x={570} y={256} s={11.5} c="ts">
          ambos ✓
        </Texto>
        <Pin n={1} x={22} y={22} />
        <Pin n={2} x={14} y={234} />
        <Pin n={3} x={516} y={56} />
        <Pin n={4} x={516} y={196} />
      </Figura>
    );
  },

  resumen: () => {
    const partes: Array<[string, number]> = [
      ['Contexto general', 2],
      ['Contexto específico', 4],
      ['Metodología', 4],
      ['Resultados', 4],
      ['Conclusiones', 2],
    ];
    const ys = partes.reduce<number[]>((a, _p, i) => [...a, i === 0 ? 58 : a[i - 1]! + partes[i - 1]![1] * 9 + 16], []);
    const yClave = ys[4]! + partes[4]![1] * 9 + 22;
    return (
      <Figura
        titulo="El resumen en cinco partes, tal como se ve en la hoja"
        alto={340}
        notas={[
          'Las cinco partes, en este orden y con los mismos colores del ejemplo completo.',
          'Metodología y resultados suelen ser lo más largo: ahí van los modelos y las cifras.',
          'Las palabras clave cierran, con \\palabrasclave{…}.',
          'Extensión: entre 150 y 300 palabras, sin citas ni siglas sin definir.',
        ]}
      >
        <Hoja x={190} y={12} w={300} h={316} titulo="RESUMEN" />
        {partes.map(([t, n], i) => {
          const y0 = ys[i]!;
          const cy = y0 + (n * 9) / 2;
          return (
            <g key={t}>
              <Bloque x={212} y={y0} w={256} n={n} tono={TONOS[i]!} />
              <path d={`M182 ${cy} H202`} className={estilos.linea} />
              <g className={estilos.sombra}>
                <rect x={20} y={cy - 14} width={160} height={28} rx={14} className={estilos.tono} style={H(TONOS[i]!)} />
              </g>
              <circle cx={36} cy={cy} r={9} className={estilos.tonoFuerte} style={H(TONOS[i]!)} />
              <Texto x={36} y={cy + 4} s={11} c="tb" peso={800}>
                {i + 1}
              </Texto>
              <Texto x={52} y={cy + 4.5} a="start" s={12.5} peso={680}>
                {t}
              </Texto>
            </g>
          );
        })}
        <Bloque x={212} y={yClave} w={256} n={1} tono={TONOS[5]!} />
        <Texto x={212} y={yClave + 24} a="start" s={10.5} c="ts">
          Palabras clave: clasificación de residuos…
        </Texto>
        <g className={estilos.sombra}>
          <rect x={516} y={58} width={22} height={236} rx={11} className={estilos.renglon} />
          <rect x={516} y={120} width={22} height={174} rx={11} className={estilos.tonoFuerte} style={H(VERDE)} />
        </g>
        <path d="M540 206 H548 M540 120 H548" className={estilos.linea} />
        <Texto x={552} y={124} a="start" s={12} peso={720}>
          300
        </Texto>
        <Texto x={552} y={210} a="start" s={12} peso={720}>
          150
        </Texto>
        <Texto x={552} y={226} a="start" s={11} c="ts">
          palabras
        </Texto>
        <Pin n={1} x={22} y={44} />
        <Pin n={2} x={480} y={ys[2]! - 4} />
        <Pin n={3} x={480} y={yClave} />
        <Pin n={4} x={527} y={46} />
      </Figura>
    );
  },

  abstract: () => {
    const n = [2, 3, 3, 3, 2, 1];
    const ys = n.reduce<number[]>((a, _, i) => [...a, i === 0 ? 56 : a[i - 1]! + n[i - 1]! * 9 + 15], []);
    return (
      <Figura
        titulo="Del resumen al abstract, parte por parte"
        alto={300}
        notas={[
          'Las mismas partes y en el mismo orden: el abstract traduce la versión final del resumen.',
          'Las cifras cambian de formato: 0,89 → 0.89 y 4.200 → 4,200.',
          'Las keywords son las mismas palabras clave, traducidas y en el mismo orden.',
        ]}
      >
        <Hoja x={30} y={14} w={240} h={262} titulo="RESUMEN" />
        <Hoja x={370} y={14} w={240} h={262} titulo="ABSTRACT" />
        {n.map((k, i) => (
          <g key={i}>
            <Bloque x={50} y={ys[i]!} w={200} n={k} tono={TONOS[i]!} />
            <Bloque x={390} y={ys[i]!} w={200} n={k} tono={TONOS[i]!} />
            <path d={`M258 ${ys[i]! + (k * 9) / 2} H382`} className={estilos.puente} style={H(TONOS[i]!)} />
          </g>
        ))}
        <g className={estilos.sombra}>
          <rect x={262} y={150} width={116} height={52} rx={12} className={estilos.caja} />
        </g>
        <Texto x={320} y={171} s={13} peso={750}>
          0,89 → 0.89
        </Texto>
        <Texto x={320} y={191} s={12} c="ts">
          4.200 → 4,200
        </Texto>
        <Pin n={1} x={32} y={14} />
        <Pin n={2} x={264} y={150} />
        <Pin n={3} x={372} y={ys[5]!} />
      </Figura>
    );
  },

  conclusiones: () => (
    <Figura
      titulo="De cada objetivo a su conclusión"
      alto={300}
      notas={[
        'Abre respondiendo la pregunta; luego una fila por objetivo específico, de OE1 a OE4.',
        'Cada conclusión se apoya en una cifra o prueba del capítulo 4.',
        'Al final, la pregunta de investigación respondida de forma explícita.',
        'Las limitaciones de la discusión se convierten en trabajo futuro.',
      ]}
    >
      {(
        [
          ['OE1 · Caracterizar', '28 estudios (RSL)'],
          ['OE2 · Diseñar', '3 contenedores'],
          ['OE3 · Implementar', 'F1 = 0,89 · 0,8 s'],
          ['OE4 · Validar', '52 % → 85 %'],
        ] as const
      ).map(([o, e], i) => (
        <g key={o}>
          <Tarjeta x={20} y={14 + i * 50} w={180} h={40} t={o} v="tono" tono={TONOS[i]!} ts={12.5} />
          <Flecha x1={204} y1={34 + i * 50} x2={232} y2={34 + i * 50} />
          <Tarjeta x={236} y={14 + i * 50} w={168} h={40} t={e} icono="grafica" ts={13} />
          <Flecha x1={408} y1={34 + i * 50} x2={436} y2={34 + i * 50} />
          <Tarjeta x={440} y={14 + i * 50} w={180} h={40} t="Conclusión" icono="check" v="tono" tono={VERDE} ts={13} />
        </g>
      ))}
      <Tarjeta x={20} y={226} w={180} h={58} t="Limitaciones" s="de la discusión" icono="alerta" v="tono" tono={CORAL} ts={13.5} />
      <Flecha x1={204} y1={255} x2={232} y2={255} />
      <Tarjeta x={236} y={226} w={168} h={58} t="Trabajo futuro" s="líneas concretas" icono="foco" v="tono" tono={AMBAR} ts={13.5} />
      <Tarjeta x={440} y={226} w={180} h={58} t="Pregunta" s="respondida" icono="dialogo" v="fuerte" ts={13.5} />
      <Pin n={1} x={22} y={14} />
      <Pin n={2} x={238} y={14} />
      <Pin n={3} x={442} y={226} />
      <Pin n={4} x={22} y={226} />
    </Figura>
  ),

  referencias: () => (
    <Figura
      titulo="El camino de una referencia en la plantilla"
      alto={270}
      notas={[
        'La entrada completa en bibs/sample.bib, con una clave legible.',
        'En el texto se cita con \\cite{clave}, justo después de la idea tomada.',
        'biber numera por orden de aparición: la clave se vuelve [27] en el texto…',
        '…y en la bibliografía, en estilo IEEE. Solo aparecen las que citas.',
      ]}
    >
      <g className={estilos.sombra}>
        <rect x={20} y={30} width={200} height={190} rx={12} className={estilos.codigo} />
      </g>
      <circle cx={36} cy={46} r={4} className={estilos.puntoRojo} />
      <circle cx={50} cy={46} r={4} className={estilos.puntoAmarillo} />
      <circle cx={64} cy={46} r={4} className={estilos.puntoVerde} />
      {['@inproceedings{', 'tan2019,', 'author = {Tan…},', 'title = {Efficient…},', 'year = {2019}', '}'].map((l, i) => (
        <Texto key={i} x={i === 0 || i === 5 ? 34 : 50} y={80 + i * 22} a="start" s={12} c={i === 1 ? 'monoAcento' : 'monoClaro'}>
          {l}
        </Texto>
      ))}
      <Hoja x={236} y={24} w={170} h={212} titulo="CAPÍTULO 2" />
      <Renglones x={254} y={50} w={134} n={5} />
      <Texto x={254} y={110} a="start" s={11.5}>
        …la resolución de la red
      </Texto>
      <rect x={254} y={118} width={50} height={22} rx={6} className={estilos.tonoFuerte} style={H(MORADO)} />
      <Texto x={279} y={134} c="tb" s={12} peso={750}>
        [27]
      </Texto>
      <Texto x={312} y={134} a="start" s={10} c="ts">
        {'\\cite{tan2019}'}
      </Texto>
      <Renglones x={254} y={152} w={134} n={6} />
      <Hoja x={422} y={24} w={198} h={212} titulo="Referencias Bibliográficas" />
      {['[26]', '[27]', '[28]'].map((r, i) => (
        <g key={r}>
          {i === 1 && <rect x={434} y={64 + i * 50} width={174} height={44} rx={8} className={estilos.tono} style={H(MORADO)} />}
          <Texto x={442} y={82 + i * 50} a="start" s={12} peso={750}>
            {r}
          </Texto>
          {i === 1 ? (
            <>
              <Texto x={472} y={82 + i * 50} a="start" s={10.5}>
                M. Tan y Q. V. Le,
              </Texto>
              <Texto x={472} y={96 + i * 50} a="start" s={10.5} c="ts">
                «EfficientNet…», 2019.
              </Texto>
            </>
          ) : (
            <Renglones x={472} y={76 + i * 50} w={124} n={2} />
          )}
        </g>
      ))}
      <Flecha x1={116} y1={100} x2={250} y2={138} curva={0.12} />
      <Flecha x1={306} y1={120} x2={432} y2={134} curva={-0.12} />
      <Pin n={1} x={22} y={30} />
      <Pin n={2} x={252} y={150} />
      <Pin n={3} x={432} y={114} />
      <Pin n={4} x={424} y={24} />
    </Figura>
  ),

  anexos: () => {
    const tabs: Array<[string, string, NombreIcono]> = [
      ['A', 'SRS', 'doc'],
      ['B', 'Datos', 'db'],
      ['C', 'Manual', 'libro'],
      ['D', 'Repos', 'codigo'],
      ['E', 'Revisión', 'lupa'],
    ];
    return (
      <Figura
        titulo="La carpeta de anexos"
        alto={270}
        notas={[
          'Cada anexo tiene su pestaña y se cita desde el capítulo que apoya («ver Anexo A»).',
          'Usa los mismos ids del cuerpo: US-07, RF-03, las tablas del modelo de datos.',
          'El Anexo E solo si hiciste revisión sistemática; si no, confírmalo con tu asesor.',
        ]}
      >
        <g className={estilos.sombra}>
          <rect x={40} y={20} width={460} height={232} rx={12} className={estilos.hoja} />
        </g>
        {[60, 136, 212].map((y) => (
          <circle key={y} cx={62} cy={y} r={8} className={estilos.anillo} />
        ))}
        <Texto x={90} y={52} a="start" s={14} peso={750}>
          Anexo A · Documento SRS
        </Texto>
        {['US-07 · RF-03', 'US-08 · RF-04', 'US-09 · RF-05'].map((t, i) => (
          <g key={t}>
            <rect x={90} y={70 + i * 56} width={384} height={46} rx={8} className={estilos.tono} style={H(MORADO)} />
            <Texto x={104} y={90 + i * 56} a="start" s={12.5} peso={720}>
              {t}
            </Texto>
            <Renglones x={104} y={98 + i * 56} w={340} n={1} />
          </g>
        ))}
        {tabs.map(([l, t, ic], i) => (
          <g key={l}>
            <g className={estilos.sombra}>
              <path d={`M500 ${24 + i * 46} h106 q8 0 8 8 v26 q0 8 -8 8 h-106 z`} className={i === 0 ? estilos.tonoFuerte : estilos.tono} style={H(TONOS[i]!)} />
            </g>
            <Icono n={ic} x={510} y={33 + i * 46} s={20} claro={i === 0} tono={i === 0 ? undefined : TONOS[i]!} />
            <Texto x={538} y={51 + i * 46} a="start" s={12.5} peso={720} c={i === 0 ? 'tb' : 't'}>
              {l} · {t}
            </Texto>
          </g>
        ))}
        <Pin n={1} x={604} y={24} />
        <Pin n={2} x={90} y={70} />
        <Pin n={3} x={604} y={208} />
      </Figura>
    );
  },

  planificacion: () => {
    const cols: Array<[string, Array<[string, number]>]> = [
      ['Por hacer', [['US-12', AZUL], ['US-13', AZUL], ['US-15', VERDE]]],
      ['En curso · máx. 3', [['US-07', MORADO], ['US-09', MORADO]]],
      ['Hecho', [['US-01', AMBAR], ['US-02', AMBAR], ['US-04', ROSA]]],
    ];
    return (
      <Figura
        titulo="El tablero y los sprints del proyecto"
        alto={300}
        notas={[
          'Un tablero real (GitHub Projects, Jira, Azure DevOps): captúralo al cerrar cada sprint.',
          'El límite de trabajo en curso es lo que define a Scrumban; dilo y cúmplelo.',
          'Los ids de las tarjetas (US-07) son los mismos del SRS y del documento.',
          'Los sprints se alinean con las fases de CRISP; el color es el épico.',
        ]}
      >
        {cols.map(([t, tarjetas], i) => {
          const x = 20 + i * 206;
          return (
            <g key={t}>
              <rect x={x} y={14} width={194} height={196} rx={12} className={estilos.columna} />
              <Texto x={x + 14} y={38} a="start" s={13} peso={750} c="ts">
                {t}
              </Texto>
              {tarjetas.map(([id, h], k) => (
                <g key={id}>
                  <g className={estilos.sombra}>
                    <rect x={x + 12} y={50 + k * 50} width={170} height={42} rx={8} className={estilos.caja} />
                  </g>
                  <rect x={x + 12} y={50 + k * 50} width={6} height={42} rx={3} className={estilos.tonoFuerte} style={H(h)} />
                  <Texto x={x + 28} y={68 + k * 50} a="start" s={12.5} peso={750}>
                    {id}
                  </Texto>
                  <Renglones x={x + 28} y={76 + k * 50} w={140} n={1} />
                </g>
              ))}
            </g>
          );
        })}
        {Array.from({ length: 8 }, (_, s) => (
          <Texto key={s} x={57 + s * 74} y={236} s={12} peso={700} c="ts">
            S{s + 1}
          </Texto>
        ))}
        {(
          [
            [0, 2, 'Negocio y datos', AMBAR],
            [2, 4, 'Modelado y evaluación', MORADO],
            [4, 7, 'Aplicación e integración', AZUL],
            [7, 8, 'Pruebas', VERDE],
          ] as const
        ).map(([a, b, t, h]) => (
          <g key={t}>
            <rect x={20 + a * 74 + 2} y={246} width={(b - a) * 74 - 4} height={32} rx={8} className={estilos.tono} style={H(h)} />
            <Texto x={20 + ((a + b) / 2) * 74} y={266} s={b - a > 1 ? 12 : 11} peso={680}>
              {t}
            </Texto>
          </g>
        ))}
        <Pin n={1} x={22} y={14} />
        <Pin n={2} x={228} y={14} />
        <Pin n={3} x={240} y={52} />
        <Pin n={4} x={22} y={246} />
      </Figura>
    );
  },

  implementacion: () => (
    <Figura
      titulo="Del requisito al contenedor (modelo C4)"
      alto={320}
      notas={[
        'Cada requisito del SRS se atiende en un componente: aquí RF-03 vive en la API.',
        'El diagrama de contenedores muestra lo que realmente está desplegado.',
        'Cada decisión importante es un ADR, con contexto, alternativas y consecuencias.',
        'El análisis STRIDE agrega controles de seguridad a los contenedores.',
      ]}
    >
      <Icono n="usuario" x={24} y={128} s={44} />
      <Texto x={46} y={192} s={12.5} peso={700}>
        Usuario
      </Texto>
      <rect x={110} y={20} width={360} height={284} rx={16} className={estilos.limite} />
      <Texto x={126} y={42} a="start" s={12} peso={750} c="ts">
        SISTEMA · Docker Compose
      </Texto>
      <Tarjeta x={140} y={58} w={300} h={56} t="Aplicación web" s="React" icono="pantalla" v="tono" tono={AZUL} />
      <Tarjeta x={140} y={146} w={300} h={56} t="API + modelo" s="FastAPI · ONNX Runtime" icono="servidor" v="fuerte" />
      <g className={estilos.sombra}>
        <path d="M230 236 c0 -11 100 -11 100 0 v44 c0 11 -100 11 -100 0 z" className={estilos.tono} style={H(VERDE)} />
      </g>
      <ellipse cx={280} cy={236} rx={50} ry={8} className={estilos.tono} style={H(VERDE)} />
      <Texto x={280} y={268} s={13} peso={720}>
        PostgreSQL
      </Texto>
      <Flecha x1={72} y1={150} x2={136} y2={92} curva={0.1} />
      <Texto x={86} y={108} s={11} c="ts">
        HTTPS
      </Texto>
      <Flecha x1={290} y1={116} x2={290} y2={142} />
      <Flecha x1={290} y1={204} x2={290} y2={224} />
      <Tarjeta x={486} y={58} w={140} h={56} t="RF-03" s="clasificar < 1 s" icono="doc" ts={13.5} />
      <Tarjeta x={486} y={146} w={140} h={56} t="ADR-02" s="ONNX en CPU" icono="engrane" v="tono" tono={AMBAR} ts={13.5} />
      <Tarjeta x={486} y={234} w={140} h={56} t="STRIDE" s="5 MB · 30/min" icono="escudo" v="tono" tono={CORAL} ts={13.5} />
      <path d="M486 86 Q462 120 442 160" className={estilos.lineaPunteada} />
      <path d="M486 174 H444" className={estilos.lineaPunteada} />
      <path d="M486 262 Q462 230 442 190" className={estilos.lineaPunteada} />
      <Pin n={1} x={488} y={58} />
      <Pin n={2} x={112} y={20} />
      <Pin n={3} x={488} y={146} />
      <Pin n={4} x={488} y={234} />
    </Figura>
  ),

  despliegue: () => (
    <Figura
      titulo="Del código a producción, y cómo se comprobará"
      alto={300}
      notas={[
        'Construcción: lenguajes, ramas, revisiones y dependencias fijadas.',
        'Integración continua: cada cambio ejecuta las pruebas y construye las imágenes.',
        'Despliegue: contenedores, proxy y la URL de producción.',
        'El plan separa verificación (¿se construyó bien?) de validación (¿sirve a los usuarios?); sus resultados van en el capítulo 4.',
      ]}
    >
      {(
        [
          ['Código', 'GitHub', 'codigo'],
          ['Pruebas', 'Actions', 'check'],
          ['Imagen', 'Docker', 'capas'],
          ['Servidor', 'nginx · HTTPS', 'servidor'],
        ] as const
      ).map(([t, s, ic], i) => (
        <g key={t}>
          <Tarjeta x={20 + i * 152} y={20} w={136} h={64} t={t} s={s} icono={ic} v={i === 3 ? 'fuerte' : 'tono'} tono={TONOS[i]!} ts={13.5} />
          {i < 3 && <Flecha x1={20 + i * 152 + 138} y1={52} x2={20 + (i + 1) * 152 - 2} y2={52} />}
        </g>
      ))}
      {(
        [
          ['Verificación', '¿se construyó bien?', ['Unitarias · cobertura ≥ 70 %', 'Integración · RF de prioridad alta', 'Rendimiento · p95 < 1,5 s', 'Seguridad · controles STRIDE'], AZUL],
          ['Validación', '¿sirve a los usuarios?', ['20 personas en dos puntos', 'Separación con y sin la app', 'Usabilidad SUS ≥ 70'], VERDE],
        ] as const
      ).map(([t, q, items, h], i) => {
        const x = 20 + i * 308;
        return (
          <g key={t}>
            <g className={estilos.sombra}>
              <rect x={x} y={112} width={292} height={172} rx={14} className={estilos.tono} style={H(h)} />
            </g>
            <Texto x={x + 18} y={140} a="start" s={14.5} peso={780}>
              {t}
            </Texto>
            <Texto x={x + 18} y={158} a="start" s={12} c="ts">
              {q}
            </Texto>
            {items.map((it, k) => (
              <g key={it}>
                <Icono n="check" x={x + 16} y={170 + k * 26} s={16} tono={h} />
                <Texto x={x + 40} y={183 + k * 26} a="start" s={12.5}>
                  {it}
                </Texto>
              </g>
            ))}
          </g>
        );
      })}
      <Pin n={1} x={22} y={20} />
      <Pin n={2} x={174} y={20} />
      <Pin n={3} x={478} y={20} />
      <Pin n={4} x={22} y={112} />
    </Figura>
  ),
  estructura: () => {
    const hitos = ['Problema', 'Objetivos', 'Estado del arte', 'Método', 'Demo', 'Resultados', 'Conclusiones'];
    const x = (i: number) => 46 + i * 91;
    const y = (i: number) => 120 + Math.sin(i * 1.1) * 26;
    const camino = hitos.map((_, i) => `${i ? 'L' : 'M'}${x(i)} ${y(i)}`).join(' ');
    return (
      <Figura
        titulo="El recorrido de la sustentación"
        alto={240}
        notas={[
          'Abre con un dato que haga sentir el problema y llega rápido a la pregunta.',
          'La demostración de la herramienta es el momento central: ensáyala.',
          'Cierra volviendo a los objetivos: uno por uno, cumplido y con evidencia.',
        ]}
      >
        <path d={camino} className={estilos.camino} />
        <path d={camino} className={estilos.caminoGuia} />
        {hitos.map((t, i) => {
          const demo = i === 4;
          return (
            <g key={t}>
              <g className={estilos.sombra}>
                <circle cx={x(i)} cy={y(i)} r={demo ? 30 : 20} className={demo ? estilos.tonoFuerte : estilos.tono} style={H(TONOS[i]!)} />
              </g>
              {demo ? (
                <Icono n="pantalla" x={x(i) - 14} y={y(i) - 14} s={28} claro />
              ) : (
                <Texto x={x(i)} y={y(i) + 5} s={13} peso={800}>
                  {i + 1}
                </Texto>
              )}
              <Texto x={x(i)} y={i % 2 ? y(i) - (demo ? 42 : 32) : y(i) + (demo ? 52 : 42)} s={13} peso={demo ? 800 : 650} c={demo ? 'ta' : 't'}>
                {t}
              </Texto>
            </g>
          );
        })}
        <Pin n={1} x={x(0) - 18} y={y(0) - 26} />
        <Pin n={2} x={x(4) + 32} y={y(4) - 30} />
        <Pin n={3} x={x(6) + 22} y={y(6) - 26} />
      </Figura>
    );
  },

  diapositivas: () => {
    const pantalla = (x: number, titulo: string, bien: boolean) => (
      <g>
        <g className={estilos.sombra}>
          <rect x={x} y={34} width={290} height={176} rx={10} className={estilos.telefono} />
        </g>
        <rect x={x + 8} y={42} width={274} height={160} rx={4} className={estilos.pantallaTel} />
        <path d={`M${x + 130} 210 l-10 22 h50 l-10 -22 z`} className={estilos.telefono} />
        <Texto x={x + 20} y={66} a="start" s={bien ? 13.5 : 15} peso={750}>
          {titulo}
        </Texto>
        {bien ? (
          [0.86, 0.81, 0.89].map((f, i) => (
            <rect key={i} x={x + 50 + i * 70} y={192 - (f - 0.5) * 280} width={46} height={(f - 0.5) * 280} rx={6} className={i === 2 ? estilos.tonoFuerte : estilos.tono} style={H(MORADO)} />
          ))
        ) : (
          <Renglones x={x + 20} y={80} w={250} n={12} paso={9} />
        )}
        <g className={estilos.sombra}>
          <circle cx={x + 276} cy={38} r={18} className={estilos.tonoFuerte} style={H(bien ? VERDE : CORAL)} />
        </g>
        <Icono n={bien ? 'check' : 'x'} x={x + 265} y={27} s={22} claro />
        <Texto x={x + 145} y={256} s={13} peso={750} c={bien ? 'ta' : 'ts'}>
          {bien ? 'Mejor: un título que dice la idea' : 'Evita: el documento pegado'}
        </Texto>
      </g>
    );
    return (
      <Figura
        titulo="Una idea por diapositiva"
        alto={270}
        notas={[
          'Si el jurado lee un muro de texto, deja de escucharte.',
          'El título dice la conclusión («EfficientNet-B0: mejor F1»), no un rótulo («Resultados»).',
          'Una imagen o cifra la muestra; el resto lo dices tú. Los detalles van en diapositivas de respaldo.',
        ]}
      >
        {pantalla(20, 'Resultados', false)}
        {pantalla(330, 'EfficientNet-B0: mejor F1', true)}
        <Pin n={1} x={22} y={34} />
        <Pin n={2} x={332} y={34} />
        <Pin n={3} x={364} y={110} />
      </Figura>
    );
  },

  argumentacion: () => (
    <Figura
      titulo="Un argumento se sostiene en tres columnas"
      alto={300}
      notas={[
        'Arriba, la afirmación: la decisión que defiendes, en una frase.',
        'La evidencia: métricas comparables, pruebas o un ADR de tu documento.',
        'Las alternativas que evaluaste y por qué no las elegiste.',
        'Los límites: cuándo dejaría de ser la mejor decisión. Decirlo da credibilidad.',
      ]}
    >
      <g className={estilos.sombra}>
        <path d="M60 94 L320 18 L580 94 Z" className={estilos.tonoFuerte} style={H(MORADO)} />
      </g>
      <Texto x={320} y={68} c="tb" s={15} peso={780}>
        Elegimos EfficientNet-B0
      </Texto>
      <Texto x={320} y={86} c="tb" s={12}>
        afirmación
      </Texto>
      {(
        [
          ['Evidencia', ['F1 = 0,89', '38 ms por imagen'], 'grafica', AZUL],
          ['Alternativas', ['MobileNetV3: 0,81', 'ResNet-50: sobreajusta'], 'lupa', AMBAR],
          ['Límites', ['sin conexión:', 'mejor MobileNetV3'], 'alerta', CORAL],
        ] as const
      ).map(([t, s, ic, h], i) => {
        const x = 90 + i * 170;
        return (
          <g key={t}>
            <g className={estilos.sombra}>
              <rect x={x} y={104} width={120} height={146} rx={8} className={estilos.tono} style={H(h)} />
            </g>
            <Icono n={ic} x={x + 46} y={118} s={28} tono={h} />
            <Texto x={x + 60} y={168} s={14} peso={750}>
              {t}
            </Texto>
            {s.map((l, k) => (
              <Texto key={l} x={x + 60} y={192 + k * 18} s={11} c="ts">
                {l}
              </Texto>
            ))}
          </g>
        );
      })}
      <g className={estilos.sombra}>
        <rect x={50} y={256} width={540} height={32} rx={8} className={estilos.caja} />
      </g>
      <Texto x={320} y={277} s={12.5} c="ts">
        La base: tu documento — tablas, ADRs y pruebas
      </Texto>
      <Pin n={1} x={300} y={36} />
      <Pin n={2} x={92} y={104} />
      <Pin n={3} x={262} y={104} />
      <Pin n={4} x={432} y={104} />
    </Figura>
  ),

  preguntas: () => (
    <Figura
      titulo="Anatomía de una buena respuesta al jurado"
      alto={300}
      notas={[
        'Escucha la pregunta completa; si hace falta, confírmala.',
        'Responde la idea principal en la primera frase.',
        'Respáldala con un dato de tu documento y reconoce el límite si lo hay.',
        'Cierra en una frase: la respuesta cabe en 45 segundos a 2 minutos.',
      ]}
    >
      <Icono n="usuarios" x={24} y={26} s={40} />
      <g className={estilos.sombra}>
        <path d="M80 20 h330 q12 0 12 12 v40 q0 12 -12 12 h-310 l-20 14 v-14 q-12 0 -12 -12 v-40 q0 -12 12 -12 z" className={estilos.caja} />
      </g>
      <Texto x={92} y={48} a="start" s={13} peso={700}>
        «¿Por qué no usaron un modelo más grande,
      </Texto>
      <Texto x={92} y={68} a="start" s={13} peso={700}>
        si tendría mejor precisión?»
      </Texto>
      <Icono n="usuario" x={578} y={118} s={40} />
      <g className={estilos.sombra}>
        <path d="M150 112 h400 q12 0 12 12 v152 q0 12 -12 12 h-400 q-12 0 -12 -12 v-152 q0 -12 12 -12 z" className={estilos.caja} />
      </g>
      {(
        [
          ['Respuesta', 'Debía responder en < 1 s sin GPU.', MORADO],
          ['Evidencia', 'Tabla VII: F1 0,89 con 38 ms por imagen.', AZUL],
          ['Límite', 'Un modelo mayor ayudaría con el vidrio.', AMBAR],
          ['Cierre', 'Priorizamos el equilibrio F1–tiempo.', VERDE],
        ] as const
      ).map(([t, s, h], i) => (
        <g key={t}>
          <rect x={160} y={122 + i * 40} width={380} height={32} rx={8} className={estilos.tono} style={H(h)} />
          <Texto x={172} y={143 + i * 40} a="start" s={12.5} peso={750}>
            {t}
          </Texto>
          <Texto x={256} y={143 + i * 40} a="start" s={12}>
            {s}
          </Texto>
        </g>
      ))}
      <Icono n="reloj" x={582} y={200} s={30} tono={MORADO} />
      <Texto x={598} y={250} s={11} c="ts">
        45 s–2 min
      </Texto>
      <Pin n={1} x={30} y={80} />
      <Pin n={2} x={150} y={122} />
      <Pin n={3} x={150} y={170} />
      <Pin n={4} x={150} y={250} />
    </Figura>
  ),

  'manejo-del-tiempo': () => {
    const bloques: Array<[string, number, number]> = [
      ['Problema y objetivos', 3, MORADO],
      ['Estado del arte', 2, AZUL],
      ['Método y arquitectura', 6, VERDE],
      ['Demo', 3, AMBAR],
      ['Resultados y cierre', 5, ROSA],
      ['Margen', 1, 0],
    ];
    const C = [170, 140] as const;
    const R = 96;
    const punto = (min: number, r = R) => {
      const a = -Math.PI / 2 + (min / 20) * Math.PI * 2;
      return [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)] as const;
    };
    const inicios = bloques.reduce<number[]>((a, _p, i) => [...a, i === 0 ? 0 : a[i - 1]! + bloques[i - 1]![1]], []);
    return (
      <Figura
        titulo="Reparto de una presentación de 20 minutos"
        alto={300}
        notas={[
          'El bloque más largo es cómo construiste la solución: método y arquitectura.',
          'La demo tiene minutos fijos y un video de respaldo.',
          'Siempre queda un minuto de margen.',
          'Punto de control a la mitad: si vas atrasado, ya sabes qué recortar.',
        ]}
      >
        {bloques.map(([t, n, h], i) => {
          const m = inicios[i]!;
          const [x1, y1] = punto(m + 0.06);
          const [x2, y2] = punto(m + n - 0.06);
          return (
            <path
              key={t}
              d={`M${x1} ${y1} A${R} ${R} 0 ${n > 10 ? 1 : 0} 1 ${x2} ${y2}`}
              className={h ? (t === 'Demo' ? estilos.anilloFuerte : estilos.anilloTono) : estilos.anilloMargen}
              style={h ? H(h) : undefined}
            />
          );
        })}
        <Texto x={C[0]} y={C[1] + 4} s={30} peso={800}>
          20
        </Texto>
        <Texto x={C[0]} y={C[1] + 24} s={13} c="ts">
          minutos
        </Texto>
        <path d={`M${punto(10, R - 24)[0]} ${punto(10, R - 24)[1]} L${punto(10, R + 24)[0]} ${punto(10, R + 24)[1]}`} className={estilos.control} />
        <Texto x={C[0]} y={C[1] + R + 52} s={11.5} peso={700} c="ta">
          min 10: punto de control
        </Texto>
        {bloques.map(([t, n, h], i) => (
          <g key={t}>
            <rect x={340} y={30 + i * 40} width={18} height={18} rx={5} className={h ? estilos.tonoFuerte : estilos.anilloMargenCaja} style={h ? H(h) : undefined} />
            <Texto x={368} y={44 + i * 40} a="start" s={13.5} peso={t === 'Demo' ? 800 : 600}>
              {t}
            </Texto>
            <Texto x={620} y={44 + i * 40} a="end" s={13.5} peso={750} c="ts">
              {n} min
            </Texto>
          </g>
        ))}
        <Pin n={1} x={punto(8, R + 32)[0]} y={punto(8, R + 32)[1]} />
        <Pin n={2} x={punto(12.5, R + 32)[0]} y={punto(12.5, R + 32)[1]} />
        <Pin n={3} x={punto(19.5, R + 32)[0]} y={punto(19.5, R + 32)[1]} />
        <Pin n={4} x={C[0] + 26} y={C[1] + R} />
      </Figura>
    );
  },
};

/** La imagen explicativa de una guía (si la tiene). */
export function Ilustracion({ tema }: { tema: string }) {
  const dibujar = ILUSTRACIONES[tema];
  return dibujar ? <>{dibujar()}</> : null;
}

export const temasConIlustracion = Object.keys(ILUSTRACIONES);
