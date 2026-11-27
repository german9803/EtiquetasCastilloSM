# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Qué es

App web (en español) para imprimir etiquetas de producto de "El Castillo del Cerdo PC San Martín SAS" en un rollo de etiquetas térmicas. Frontend vanilla (HTML/CSS/JS sin build, sin dependencias, sin tests ni linter) más un servidor Python con solo biblioteca estándar. Todo el texto de UI y los identificadores están en español.

## Ejecutar

```
python3 server.py        # sirve en http://localhost:8080 (0.0.0.0, accesible desde la red local)
```

`Iniciar Etiquetas.command` (Mac) y `Iniciar Etiquetas.bat` (Windows) solo lanzan `server.py`. No abrir `index.html` con `file://`: la API `/api/productos` no existiría y la app caería a datos locales.

## Arquitectura

- `server.py`: `ThreadingHTTPServer` que sirve los archivos estáticos desde la raíz del repo y expone `GET/POST /api/productos`. POST reemplaza la lista completa (no hay endpoints por producto). Escritura atómica (archivo `.tmp` + `replace`) con un lock.
- `data/productos.json`: catálogo compartido entre todos los equipos de la red (`[{codigo, nombre}]`). Se crea la primera vez a partir de `js/productos_data.js`.
- `js/productos_data.js`: define `PRODUCTOS_INICIALES` como un array JS. `server.py` lo parsea con una regex (`= [ ... ];`), así que debe mantener ese formato y ser JSON válido dentro del array. Es solo semilla/fallback; la fuente de verdad en ejecución es `data/productos.json`.
- `js/app.js` (único script de la app):
  - Persistencia en capas: `cargarProductos` intenta el servidor, y si falla usa `localStorage` (`etiquetas_productos`) y luego `PRODUCTOS_INICIALES`. `guardarProductos` escribe en `localStorage` y hace POST al servidor.
  - Sondeo cada 20 s para ver cambios de otros equipos (se omite mientras se edita un producto).
  - `etiquetas_datos_diarios` en `localStorage` guarda los datos del formulario y se reinicia al cambiar el día (la fecha de empaque se autocompleta con hoy).
  - Las etiquetas se generan como strings HTML (`htmlEtiqueta` / `htmlHoja`), que se inyectan tanto en `#printArea` (lo que se imprime) como en `#preview-scaled` (vista previa).
- `css/style.css`: los estilos de impresión son críticos. `@page` es 100mm x 52mm y cada "hoja" contiene 2 etiquetas de 49mm x 50mm con 2mm de separación (medidas físicas del rollo). Cambiar dimensiones de `.hoja`/`.etiqueta` o `@page` afecta la alineación en la impresora. Los elementos con clase `no-print` se ocultan al imprimir.
