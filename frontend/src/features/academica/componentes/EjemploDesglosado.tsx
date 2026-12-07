import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { mediaUrl } from '../../../config/env.ts';
import { cx } from '../../../lib/cx.ts';
import type { FragmentoEjemplo, Guia } from '../dominio/modelo.ts';
import estilos from './Ejemplo.module.css';
import { DibujoFigura, dibujosDisponibles } from './FigurasEcos.tsx';
import { VisorDiapositivas } from './VisorDiapositivas.tsx';

type Fragmento = FragmentoEjemplo;
type Parte = Guia['queDebeIncluir'][number];

/** La sustentación completa de ECOS (frontend/public/descargas/) y sus diapositivas como imagen. */
const SUSTENTACION = `${import.meta.env.BASE_URL}descargas/ecos-sustentacion-ejemplo.pptx`;
const imagenDiapositiva = (n: number) => mediaUrl(`ecos-sustentacion/diapositiva-${String(n).padStart(2, '0')}.webp`);

/** La diapositiva real (exportada de la presentación), con su título como texto alternativo. */
function DiapositivaReal({ f }: { f: Fragmento }) {
  return (
    <img
      className={estilos.diapoImagen}
      src={imagenDiapositiva(f.diapositiva!)}
      alt={`Diapositiva ${f.diapositiva}: ${f.texto}`}
      width={1280}
      height={720}
      loading="lazy"
      decoding="async"
    />
  );
}

/** Tonos bien distintos entre sí (matiz HSL), uno por parte de la guía. */
export const TONOS = [265, 205, 150, 35, 335, 12, 180, 95];

/** Color de cada parte: el orden de «Qué debe incluir» (así la leyenda y las piezas coinciden). */
export function tonoDe(partes: string[], elemento: string) {
  const i = partes.indexOf(elemento);
  return TONOS[(i < 0 ? partes.length : i) % TONOS.length]!;
}

const bloque = (f: Fragmento) => Boolean(f.tabla || f.figura || f.puntos || f.cifra || f.codigo || f.referencias);

/** Agrupa los fragmentos en párrafos: uno nuevo con `parrafo`, con un subtítulo o después de una tabla, figura o lista. */
function parrafos(fragmentos: Fragmento[]) {
  const grupos: Array<Array<{ f: Fragmento; i: number }>> = [];
  fragmentos.forEach((f, i) => {
    const anterior = fragmentos[i - 1];
    if (i === 0 || f.parrafo || f.subtitulo || (anterior && bloque(anterior))) grupos.push([]);
    grupos.at(-1)!.push({ f, i });
  });
  return grupos;
}

