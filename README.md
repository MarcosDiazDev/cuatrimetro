# Cuatrímetro

Tracker universitario para estudiantes del ITLA, hecho para la carrera de **Tecnólogo en Desarrollo de Software**. Responde en cualquier momento a tres preguntas: **dónde estoy parado, qué me falta y qué me juego**. Cubre las notas por periodo, los promedios, las reglas de la beca, los prerrequisitos, el horario y la proyección de graduación.

> **Estado:** en desarrollo. La versión 1 es de uso personal. La **Fase 2 está terminada**: base de datos, cálculo, estado central, pantalla del pensum, tablero responsive con la franja de cuatrimestres, panel para marcar una materia y exportar/importar el expediente desde la interfaz. La **Fase 3 también**: evaluaciones por periodo, plantilla de puntuación editable, techo, lo que falta para 90, 80 y 70, semáforo por materia y aviso del piso personal. La **Fase 4**: promedio base 100 y GPA por cuatrimestre y acumulado, indicador de notify y contador 0 de 3, guardián de la beca con margen y cálculo inverso, y simulador «¿y si?». El promedio y el GPA se calculan en vivo, con lo evaluado de las materias en curso, y el notify solo se genera cuando el cuatrimestre cierra. Y la **Fase 5**: materias disponibles y bloqueadas por prerrequisitos, importancia y ruta crítica, mapa de prerrequisitos, proyección de graduación con cuatro ritmos, barra de progreso con créditos y horas de pasantía, y asistente de selección con Plan A y Plan B. La **Fase 5c** reorganiza la app en páginas con router propio: `/` (pensum), `/promedios`, `/proyeccion` y `/perfil`, con barra de navegación y estado compartido. La **Fase 6** agrega secciones candidatas por materia, detección de choques, semana tipo, calendario de evaluaciones, exportación `.ics` para Google Calendar y aviso de materias en curso sin notas registradas. La **Fase 7** suma el historial por cuatrimestre con gráfica de evolución, hitos de carrera, rachas y logros. La **Fase 6.1** agrega evaluaciones pendientes, registro posterior de resultados, cuentas regresivas, prioridades y recordatorios en el calendario. La **Fase 8** deja la app instalable y usable sin conexión, con tema claro y selector de apariencia, e importación de horario pegado; la nube y el multicarrera quedan para una versión posterior.

## Estado del proyecto

| Fase | Contenido                                          | Estado                                             |
| ---- | -------------------------------------------------- | -------------------------------------------------- |
| 1    | Planeación                                         | Hecha (los documentos viven fuera del repositorio) |
| 2    | Cimientos                                          | Hecha                                              |
| 3    | Notas por periodo y «trabajas por X»               | Hecha                                              |
| 4    | Promedios, GPA y guardián de la beca               | Hecha                                              |
| 5    | Proyección, prerrequisitos y selección de materias | Hecha                                              |
| 6    | Horario y calendario                               | Hecha                                              |
| 7    | Historial, hitos y rachas                          | Hecha                                              |
| 8    | Extras: PWA, tema claro, importación, nube         | Parcial (nube y multicarrera pendientes)           |

**Fase 2, tarea por tarea:**

- [x] 1. Entorno listo (Node y Git)
- [x] 2. Repositorio y proyecto con Vite y React
- [x] 3. Calidad del código: ESLint, Prettier y Vitest
- [x] 4. Pensum como datos, con pruebas de validación
- [x] 5. Guardado local versionado
- [x] 6. Estado de la app (el lugar central del expediente)
- [x] 7. Pantalla del pensum, con la base visual del tema oscuro
- [x] 7b. Tablero responsive: franja de cuatrimestres y panel de materias
- [x] 8. Marcar lo cursado, con exportar e importar desde la interfaz

**Fase 3, tarea por tarea:**

- [x] 1. Evaluaciones y plantilla en el expediente (migración a la versión 2)
- [x] 2. Techo, puntos asegurados y lo necesario para cada objetivo
- [x] 3. Panel de notas por periodo, con plantilla editable
- [x] 4. Semáforo por materia y aviso del piso personal
- [x] 5. README de la fase y cierre

**Fase 4, tarea por tarea:**

- [x] 1. Promedio base 100 y GPA por cuatrimestre y acumulado
- [x] 2. Indicador de notify y contador 0 de 3
- [x] 3. Guardián de la beca: margen y cálculo inverso
- [x] 4. Simulador «¿y si?»
- [x] 5. README de la fase y cierre

**Fase 5, tarea por tarea:**

- [x] 1. Materias disponibles y bloqueadas según prerrequisitos (y correquisitos)
- [x] 2. Importancia automática de cada materia y ruta crítica
- [x] 3. Mapa de prerrequisitos
- [x] 4. Proyección de graduación con carga baja, media, alta y tu ritmo
- [x] 5. Barra de progreso con créditos y horas de pasantía
- [x] 6. Asistente de selección de materias
- [x] 7. Plan B de matrícula
- [x] 8. README de la fase y cierre

**Fase 5c, tarea por tarea:**

- [x] 1. Router propio y rutas `/`, `/promedios`, `/proyeccion` y `/perfil` (Fase 6 suma `/horario` y Fase 7 `/historial`)
- [x] 2. Barra de navegación, páginas y encabezado con enlaces
- [x] 3. Promedios y proyección como páginas, sin paneles plegables
- [x] 4. Perfil con reglas de la beca, pasantía y exportar/importar
- [x] 5. Cuatrimestre activo persistido en `sessionStorage`
- [x] 6. Pruebas de navegación, reglas y perfil
- [x] 7. README de la fase y cierre

**Fase 6, tarea por tarea:**

- [x] 1. Secciones y horarios en el expediente (migración a la versión 3)
- [x] 2. Comparación de secciones candidatas y detección de choques
- [x] 3. Semana tipo y calendario de evaluaciones
- [x] 4. Exportación `.ics` para Google Calendar
- [x] 5. Aviso de notas sin registrar
- [x] 6. README de la fase y cierre

**Fase 7, tarea por tarea:**

- [x] 1. Historial por cuatrimestre con promedio y GPA acumulados
- [x] 2. Gráfica de evolución con series de cuatrimestre y acumulado
- [x] 3. Hitos de carrera al 25 %, 50 %, 75 % y 100 %
- [x] 4. Rachas de cuatrimestres sobre el umbral de notify
- [x] 5. Logros derivados del historial y de los hitos
- [x] 6. README de la fase y cierre

**Fase 6.1, tarea por tarea:**

- [x] 1. Evaluaciones pendientes sin resultado (migración a la versión 4)
- [x] 2. Registrar el resultado después, desde el panel de la materia
- [x] 3. Cuenta regresiva global y por materia
- [x] 4. Prioridades, alertas de vencidas y recordatorios en el `.ics`
- [x] 5. README de la fase y cierre

**Fase 8, tarea por tarea:**

- [x] 1. Manifest y service worker para instalar y usar sin conexión
- [x] 2. Tema claro con selector en Perfil, sin parpadeo al abrir
- [x] 3. Importación de horario pegado en texto
- [x] 4. Configuración de Vercel con rewrite SPA
- [ ] 5. Nube y multicarrera
- [x] 6. README y validación de cierre

## Tecnologías

