# 13 · AURA académica (F4)

## Rutas

| Ruta | Qué hace |
|---|---|
| `/academica` | La **ruta**: 5 estaciones conectadas por un camino que se dibuja al hacer scroll. Debajo, la plantilla oficial para descargar y «Empieza tu ruta»: un botón que lleva al tema en curso o al primero sin explorar, y todas las guías por parada (con los puntos de su práctica). Los laboratorios ya no tienen sección propia: se abren desde la «Actividad práctica» de cada guía. Al final, el acceso a la revisión de la tesis completa |
| `/academica/:etapa/:tema` | La **guía** con la plantilla completa, más un índice que sigue la lectura, una marca personal («Lo estoy trabajando» / «Ya lo exploré»), el video «En un minuto», «Aplícalo a tu proyecto» y los contenidos relacionados |
| `/academica/laboratorios/:lab` | El **laboratorio**: actividades navegables en cualquier orden, con comentarios formativos |

## Plantilla de cada tema (`content/academica/temas/<tema>.json`)

| Campo | Cómo se muestra |
|---|---|
| `queEs` | Entradilla bajo el título |
| `paraQueSirve` | «Para qué sirve» |
| `queDebeIncluir[]` | Piezas desplegables |
| `comoSeOrganiza[]` | Pasos numerados |
| `ejemplo` | **Ejemplo desglosado**: texto continuo con fragmentos seleccionables (ratón o teclado) que explican su función, y una vista «todo desglosado» |
| `erroresFrecuentes[]` | Comparaciones «En lugar de…» que, al pedirlo, revelan la alternativa y su porqué |
| `recomendaciones[]` | Lista |
| `dependeDe[]` y `orientativo[]` | «**Depende de tu institución**»: normas que **no son universales** y datos marcados como *orientativos* |
| `laboratorio` | «Actividad práctica» enlazada |
| `relacionados[]` | Contenidos relacionados |

**Guías completas hoy:** las 26. Todas siguen la plantilla de la USB Cali y usan el mismo ejemplo ilustrativo (una aplicación que clasifica residuos); `problema`, `objetivos` y `preguntas` también se adaptaron a Sistemas.

## Laboratorios (`content/academica/laboratorios/<lab>.json`)

Las actividades son declarativas y un único motor las interpreta:

| Tipo | Interacción | Usado en |
|---|---|---|
| `ordenar` | Subir y bajar fragmentos (teclado; no exige arrastrar), con animación FLIP | Resumen: ordenar fragmentos |
| `clasificar` | Asignar una categoría a cada fragmento | Planteamiento: contexto, situación, causas, consecuencias, delimitación |
| `elegir` | Elegir entre opciones (incluye comparar dos versiones) | Objetivos: verbos y ambigüedad; Planteamiento: qué es investigable |
| `marcar` | Marcar elementos | Resumen: faltantes y errores; Objetivos: coherencia |
| `simulador` | Responder por escrito a preguntas del jurado: palabras, tiempo estimado en voz alta y cronómetro opcional | Simulador de sustentación |

**Retroalimentación formativa** (`dominio/evaluar.ts`):
- Muestra «X de Y aspectos bien encaminados»: no es una nota.
- Cada punto «para revisar» explica cómo mejorar.
- Los estados usan verde suave u ocre, nunca rojo.
- En el simulador, las palabras clave se detectan sin importar tildes ni mayúsculas, y el tiempo hablado se estima a 130 palabras por minuto y se compara con el sugerido.

**Voz:** la práctica es por escrito. No se usa reconocimiento de voz porque en los navegadores actuales envía el audio a servicios externos; se habilitará solo si la infraestructura lo permite de forma privada.

## Integración con Mi AURA

| Acción | Experiencia (una vez por elemento) |
|---|---|
| Revisar una actividad de laboratorio | `ejercicio-completado` (`lab:<lab>/<actividad>`) |
| Revisar una respuesta del simulador | `sustentacion-practicada` (`sim:<pregunta>`) |
| Guardar un avance en un tema | `avance-academico` (`avance:<tema>`) |
| Ver ≥ 90 % de un video académico publicado | `contenido-explorado` (dimensión académica) |

**Ruta flexible:**
- Marcar o desmarcar un tema solo sirve para orientarse: no suma puntos ni penaliza.
- No hay orden obligatorio ni estados negativos.
- Las respuestas del simulador **no se guardan**.
- Los avances son privados y se pueden borrar uno a uno o con «Borrar todos mis datos».

