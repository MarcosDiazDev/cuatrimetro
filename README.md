# Cuatrímetro

Tracker universitario para estudiantes del ITLA, hecho para la carrera de **Tecnólogo en Desarrollo de Software**. Responde en cualquier momento a tres preguntas: **dónde estoy parado, qué me falta y qué me juego**. Cubre las notas por periodo, los promedios, las reglas de la beca, los prerrequisitos, el horario y la proyección de graduación.

> **Estado:** en desarrollo. La versión 1 es de uso personal. Hoy están terminadas la base de datos, el cálculo, el estado central y la pantalla del pensum sobre el tema oscuro (pensum, escala de notas, guardado local, expediente en memoria y el tablero de cuatrimestres); el marcado de lo cursado llega en la tarea siguiente.

## Estado del proyecto

| Fase | Contenido                                          | Estado                                             |
| ---- | -------------------------------------------------- | -------------------------------------------------- |
| 1    | Planeación                                         | Hecha (los documentos viven fuera del repositorio) |
| 2    | Cimientos                                          | En curso                                           |
| 3    | Notas por periodo y «trabajas por X»               | Pendiente                                          |
| 4    | Promedios, GPA y guardián de la beca               | Pendiente                                          |
| 5    | Proyección, prerrequisitos y selección de materias | Pendiente                                          |
| 6    | Horario y calendario                               | Pendiente                                          |
| 7    | Historial, hitos y rachas                          | Pendiente                                          |
| 8    | Extras: PWA, escaneo del horario, nube             | Pendiente                                          |

**Fase 2, tarea por tarea:**

- [x] 1. Entorno listo (Node y Git)
- [x] 2. Repositorio y proyecto con Vite y React
- [x] 3. Calidad del código: ESLint, Prettier y Vitest
- [x] 4. Pensum como datos, con pruebas de validación
- [x] 5. Guardado local versionado
- [x] 6. Estado de la app (el lugar central del expediente)
- [x] 7. Pantalla del pensum, con la base visual del tema oscuro (falta por commitear y pushear, solo se modifico en local, aun no esta en git)
- [ ] 8. Marcar lo cursado, con exportar e importar desde la interfaz

## Tecnologías

| Para qué      | Qué se usa                                                             |
| ------------- | ---------------------------------------------------------------------- |
| Interfaz      | React + Vite (JavaScript)                                              |
| Estado        | Hooks, Context y useReducer                                            |
| Estilos       | CSS Modules sobre variables CSS (tema oscuro primero, claro después)   |
| Pruebas       | Vitest                                                                 |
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
│  │  └─ pensum.test.js     valida pensum.json y prueba esos helpers
│  ├─ storage/              guardado, lectura, exportar e importar
│  │  ├─ expediente.js      forma del expediente, versiones y validación
│  │  ├─ expediente.test.js
│  │  ├─ almacen.js         lectura y escritura en localStorage
│  │  └─ almacen.test.js
│  ├─ state/                el expediente central de la app
│  │  ├─ expedienteReducer.js       acciones puras sobre el expediente
│  │  ├─ expedienteReducer.test.js
│  │  ├─ expedienteContext.js       contexto de React y hook useExpediente
│  │  └─ ExpedienteProvider.jsx     carga y guarda el expediente
│  ├─ ui/                   la interfaz
│  │  ├─ components/        Encabezado, Cuatrimestre y TarjetaMateria
│  │  ├─ pages/             Pensum.jsx, la pantalla principal
│  │  └─ styles/            tema.css (variables) y global.css (base)
│  ├─ App.jsx               componente raíz que monta la pantalla del pensum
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

Los estados posibles son `pendiente`, `cursada`, `aprobada`, `en curso`, `reprobada` y `retirada`; el semáforo del tema se reserva solo para ellos.

### `src/storage/expediente.js`

Define cómo es el expediente del estudiante y cómo convertirlo en texto y de vuelta:

| Función                  | Qué hace                                                                    |
| ------------------------ | --------------------------------------------------------------------------- |
| `crearExpedienteVacio()` | Devuelve un expediente nuevo, sin materias, con los umbrales por defecto    |
| `serializar(datos)`      | Valida el expediente y lo convierte en texto JSON (para guardar o exportar) |
| `parsear(texto)`         | Convierte texto JSON en un expediente válido y en la versión actual         |
| `validar(datos)`         | Comprueba la forma mínima del expediente; lanza un error claro si está mal  |
| `migrar(datos)`          | Actualiza datos guardados con una versión anterior del formato              |

El expediente tiene `version`, `materiasCursadas` y `configuracion` (con los umbrales `aprobar: 70`, `notify: 88`, `gpaBeca: 3.8`, `pisoMateria: 80` y el `tema`). Si algún día cambia el formato, `MIGRACIONES` lleva los datos viejos a la versión nueva sin perderlos, y rechaza archivos de una versión más nueva que la de la app.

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