| Para qué      | Qué se usa                                                             |
| ------------- | ---------------------------------------------------------------------- |
| Interfaz      | React + Vite (JavaScript)                                              |
| Estado        | Hooks, Context y useReducer                                            |
| Estilos       | CSS Modules sobre variables CSS (tema oscuro primero, claro después)   |
| Pruebas       | Vitest + Testing Library sobre jsdom                                   |
| Calidad       | ESLint + Prettier                                                      |
| Datos locales | `localStorage` detrás de una capa propia, con exportar e importar JSON |

## Cómo ejecutarlo

Necesitas Node (versión LTS) y Git.

```
npm install        # instala las dependencias
npm run dev        # servidor de desarrollo en http://localhost:5173
npm test           # ejecuta todas las pruebas una vez
npm run test:watch # pruebas que se repiten al guardar
npm run lint       # revisa el código con ESLint
npm run format     # da formato a todo con Prettier
npm run build      # genera la versión de producción
```

## Rutas

La app es una SPA con un router propio, sin dependencias. Los enlaces internos cambian la URL con `history.pushState` sin recargar; atrás y adelante funcionan con `popstate`, y cada ruta actualiza el título del documento.

| Ruta          | Página               | Qué muestra                                                                   |
| ------------- | -------------------- | ----------------------------------------------------------------------------- |
| `/`           | Pensum               | Franja de cuatrimestres, materias, encabezado y panel de la materia elegida   |
| `/promedios`  | Promedios y beca     | Promedio, GPA, notify, guardián de la beca y simulador «¿y si?»               |
| `/proyeccion` | Proyección           | Disponibles, ruta crítica, mapa, graduación y asistente con Plan A y Plan B   |
| `/horario`    | Horario y calendario | Secciones, choques, semana tipo, evaluaciones y exportación a Google Calendar |
| `/perfil`     | Perfil y expediente  | Reglas de la beca, horas de pasantía y exportar/importar el expediente        |

Cualquier otra ruta muestra una página no encontrada con un enlace de vuelta al pensum. El cuatrimestre activo se guarda en `sessionStorage` (`cuatrimetro:cuatrimestre-activo`), así que se conserva al visitar otra página y volver.

## Estructura del proyecto

```
cuatrimetro/
├─ public/                  favicon de la app
├─ src/
│  ├─ data/
│  │  └─ pensum.json        el plan de estudio completo, como datos
│  ├─ domain/               funciones puras de cálculo, sin React, con pruebas
│  │  ├─ escala.js          nota (0 a 100) → letra y puntos de GPA
│  │  ├─ escala.test.js
│  │  ├─ pensum.js          agrupa el pensum y resuelve estados y créditos
│  │  ├─ pensum.test.js     valida pensum.json y prueba esos helpers
│  │  ├─ cursada.js         reglas para registrar una materia cursada
│  │  ├─ cursada.test.js
│  │  ├─ notas.js           plantilla, evaluaciones, techo y semáforo de la materia
│  │  ├─ notas.test.js
│  │  ├─ examen.js          modo examen: puntos necesarios en la próxima evaluación
│  │  ├─ examen.test.js
│  │  ├─ nombresEvaluacion.js  nombres sugeridos para las evaluaciones
│  │  ├─ nombresEvaluacion.test.js
│  │  ├─ promedios.js       promedio base 100, GPA, notify y sus agregados
│  │  ├─ promedios.test.js
│  │  ├─ beca.js            guardián de la beca: margen y cálculo inverso
│  │  ├─ beca.test.js
│  │  ├─ simulador.js       escenarios «¿y si?» y promedio necesario del resto
│  │  ├─ simulador.test.js
│  │  ├─ proyeccion.js      disponibilidad, ruta crítica, mapa, graduación y asistente
│  │  ├─ proyeccion.test.js
│  │  ├─ reglas.js          validación de umbrales y horas de pasantía
│  │  ├─ reglas.test.js
│  │  ├─ horario.js         secciones, choques, semana, eventos y calendario ICS
│  │  └─ horario.test.js
│  ├─ storage/              guardado, lectura, exportar e importar
│  │  ├─ expediente.js      forma del expediente, versiones y validación
│  │  ├─ expediente.test.js
│  │  ├─ almacen.js         lectura y escritura en localStorage
│  │  ├─ almacen.test.js
│  │  ├─ archivos.js        exportar el expediente como JSON y traerlo de un archivo
│  │  └─ archivos.test.js
│  ├─ state/                el expediente central de la app
│  │  ├─ expedienteReducer.js       acciones puras sobre el expediente
│  │  ├─ expedienteReducer.test.js
│  │  ├─ expedienteContext.js       contexto de React y hook useExpediente
│  │  └─ ExpedienteProvider.jsx     carga y guarda el expediente
│  ├─ ui/                   la interfaz
│  │  ├─ components/        barra, páginas, encabezado, franja, materias y resúmenes
│  │  ├─ hooks/             useResumenPromedios.js, compartido por varias páginas
│  │  ├─ pages/             Pensum, Promedios, Proyección, Horario, Perfil y NoEncontrada
│  │  ├─ router/            rutas, useRuta, Enlace y sus pruebas
│  │  └─ styles/            tema.css (variables) y global.css (base)
│  ├─ App.jsx               componente raíz: elige la página según la ruta
│  └─ main.jsx              punto de entrada de la app
├─ eslint.config.js         reglas de ESLint
├─ vite.config.js           configuración de Vite
├─ .prettierrc              estilo de formato
├─ .prettierignore          archivos que Prettier no toca
├─ .gitignore               archivos que Git no guarda (incluye documentacion/)
└─ package.json             dependencias y scripts
```

**Principio de diseño:** toda la matemática vive en funciones puras dentro de `domain/`, con pruebas, y la interfaz solo muestra resultados. Así los cálculos se prueban sin abrir el navegador y no se rompen al cambiar el diseño.

## Qué hace cada módulo

### `src/data/pensum.json`

El plan de estudio del Tecnólogo en Desarrollo de Software (aprobado el 12 de diciembre de 2019, resolución 34-2019), transcrito del PDF oficial.

- **48 materias**, 150 créditos y 7 cuatrimestres. Las horas de pasantía (400) están en el encabezado.
- Cada materia tiene: `codigo`, `nombre`, `creditos`, `cuatrimestre` (el del pensum), `prerrequisitos`, `correquisitos` y `tipo` (`normal`, `laboratorio` o `electiva`).
- Las materias de 0 créditos son los niveles de inglés 1 a 4, Educación Física y Educación Constitucional (`CBG-010`): cuentan para aprobar y como prerrequisito, pero no pesan en el GPA.
- Las dos electivas tienen código propio (`TDS-015` Electiva 1 y `TDS-016` Electiva 2) y se rellenarán con la materia elegida.
- El campo `version` permite versionar el pensum si el ITLA lo actualiza; hoy va en la versión 2.

### `src/domain/escala.js`

`escalaLetra(nota)` convierte una nota de 0 a 100 en su letra y sus puntos de GPA:

```js
import { escalaLetra } from './domain/escala.js';

escalaLetra(81); // { letra: 'B', puntos: 3, aprobada: true }
escalaLetra(69); // { letra: 'F', puntos: 0, aprobada: false }
```

| Nota        | Letra         | Puntos |
| ----------- | ------------- | ------ |
| 90 a 100    | A             | 4      |
| 80 a 89     | B             | 3      |
| 70 a 79     | C             | 2      |
| Menos de 70 | F (reprobada) | 0      |

