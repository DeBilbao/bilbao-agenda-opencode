# Bilbao Agenda

Agenda cultural de Bilbao construida a partir de los datos abiertos del Ayuntamiento.

> **Estado:** fase 1 completada. La capa de datos ya descarga, normaliza y valida el feed oficial. La interfaz web todavía no está implementada.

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
├── EventosInfoBilbao.json   # Copia de referencia del feed
├── agents.md                # Encargo para el agente
├── specs.md                 # Especificación del producto
├── package.json             # Scripts de datos y pruebas
├── data/
│   └── agenda.json          # Feed normalizado que consumirá la web
├── scripts/
│   ├── normalize.mjs        # Funciones puras de normalización
│   ├── normalize.test.mjs   # Pruebas con Node Test Runner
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

## Próximos pasos

1. ~~Crear el script de normalización y generar `data/agenda.json`.~~ ✅
2. Construir el shell visual y el listado de eventos.
3. Implementar pestañas, filtros y ficha de detalle.
4. Revisar responsive, accesibilidad y rendimiento.

## Desarrollo local (previsto)

```bash
npm run serve
# o
python3 -m http.server 8000
```

## Atribución

Datos publicados por el Ayuntamiento de Bilbao bajo licencia CC BY 3.0 ES. Esta web es un proyecto independiente y no está afiliada al Ayuntamiento.
