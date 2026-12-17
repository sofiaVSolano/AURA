import { useEffect, useState, type CSSProperties } from 'react';
import { Link, useParams } from 'react-router';
import { EstadoVista, Etiqueta, Icono, useTituloDocumento } from '../../design-system/index.ts';
import { NoEncontrado } from '../../app/Errores.tsx';
import { AvancesTema } from './componentes/AvancesTema.tsx';
import { Ilustracion } from './componentes/Ilustracion.tsx';
import { Practica } from './componentes/Practica.tsx';
import { MarcaTema } from './componentes/MarcaTema.tsx';
import { EjemploDesglosado, tonoDe } from './componentes/EjemploDesglosado.tsx';
import { ErroresFrecuentes } from './componentes/ErroresFrecuentes.tsx';
import { AVANCE_OBLIGATORIO, cargarGuia, laboratorioPorId, listaLaboratorios, practicaHecha, ruta, rutaLaboratorio, rutaTema, temaDesbloqueado, temaPendiente, temaPorId, temaTerminado } from './datos/catalogoAcademico.ts';
import type { Guia } from './dominio/modelo.ts';
import { useAcademica } from './estado/AcademicaContexto.tsx';
import estilos from './componentes/Guia.module.css';

const SECCIONES = [
  ['que-es', 'Qué es'],
  ['incluye', 'Qué debe incluir'],
  ['organiza', 'Cómo se organiza'],
  ['ejemplo', 'Ejemplo completo'],
  ['errores', 'Errores frecuentes'],
  ['tener-en-cuenta', 'Ten en cuenta'],
  ['practica', 'Practica'],
] as const;

/** Los temas en el orden de la ruta: para pasar al anterior y al siguiente. */
const ORDEN = ruta.etapas.flatMap((etapa) => etapa.temas.map((tema) => ({ etapa, tema })));

const IDS_SECCIONES: readonly string[] = SECCIONES.map(([id]) => id);
const SIN_SECCIONES: readonly string[] = [];

/** Índice que sigue la lectura (scroll-spy) sin reaccionar a cada píxel. */
function useSeccionActiva(ids: readonly string[]) {
  const [activa, setActiva] = useState(ids[0]);
  useEffect(() => {
    const obs = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActiva(e.target.id)),
      { rootMargin: '-30% 0px -60% 0px' },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [ids]);
  return activa;
}

type CargaGuia = { estado: 'cargando' } | { estado: 'lista'; guia: Guia | undefined } | { estado: 'error' };

/** Descarga la guía del tema al abrir la página (con estados de carga y error). */
function useGuia(temaId: string | undefined, existe: boolean): CargaGuia {
  const [carga, setCarga] = useState<CargaGuia>({ estado: 'cargando' });
  useEffect(() => {
    if (!temaId || !existe) return setCarga({ estado: 'lista', guia: undefined });
    let activo = true;
    setCarga({ estado: 'cargando' });
    cargarGuia(temaId).then(
      (guia) => activo && setCarga({ estado: 'lista', guia }),
      () => activo && setCarga({ estado: 'error' }),
    );
    return () => {
      activo = false;
    };
  }, [temaId, existe]);
  return carga;
}