## Videos académicos

Usan el mismo esquema que los emocionales: `content/videos/academico/<etapa>/<tema>/`. Hay 26 carpetas, todas en `idea`. Cada idea principal **complementa la guía sin repetirla** (p. ej. Resumen: «Escríbelo al final: es el único texto que muchos leerán completo»). La duración es de 30–60 s, con un máximo de 60.

## Cómo agregar contenido sin tocar la interfaz

1. **Un tema nuevo:** añádelo a la etapa correspondiente en `content/academica/rutas/<ruta>.json` (`id`, `titulo`, `resumen`) y crea la carpeta `content/videos/academico/<etapa>/<tema>/` a partir de `_plantilla/`. Aparece en la ruta como «Guía en preparación».
2. **Su guía:** crea `content/academica/temas/<tema>.json` con la plantilla anterior. La página se genera sola.
3. **Un laboratorio:** crea `content/academica/laboratorios/<lab>.json` con actividades de los 5 tipos y enlázalo desde `laboratorio` en la guía.
4. **Otra institución, disciplina o modalidad:** crea `content/academica/rutas/<ruta>.json` y apúntala desde `proyecto.ruta` en `content/perfiles/<perfil>.json`. Los momentos del onboarding también salen de esa ruta.
5. Ejecuta `npm test` en `frontend/`. Valida esquemas, referencias cruzadas (guía ↔ ruta ↔ laboratorio ↔ relacionados) y que cada tema tenga su carpeta de video.

## Pruebas

- `tests/academica.test.ts` (7 pruebas) cubre:
  - validez del contenido y referencias cruzadas;
  - correspondencia 1:1 entre los temas y las carpetas de video;
  - la evaluación formativa de los 5 tipos (incluidos el tiempo y las tildes en el simulador);
  - el estado académico.
- **E2E** (55 comprobaciones; 0 errores de consola; estable): ruta, guía (índice, piezas, ejemplo con teclado, comparaciones, marca, avance), guía en preparación, laboratorios (ordenar con movimiento, elegir y navegar libremente), simulador, registro en Mi AURA, rutas inexistentes y móvil a 390 px.
- **La comprobación de desbordamiento** ahora mide si algún elemento se sale de la pantalla. Detectó y permitió corregir dos fallos reales: columnas de cuadrícula que no podían encogerse y botones con etiquetas largas.

## Ingeniería de Sistemas · USB Cali (2026-12)

La ruta `general` está adaptada al programa de Ingeniería de Sistemas de la Universidad de San Buenaventura Cali y a su plantilla LaTeX (GHS & PADIA, 2026-2). Se conservaron los ids de etapas y temas (laboratorios, videos y avances siguen funcionando); cambiaron títulos, resúmenes y la etapa en la que se ubica cada tema dentro de la plantilla.

**Plantilla descargable:** `frontend/public/descargas/plantilla-trabajo-de-grado-sistemas-usb-2026-2.zip` (versión limpia, sin archivos de compilación), enlazada desde `/academica`. El servidor sirve `.zip` como `application/zip`. Para actualizarla, reemplaza el zip y la constante `PLANTILLA` en `AcademicaPage.tsx` si cambia el nombre.

**Figuras del ejemplo (ECOS):** cada `figura` de un ejemplo puede llevar `"dibujo"`, el id de un dibujo real en `componentes/FigurasEcos.tsx` (`ecos-problematica`, `ecos-prisma`, `ecos-arquitectura`, `ecos-kanban`, `ecos-crisp`, `ecos-perdidas`, `ecos-vista-fisica`). Sin `dibujo`, la figura se muestra como un marco con su `descripcion`, que en ambos casos es el texto alternativo.

**Sustentación de ejemplo:** `frontend/public/descargas/ecos-sustentacion-ejemplo.pptx` (21 diapositivas sobre la plantilla del programa *ING 2 SISTEMAS - GENERAL 2025*, con el estilo por bloques de la sustentación de referencia y notas del orador con el tiempo de cada diapositiva). Sus diapositivas, exportadas a `frontend/public/media/ecos-sustentacion/diapositiva-NN.webp` (1280 × 720), se muestran en los ejemplos en formato `diapositivas` cuando un fragmento lleva `"diapositiva": N`, con un enlace para descargar el archivo. Si cambias la presentación, vuelve a exportar las imágenes con el mismo nombre y revisa que el `texto` de cada fragmento siga coincidiendo con el título de su diapositiva. El servidor sirve `.pptx` con su tipo MIME.