Lanza un `RangeError` si la nota no es un número entre 0 y 100. **Pendiente de confirmar:** los bordes exactos (80 y 89) y la letra y los puntos por debajo de 70.

### `src/domain/pensum.js`

Funciones puras que leen el pensum y lo cruzan con el expediente:

| Función                   | Qué hace                                                             |
| ------------------------- | -------------------------------------------------------------------- |
| `pensumPorCuatrimestre()` | Agrupa las materias por cuatrimestre, en orden, con sus créditos     |
| `indicePorCodigo()`       | Devuelve un `Map` código → materia para buscar sin recorrer la lista |
| `estadoDeMateria()`       | Estado de una materia según el expediente                            |
| `estadoDeCursada()`       | El mismo estado, pero a partir de una cursada concreta               |
| `resumenCreditos()`       | Créditos aprobados, en curso, total y porcentaje de avance           |
| `resumenCuatrimestre()`   | Créditos aprobados y en curso de un cuatrimestre concreto            |

Los estados posibles son `pendiente`, `cursada`, `aprobada`, `en curso`, `reprobada` y `retirada`; el semáforo del tema se reserva solo para ellos.

### `src/domain/cursada.js`

Reglas para registrar una materia cursada: qué datos lleva, cuáles son válidos y cómo se guardan. Funciones puras, sin React:

| Función                          | Qué hace                                                                                                 |
| -------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `validarCursada(form)`           | Revisa el formulario y devuelve `valida` y un mapa de `errores` (estado, nota, cuatrimestre, dificultad) |
| `construirCursada(código, form)` | Convierte el formulario validado en lo que se guarda; la nota se guarda como número y sin letra          |
| `formularioInicial(cursada)`     | Valores iniciales del panel: los de la cursada existente o vacíos                                        |
| `estadoLlevaNota(estado)`        | Solo `aprobada` y `reprobada` llevan nota final                                                          |
| `etiquetaCuatrimestre(valor)`    | `2026-3` se muestra como «Sep–Dic 2026»                                                                  |
| `listarCuatrimestres(a, b)`      | Cuatrimestres posibles, tres por año, entre dos años                                                     |

El formulario exige un estado de los elegibles (`aprobada`, `en curso`, `reprobada`, `retirada`), nota entre 0 y 100 que cuadre con el estado según el umbral de aprobación (70 por defecto), un cuatrimestre con formato `AAAA-N` (1 a 3) y, opcionalmente, una dificultad entera del 1 al 5. También exporta `ESTADOS_ELEGIBLES` y `ETIQUETAS_ESTADO` para que la interfaz no repita esos listados.

### `src/domain/notas.js`

Toda la matemática de las notas, en funciones puras. La plantilla reparte los 100 puntos de la materia en `parciales`, `final` y `otros` (30/30/40 por defecto, editable por materia). Cada evaluación se guarda en su cursada con `periodo` (1 a 3), `tipo`, `nombre`, `posibles`, `obtenidos` y `fecha`.

| Función                                                            | Qué hace                                                                                |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| `plantillaPorDefecto()` / `plantillaCompleta(plantilla)`           | Devuelve la plantilla 30/30/40, o la guardada completando lo que le falte               |
| `evaluacionesPorPeriodo(evaluaciones, periodo)`                    | Filtra las evaluaciones de un periodo                                                   |
| `puntosAsegurados(evaluaciones)` / `puntosEvaluados(evaluaciones)` | Suma los puntos obtenidos / los puntos posibles ya jugados                              |
| `puntosRestantes(plantilla, evaluaciones)`                         | Puntos que todavía se pueden ganar (nunca menos de 0)                                   |
| `techo(asegurados, restantes)`                                     | Hasta dónde se puede llegar: asegurados más restantes                                   |
| `necesarioPara(asegurados, restantes, objetivo)`                   | Puntos que faltan para el objetivo; `0` si ya está, `null` si el techo no alcanza       |
| `alcanza(asegurados, restantes, objetivo)`                         | Si el techo actual llega al objetivo                                                    |
| `notaActual(asegurados, evaluados)`                                | Porcentaje obtenido de lo evaluado; `null` mientras no haya nada evaluado               |
| `notaDeMateria(cursada)`                                           | La nota final si ya se cursó; si no, el porcentaje de lo evaluado; si no, `null`        |
| `semáforo(nota, { piso, aprobar })`                                | `verde` en el piso (80) o más, `amarillo` si ya aprueba (70), `rojo` si no, `sin-datos` |
| `resumenMateria(plantilla, evaluaciones, objetivos)`               | Devuelve asegurados, evaluados, restantes, techo, nota y lo necesario por objetivo      |
| `validarEvaluacion` / `construirEvaluacion`                        | Validan el formulario de evaluación y lo convierten en lo que se guarda                 |
| `validarPlantilla` / `construirPlantilla`                          | Validan que la plantilla sume 100 y la convierten en números                            |

El caso que define la fase: con 20 de 30 en el Periodo 1 quedan 70 puntos, el techo es 90 y hacen falta 70, 60 y 50 para llegar a 90, 80 y 70.

```js
import {
  necesarioPara,
  notaActual,
  plantillaPorDefecto,
  puntosAsegurados,
  puntosEvaluados,
  puntosRestantes,
  techo,
} from './domain/notas.js';

const evaluaciones = [{ periodo: 1, posibles: 30, obtenidos: 20 }];
const asegurados = puntosAsegurados(evaluaciones); // 20
const restantes = puntosRestantes(plantillaPorDefecto(), evaluaciones); // 70

techo(asegurados, restantes); // 90
necesarioPara(asegurados, restantes, 90); // 70
necesarioPara(asegurados, restantes, 80); // 60
necesarioPara(asegurados, restantes, 70); // 50
notaActual(asegurados, puntosEvaluados(evaluaciones)); // 66.66…
```

También exporta `TIPOS_EVALUACION`, `PERIODOS`, `NIVELES_SEMAFORO` y `ETIQUETAS_SEMAFORO` para que la interfaz no repita esos listados.

### `src/domain/examen.js`

El **Modo examen** traduce los puntos que faltan a la nota de una evaluación concreta. `ritmoNecesario(asegurados, restantes, objetivo)` devuelve si el objetivo está `asegurado`, si es `imposible` o qué fracción de lo que queda hay que ganar; `modoExamen(resumen, puntosExamen, objetivo)` la convierte en puntos sobre esa evaluación. Con 20 asegurados y 70 por jugar, un examen de 10 puntos pide 10 para 90, 8.6 para 80 y 7.1 para 70.

### `src/domain/nombresEvaluacion.js`

`sugerirNombre(tipo, evaluaciones)` propone el nombre de la próxima evaluación («Parcial 2», «Asignación 1», «Final»), numerando solo las del mismo tipo.

### `src/domain/promedios.js`

Promedio en base 100 y GPA en base 4.0, ambos ponderados por créditos, por cuatrimestre y acumulados. Las materias de 0 créditos no pesan; las retiradas no cuentan; las reprobadas sí, con 0 puntos de GPA; y las que están **en curso** cuentan con su **nota actual** en cuanto tienen algo evaluado, para que el promedio y el GPA se muevan durante el cuatrimestre. El promedio es `Σ(nota × créditos) ÷ Σ(créditos)` y el GPA, `Σ(puntos de la letra × créditos) ÷ Σ(créditos)`. Un cuatrimestre con materias en curso queda **abierto** y no genera notify hasta que cierra.

