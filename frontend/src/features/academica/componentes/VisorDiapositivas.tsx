import { useEffect, useRef, type CSSProperties } from 'react';
import estilos from './VisorDiapositivas.module.css';

export interface DiapositivaVisor {
  src: string;
  alt: string;
  /** Número de la diapositiva en la presentación. */
  numero: number;
  /** Parte del ejemplo que representa, con su color e insignia. */
  parte: string;
  insignia: number | string;
  explicacion: string;
  tono: number;
}

/**
 * Las diapositivas reales en grande, sobre <dialog> nativo: atrapa el foco, cierra con Escape
 * o con clic en el fondo, pasa con ← → y devuelve el foco a la diapositiva que lo abrió.
 */
export function VisorDiapositivas({
  diapositivas,
  indice,
  onCambiar,
  onCerrar,
  descarga,
}: {
  diapositivas: DiapositivaVisor[];
  indice: number | null;
  onCambiar: (i: number) => void;
  onCerrar: () => void;
  descarga: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const origen = useRef<HTMLElement | null>(null);
  const abierto = indice !== null;
  const total = diapositivas.length;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierto && !d.open) {
      origen.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      d.showModal();
    } else if (!abierto && d.open) d.close();
  }, [abierto]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const alCerrar = () => {
      origen.current?.focus();
      onCerrar();
    };
    d.addEventListener('close', alCerrar);
    return () => d.removeEventListener('close', alCerrar);
  }, [onCerrar]);

  const ir = (delta: number) => indice !== null && onCambiar((indice + delta + total) % total);
  const actual = indice !== null ? diapositivas[indice] : undefined;

  return (
    <dialog
      ref={ref}
      className={estilos.visor}
      aria-label={actual ? `Diapositiva ${actual.numero} de la sustentación de ECOS` : 'Diapositivas'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onCerrar();
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          ir(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          ir(-1);
        }
      }}
    >
      {actual && (
        <div className={estilos.contenido} style={{ '--h': actual.tono } as CSSProperties}>
          <header className={estilos.barra}>
            <span className={estilos.cuenta}>
              {indice! + 1} / {total}
            </span>
            <a className={estilos.descargar} href={descarga} download>
              Descargar .pptx
            </a>
            <button type="button" className={estilos.boton} onClick={onCerrar} aria-label="Cerrar">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12 M18 6L6 18" />
              </svg>
            </button>
          </header>

          <div className={estilos.escenario}>
            {total > 1 && (
              <button type="button" className={estilos.boton} onClick={() => ir(-1)} aria-label="Diapositiva anterior">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
            )}
            <img key={actual.src} className={estilos.imagen} src={actual.src} alt={actual.alt} width={1280} height={720} />
            {total > 1 && (
              <button type="button" className={estilos.boton} onClick={() => ir(1)} aria-label="Diapositiva siguiente">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
            )}
          </div>

          <p className={estilos.nota} aria-live="polite">
            <span className={estilos.insignia} aria-hidden="true">
              {actual.insignia}
            </span>
            <span>
              <strong>{actual.parte}.</strong> {actual.explicacion}
            </span>
          </p>
        </div>
      )}
    </dialog>
  );
}
