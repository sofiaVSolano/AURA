import { useRef, useState, type CSSProperties } from 'react';
import { Icono } from '../../../design-system/index.ts';
import { cx } from '../../../lib/cx.ts';
import type { Laboratorio, TipoActividad } from '../dominio/modelo.ts';
import { useAcademica } from '../estado/AcademicaContexto.tsx';
import { Actividad } from './Actividades.tsx';
import estilos from '../LaboratorioPage.module.css';

const VERBO: Record<TipoActividad, string> = {
  ordenar: 'Ordenar',
  clasificar: 'Clasificar',
  elegir: 'Elegir',
  marcar: 'Marcar',
  redactar: 'Escribir',
  simulador: 'Simular',
};

/** Las actividades de un laboratorio, en el orden que quieras (en su página o al final de la guía). */
export function Practica({ lab, incrustada = false }: { lab: Laboratorio; incrustada?: boolean }) {
  const { carga, completarActividad, practicarSustentacion } = useAcademica();
  const [indice, setIndice] = useState(0);
  const zona = useRef<HTMLDivElement>(null);
  const actual = lab.actividades[indice]!;
  const total = lab.actividades.length;
  const hecha = (id: string) => carga.estado === 'listo' && Boolean(carga.datos.actividades[`${lab.id}/${id}`]);

  const ir = (i: number) => {
    setIndice(i);
    requestAnimationFrame(() => zona.current?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
  };

  const contenido = (
    <>
      {total > 1 && (
        <ol className={estilos.pasos} aria-label="Actividades" style={{ '--n': total } as CSSProperties}>
          {lab.actividades.map((a, i) => (
            <li key={a.id} style={{ '--i': i } as CSSProperties}>
              <button
                type="button"
                className={cx(estilos.paso, i === indice && estilos.pasoActual, hecha(a.id) && estilos.pasoHecho)}
                aria-current={i === indice ? 'step' : undefined}
                onClick={() => ir(i)}
              >
                <span className={estilos.numero} aria-hidden="true">
                  {hecha(a.id) ? <Icono nombre="check" tamano={16} /> : i + 1}
                </span>
                <span className={estilos.pasoTexto}>
                  <span className={estilos.pasoTipo}>{VERBO[a.tipo]}</span>
                  <span className={estilos.pasoTitulo}>{a.titulo}</span>
                </span>
                {hecha(a.id) && <span className="visualmente-oculto"> (hecha)</span>}
              </button>
            </li>
          ))}
        </ol>
      )}

      <div ref={zona} className={estilos.zona} key={actual.id}>
        {total > 1 && (
          <span className={estilos.zonaEtiqueta} aria-hidden="true">
            Actividad {indice + 1} de {total}
          </span>
        )}
        <Actividad actividad={actual} labId={lab.id} onRevisada={() => completarActividad(lab.id, actual.id)} onPractica={practicarSustentacion} />
      </div>

      {indice < total - 1 && (
        <button type="button" className={estilos.siguiente} onClick={() => ir(indice + 1)}>
          <span className={estilos.siguienteRotulo}>Siguiente actividad</span>
          <span className={estilos.siguienteTitulo}>{lab.actividades[indice + 1]!.titulo}</span>
          <span className={estilos.siguienteFlecha} aria-hidden="true">
            <Icono nombre="flecha" tamano={22} />
          </span>
        </button>
      )}
    </>
  );
  // Dentro de la guía, los pasos no se montan sobre una portada (sin margen negativo)
  return incrustada ? <div className={estilos.incrustada}>{contenido}</div> : contenido;
}