### `src/state/`

El expediente central: una sola fuente de verdad para toda la app, sobre `useReducer` y `Context`.

| Archivo                  | Qué hace                                                                                                                                                           |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `expedienteReducer.js`   | Reducer puro (sin React) con las acciones: marcar, actualizar y quitar materias cursadas; ajustar umbrales y tema; reemplazar el expediente (importar) y reiniciar |
| `expedienteContext.js`   | El contexto de React y el hook `useExpediente()`                                                                                                                   |
| `ExpedienteProvider.jsx` | Carga el expediente del almacén al arrancar y lo guarda cada vez que cambia                                                                                        |

```jsx
import { useExpediente } from './state/expedienteContext.js';

const { datos, dispatch, errorCarga } = useExpediente();
```

El `ExpedienteProvider` envuelve a la app en `main.jsx`. Carga una vez con `cargar()` (deja en `errorCarga` el motivo si lo guardado estaba dañado) y, desde el primer cambio, guarda con `guardar()` en cada actualización del expediente.

### `src/ui/`

La interfaz, con el tema oscuro tipo «cockpit»: morado profundo de marca y acento cian, con tipografía Inter para el texto y monoespaciada para códigos y contadores. Los estilos son **CSS Modules** por componente, sobre las variables de `styles/tema.css`; `styles/global.css` trae el reinicio y la base.

| Archivo / carpeta               | Qué hace                                                             |
| ------------------------------- | -------------------------------------------------------------------- |
| `pages/Pensum.jsx`              | La pantalla principal: lee el expediente y pinta los 7 cuatrimestres |
| `components/Encabezado.jsx`     | Barra con el título, la carrera y los números grandes del avance     |
| `components/Cuatrimestre.jsx`   | Columna de un cuatrimestre, con su total de créditos y sus materias  |
| `components/TarjetaMateria.jsx` | Cada materia: código, créditos, estado, nombre y prerrequisitos      |
| `styles/tema.css`               | Las variables del tema oscuro                                        |
| `styles/global.css`             | Reinicio y estilos base                                              |

Hoy la pantalla solo muestra el pensum; el marcado de lo cursado (y exportar/importar) llega en la tarea 8.

## Pruebas

`npm test` ejecuta **44 pruebas**:

| Archivo                     | Pruebas | Qué comprueba                                                                                                                                                                                                                                                                       |
| --------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `escala.test.js`            | 6       | Letras en los bordes confirmados (90, 81, 79, 70, 69) y rechazo de notas fuera de rango                                                                                                                                                                                             |
| `pensum.test.js`            | 14      | 48 materias con códigos únicos, 150 créditos y los créditos de cada cuatrimestre (24, 23, 24, 19, 24, 18 y 18); prerrequisitos y correquisitos válidos; materias de 0 créditos; electivas; Proyecto Final; y los helpers que agrupan, indexan, resuelven estados y resumen créditos |
| `expediente.test.js`        | 9       | Expediente vacío, ida y vuelta del JSON, rechazo de JSON inválido o sin versión o de versión futura, y migraciones                                                                                                                                                                  |
| `almacen.test.js`           | 5       | Cargar vacío, datos dañados con respaldo, fallo del almacenamiento, ida y vuelta y rechazo de datos inválidos                                                                                                                                                                       |
| `expedienteReducer.test.js` | 10      | Marcar, actualizar y quitar materias; umbrales y tema; reemplazar y reiniciar; inmutabilidad del estado anterior                                                                                                                                                                    |

## Reglas de negocio (valores por defecto, editables)

- Cada materia vale 100 puntos, con plantilla 30/30/40 por periodo (editable por materia).
- Nota mínima para aprobar: **70**.
- GPA en base 4.0 acumulado de **3.8** o más para mantener la beca.
- Se genera un **notify** si el promedio de un cuatrimestre queda por debajo de **88**; con 3 notify se pierde la beca.
- **Piso personal** de 80 por materia: una medida propia, no una regla oficial.

## Flujo de trabajo con Git

- `main` siempre estable.
- Una rama por tarea, por ejemplo `fase-2/almacenamiento`.
- Cada rama termina en un pull request hacia `main`, aunque se trabaje solo.
- Commits con Conventional Commits: `feat`, `fix`, `test`, `docs`, `refactor`, `chore`. Ejemplo: `feat(storage): agrega expediente versionado`.
- Una etiqueta al cerrar cada fase: `v0.2.0` para la Fase 2, `v0.3.0` para la Fase 3, y así hasta `v1.0.0`.

## Privacidad

Los datos personales reales (notas, promedios, matrícula) no se suben al repositorio. Viven solo en el navegador y en copias exportadas. La carpeta `documentacion/` está en el `.gitignore`: los documentos del proyecto se guardan en local.