/** Tabla del ejemplo: rótulo encima («TABLA II.»), como pide la plantilla. */
function Tabla({ f }: { f: Fragmento }) {
  const t = f.tabla!;
  return (
    <figure className={estilos.tabla}>
      <figcaption className={estilos.rotuloTabla}>
        <span>TABLA {t.numero}</span>
        {t.titulo}
      </figcaption>
      <div className={estilos.tablaMarco}>
        <table>
          <thead>
            <tr>
              {t.columnas.map((c) => (
                <th key={c} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {t.filas.map((fila, k) => (
              <tr key={k}>
                {fila.map((v, j) => (
                  <td key={j}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}

/** Figura del ejemplo: el dibujo real y su rótulo debajo («Fig. 2.»); sin dibujo, un marco con lo que mostraría. */
function Figura({ f }: { f: Fragmento }) {
  const g = f.figura!;
  if (g.dibujo && dibujosDisponibles.includes(g.dibujo))
    return (
      <figure className={estilos.figura}>
        <div className={estilos.figuraDibujo}>
          <DibujoFigura dibujo={g.dibujo} etiqueta={g.descripcion} />
        </div>
        <figcaption className={estilos.rotuloFigura}>
          <span>Fig. {g.numero}.</span> {g.titulo}
        </figcaption>
      </figure>
    );
  return (
    <figure className={estilos.figura}>
      <div className={estilos.figuraMarco}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 5h16v14H4z M4 15l5-5 4 4 3-3 4 4 M15 9h.01" />
        </svg>
        <span>{g.descripcion}</span>
      </div>
      <figcaption className={estilos.rotuloFigura}>
        <span>Fig. {g.numero}.</span> {g.titulo}
      </figcaption>
    </figure>
  );
}

function Puntos({ f, numerados }: { f: Fragmento; numerados?: boolean }) {
  const Lista = numerados ? 'ol' : 'ul';
  return (
    <Lista className={cx(numerados ? estilos.bloques : estilos.puntos, numerados && f.puntos!.length > 4 && estilos.bloquesDos)}>
      {f.puntos!.map((p) => {
        const [nombre, ...resto] = p.split(': ');
        return (
          <li key={p}>
            {resto.length && !numerados ? (
              <>
                <strong>{nombre}:</strong> {resto.join(': ')}
              </>
            ) : (
              p
            )}
          </li>
        );
      })}
    </Lista>
  );
}

/** Código tal como se escribe en el archivo. */
function Codigo({ f }: { f: Fragmento }) {
  return (
    <pre className={estilos.codigo}>
      <code>{f.codigo}</code>
    </pre>
  );
}

/** _texto_ → cursiva, como la revista o el libro en IEEE. */
function conCursiva(t: string) {
  return t.split(/_([^_]+)_/).map((parte, k) => (k % 2 ? <em key={k}>{parte}</em> : parte));
}

/** La bibliografía como la compone biblatex-ieee: el número entre corchetes y la entrada con sangría francesa. */
function Referencias({ f }: { f: Fragmento }) {
  return (
    <ol className={estilos.bibliografia}>
      {f.referencias!.map((r) => {
        const [, n, resto] = /^\[(\d+)\]\s*(.*)$/s.exec(r) ?? [null, '', r];
        return (
          <li key={r}>
            <span className={estilos.bibNumero}>[{n}]</span>
            <span>{conCursiva(resto!)}</span>
          </li>
        );
      })}
    </ol>
  );
}

type Vista = 'ejemplo' | 'guiado';

/**
 * El ejemplo completo, en dos vistas bien distintas:
 * - El ejemplo tal como se ve: la hoja de la tesis (con sus tablas y figuras), las diapositivas
 *   de la sustentación o la conversación con el jurado.
 * - «Aprende parte por parte»: un recorrido guiado, una parte a la vez, con un mapa de dónde está.
 */
export function EjemploDesglosado({ ejemplo, incluye, titulo }: { ejemplo: Guia['ejemplo']; incluye: Parte[]; titulo: string }) {
  const [vista, setVista] = useState<Vista>('ejemplo');
  const [activo, setActivo] = useState(0);
  /** Posición (entre las diapositivas reales) de la que se ve en grande; null si el visor está cerrado. */
  const [visor, setVisor] = useState<number | null>(null);
  const id = useId();
  const zona = useRef<HTMLDivElement>(null);
  const formato = ejemplo.formato ?? 'documento';
  const partes = incluye.map((p) => p.elemento);
  const total = ejemplo.fragmentos.length;
  const f = ejemplo.fragmentos[activo]!;
  const tono = (x: Fragmento) => ({ '--h': tonoDe(partes, x.elemento) }) as CSSProperties;
  const numero = (x: Fragmento) => partes.indexOf(x.elemento) + 1 || '•';
  const descripcion = (x: Fragmento) => incluye.find((p) => p.elemento === x.elemento)?.descripcion;
  const largo = ejemplo.fragmentos.reduce((n, x) => n + x.texto.length + (x.tabla ? 160 : 0) + (x.figura ? 120 : 0), 0);

  const PESTANA = {
    documento: ['Así se ve en tu tesis', 'La hoja completa, con cada parte en su color'],
    diapositivas: ['Así se ve en tus diapositivas', 'Cada diapositiva, con cada parte en su color'],
    conversacion: ['Así suena en la sustentación', 'La respuesta completa, con cada parte en su color'],
  }[formato];

  const cambiarVista = (v: Vista) => {
    setVista(v);
    if (v === 'guiado') setActivo(0);
  };
  const ir = (i: number) => {
    setActivo(i);
    if (vista === 'guiado')
      zona.current?.scrollIntoView({
        block: 'nearest',
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      });
  };

  const pulsar = (i: number) => ({
    role: 'button',
    tabIndex: 0,
    'aria-pressed': i === activo,
    'aria-controls': `${id}-nota`,
    onClick: () => setActivo(i),
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setActivo(i);
      }
    },
  });

  /** Lo que acompaña a un fragmento fuera del párrafo (lista, tabla, figura), marcado con su color. */
  const anexos = (x: Fragmento, i: number): ReactNode =>
    bloque(x) && (
      <div key={`b${i}`} className={cx(estilos.anexo, i === activo && estilos.anexoActivo)} style={tono(x)} onClick={() => setActivo(i)}>
        {x.puntos && <Puntos f={x} />}
        {x.codigo && <Codigo f={x} />}
        {x.referencias && <Referencias f={x} />}
        {x.tabla && <Tabla f={x} />}
        {x.figura && <Figura f={x} />}
      </div>
    );

  const leyenda = (
    <ul className={estilos.leyenda} aria-label="Qué representa cada color">
      {partes.map((p, k) => {
        const i = ejemplo.fragmentos.findIndex((x) => x.elemento === p);
        return (
          <li key={p}>
            <button
              type="button"
              className={cx(estilos.chip, f.elemento === p && estilos.chipActivo)}
              style={{ '--h': tonoDe(partes, p) } as CSSProperties}
              onClick={() => i >= 0 && setActivo(i)}
              disabled={i < 0}
            >
              <span className={estilos.insignia} aria-hidden="true">
                {k + 1}
              </span>
              {p}
            </button>
          </li>
        );
      })}
    </ul>
  );

  const notaPie = (
    <div id={`${id}-nota`} className={estilos.notaPie} style={tono(f)} aria-live="polite">
      <span className={estilos.insignia} aria-hidden="true">
        {numero(f)}
      </span>
      <p key={activo}>
        <strong>{f.elemento}.</strong> {f.explicacion}
      </p>
    </div>
  );

  const documento = (
    <article className={estilos.hoja} aria-label={`Ejemplo de ${titulo}`}>
      <header className={estilos.encabezado} aria-hidden="true">
        <span>ECOS: clasificación de residuos con visión por computadora</span>
        <span>12</span>
      </header>
      <h4 className={estilos.seccion}>{ejemplo.seccion ?? titulo}</h4>
      {parrafos(ejemplo.fragmentos).map((grupo, k) => (
        <div key={k}>
          {grupo[0]!.f.subtitulo && <p className={estilos.subtitulo}>{grupo[0]!.f.subtitulo}</p>}
          <p className={estilos.parrafo}>
            {grupo.map(({ f: x, i }) => (
              <span
                key={i}
                {...pulsar(i)}
                className={cx(estilos.marcado, i === activo && estilos.marcadoActivo)}
                style={tono(x)}
                aria-label={`${x.elemento}: ${x.texto}`}
              >
                <sup className={estilos.llamada} aria-hidden="true">
                  {numero(x)}
                </sup>
                {x.texto}{' '}
              </span>
            ))}
          </p>
          {grupo.map(({ f: x, i }) => anexos(x, i))}
        </div>
      ))}
    </article>
  );

  const conImagen = ejemplo.fragmentos.some((x) => x.diapositiva);
  /** Índices (en los fragmentos) de las partes que tienen diapositiva real, en orden. */
  const reales = ejemplo.fragmentos.flatMap((x, i) => (x.diapositiva ? [i] : []));
  const ampliar = (i: number) => {
    setActivo(i);
    setVisor(reales.indexOf(i));
  };
  const abrirConTeclado = (i: number) => (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      ampliar(i);
    }
  };
  const diapositivas = (
    <>
      <div className={estilos.diapositivas}>
        {ejemplo.fragmentos.map((x, i) =>
          x.diapositiva ? (
            <div
              key={i}
              {...pulsar(i)}
              onClick={() => ampliar(i)}
              onKeyDown={abrirConTeclado(i)}
              aria-haspopup="dialog"
              className={cx(estilos.diapositiva, estilos.diapositivaReal, i === activo && estilos.diapositivaActiva)}
              style={tono(x)}
              aria-label={`${x.elemento}: ${x.texto}. Ver en grande`}
            >
              <DiapositivaReal f={x} />
              <span className={cx(estilos.insignia, estilos.insigniaSobre)} aria-hidden="true">
                {numero(x)}
              </span>
              <span className={estilos.ampliar} aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M14 4h6v6 M20 4l-7 7 M10 20H4v-6 M4 20l7-7" />
                </svg>
                Ver en grande
              </span>
            </div>
          ) : (
            <div
              key={i}
              {...pulsar(i)}
              className={cx(estilos.diapositiva, i === activo && estilos.diapositivaActiva)}
              style={tono(x)}
              aria-label={`${x.elemento}: ${x.texto}`}
            >
              <div className={estilos.diapoCabeza}>
                <span className={estilos.diapoSeccion}>{x.subtitulo ?? x.elemento}</span>
                <span className={estilos.insignia} aria-hidden="true">
                  {numero(x)}
                </span>
              </div>
              <p className={estilos.diapoTitulo}>{x.texto}</p>
              <div className={estilos.diapoCuerpo}>
                {x.cifra && (
                  <p className={estilos.cifra}>
                    <strong>{x.cifra.valor}</strong>
                    <span>{x.cifra.texto}</span>
                  </p>
                )}
                {x.puntos && <Puntos f={x} numerados />}
              </div>
              <span className={estilos.diapoNumero} aria-hidden="true">
                {i + 1}
              </span>
            </div>
          ),
        )}
      </div>
      {conImagen && (
        <a className={estilos.descargaSustentacion} href={SUSTENTACION} download>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 4v11 M7 10l5 5 5-5 M5 20h14" />
          </svg>
          <span>
            <strong>Descargar la sustentación completa de ECOS</strong>
            <span>PowerPoint · 21 diapositivas en la plantilla del programa, con notas del orador</span>
          </span>
        </a>
      )}
    </>
  );

  const conversacion = (
    <div className={estilos.conversacion}>
      <div className={estilos.turnoJurado}>
        <span className={estilos.quien}>Jurado</span>
        <p>{ejemplo.pregunta}</p>
      </div>
      <div className={estilos.turnoTu}>
        <span className={estilos.quien}>Tú</span>
        <p>
          {ejemplo.fragmentos.map((x, i) => (
            <span
              key={i}
              {...pulsar(i)}
              className={cx(estilos.marcado, i === activo && estilos.marcadoActivo)}
              style={tono(x)}
              aria-label={`${x.elemento}: ${x.texto}`}
            >
              <sup className={estilos.llamada} aria-hidden="true">
                {numero(x)}
              </sup>
              {x.texto}{' '}
            </span>
          ))}
        </p>
      </div>
    </div>
  );

  return (
    <div className={estilos.ejemplo}>
      <p className={estilos.contexto}>{ejemplo.contexto}</p>

      {/* Dos formas de verlo: pestañas, no un simple botón */}
      <div className={estilos.pestanas} role="tablist" aria-label="Cómo ver el ejemplo">
        <button type="button" role="tab" aria-selected={vista === 'ejemplo'} className={estilos.pestana} onClick={() => cambiarVista('ejemplo')}>
          <span className={estilos.pestanaIcono} aria-hidden="true">
            <svg viewBox="0 0 24 24">
              {formato === 'diapositivas' ? (
                <path d="M3 4h18v12H3z M8 20h8 M12 16v4" />
              ) : formato === 'conversacion' ? (
                <path d="M4 5h16v11H9l-5 4z" />
              ) : (
                <path d="M6 3h8l4 4v14H6z M14 3v4h4 M9 12h6 M9 16h6" />
              )}
            </svg>
          </span>
          <span>
            <strong>{PESTANA[0]}</strong>
            <span>{PESTANA[1]}</span>
          </span>
        </button>
        <button type="button" role="tab" aria-selected={vista === 'guiado'} className={estilos.pestana} onClick={() => cambiarVista('guiado')}>
          <span className={estilos.pestanaIcono} aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M5 19V5 M5 12h9 M11 8l4 4-4 4 M19 5v14" />
            </svg>
          </span>
          <span>
            <strong>Aprende parte por parte</strong>
            <span>Un recorrido guiado, una parte a la vez</span>
          </span>
        </button>
      </div>

      {vista === 'ejemplo' ? (
        <div className={estilos.vistaTesis} role="tabpanel">
          {leyenda}
          {formato === 'diapositivas' ? diapositivas : formato === 'conversacion' ? conversacion : documento}
          {notaPie}
        </div>
      ) : (
        <div className={estilos.vistaGuiada} role="tabpanel" ref={zona}>
          {/* Progreso: un segmento por parte, con su color */}
          <ol className={estilos.progreso} aria-label="Partes del ejemplo">
            {ejemplo.fragmentos.map((x, i) => (
              <li key={i}>
                <button
                  type="button"
                  className={cx(estilos.paso, i === activo && estilos.pasoActual, i < activo && estilos.pasoHecho)}
                  style={tono(x)}
                  aria-current={i === activo ? 'step' : undefined}
                  onClick={() => ir(i)}
                  title={x.elemento}
                >
                  <span className="visualmente-oculto">
                    Parte {i + 1}: {x.elemento}
                  </span>
                </button>
              </li>
            ))}
          </ol>

          <div className={estilos.guia} style={tono(f)}>
            {/* Mapa: dónde está esta parte dentro del ejemplo completo */}
            <div className={estilos.mapa} aria-hidden="true">
              <span className={estilos.mapaTitulo}>Dónde va</span>
              <div className={estilos.mapaHoja}>
                {ejemplo.fragmentos.map((x, i) => (
                  <span
                    key={i}
                    className={cx(estilos.mapaBloque, i === activo && estilos.mapaActual, (x.parrafo || x.subtitulo) && estilos.mapaParrafo)}
                    style={
                      {
                        ...tono(x),
                        '--peso': Math.max(1, Math.round(((x.texto.length + (x.tabla ? 160 : 0) + (x.figura ? 120 : 0)) / largo) * 24)),
                      } as CSSProperties
                    }
                  />
                ))}
              </div>
            </div>

            <div className={estilos.tarjeta} key={activo}>
              <p className={estilos.cuenta}>
                Parte {activo + 1} de {total}
              </p>
              <h4 className={estilos.parteTitulo}>
                <span className={estilos.insigniaGrande} aria-hidden="true">
                  {numero(f)}
                </span>
                {f.elemento}
              </h4>
              <div className={estilos.cita}>
                {f.diapositiva ? (
                  <button
                    type="button"
                    className={estilos.botonAmpliar}
                    onClick={() => ampliar(activo)}
                    aria-haspopup="dialog"
                    aria-label={`Ver en grande: ${f.texto}`}
                  >
                    <DiapositivaReal f={f} />
                    <span className={estilos.ampliar} aria-hidden="true">
                      <svg viewBox="0 0 24 24">
                        <path d="M14 4h6v6 M20 4l-7 7 M10 20H4v-6 M4 20l7-7" />
                      </svg>
                      Ver en grande
                    </span>
                  </button>
                ) : (
                  <>
                    {f.subtitulo && <p className={estilos.citaSubtitulo}>{f.subtitulo}</p>}
                    <p>{f.texto}</p>
                    {f.cifra && (
                      <p className={estilos.cifra}>
                        <strong>{f.cifra.valor}</strong>
                        <span>{f.cifra.texto}</span>
                      </p>
                    )}
                    {f.puntos && <Puntos f={f} numerados={formato === 'diapositivas'} />}
                    {f.codigo && <Codigo f={f} />}
                    {f.referencias && <Referencias f={f} />}
                    {f.tabla && <Tabla f={f} />}
                    {f.figura && <Figura f={f} />}
                  </>
                )}
              </div>
              <div className={estilos.claves}>
                <div>
                  <p className={estilos.claveRotulo}>Por qué funciona</p>
                  <p id={`${id}-nota`} aria-live="polite">
                    {f.explicacion}
                  </p>
                </div>
                {descripcion(f) && (
                  <div>
                    <p className={estilos.claveRotulo}>Qué debe tener la tuya</p>
                    <p>{descripcion(f)}</p>
                  </div>
                )}
              </div>
              <div className={estilos.navegar}>
                <button type="button" className={estilos.atras} onClick={() => ir(activo - 1)} disabled={activo === 0}>
                  ← Anterior
                </button>
                {activo < total - 1 ? (
                  <button type="button" className={estilos.adelante} onClick={() => ir(activo + 1)}>
                    Siguiente: {ejemplo.fragmentos[activo + 1]!.elemento} →
                  </button>
                ) : (
                  <button type="button" className={estilos.adelante} onClick={() => cambiarVista('ejemplo')}>
                    Ver el ejemplo completo →
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {conImagen && (
        <VisorDiapositivas
          indice={visor}
          descarga={SUSTENTACION}
          onCerrar={() => setVisor(null)}
          onCambiar={(j) => {
            setVisor(j);
            setActivo(reales[j]!);
          }}
          diapositivas={reales.map((i) => {
            const x = ejemplo.fragmentos[i]!;
            return {
              src: imagenDiapositiva(x.diapositiva!),
              alt: `Diapositiva ${x.diapositiva}: ${x.texto}`,
              numero: x.diapositiva!,
              parte: x.elemento,
              insignia: numero(x),
              explicacion: x.explicacion,
              tono: tonoDe(partes, x.elemento),
            };
          })}
        />
      )}
    </div>
  );
}
