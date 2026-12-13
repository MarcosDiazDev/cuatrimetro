# Cuatrímetro

[![Pruebas](https://github.com/MarcosDiazDev/cuatrimetro/actions/workflows/pruebas.yml/badge.svg)](https://github.com/MarcosDiazDev/cuatrimetro/actions/workflows/pruebas.yml)

Tracker universitario para la carrera de **Tecnólogo en Desarrollo de Software** del ITLA. Responde tres preguntas: **dónde estoy parado, qué me falta y qué me juego**.

**[Ver demo](https://cuatrimetro.vercel.app/)**

<!-- Capturas: guárdalas en docs/capturas/ y quita este comentario.
![Pensum](docs/capturas/pensum.png)
![Promedios y beca](docs/capturas/promedios.png)
-->

## Qué hace

- **Notas por periodo:** calcula cuántos puntos faltan para sacar A, B o C.
- **Promedios y beca:** promedio, GPA, alertas de beca y simulador «¿y si?».
- **Proyección:** prerrequisitos, ruta crítica, fecha estimada de graduación y selección de materias.
- **Horario:** detecta choques y exporta las clases a Google Calendar (`.ics`).
- **Historial:** evolución por cuatrimestre, hitos, rachas y logros.
- **App instalable:** funciona sin conexión y tiene tema claro y oscuro.

## Tecnologías

React 19, Vite, JavaScript, CSS Modules, Vitest, Testing Library, ESLint y Prettier.

## Calidad y pruebas

- **360 pruebas** en 25 archivos: cálculos, almacenamiento e interacción con la interfaz.
- La lógica de negocio vive en funciones puras (`src/domain/`), separada de la interfaz.
- GitHub Actions revisa el código, ejecuta las pruebas y compila en cada push.

## Cómo ejecutarlo

Necesitas Node 24 y Git.

```bash
git clone https://github.com/MarcosDiazDev/cuatrimetro.git
cd cuatrimetro
npm install
npm run dev
```

La app abre en `http://localhost:5173`. Para las pruebas usa `npm test`.

## Privacidad

Los datos que registras se guardan en tu navegador (`localStorage`). Puedes exportarlos e importarlos como JSON.

## Estado

La versión 1 está pensada para uso personal. Pendiente: guardado en la nube y soporte para varias carreras.

Más información en la [documentación detallada](docs/detalle.md).