| Función                                                      | Qué hace                                                                   |
| ------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `materiasCalificadas(cursadas, materias)`                    | Cruza las cursadas con el pensum y deja las que tienen nota final o actual |
| `promedioBase100(calificadas)` / `gpa(calificadas)`          | Promedio ponderado / GPA ponderado; `null` sin materias                    |
| `puntosGpa(calificadas)` / `sumaNotas(calificadas)`          | Agregados que alimentan el guardián y el simulador                         |
| `agruparPorCuatrimestre(calificadas)`                        | Agrupa por cuatrimestre cursado, en orden                                  |
| `cuatrimestresAbiertos(cursadas)`                            | Cuatrimestres que todavía tienen materias en curso                         |
| `resumenCuatrimestres(cursadas, materias, { umbralNotify })` | Promedio, GPA, `abierto` y `notify` de cada cuatrimestre                   |
| `resumenAcumulado(cursadas, materias)`                       | Créditos, puntos, suma de notas, promedio y GPA de toda la carrera         |
| `esNotify(promedio, umbral)` / `contarNotify(resumenes)`     | Si un cuatrimestre genera notify y cuántos van                             |
| `resumenNotify(resumenes, { maximo })`                       | Contador frente al máximo de 3: cuántos van y si se perdió la beca         |
| `resumenPromedios(cursadas, materias, opciones)`             | Todo junto: por cuatrimestre, acumulado y notificaciones                   |

Con los datos del plan, el historial da 3.58 y 93.5 en el primer cuatrimestre, 4.00 y 98.1 en el segundo, y 3.74 y 95.3 acumulados, sin notify; el segundo cuatrimestre aparece como abierto porque tiene una materia en curso.

### `src/domain/beca.js`

Guardián de la beca: el GPA acumulado debe quedar en el umbral (3.8 por defecto) o por encima.

| Función                                                | Qué hace                                                              |
| ------------------------------------------------------ | --------------------------------------------------------------------- |
| `margenBeca(gpa, umbral)` / `alcanzaBeca(gpa, umbral)` | Cuánto sobra o falta de GPA y si ya alcanza                           |
| `puntosFaltantes({ puntos, creditos }, umbral)`        | Puntos de GPA que faltan con los créditos actuales                    |
| `creditosParaBeca({ puntos, creditos }, opciones)`     | Cálculo inverso: créditos en A para volver al umbral                  |
| `guardianBeca(resumen, opciones)`                      | Todo junto: GPA, margen, si alcanza, puntos faltantes y créditos en A |

El cálculo inverso sale de despejar los créditos en A que hacen falta: `(umbral × créditos − puntos) ÷ (4 − umbral)`. Con 146 puntos entre 39 créditos, hacen falta **11 créditos en A** para volver a 3.80 exacto.

### `src/domain/simulador.js`

Escenarios «¿y si?» sobre el acumulado de `promedios.js`. Son funciones de cálculo: la app usa `simularLetra` en la página de promedios; `promedioNecesario` queda como helper para saber cuánto haría falta del resto, sin pantalla propia.

| Función                                                   | Qué hace                                                               |
| --------------------------------------------------------- | ---------------------------------------------------------------------- |
| `simular(acumulado, hipotesis)`                           | Aplica materias futuras hipotéticas y devuelve el nuevo GPA y promedio |
| `simularLetra(acumulado, creditos, letra)`                | Igual, con la nota representativa de A, B, C o F                       |
| `promedioNecesario(acumulado, creditosFuturos, objetivo)` | Puntos de GPA por crédito que harían falta del resto para el objetivo  |
| `simulador(acumulado, hipotesis, opciones)`               | Todo junto: el resultado y lo que hace falta para el objetivo          |

`promedioNecesario` devuelve `0` si el objetivo ya está de sobra, `null` si no hay créditos futuros o si ni con la nota máxima se llega, y si no, los puntos de GPA por crédito que hacen falta. El simulador se usa en `/promedios`; el **Modo examen** de la pestaña Notas usa `examen.js` para traducir los puntos necesarios a la próxima evaluación.

### `src/domain/proyeccion.js`

La Fase 5, en funciones puras: qué se puede cursar, qué materias pesan más, cómo se encadenan los prerrequisitos, cuándo te gradúas y qué matrícula conviene.

| Función                                                   | Qué hace                                                                                  |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `prereqsCumplidos()` / `correqsCumplidos()`               | Si los prerrequisitos están aprobados y si los correquisitos están aprobados o en curso   |
| `clasificarDisponibilidad(cursadas, materias)`            | Cada materia pendiente como `disponible` o `bloqueada`, con lo que le falta               |
| `grafoDependencias(materias)`                             | Grafo invertido: para cada materia, cuáles la necesitan                                   |
| `calcularImportancia(materias)`                           | Cuántas materias dependen de cada una, directas y transitivas                             |
| `calcularRutaCritica()` / `rutaCritica()`                 | Profundidad de la cadena más larga hasta graduarse y las pendientes ordenadas             |
| `cuatrimestresParaGraduarse()` / `proyeccionGraduacion()` | Cuántos cuatrimestres y años faltan con carga baja (12), media (19), alta (24) y tu ritmo |
| `progreso(cursadas, materias, opciones)`                  | Créditos aprobados y en curso, y horas de pasantía con sus porcentajes                    |
| `puntajePrioridad()` / `asistente()`                      | Prioridad de cada materia y selección con Plan A (recomendado) y Plan B (alternativas)    |
| `datosMapa(cursadas, materias)`                           | Nodos y aristas del mapa de prerrequisitos, con estado y posición sugerida                |

El asistente ordena por importancia, profundidad en la ruta crítica, créditos y dificultad. En modo **avance** prioriza las difíciles; en modo **seguridad**, las que cuidan el promedio. El Plan A respeta la carga elegida y el Plan B guarda el resto como alternativas de matrícula.

### `src/domain/reglas.js`

Validación de las reglas editables desde Perfil. `validarUmbrales(formulario)` comprueba que la nota mínima, el notify y el piso estén entre 0 y 100, que el GPA de la beca esté entre 0 y 4, y que los objetivos cumplan A ≥ B ≥ C; devuelve los errores por campo o los umbrales normalizados. `validarPasantia(valor, total)` acepta horas entre 0 y el total del pensum.

### `src/domain/horario.js`

La Fase 6, en funciones puras: secciones de una materia, choques, semana tipo, calendario de evaluaciones, cuentas regresivas, prioridades, importación de texto y exportación a Google Calendar.

