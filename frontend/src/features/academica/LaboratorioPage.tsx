import type { CSSProperties } from 'react';
import { Link, useParams } from 'react-router';
import { Icono, useTituloDocumento } from '../../design-system/index.ts';
import { NoEncontrado } from '../../app/Errores.tsx';
import { Practica } from './componentes/Practica.tsx';
import { laboratorioPorId, rutaTema, temaPorId } from './datos/catalogoAcademico.ts';
import { useAcademica } from './estado/AcademicaContexto.tsx';
import estilos from './LaboratorioPage.module.css';

/** Laboratorio: actividades en el orden que quieras; cada una con comentarios formativos. */
export function LaboratorioPage() {
  const { lab: labId } = useParams();
  const lab = laboratorioPorId(labId);
  const { carga } = useAcademica();
  useTituloDocumento(lab ? `${lab.titulo} · AURA académica` : 'Página no encontrada');
  if (!lab) return <NoEncontrado />;

  const tema = lab.tema ? temaPorId(lab.tema) : undefined;
  const total = lab.actividades.length;
  const hechas = lab.actividades.filter((a) => carga.estado === 'listo' && carga.datos.actividades[`${lab.id}/${a.id}`]).length;

  return (
    <div className={estilos.pagina}>
      <header className={estilos.portada}>
        <nav aria-label="Ruta de navegación" className={estilos.migas}>
          <Link to="/academica" viewTransition>
            AURA académica
          </Link>
          <span aria-hidden="true">/</span>
          <span>Laboratorios</span>
        </nav>
        <p className={estilos.kicker}>
          Laboratorio · {total} {total === 1 ? 'actividad' : 'actividades'}
        </p>
        <h1 className={estilos.titulo}>{lab.titulo}</h1>
        <p className={estilos.descripcion}>{lab.descripcion}</p>
        <div className={estilos.portadaPie}>
          <span className={estilos.avance} style={{ '--avance': hechas / total } as CSSProperties}>
            <span className={estilos.avanceAnillo} aria-hidden="true" />
            {hechas} de {total} hechas
          </span>
          {tema && (
            <Link to={rutaTema(tema)} viewTransition className={estilos.guia}>
              <Icono nombre="academica" tamano={18} /> Repasar la guía «{tema.tema.titulo}»
            </Link>
          )}
        </div>
      </header>

      <Practica lab={lab} />
    </div>
  );
}