export function TemaPage() {
  const { etapa: etapaId, tema: temaId } = useParams();
  const r = temaPorId(temaId);
  const { carga, marcarTema } = useAcademica();
  useTituloDocumento(r ? `${r.tema.titulo} · AURA académica` : 'Página no encontrada');
  const cargaGuia = useGuia(r?.tema.id, r?.tieneGuia ?? false);
  const g = cargaGuia.estado === 'lista' ? cargaGuia.guia : undefined;
  const activa = useSeccionActiva(g ? IDS_SECCIONES : SIN_SECCIONES);
  if (!r || r.etapa.id !== etapaId) return <NoEncontrado />;

  const { etapa, tema } = r;
  const marca = carga.estado === 'listo' ? (carga.datos.temas[tema.id] ?? null) : null;
  // El laboratorio del tema: el que indica la guía o, si no hay guía, el del tema
  const lab = laboratorioPorId(g?.laboratorio ?? undefined) ?? listaLaboratorios().find((l) => l.tema === tema.id);
  const partes = g ? g.queDebeIncluir.map((x) => x.elemento) : [];
  const pos = ORDEN.findIndex((x) => x.tema.id === tema.id);
  const anterior = ORDEN[pos - 1];
  const siguiente = ORDEN[pos + 1];
  const estado = carga.estado === 'listo' ? carga.datos : null;
  const abierto = temaDesbloqueado(estado, tema.id);
  const puedeTerminar = !AVANCE_OBLIGATORIO || practicaHecha(estado, tema.id);
  const terminado = temaTerminado(estado, tema.id);
  const pendiente = temaPendiente(estado);

  // Avance obligatorio: si la sección anterior no está terminada, esta sigue cerrada
  if (carga.estado === 'listo' && !abierto) {
    return (
      <div className={estilos.pagina}>
        <header className={estilos.cabecera}>
          <Etiqueta tono="academico">{etapa.titulo}</Etiqueta>
          <h1 className={estilos.titulo}>{tema.titulo}</h1>
          <p className={estilos.lead}>{tema.resumen}</p>
        </header>
        <div className={estilos.bloqueada}>
          <span className={estilos.candado} aria-hidden="true">
            🔒
          </span>
          <h2>Esta sección todavía está cerrada</h2>
          <p>
            La ruta se recorre en orden: cada sección se abre cuando haces la práctica de la anterior y la marcas como terminada.
            {pendiente && <> Ahora te toca «{pendiente.tema.titulo}».</>}
          </p>
          {pendiente && (
            <Link to={rutaTema(pendiente)} viewTransition className={estilos.siguienteGuia}>
              <span>
                <span className={estilos.navRotulo}>Continúa con · {pendiente.etapa.titulo}</span>
                <strong>{pendiente.tema.titulo}</strong>
              </span>
              <span className={estilos.navFlecha} aria-hidden="true">
                <Icono nombre="flecha" tamano={24} />
              </span>
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={estilos.pagina}>
      <nav aria-label="Ruta de navegación" className={estilos.migas}>
        <Link to="/academica" viewTransition>
          AURA académica
        </Link>
        <span aria-hidden="true">/</span>
        <span>{etapa.titulo}</span>
      </nav>

      <header className={estilos.cabecera}>
        <Etiqueta tono="academico">{etapa.titulo}</Etiqueta>
        <h1 className={estilos.titulo}>{tema.titulo}</h1>
        {/* Estable: no cambia cuando llega la guía (evita desplazar el contenido). */}
        <p className={estilos.lead}>{tema.resumen}</p>
        <MarcaTema variante="cabecera" marca={marca} onMarcar={(v) => marcarTema(tema.id, v)} deshabilitado={carga.estado !== 'listo'} puedeTerminar={puedeTerminar} />
      </header>

      {cargaGuia.estado === 'cargando' ? (
        // Reserva el alto de la guía: el pie no aparece y luego salta fuera de la pantalla (CLS).
        <div className={estilos.reservaGuia}>
          <EstadoVista tipo="cargando" titulo="Cargando la guía…" />
        </div>
      ) : cargaGuia.estado === 'error' ? (
        <EstadoVista tipo="error" titulo="No pudimos cargar esta guía" descripcion="Revisa tu conexión y vuelve a intentarlo." />
      ) : !g ? (
        <div className={estilos.sinGuia}>
          <EstadoVista
            tipo="vacio"
            titulo="Esta guía está en preparación"
            descripcion="Mientras tanto, practica en su laboratorio: escribe esta parte de tu tesis y tu AURA la evaluará con IA."
          />
          {lab && (
            <Link to={rutaLaboratorio(lab.id)} viewTransition className={estilos.tarjetaLab}>
              <span className={estilos.rotulo}>Laboratorio</span>
              <strong>{lab.titulo}</strong>
              <span>{lab.descripcion}</span>
              <span className={estilos.labIr}>
                Ir al laboratorio <Icono nombre="flecha" tamano={18} />
              </span>
            </Link>
          )}
        </div>
      ) : (
        <div className={estilos.cuerpo}>
          <nav className={estilos.indice} aria-label="En esta guía">
            <ol>
              {SECCIONES.map(([id, nombre]) => (
                <li key={id}>
                  <a href={`#${id}`} aria-current={activa === id ? 'location' : undefined}>
                    {nombre}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className={estilos.secciones}>
            <section id="que-es" className={estilos.seccion}>
              <h2>Qué es</h2>
              <p className={estilos.parrafo}>{g.queEs}</p>
              <p className={estilos.paraQue}>
                <strong>Para qué sirve.</strong> {g.paraQueSirve}
              </p>
              <Ilustracion tema={tema.id} />
            </section>

            <section id="incluye" className={estilos.seccion}>
              <h2>Qué debe incluir</h2>
              <p className={estilos.nota}>Abre cada pieza para ver qué aporta. Su color es el mismo que tiene en el ejemplo completo.</p>
              <div className={estilos.piezas}>
                {g.queDebeIncluir.map((x, k) => (
                  <details key={x.elemento} className={estilos.pieza} style={{ '--h': tonoDe(partes, x.elemento) } as CSSProperties}>
                    <summary>
                      <span className={estilos.insignia} aria-hidden="true">
                        {k + 1}
                      </span>
                      {x.elemento}
                    </summary>
                    <p>{x.descripcion}</p>
                  </details>
                ))}
              </div>
            </section>

            <section id="organiza" className={estilos.seccion}>
              <h2>Cómo se organiza</h2>
              <ol className={estilos.pasos}>
                {g.comoSeOrganiza.map((p) => (
                  <li key={p.paso}>
                    <strong>{p.paso}</strong>
                    <p>{p.descripcion}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section id="ejemplo" className={estilos.seccion}>
              <h2>Ejemplo completo</h2>
              <EjemploDesglosado ejemplo={g.ejemplo} incluye={g.queDebeIncluir} titulo={tema.titulo} />
            </section>

            <section id="errores" className={estilos.seccion}>
              <h2>Errores frecuentes</h2>
              <ErroresFrecuentes errores={g.erroresFrecuentes} />
            </section>

            <section id="tener-en-cuenta" className={estilos.seccion}>
              <h2>Ten en cuenta</h2>
              <ul className={estilos.recomendaciones}>
                {g.recomendaciones.map((x) => (
                  <li key={x}>
                    <Icono nombre="check" tamano={18} />
                    {x}
                  </li>
                ))}
              </ul>
              <div className={estilos.depende}>
                <p className={estilos.dependeTitulo}>
                  <Icono nombre="info" tamano={16} /> Confírmalo con tu asesor
                </p>
                <ul>
                  {g.dependeDe.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                  {g.orientativo.map((o) => (
                    <li key={o.dato}>
                      <strong>{o.dato}:</strong> {o.valor}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section id="practica" className={estilos.seccion}>
              <h2>Practica</h2>
              {lab ? (
                <>
                  <p className={estilos.nota}>Terminaste la guía: ahora escribe tu versión. {lab.descripcion}</p>
                  <Practica lab={lab} incrustada />
                </>
              ) : (
                <p className={estilos.nota}>La práctica de este tema está en preparación.</p>
              )}
            </section>
          </div>
        </div>
      )}

      {cargaGuia.estado !== 'cargando' && (
        <MarcaTema variante="cierre" marca={marca} onMarcar={(v) => marcarTema(tema.id, v)} deshabilitado={carga.estado !== 'listo'} puedeTerminar={puedeTerminar} />
      )}

      {cargaGuia.estado !== 'cargando' && (
        <details className={estilos.notas}>
          <summary>Tus notas sobre este tema</summary>
          <AvancesTema temaId={tema.id} titulo={tema.titulo} />
        </details>
      )}

      {cargaGuia.estado !== 'cargando' && (
        <nav className={estilos.navegacion} aria-label="Guías">
          {anterior ? (
            <Link to={rutaTema(anterior)} viewTransition className={estilos.anterior}>
              <Icono nombre="flecha" tamano={18} className={estilos.flechaAtras} />
              <span>
                <span className={estilos.navRotulo}>Anterior</span>
                {anterior.tema.titulo}
              </span>
            </Link>
          ) : (
            <span />
          )}
          {siguiente && AVANCE_OBLIGATORIO && !terminado ? (
            <div className={estilos.siguienteCerrada}>
              <span>
                <span className={estilos.navRotulo}>Siguiente · {siguiente.tema.titulo}</span>
                <strong>{puedeTerminar ? 'Marca esta sección como terminada para continuar' : 'Haz la práctica y marca la sección como terminada'}</strong>
              </span>
              <span className={estilos.navFlecha} aria-hidden="true">
                🔒
              </span>
            </div>
          ) : siguiente ? (
            <Link to={rutaTema(siguiente)} viewTransition className={estilos.siguienteGuia}>
              <span>
                <span className={estilos.navRotulo}>Siguiente guía · {siguiente.etapa.titulo}</span>
                <strong>{siguiente.tema.titulo}</strong>
              </span>
              <span className={estilos.navFlecha} aria-hidden="true">
                <Icono nombre="flecha" tamano={24} />
              </span>
            </Link>
          ) : (
            <Link to="/academica/tesis" viewTransition className={estilos.siguienteGuia}>
              <span>
                <span className={estilos.navRotulo}>Llegaste a la meta</span>
                <strong>Revisar mi tesis completa</strong>
              </span>
              <span className={estilos.navFlecha} aria-hidden="true">
                <Icono nombre="flecha" tamano={24} />
              </span>
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