| Función                                                          | Qué hace                                                                          |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `validarSeccion(form)` / `construirSeccion(form, id)`            | Valida y normaliza una sección: profesor, modalidad, aula y bloques de día/hora   |
| `parsearHorarioPegado(texto)`                                    | Lee líneas como «Lunes 08:00-09:30» y devuelve bloques o errores por línea        |
| `seccionElegida(cursada)` / `entradasHorario(cursadas, m)`       | Toma las secciones elegidas y las convierte en clases con el nombre de la materia |
| `detectarChoques(entradas)` / `choquesDe(entrada, entradas)`     | Encuentra solapamientos del mismo día y los choques de una clase concreta         |
| `entradasPorDia(entradas)`                                       | Agrupa las clases en los siete días, ordenadas por hora                           |
| `eventosEvaluaciones(cursadas, materias)`                        | Evaluaciones con fecha, estado pendiente y puntos, ordenadas                      |
| `diasHasta()` / `eventosVencidos()` / `proximoEventoPendiente()` | Cuenta regresiva, entregas vencidas sin resultado y la próxima evaluación         |
| `eventosPrioritarios(eventos, fecha, límite)`                    | Ordena lo pendiente por vencimiento y puntos en juego                             |
| `agruparEventosPorFecha()` / `proximosEventos()`                 | Agrupa por día y limita las próximas entregas                                     |
| `resumenSemana(entradas, eventos, fecha)`                        | Cuenta bloques y evaluaciones entre el lunes y el domingo                         |
| `textoICS(entradas, opciones)`                                   | Genera un ICS con clases semanales y evaluaciones con recordatorio (`VALARM`)     |

Las horas se validan como `HH:MM`, el día va de 1 (lunes) a 7 (domingo) y una sección necesita al menos un bloque. El `.ics` usa recurrencia semanal (`RRULE:FREQ=WEEKLY`) durante 16 semanas por defecto, agrega una entrada por evaluación con fecha y un recordatorio un día antes (`VALARM`); la descarga se hace con `descargarHorario()` y se importa desde Google Calendar.

### `src/storage/expediente.js`

Define cómo es el expediente del estudiante y cómo convertirlo en texto y de vuelta:

| Función                  | Qué hace                                                                    |
| ------------------------ | --------------------------------------------------------------------------- |
| `crearExpedienteVacio()` | Devuelve un expediente nuevo, sin materias, con los umbrales por defecto    |
| `serializar(datos)`      | Valida el expediente y lo convierte en texto JSON (para guardar o exportar) |
| `parsear(texto)`         | Convierte texto JSON en un expediente válido y en la versión actual         |
| `validar(datos)`         | Comprueba la forma mínima del expediente; lanza un error claro si está mal  |
| `migrar(datos)`          | Actualiza datos guardados con una versión anterior del formato              |

El expediente va en la **versión 4**: tiene `version`, `materiasCursadas` (cada cursada puede llevar su `plantilla`, sus `evaluaciones`, sus `secciones` de horario y su `seccionElegida`) y `configuracion` (umbrales `aprobar: 70`, `notify: 88`, `gpaBeca: 3.8`, `pisoMateria: 80`, `objetivos: { a: 90, b: 80, c: 70 }`, `avisarPiso: true`, el `tema` y, cuando se registran, las `pasantiaHorasAcumuladas`). `MIGRACIONES` lleva los datos de la versión 1 a la 2, de la 2 a la 3 y de la 3 a la 4 agregando esos campos sin perder nada (la 3 → 4 convierte las evaluaciones sin resultado en pendientes con `obtenidos: null`), y rechaza archivos de una versión más nueva que la de la app.

### `src/storage/almacen.js`

Lee y escribe el expediente en el navegador (`localStorage`):

```js
import { cargar, guardar } from './storage/almacen.js';

const { datos, error } = cargar(); // nunca lanza; si falla, `error` trae el motivo
guardar(datos); // valida antes de escribir
```

- `cargar()` devuelve un expediente vacío si no hay nada guardado. Si los datos están dañados, antes de empezar de cero guarda una **copia de respaldo** en `cuatrimetro:expediente:respaldo-corrupto`, para no perderlos.
- `guardar()` valida primero, así que unos datos inválidos nunca pisan los buenos.
- Recibe el almacén como parámetro, por eso las pruebas usan uno falso en memoria.

### `src/storage/archivos.js`

Exportar el expediente como archivo JSON y traerlo de vuelta desde un archivo:

```js
import { textoExportacion, descargar, importarExpediente } from './storage/archivos.js';

descargar(textoExportacion(datos)); // descarga cuatrimetro-expediente.json
const importado = await importarExpediente(archivo); // File elegido por el estudiante
```

| Función                              | Qué hace                                                                                      |
| ------------------------------------ | --------------------------------------------------------------------------------------------- |
| `textoExportacion(datos)`            | Valida el expediente y lo convierte en el texto JSON del archivo de exportación               |
| `descargar(texto, navegador)`        | Descarga ese texto como `cuatrimetro-expediente.json` (recibe el navegador, para las pruebas) |
| `descargarHorario(texto, navegador)` | Descarga el calendario como `cuatrimetro-horario.ics` para Google Calendar                    |
| `importarExpediente(archivo)`        | Lee un `File`, lo valida, lo lleva a la versión actual y devuelve el expediente               |

Un archivo dañado, sin versión o de una versión más nueva que la app lanza un error con mensaje claro; la interfaz lo muestra al lado de los botones sin tocar lo guardado.

### `src/state/`

El expediente central: una sola fuente de verdad para toda la app, sobre `useReducer` y `Context`.

| Archivo                  | Qué hace                                                                                                                                                                                                                                                                                   |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `expedienteReducer.js`   | Reducer puro (sin React) con las acciones: marcar, actualizar y quitar materias cursadas; agregar y quitar evaluaciones; agregar, actualizar, quitar y elegir secciones; cambiar la plantilla; ajustar umbrales, horas de pasantía y tema; reemplazar el expediente (importar) y reiniciar |
| `expedienteContext.js`   | El contexto de React y el hook `useExpediente()`                                                                                                                                                                                                                                           |
| `ExpedienteProvider.jsx` | Carga el expediente del almacén al arrancar y lo guarda cada vez que cambia                                                                                                                                                                                                                |

```jsx
import { useExpediente } from './state/expedienteContext.js';

const { datos, dispatch, errorCarga } = useExpediente();
```

El `ExpedienteProvider` envuelve a la app en `main.jsx`. Carga una vez con `cargar()` (deja en `errorCarga` el motivo si lo guardado estaba dañado) y, desde el primer cambio, guarda con `guardar()` en cada actualización del expediente.

### `src/ui/`

La interfaz, con el tema oscuro tipo «cockpit» por defecto: morado profundo de marca y acento cian, con tipografía Inter para el texto y monoespaciada para códigos y contadores. Desde Perfil se puede cambiar a un tema claro; la elección se guarda en el expediente y se aplica antes del primer pintado para evitar el parpadeo. Los estilos son **CSS Modules** por componente, sobre las variables de `styles/tema.css`; `styles/global.css` trae el reinicio y la base.

