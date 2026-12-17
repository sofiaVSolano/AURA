import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Icono } from '../Icono/Icono.tsx';
import estilos from './ReproductorVideo.module.css';
import { Transcripcion } from './Transcripcion.tsx';

const ORIGEN = 'https://www.youtube-nocookie.com';

interface ReproductorYouTubeProps {
  titulo: string;
  /** Id del video en YouTube (11 caracteres). */
  youtube: string;
  poster?: string | undefined;
  transcripcion?: string | undefined;
  siguiente?: { titulo: string; a: string } | undefined;
  /** Fracción vista (0–1), informada con moderación (cada ~4 s, al pausar y al terminar). */
  onProgreso?: ((fraccion: number) => void) | undefined;
}

/** Mensajes que el reproductor de YouTube envía por postMessage tras suscribirse con "listening". */
type MensajeYouTube =
  | { event: 'infoDelivery'; info?: { currentTime?: number; duration?: number; playerState?: number } }
  | { event: 'onStateChange'; info?: number }
  | { event: string; info?: unknown };

/**
 * Reproductor para videos alojados en YouTube (modo sin cookies, youtube-nocookie.com).
 * Hasta que la persona pulsa "reproducir" solo se ve la portada local: no se contacta a
 * YouTube ni se carga nada de terceros. El avance se lee de los mensajes del reproductor
 * (sin cargar el script de la API de YouTube, que la CSP no permite).
 */
export function ReproductorYouTube({ titulo, youtube, poster, transcripcion, siguiente, onProgreso }: ReproductorYouTubeProps) {
  const id = useId();
  const marco = useRef<HTMLIFrameElement>(null);
  const ultimoReporte = useRef(0);
  const [activo, setActivo] = useState(false);
  const [terminado, setTerminado] = useState(false);

  useEffect(() => {
    if (!activo) return;
    let tiempo = 0;
    let duracion = 0;
    const reportar = (forzar: boolean) => {
      if (!onProgreso || !duracion) return;
      const ahora = performance.now();
      if (!forzar && ahora - ultimoReporte.current < 4000) return;
      ultimoReporte.current = ahora;
      onProgreso(Math.min(tiempo / duracion, 1));
    };
    const cambioDeEstado = (estado: number) => {
      // 0 = terminó, 2 = en pausa
      if (estado === 0) {
        tiempo = duracion;
        reportar(true);
        setTerminado(true);
      } else if (estado === 2) {
        reportar(true);
      } else if (estado === 1) {
        setTerminado(false);
      }
    };
    const alRecibir = (e: MessageEvent) => {
      if (e.origin !== ORIGEN || e.source !== marco.current?.contentWindow || typeof e.data !== 'string') return;
      let m: MensajeYouTube;
      try {
        m = JSON.parse(e.data) as MensajeYouTube;
      } catch {
        return;
      }
      if (m.event === 'infoDelivery' && m.info && typeof m.info === 'object') {
        const info = m.info as { currentTime?: number; duration?: number; playerState?: number };
        if (typeof info.duration === 'number' && info.duration > 0) duracion = info.duration;
        if (typeof info.currentTime === 'number') {
          tiempo = info.currentTime;
          reportar(false);
        }
        if (typeof info.playerState === 'number') cambioDeEstado(info.playerState);
      } else if (m.event === 'onStateChange' && typeof m.info === 'number') {
        cambioDeEstado(m.info);
      }
    };
    window.addEventListener('message', alRecibir);
    return () => window.removeEventListener('message', alRecibir);
  }, [activo, onProgreso]);

  // Suscribirse a los eventos del reproductor cuando el iframe termina de cargar.
  const suscribir = () => {
    const w = marco.current?.contentWindow;
    if (!w) return;
    w.postMessage(JSON.stringify({ event: 'listening', id, channel: 'widget' }), ORIGEN);
  };

  const parametros = new URLSearchParams({
    autoplay: '1',
    rel: '0',
    playsinline: '1',
    hl: 'es',
    cc_lang_pref: 'es',
    cc_load_policy: '1',
    enablejsapi: '1',
    origin: window.location.origin,
  });

  return (
    <div className={estilos.bloque}>
      <figure className={estilos.reproductor} aria-labelledby={`${id}-titulo`}>
        {activo ? (
          <iframe
            ref={marco}
            className={estilos.marco}
            src={`${ORIGEN}/embed/${encodeURIComponent(youtube)}?${parametros.toString()}`}
            title={titulo}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            onLoad={suscribir}
          />
        ) : (
          <>
            {poster && <img className={estilos.video} src={poster} alt="" decoding="async" />}
            <button type="button" className={estilos.inicio} onClick={() => setActivo(true)} aria-label={`Reproducir «${titulo}»`}>
              <Icono nombre="reproducir" tamano={34} />
            </button>
          </>
        )}

        {terminado && siguiente && (
          <div className={estilos.fin}>
            <p>Siguiente</p>
            <Link to={siguiente.a} viewTransition className={estilos.finEnlace}>
              <Icono nombre="siguiente" /> {siguiente.titulo}
            </Link>
            <button type="button" className={estilos.finSecundario} onClick={() => setTerminado(false)}>
              Quedarme en este video
            </button>
          </div>
        )}

        <figcaption id={`${id}-titulo`} className="visualmente-oculto">
          {titulo}
        </figcaption>
      </figure>

      {transcripcion && <Transcripcion src={transcripcion} />}
    </div>
  );
}