**Reglas del programa** (en las guías y en la revisión de tesis con IA, `backend/src/ia.ts`):

| Tema | Regla |
|---|---|
| Resumen | Estructurado en 5 partes: contexto general, contexto específico, metodología, resultados y conclusiones (150–300 palabras) |
| Marco teórico | Organizado por temas generales que bajan a lo específico (cap. 2) |
| Estado del arte | Trabajos comparados en tabla y brecha; sus criterios se reutilizan en la discusión |
| Metodología | Si hay IA, fases de CRISP-ML(Q)/CRISP-DM + gestión ágil (cap. 3) |
| Evaluación (CRISP) | Comparación de todos los modelos: métricas, épocas y curvas de pérdida de entrenamiento y prueba (cap. 3) |
| Resultados | Solo el mejor modelo con sus métricas, sin repetir gráficas; es el integrado en la herramienta (cap. 4) |
| Discusión | La herramienta frente al estado del arte; se agrega en el cap. 4 antes de Conclusiones (la plantilla no la trae) |

Guías con estas reglas: todas; las de reglas explícitas del programa son `resumen`, `marco-teorico`, `antecedentes`, `metodologia`, `experimentacion`, `datos-y-resultados` y `discusion`.

## Guía en una sola página (2026-12)

Cada guía (`/academica/:etapa/:tema`) se lee de arriba abajo y termina en la práctica:

1. **Qué es** (con «Para qué sirve» en una línea) y su **imagen explicativa**: un diagrama SVG por tema en `frontend/src/features/academica/componentes/Ilustracion.tsx` (colores del tema claro/oscuro; en móvil se desplaza en horizontal).
2. Qué debe incluir · Cómo se organiza · Ejemplo · Errores frecuentes.
3. **Ten en cuenta**: recomendaciones y, en un recuadro, «Confírmalo con tu asesor» (antes `dependeDe` y `orientativo` iban en secciones separadas).
4. **Practica**: el laboratorio del tema incrustado (`componentes/Practica.tsx`, el mismo que usa `/academica/laboratorios/:lab`).
5. Marca del tema, «Tus notas sobre este tema» (plegado) y la **flecha a la siguiente guía** (la última lleva a la revisión de la tesis).

Se quitaron de la guía el video «En un minuto» y los «Contenidos relacionados». Las carpetas `content/videos/academico/` siguen existiendo (la prueba de contenido las exige), pero ya no se muestran.

La portada de `/academica` deja el camino, la plantilla descargable, un solo botón «Empieza por / Continúa con» y el acceso a la revisión de la tesis; ya no repite las 26 guías en tarjetas.

Para agregar la imagen de un tema nuevo, añade una entrada con su id en `ILUSTRACIONES` (primitivas `Caja`, `Flecha`, `Texto` y `Figura`).

## Ejemplo completo marcado por color (2026-12)

El ejemplo de cada guía es **completo**: tiene un fragmento por cada parte de `queDebeIncluir`, con el **mismo nombre** (la prueba `cada guía tiene un ejemplo completo…` lo exige). Se muestra como el texto de la tesis, con cada parte resaltada en su color y numerada, y una leyenda arriba; al elegir una parte, la nota al margen explica su función. Tiene dos vistas en pestañas (`componentes/EjemploDesglosado.tsx` + `Ejemplo.module.css`): **«Así se ve en tu tesis»**, una hoja con el encabezado de la plantilla (título corto, página, línea naranja), texto justificado con las partes marcadas y la explicación en una nota al pie; y **«Aprende parte por parte»**, un recorrido guiado con barra de progreso, mini mapa de dónde va la parte, «Por qué funciona» (la `explicacion`) y «Qué debe tener la tuya» (la `descripcion` de `queDebeIncluir`).

- El color sale del orden de `queDebeIncluir` (`tonoDe` en `componentes/EjemploDesglosado.tsx`, 8 matices distintos); las piezas de «Qué debe incluir» llevan el mismo color y número.
- `"parrafo": true` en un fragmento empieza un párrafo nuevo en el texto completo.
- El orden de los fragmentos puede diferir del de `queDebeIncluir` cuando el texto real lo pide (p. ej. en Objetivos).