| Archivo / carpeta                       | Qué hace                                                                                                                                                                                                                                                                                                                                 |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `App.jsx`                               | Elige la página según la ruta, aplica el tema guardado al documento, actualiza el título y vuelve arriba al navegar                                                                                                                                                                                                                      |
| `router/rutas.js`                       | Rutas (`/`, `/promedios`, `/proyeccion`, `/horario`, `/perfil`), enlaces de la barra, normalización y títulos                                                                                                                                                                                                                            |
| `router/useRuta.js`                     | Lee la ruta con `useSyncExternalStore` y la cambia con `pushState`/`replaceState`; escucha `popstate` y el evento interno de navegación                                                                                                                                                                                                  |
| `router/Enlace.jsx`                     | Enlace interno que respeta clic medio, Ctrl, Shift, Alt y `target` externo; en un clic normal navega sin recargar                                                                                                                                                                                                                        |
| `pages/Pensum.jsx`                      | La página principal: lee el expediente, elige y persiste el cuatrimestre activo, pinta solo sus materias y abre el panel de la materia elegida                                                                                                                                                                                           |
| `pages/Promedios.jsx`                   | Página de promedio, GPA, notify, guardián de la beca y simulador, con enlace para editar las reglas                                                                                                                                                                                                                                      |
| `pages/Proyeccion.jsx`                  | Página de disponibilidad, ruta crítica, mapa, graduación y asistente con Plan A y Plan B                                                                                                                                                                                                                                                 |
| `pages/Horario.jsx`                     | Página de secciones candidatas, importación de horario pegado, elección, choques, semana tipo, próximas evaluaciones y exportación `.ics`; incluye el diálogo para crear o editar secciones                                                                                                                                              |
| `pages/Perfil.jsx`                      | Página de reglas de la beca, horas de pasantía, tema claro/oscuro y exportar/importar el expediente                                                                                                                                                                                                                                      |
| `pages/NoEncontrada.jsx`                | Página para rutas desconocidas, con enlace de vuelta al pensum                                                                                                                                                                                                                                                                           |
| `pages/Navegacion.interaccion.test.jsx` | Pruebas de rutas, atrás/adelante, URL directa, página no encontrada, enlaces del encabezado y estado compartido                                                                                                                                                                                                                          |
| `pages/Perfil.interaccion.test.jsx`     | Pruebas de reglas, pasantía, tema y exportar/importar en la página de perfil                                                                                                                                                                                                                                                             |
| `pages/Horario.interaccion.test.jsx`    | Pruebas de exportación desactivada, alta de sección, importación de horario pegado, choques y descarga del calendario                                                                                                                                                                                                                    |
| `components/BarraNavegacion.jsx`        | Navegación principal: marca y enlaces con `aria-current`; arriba en escritorio y fija abajo en móvil                                                                                                                                                                                                                                     |
| `components/Pagina.jsx`                 | Armazón común de las páginas: título, descripción, acciones y contenido                                                                                                                                                                                                                                                                  |
| `components/Encabezado.jsx`             | Encabezado compacto del pensum: carrera y números de créditos, avance, promedio, GPA y notify; cada número enlaza a su página                                                                                                                                                                                                            |
| `components/FranjaCuatrimestres.jsx`    | Franja superior con una chip por cuatrimestre: barra de avance, créditos aprobados y estado; es lo único que se desplaza de lado, con pestañas accesibles y flechas del teclado                                                                                                                                                          |
| `components/idsCuatrimestre.js`         | Identificadores compartidos entre la franja y el panel, para enlazarlos con `aria-controls` y `aria-labelledby`                                                                                                                                                                                                                          |
| `components/Cuatrimestre.jsx`           | Panel del cuatrimestre activo: cabecera con sus créditos y sus materias en cuadrícula, de 1 a 3 columnas según el ancho                                                                                                                                                                                                                  |
| `components/TarjetaMateria.jsx`         | Cada materia: código, créditos, estado, nombre, prerrequisitos y, si ya se cursó, su nota y cuatrimestre; con notas, muestra el semáforo, el techo, lo que necesitas para 90/80/70 y, si corresponde, el aviso del piso. Al pulsarla abre el panel                                                                                       |
| `components/PanelMateria.jsx`           | Ventana `<dialog>` con tres pestañas —**Estado**, **Notas** y **Puntuación**—: marcar la materia, apuntar evaluaciones por periodo con un mini formulario en dos grupos («¿Qué evaluación es?» y «Resultado»), ver el modo examen y editar la plantilla con la suma en vivo; en móvil ocupa toda la pantalla con los botones fijos abajo |
| `components/ResumenPromedios.jsx`       | Contenido de la página de promedios: promedio y GPA por cuatrimestre y acumulados (incluye lo evaluado en las materias en curso), contador de notify, guardián de la beca y simulador «¿y si?»                                                                                                                                           |
| `components/ResumenProyeccion.jsx`      | Contenido de la página de proyección: barras de créditos y pasantía, disponibles y bloqueadas, ruta crítica, mapa, graduación y asistente con Plan A y Plan B                                                                                                                                                                            |
| `components/AccionesExpediente.jsx`     | Botones «Exportar JSON» e «Importar JSON»; el segundo abre el selector de archivos y muestra el error si el archivo no sirve                                                                                                                                                                                                             |
| `hooks/useResumenPromedios.js`          | Calcula y memoriza el resumen de promedios a partir del expediente central, compartido por el pensum y la página de promedios                                                                                                                                                                                                            |
| `styles/tema.css`                       | Las variables del tema oscuro y del tema claro (`data-tema="claro"`)                                                                                                                                                                                                                                                                     |
| `styles/global.css`                     | Reinicio y estilos base                                                                                                                                                                                                                                                                                                                  |

**La navegación no recarga la página.** La barra marca la ruta activa, los enlaces respetan los clics con modificadores y el historial del navegador funciona con atrás y adelante. Al cambiar de página se actualiza `document.title` y se vuelve arriba; el cuatrimestre elegido en el pensum se conserva en `sessionStorage`.

**El tablero es responsive y nunca tiene scroll lateral.** Arriba, la franja con las 7 chips es lo único que se desplaza de lado (con `overflow-x: auto` y scroll-snap); debajo, el panel muestra un cuatrimestre a la vez en una cuadrícula que va de 1 a 3 columnas según el ancho (`repeat(auto-fill, minmax(...))`). Al abrir, se elige el cuatrimestre guardado, el que tiene materias en curso o el primero pendiente, en ese orden. Las chips resumen el avance de la carrera con una barra, los créditos aprobados y el estado, sin abrir nada.

Para marcar una materia se pulsa su nombre en el panel; el panel valida con `validarCursada()` y, al guardar, despacha `MARCAR_MATERIA` (o `QUITAR_MATERIA`) y el `ExpedienteProvider` persiste el expediente. Exportar descarga el expediente completo como JSON; importar pide confirmación antes de reemplazar lo guardado con el archivo elegido (acción `REEMPLAZAR_EXPEDIENTE`). Ambas acciones viven ahora en `/perfil`.

Con la materia ya registrada, el panel abre las pestañas **Notas** y **Puntuación**. En Notas se elige el periodo (1 a 3); el botón «Agregar evaluación» abre un mini formulario en dos grupos, «¿Qué evaluación es?» (tipo, nombre y fecha opcional) y «Resultado» (puntos posibles y obtenidos), y cada evaluación se guarda al instante con `AGREGAR_EVALUACION` o se quita con `QUITAR_EVALUACION`. Arriba se ven los puntos asegurados, los que quedan y el techo; la nota actual y su semáforo; el aviso cuando la nota baja del piso personal de 80; lo que hace falta para 90, 80 y 70 (o «no alcanza» si el techo ya no llega); y el **Modo examen**, que dice cuántos puntos sacar en la próxima evaluación. En Puntuación se edita la plantilla con la suma en vivo y se guarda con `ACTUALIZAR_PLANTILLA`. La pestaña **Estado** guarda la cursada con su botón Guardar y permite quitarla del expediente.

