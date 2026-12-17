import { useState } from 'react';
import { EstadoVista } from '../EstadoVista/EstadoVista.tsx';
import estilos from './ReproductorVideo.module.css';

type Estado = { tipo: 'inactiva' } | { tipo: 'cargando' } | { tipo: 'lista'; texto: string } | { tipo: 'error' };

/** Transcripción plegable bajo el reproductor: se descarga solo al abrirla. */
export function Transcripcion({ src }: { src: string }) {
  const [estado, setEstado] = useState<Estado>({ tipo: 'inactiva' });

  const cargar = async () => {
    if (estado.tipo === 'lista' || estado.tipo === 'cargando') return;
    setEstado({ tipo: 'cargando' });
    try {
      const r = await fetch(src);
      if (!r.ok) throw new Error(String(r.status));
      setEstado({ tipo: 'lista', texto: await r.text() });
    } catch {
      setEstado({ tipo: 'error' });
    }
  };

  return (
    <details className={estilos.transcripcion} onToggle={(e) => e.currentTarget.open && void cargar()}>
      <summary>Leer la transcripción</summary>
      {estado.tipo === 'cargando' && <EstadoVista tipo="cargando" compacto titulo="Cargando transcripción…" />}
      {estado.tipo === 'error' && (
        <EstadoVista tipo="error" compacto titulo="No pudimos cargar la transcripción" descripcion="Revisa tu conexión y vuelve a abrir esta sección." />
      )}
      {estado.tipo === 'lista' && <div className={estilos.texto}>{estado.texto}</div>}
    </details>
  );
}
