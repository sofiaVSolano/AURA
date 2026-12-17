import { lazy, Suspense, type ComponentProps } from 'react';
import { EstadoVista } from '../EstadoVista/EstadoVista.tsx';

// El reproductor (controles, subtítulos, transcripción) solo se descarga cuando una
// página tiene un video publicado que mostrar; los videos pendientes no lo cargan.
const Reproductor = lazy(() => import('./ReproductorVideo.tsx').then((m) => ({ default: m.ReproductorVideo })));
const ReproductorYouTube = lazy(() => import('./ReproductorYouTube.tsx').then((m) => ({ default: m.ReproductorYouTube })));

/** Elige el reproductor: YouTube si el video tiene id de YouTube; si no, el reproductor propio sobre MP4. */
export function ReproductorDiferido(props: ComponentProps<typeof Reproductor>) {
  const { fuentes } = props;
  return (
    <Suspense fallback={<EstadoVista tipo="cargando" compacto titulo="Cargando el reproductor…" />}>
      {fuentes.youtube ? (
        <ReproductorYouTube
          titulo={props.titulo}
          youtube={fuentes.youtube}
          poster={fuentes.poster}
          transcripcion={fuentes.transcripcion}
          siguiente={props.siguiente}
          onProgreso={props.onProgreso}
        />
      ) : (
        <Reproductor {...props} />
      )}
    </Suspense>
  );
}
