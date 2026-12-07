import { useId, useState } from 'react';
import { Link } from 'react-router';
import { Icono } from '../../../design-system/index.ts';
import { cx } from '../../../lib/cx.ts';
import type { EstadoTema } from '../dominio/estadoAcademico.ts';
import estilos from './MarcaTema.module.css';

const OPCIONES: Array<{ valor: EstadoTema | null; etiqueta: string; ayuda: string }> = [
  { valor: null, etiqueta: 'Sin marcar', ayuda: 'Aún no lo empiezo' },
  { valor: 'en-curso', etiqueta: 'Lo estoy trabajando', ayuda: 'Voy a mitad de camino' },
  { valor: 'explorado', etiqueta: 'Terminé esta sección', ayuda: 'Hice la práctica' },
];

const CONFIRMACION: Record<EstadoTema, string> = {
  'en-curso': 'Guardado en tu ruta como «Lo estoy trabajando».',
  explorado: 'Sección terminada: la siguiente ya está abierta.',
};

interface Props {
  marca: EstadoTema | null;
  onMarcar: (valor: EstadoTema | null) => void;
  deshabilitado: boolean;
  /** `cabecera`: al inicio de la guía. `cierre`: al terminar de leer, más visible. */
  variante: 'cabecera' | 'cierre';
  /** Solo se puede marcar como terminada cuando la práctica está hecha. */
  puedeTerminar?: boolean;
}

/** Marca cómo vas con un tema. Deja claro que marcar guarda el progreso y dónde se ve. */
export function MarcaTema({ marca, onMarcar, deshabilitado, variante, puedeTerminar = true }: Props) {
  const id = useId();
  const [cambio, setCambio] = useState(false);
  const marcar = (v: EstadoTema | null) => {
    onMarcar(v);
    setCambio(true);
  };
  const cierre = variante === 'cierre';

  return (
    <section className={cx(estilos.marca, cierre && estilos.cierre, marca === null && estilos.pendiente)} aria-labelledby={`${id}-t`}>
      <div className={estilos.texto}>
        <h2 id={`${id}-t`} className={estilos.titulo}>
          {cierre ? '¿Terminaste? Marca la sección como terminada' : '¿Cómo vas con esta sección?'}
        </h2>
        <p className={estilos.ayuda}>
          {!puedeTerminar && marca !== 'explorado'
            ? 'Para marcarla como terminada y abrir la siguiente sección, completa primero la práctica de abajo.'
            : marca === 'explorado'
              ? 'Sección terminada. Puedes cambiarlo cuando quieras.'
              : 'Márcala como terminada para abrir la siguiente sección.'}
        </p>
      </div>
      <fieldset className={estilos.opciones}>
        <legend className="visualmente-oculto">¿Cómo vas con este tema?</legend>
        {OPCIONES.map((o) => (
          <label key={o.etiqueta} className={estilos.opcion}>
            <input
              type="radio"
              name={`estado-tema-${id}`}
              checked={marca === o.valor}
              onChange={() => marcar(o.valor)}
              disabled={deshabilitado || (o.valor === 'explorado' && !puedeTerminar && marca !== 'explorado')}
            />
            <span className={cx(estilos.icono, o.valor && estilos[o.valor === 'explorado' ? 'iconoHecho' : 'iconoCurso'])} aria-hidden="true">
              {o.valor === 'explorado' ? <Icono nombre="check" tamano={16} /> : null}
            </span>
            <span className={estilos.etiqueta}>
              {o.etiqueta}
              {cierre && <small>{o.ayuda}</small>}
            </span>
          </label>
        ))}
      </fieldset>
      <p className={estilos.estado} role="status">
        {cambio && marca ? (
          <>
            <Icono nombre="check" tamano={16} /> {CONFIRMACION[marca]}{' '}
            <Link to="/academica" viewTransition>
              Ver mi ruta
            </Link>
          </>
        ) : cambio ? (
          'Quitaste la marca de este tema.'
        ) : null}
      </p>
    </section>
  );
}