## Imágenes explicativas v2 (2026-12)

Cada guía tiene una imagen que muestra **cómo se ve de verdad** esa parte (hoja de la tesis con sus bloques de color, tablero Kanban, diagrama C4, curvas de pérdida con la zona de sobreajuste, árbol de problemas, diapositivas en pantalla…), con sombras e íconos, y **puntos numerados** que se explican en una lista debajo (`notas` de cada `Figura`, en HTML para que se lea bien en móvil). Donde aplica, usa los colores de las partes del ejemplo (`TONOS` de `EjemploDesglosado.tsx`).

Primitivas en `componentes/Ilustracion.tsx`: `Tarjeta`, `Hoja`, `Renglones`, `Bloque`, `Icono` (set propio de 24 px), `Pin`, `Flecha` (con curva), `Telefono` y `Figura`.

## Ruta en el orden de la plantilla y avance obligatorio (2026-12)

**Etapas** (`content/academica/rutas/general.json`): `capitulo-1` Introducción (Contexto, Planteamiento, Pregunta, Justificación, Propuesta de solución, Objetivos, Restricciones/recursos/viabilidad) · `capitulo-2` Marco de referencia (Fundamentos teóricos, Revisión sistemática de literatura, Estado del arte, Estándares) · `capitulo-3` Diseño y desarrollo (Enfoque metodológico, Gestión, Ciclo de vida y evaluación de modelos, Requisitos y arquitectura, Construcción y plan de V&V) · `capitulo-4` Resultados (Resultados, Discusión, Conclusiones) · `cierre` (Resumen, Abstract, Referencias, Anexos; el resumen se escribe al final) · `sustentacion`. Se retiraron «Introducción» y «Capítulos de la plantilla». Los videos académicos ya no se usan; la prueba exige guía y laboratorio por tema.

**Avance obligatorio** (`datos/catalogoAcademico.ts`): una sección está *terminada* si todas las actividades de su laboratorio están hechas y está marcada «Terminé esta sección»; una sección se abre solo si todas las anteriores están terminadas (`temaDesbloqueado`, `temaPendiente`). La guía cerrada muestra a dónde ir; la flecha a la siguiente se abre al terminar; «Terminé esta sección» se habilita al hacer la práctica. Si la IA no está disponible o se agotaron los intentos, la práctica de escritura se termina con «Guardar mi versión y terminar» (mínimo de palabras de la actividad).

**Ejemplos con la estructura de los trabajos del programa** (proyecto inventado ECOS): párrafo de apertura donde corresponde (no en Contexto, Planteamiento, Propuesta ni Objetivos), subtítulos en negrita y cursiva, toda tabla o figura anunciada en el texto antes de mostrarse, y **tablas reales** (`tabla`: rótulo encima, numeración romana) y **figuras** (`figura`: rótulo debajo) dentro de la hoja. Campos opcionales por fragmento: `subtitulo`, `puntos`, `tabla`, `figura`, `cifra`. Por ejemplo: `formato` = `documento` (hoja de la tesis), `diapositivas` (sección numerada, título que afirma, bloques, cifras; estilo de la presentación de sustentación) o `conversacion` (pregunta del jurado en `pregunta`).

**Reglas del programa añadidas:** objetivos específicos en orden OE1 caracterizar → OE2 diseñar → OE3 implementar → OE4 validar; la revisión sistemática (método: cadenas, criterios, PRISMA) es distinta del estado del arte (análisis, síntesis, tendencias, brecha); la metodología puede usar marcos tradicionales o ágiles, justificados. Están también en la revisión de tesis con IA (`backend/src/ia.ts`).

**Estructura tomada del PDF de referencia (2026-12):** Contexto en contexto general y contexto específico; Análisis de Viabilidad con su propia apertura y viabilidad operativa y legal por separado; Enfoque Metodológico (3.1) con la subsección «Arquitectura de la Herramienta» (visión general con figura, módulos con tabla, decisiones estructurales) antes de la gestión; Ciclo de Vida con «Armonización» y criterios de éxito en lista; Conclusiones con respuesta a la pregunta, brecha cerrada, un párrafo por objetivo, tabla resumen por objetivo y limitaciones; Trabajos Futuros por frentes; Declaración de IA separada en redacción y desarrollo.
