# Bilbao Agenda

Agenda cultural de Bilbao construida a partir de los datos abiertos del Ayuntamiento.

> **Estado:** fase 2 completada. La web ya muestra la agenda con un shell editorial, navegación por periodos y tarjetas de evento. Faltan los filtros y la ficha de detalle.

## Objetivo

Convertir la Agenda Municipal de Bilbao en una experiencia editorial clara, atractiva y cómoda en móvil, tablet y escritorio. El foco está en descubrir qué ocurre hoy, qué planes hay esta semana y qué opciones encajan por tipo, distrito o presupuesto.

## Documentación

- [`specs.md`](specs.md) — especificación funcional, visual y técnica del producto.
- [`agents.md`](agents.md) — misión, flujo de trabajo y reglas para el agente de desarrollo.

## Fuente de datos

- Catálogo: [Agenda Municipal de Bilbao — Open Data](https://www.bilbao.eus/opendata/es/catalogo/dato-agenda-cultural)
- Formato utilizado: JSON, actualización diaria.
- Licencia de los datos: [Creative Commons Reconocimiento 3.0 España](https://creativecommons.org/licenses/by/3.0/es/).
- Titularidad: Ayuntamiento de Bilbao.

`EventosInfoBilbao.json` es una copia de referencia del feed original y no debe modificarse.

## Estructura actual

```text
.
├── index.html               # Shell de la aplicación
├── EventosInfoBilbao.json   # Copia de referencia del feed
├── agents.md                # Encargo para el agente
├── specs.md                 # Especificación del producto
├── package.json             # Scripts de datos, pruebas y servidor local
├── assets/
│   ├── css/styles.css       # Sistema visual y responsive
│   ├── js/                  # Datos, fechas, filtros, render y arranque
│   └── favicon.svg
├── data/
│   └── agenda.json          # Feed normalizado que consume la web
├── scripts/
│   ├── normalize.mjs        # Funciones puras de normalización
│   ├── normalize.test.mjs   # Pruebas de la capa de datos
│   ├── frontend.test.mjs    # Pruebas de periodos, fechas y render
│   └── update-data.mjs      # Descarga, valida y genera data/agenda.json
└── README.md
```

La estructura objetivo completa se detalla en [`specs.md`](specs.md).

## Capa de datos

El script descarga el feed oficial, limpia el JSON no estricto, decodifica entidades HTML, normaliza fechas y horas, clasifica actividades de larga duración y valida el resultado antes de escribir.

```bash
# Requiere Node.js 20+
npm run data:update        # Descarga el feed oficial
npm run data:update:local  # Usa EventosInfoBilbao.json como entrada
npm test                   # Ejecuta las pruebas de normalización
```

Salida:

- `data/agenda.json` — datos normalizados que consumirá la web.
- `data/source/agenda-YYYY-MM-DD.json` — copia del feed descargado (ignorada por Git).

Si la descarga o la validación fallan, el script termina con error y **no sobrescribe** el `data/agenda.json` anterior.

## Interfaz web

La web es estática y no necesita build. Incluye:

- Hero editorial con la fecha actual y el resumen de planes de hoy.
- Navegación por periodos: Hoy, Esta semana, Próximos y En curso.
- Tarjetas agrupadas por día, con tipo, hora, lugar, distrito, precio y rango de fechas.
- Separación de actividades de larga duración en la pestaña "En curso".
- Estados de carga, error y lista vacía.
- Diseño responsive y atribución a la fuente oficial.

Pendiente para las siguientes fases: filtros por tipo/distrito/precio, ficha de detalle y enlace compartible por evento.

## Próximos pasos

1. ~~Crear el script de normalización y generar `data/agenda.json`.~~ ✅
2. ~~Construir el shell visual y el listado de eventos.~~ ✅
3. Implementar filtros por tipo, distrito y precio.
4. Implementar la ficha de detalle y el enlace compartible por evento.
5. Revisar rendimiento y pulir la experiencia.

## Desarrollo local

```bash
npm run serve
# Abre http://localhost:8000
```

También puedes usar `python3 -m http.server 8000`. La web necesita servirse por HTTP para que el navegador pueda cargar `data/agenda.json`.

## Atribución

Datos publicados por el Ayuntamiento de Bilbao bajo licencia CC BY 3.0 ES. Esta web es un proyecto independiente y no está afiliada al Ayuntamiento.