**Promedios y beca (Fase 4).** La página `/promedios` resume el promedio y el GPA de cada cuatrimestre cursado y el acumulado, los notify (0 de 3) y el margen de la beca. El promedio y el GPA son en vivo: incluyen la nota actual de las materias en curso, y el cuatrimestre abierto se marca como tal sin generar notify. La página muestra el detalle por cuatrimestre, el guardián con los créditos en A que faltan y el simulador «¿y si?», donde se añaden materias hipotéticas con su letra para ver cómo quedarían el GPA y la beca.

**Proyección y selección (Fase 5).** La página `/proyeccion` muestra el avance en créditos y en horas de pasantía; las horas se registran en `/perfil`. Tiene cinco vistas: **Disponibles**, con las materias que ya se pueden cursar y las bloqueadas con lo que les falta; **Ruta crítica**, con las materias que más alargan la carrera y cuántas dependen de cada una; **Mapa**, un grafo de prerrequisitos por cuatrimestre; **Graduación**, la proyección con carga baja, media, alta y tu ritmo real; y **Asistente**, que propone un Plan A que respeta la carga elegida y un Plan B con las alternativas de matrícula.

**Perfil y expediente.** La página `/perfil` reúne las reglas editables (nota mínima, notify, GPA de la beca, piso personal y objetivos A ≥ B ≥ C), las horas de pasantía, el tema de la app y los botones de exportar/importar. Los cambios se guardan en el expediente central y se reflejan de inmediato en el pensum, los promedios y la proyección.

**Horario y calendario (Fase 6).** La página `/horario` lista las materias en curso y permite agregar varias secciones candidatas con profesor, modalidad, aula y bloques de día/hora. Cada sección puede elegirse con un clic; las que chocan con otra materia se avisan arriba y en la propia sección. La **Semana tipo** agrupa las clases elegidas de lunes a domingo, y **Entregas y parciales** muestra las evaluaciones con fecha ordenadas y el resumen de la semana. El botón **Exportar a Google Calendar** descarga `cuatrimetro-horario.ics`, con una clase semanal recurrente por bloque y recordatorios para las evaluaciones, para importarlo desde Google Calendar. Además, si una materia en curso no tiene ninguna evaluación registrada, la página avisa con un enlace al pensum para registrar sus notas. La **Fase 6.1** suma evaluaciones pendientes sin resultado, la cuenta regresiva de la próxima entrega, prioridades, alertas de vencidas y el registro del resultado después desde el panel de la materia.

**Importación de horario (Fase 8).** En `/horario` se puede pegar el horario en texto plano, una línea por bloque (`Lunes 08:00-09:30`), elegir la materia y crear una sección presencial con esos bloques. El parser acepta mayúsculas, tildes, abreviaturas de días, guiones, `a` y `hasta`, y explica qué línea no pudo leer.

**Historial y logros (Fase 7).** La página `/historial` muestra el promedio y el GPA acumulados, la racha actual y los créditos aprobados. La gráfica compara cada cuatrimestre con el acumulado y permite alternar entre promedio y GPA. Los **hitos** se calculan con los créditos aprobados: 25 %, 50 %, 75 % y 100 % de los 150 créditos. Las **rachas** cuentan cuatrimestres cerrados con promedio igual o superior al umbral de notify; el cuatrimestre en curso no rompe ni suma. Los **logros** se derivan del historial (primer aprobado, primer cuatrimestre, hitos, cuatrimestre perfecto, nota perfecta, beca intacta y rachas de 3 y 5) y se recalculan si cambian las notas.

## Publicación y PWA

- **Vercel:** el proyecto se publica como sitio estático con `npm run build`. `vercel.json` reescribe todas las rutas a `/index.html` para que el router propio funcione también al abrir una URL directa.
- **Instalable y offline:** `public/manifest.webmanifest` define nombre, colores e icono; `public/sw.js` guarda el armazón de la app y los recursos visitados. El service worker solo se registra en producción y, sin conexión, la navegación cae al `index.html` cacheado.
- **Límite honesto:** la app no promete notificaciones con la app cerrada. Los recordatorios viven en el `.ics` que se importa en Google Calendar, y la cuenta regresiva se ve al abrir Cuatrímetro.
- **Datos:** todo se queda en `localStorage`; no hay cuentas ni servidor. Exporta el JSON para respaldar o mover el expediente.

## Pruebas

`npm test` ejecuta **358 pruebas** en 25 archivos:

| Archivo                                  | Pruebas | Qué comprueba                                                                                                                                                                                                                                                                                                                                                                  |
| ---------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `escala.test.js`                         | 6       | Letras en los bordes confirmados (90, 81, 79, 70, 69) y rechazo de notas fuera de rango                                                                                                                                                                                                                                                                                        |
| `pensum.test.js`                         | 15      | 48 materias con códigos únicos, 150 créditos y los créditos de cada cuatrimestre (24, 23, 24, 19, 24, 18 y 18); prerrequisitos y correquisitos válidos; materias de 0 créditos; electivas; Proyecto Final; y los helpers que agrupan, indexan, resuelven estados y resumen créditos de la carrera y de un cuatrimestre                                                         |
| `cursada.test.js`                        | 14      | Validación del formulario de marcado (estado, nota según el estado y el umbral, cuatrimestre `AAAA-N`, dificultad 1–5), construcción de la cursada guardada, valores iniciales del formulario y las etiquetas de cuatrimestre                                                                                                                                                  |
| `notas.test.js`                          | 36      | Plantilla 30/30/40 y su validación; puntos asegurados, evaluados, restantes y techo; evaluaciones pendientes; lo necesario para 90/80/70 (y `null` cuando no alcanza); nota actual y `notaDeMateria`; semáforo en sus cuatro niveles; validación y construcción de evaluaciones; resumen completo de la materia                                                                |
| `examen.test.js`                         | 8       | Ritmo necesario para cada objetivo, objetivos asegurados e imposibles, puntos en un examen de 10, y validación del tamaño del examen                                                                                                                                                                                                                                           |
| `nombresEvaluacion.test.js`              | 4       | Nombres sugeridos por tipo, numeración de parciales y prácticas, final y proyecto, y tipos inválidos                                                                                                                                                                                                                                                                           |
| `promedios.test.js`                      | 32      | Materias calificadas (0 créditos y retiradas no cuentan; reprobadas sí; en curso con evaluaciones entran con su nota actual); promedio y GPA ponderados; agregados de puntos y notas; grupo por cuatrimestre; cuatrimestres abiertos; umbral y contador de notify, sin notify mientras el cuatrimestre sigue abierto; y los totales del plan (3.58/93.5, 4.00/98.1, 3.74/95.3) |
| `beca.test.js`                           | 16      | Margen del GPA frente al umbral, si alcanza, puntos que faltan y el cálculo inverso (11 créditos en A para volver a 3.8), con umbrales y notas propias y los casos sin datos                                                                                                                                                                                                   |
| `simulador.test.js`                      | 13      | Escenarios «¿y si?» con materias hipotéticas (subir a 3.8 con 11 créditos en A), cambio de promedio y GPA, y el promedio necesario del resto con sus casos imposibles                                                                                                                                                                                                          |
| `proyeccion.test.js`                     | 36      | Prerrequisitos y correquisitos; disponibilidad de las materias; grafo de dependencias, importancia y ruta crítica; proyección de graduación con carga baja, media, alta y ritmo real; barra de progreso con créditos y pasantía; puntaje de prioridad, asistente y Plan B de matrícula; nodos y aristas del mapa                                                               |
| `reglas.test.js`                         | 9       | Rangos de nota, notify, GPA y piso; objetivos A ≥ B ≥ C; normalización de textos y coma decimal; y horas de pasantía dentro del total                                                                                                                                                                                                                                          |
| `expediente.test.js`                     | 18      | Expediente vacío, ida y vuelta del JSON, rechazo de JSON inválido o sin versión o de versión futura, migraciones de la versión 1 a la 4 con evaluaciones pendientes, plantilla, secciones, objetivos y aviso del piso, y validación de esas formas                                                                                                                             |
| `almacen.test.js`                        | 5       | Cargar vacío, datos dañados con respaldo, fallo del almacenamiento, ida y vuelta y rechazo de datos inválidos                                                                                                                                                                                                                                                                  |
| `archivos.test.js`                       | 8       | Texto de exportación válido e inválido, descarga JSON e ICS con el nombre y el tipo correctos, importación de un archivo bueno y rechazo de JSON dañado, de versión futura y con forma rara                                                                                                                                                                                    |
| `expedienteReducer.test.js`              | 21      | Marcar, actualizar y quitar materias; agregar, registrar y quitar evaluaciones; agregar, actualizar, quitar y elegir secciones; cambiar la plantilla; umbrales, horas de pasantía y tema; reemplazar y reiniciar; inmutabilidad del estado anterior                                                                                                                            |
| `horario.test.js`                        | 26      | Etiquetas y formularios de sección, validación de horarios, importación de horario pegado, construcción, sección elegida, entradas, choques, semana, eventos de evaluación pendientes, cuentas regresivas, prioridades, resumen semanal, notas sin registrar y generación, escape y plegado del calendario ICS                                                                 |
| `historial.test.js`                      | 8       | Historial por cuatrimestre con promedios acumulados, umbral de notify, hitos con créditos objetivo y periodo alcanzado, rachas actuales y máximas, logros y resumen con expediente vacío                                                                                                                                                                                       |
| `router.test.jsx`                        | 6       | Normalización de rutas, títulos, lectura de la ruta actual, navegación con `Enlace`, atrás/adelante y `replaceState`                                                                                                                                                                                                                                                           |
| `Navegacion.interaccion.test.jsx`        | 8       | Pensum inicial y enlace activo, navegación entre páginas, atrás/adelante, URL directa del historial, página no encontrada, números del encabezado y estado compartido                                                                                                                                                                                                          |
| `Pensum.interaccion.test.jsx`            | 20      | Franja de cuatrimestres (selección inicial y con teclado), panel de materia, validación, guardado, persistencia y quitado; pestañas Estado, Notas y Puntuación; evaluaciones, pendientes, plantilla, semáforo, techo, objetivos, aviso del piso y modo examen                                                                                                                  |
| `Perfil.interaccion.test.jsx`            | 11      | Reglas actuales, guardado y persistencia, errores sin guardar, descarte; horas de pasantía válidas e inválidas; cambio de tema; exportar, importar, archivo dañado y cancelación                                                                                                                                                                                               |
| `Horario.interaccion.test.jsx`           | 9       | Exportación desactivada sin clases, alta de una sección desde el diálogo, importación de horario pegado, errores de importación, aviso de choques entre materias, aviso de materias sin notas, descarte del aviso con notas y descarga del calendario                                                                                                                          |
| `Historial.interaccion.test.jsx`         | 4       | Resumen, gráfica, hitos, racha y logros; racha calculada solo con cuatrimestres cerrados; cambio de promedio a GPA y estado vacío                                                                                                                                                                                                                                              |
| `ResumenPromedios.interaccion.test.jsx`  | 13      | Promedios y beca: cabecera con promedio, GPA, notify y margen; detalle por cuatrimestre y acumulado; GPA en vivo con materias en curso; umbral de notify configurable y sin notify en cuatrimestres abiertos; guardián con margen y créditos en A; simulador con hipótesis, proyección, quitado y limpieza                                                                     |
| `ResumenProyeccion.interaccion.test.jsx` | 12      | Proyección: barras de créditos y pasantía, disponibles y bloqueadas según los prerrequisitos, ruta crítica, mapa con leyenda, tabla de graduación con tu ritmo, y asistente con Plan A y Plan B al cambiar carga y prioridad                                                                                                                                                   |

## Reglas de negocio (valores por defecto, editables)

- Cada materia vale 100 puntos, repartidos en parciales, final y otros (30/30/40 por defecto, editable por materia).
- Objetivos de nota: **90 (A), 80 (B) y 70 (C)**; la app muestra cuánto falta de los puntos restantes para cada uno.
- Nota mínima para aprobar: **70**.
- GPA en base 4.0 acumulado de **3.8** o más para mantener la beca; el guardián muestra el margen y cuántos créditos en A faltan (cálculo inverso).
- Se genera un **notify** si el promedio de un cuatrimestre **cerrado** queda por debajo de **88**; con **3** notify se pierde la beca. Un cuatrimestre con materias en curso no genera notify.
- El **promedio y el GPA se calculan en vivo**: incluyen la nota actual de las materias en curso en cuanto tienen algo evaluado.
- **Hitos de carrera:** 25 %, 50 %, 75 % y 100 % de los 150 créditos, contando solo materias aprobadas; los créditos objetivo se redondean hacia arriba.
- **Rachas:** cuatrimestres cerrados consecutivos con promedio igual o superior al umbral de notify (88 por defecto). El cuatrimestre en curso no rompe ni suma la racha.
- **Logros:** se derivan del historial y de los hitos; si cambias una nota, se recalculan.
- El **simulador «¿y si?»** proyecta GPA y promedio con materias futuras en `/promedios`; el **Modo examen** del panel de materia traduce los puntos necesarios a la próxima evaluación.
- **Cargas de referencia** para la proyección: baja **12**, media **19** y alta **24** créditos por cuatrimestre; tu ritmo sale de los créditos aprobados entre los cuatrimestres cursados.
- **Pasantía:** 400 horas. Se registran a mano en `/perfil` y la barra de progreso las cruza con los créditos.
- **Asistente de selección:** el Plan A respeta la carga elegida; el Plan B guarda el resto como alternativas si no hay cupo.
- Todas estas reglas se editan en `/perfil`; el cuatrimestre activo se conserva al navegar gracias a `sessionStorage`.

## Flujo de trabajo con Git

- `main` siempre estable.
- Una rama por tarea, por ejemplo `fase-2/almacenamiento`.
- Cada rama termina en un pull request hacia `main`, aunque se trabaje solo.
- Commits con Conventional Commits: `feat`, `fix`, `test`, `docs`, `refactor`, `chore`. Ejemplo: `feat(storage): agrega expediente versionado`.
- Una etiqueta al cerrar cada fase: `v0.2.0` para la Fase 2, `v0.3.0` para la Fase 3, `v0.4.0` para la Fase 4, `v0.5.0` para la Fase 5, `v0.6.0` para la Fase 6, `v0.7.0` para la Fase 7, y así hasta `v1.0.0`.

## Privacidad

Los datos personales reales (notas, promedios, matrícula) no se suben al repositorio. Viven solo en el navegador y en copias exportadas. La carpeta `documentacion/` está en el `.gitignore`: los documentos del proyecto se guardan en local.
