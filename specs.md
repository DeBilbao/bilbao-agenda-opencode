# SPECS.md — Bilbao Agenda

## 1. Resumen

**Bilbao Agenda** es una web estática que presenta la agenda cultural del Ayuntamiento de Bilbao de forma visual, clara y cómoda en móvil, tablet y escritorio.

El objetivo no es replicar el listado oficial, sino **convertir un feed administrativo en una experiencia editorial útil**: que el usuario descubra qué pasa hoy, qué planes hay esta semana y qué opciones encajan con sus gustos, su distrito o su presupuesto.

- **Nombre de trabajo:** Bilbao Agenda
- **Idioma de interfaz:** español
- **Fuente:** Agenda Municipal de Bilbao, Open Data del Ayuntamiento
- **Licencia de los datos:** Creative Commons Reconocimiento 3.0 España (CC BY 3.0 ES)
- **Actualización de la fuente:** diaria
- **Modelo de publicación:** datos estáticos normalizados + web sin backend

## 2. Objetivos de producto

### Objetivo principal
Permitir que cualquier persona encuentre en menos de un minuto un plan cultural atractivo en Bilbao para hoy o para los próximos días, desde cualquier dispositivo.

### Objetivos secundarios
- Dar prioridad visual a lo que ocurre hoy y esta semana.
- Hacer legible y atractivo un contenido con títulos largos, bilingües y datos incompletos.
- Permitir filtrar por tipo de evento, distrito y gratuidad sin fricción.
- Ofrecer una ficha de detalle clara con toda la información disponible y enlace a la fuente oficial.
- Funcionar con datos estáticos, sin depender de la disponibilidad del servidor municipal en cada visita.
- Servir como base mantenible para futuras ampliaciones.

### No objetivos del MVP
- No es un sistema de venta de entradas.
- No es un mapa de eventos.
- No es una red social ni permite comentarios.
- No guarda favoritos ni crea cuentas de usuario.
- No traduce automáticamente los contenidos.
- No sustituye la información oficial del Ayuntamiento.

## 3. Usuarios y escenarios

### Perfiles
1. **Vecino/a que busca plan para hoy.** Abre la web en el móvil, quiere ver opciones cercanas y gratuitas.
2. **Visitante cultural.** Quiere explorar exposiciones, música o teatro durante su estancia.
3. **Familia.** Busca actividades infantiles o planes de fin de semana.
4. **Persona que consulta desde tablet o escritorio.** Quiere una vista más amplia, cómoda y editorial.

### Escenarios principales
- "¿Qué puedo hacer hoy en Bilbao?"
- "¿Qué eventos gratuitos hay este fin de semana?"
- "¿Qué pasa en mi distrito?"
- "Quiero ver todos los conciertos de esta semana."
- "Me interesa una exposición; quiero leer la descripción completa y abrir la ficha oficial."

### Necesidades transversales
- Lectura rápida en pantalla pequeña.
- Información fiable y sin adornos engañosos.
- Navegación clara, sin menús profundos.
- Acceso directo a la fuente original.
- Buen contraste y tipografía cómoda.

## 4. Principios de experiencia

1. **Hoy primero.** La vista por defecto debe responder a "qué pasa hoy". Si no hay eventos hoy, se muestra "Esta semana".
2. **Menos es más.** No mostrar todos los campos en la tarjeta; los detalles van en la ficha.
3. **Filtros visibles, no escondidos.** En móvil pueden plegarse, pero deben ser fáciles de encontrar y limpiar.
4. **Cero sorpresas.** Si falta la hora, se dice "Consultar horario". Si falta la descripción, no se inventa.
5. **Lenguaje natural.** Fechas como "Hoy, 10 de diciembre" o "Del 9 al 11 de diciembre", no `2026-12-10`.
6. **Contenido original respetado.** Los títulos bilingües se muestran completos; no se fuerza una traducción.
7. **Rapidez.** La web debe sentirse inmediata, incluso en 3G/4G.
8. **Accesible por defecto.** Teclado, lector de pantalla, zoom y reducción de movimiento.

## 5. Fuente de datos

### Origen
- Catálogo: `https://www.bilbao.eus/opendata/es/catalogo/dato-agenda-cultural`
- JSON: `https://www.bilbao.eus/cs/Satellite?c=Page&cid=1272990237857&pageid=1272990237857&idioma=es&pagename=Bilbaonet/Page/BIO_ListadoEventosAppInfoBilbao&todos=si`
- XML disponible en el mismo catálogo, no se usa en el MVP.
- Frecuencia declarada: diaria.
- Licencia: CC BY 3.0 ES.

### Naturaleza del feed
- Es un array de eventos.
- No es JSON estrictamente válido: puede contener tabuladores y saltos de línea dentro de strings.
- Los textos pueden incluir HTML y entidades HTML.
- Los campos no son homogéneos ni están pensados para consumo directo.
- No incluye imágenes, coordenadas, precios detallados ni horarios estructurados.

### Muestra analizada
- 30 eventos en la descarga del 10-12-2026.
- 7 tipos: Música, Cursos/Becas/Talleres, Jornada/Conferencia/Congreso, Infantiles, Exposiciones, Teatro y Danza, Programas.
- Fechas desde 2022 hasta finales de 2026, incluyendo actividades de larga duración.
- 21 eventos con hora, 9 sin hora.
- 26 con lugar y dirección, 4 sin ellas.
- 28 con distrito, 2 sin array; varios con distrito vacío.
- 13 con `observaciones` y 13 con `info`.
- Solo 2 con `organiza` y 1 con `programa`.

## 6. Modelo de datos normalizado

El script de actualización genera `data/agenda.json` con esta forma:

```json
{
  "meta": {
    "generatedAt": "2026-12-10T18:00:00.000Z",
    "sourceUrl": "https://www.bilbao.eus/...",
    "sourceName": "Agenda Municipal de Bilbao",
    "license": "CC BY 3.0 ES",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0/es/",
    "count": 30
  },
  "events": [
    {
      "id": "1279251721325",
      "title": "Kontzertua. Hard GZ.",
      "titleLines": ["Kontzertua. Hard GZ."],
      "type": "Música",
      "typeSlug": "musica",
      "startDate": "2026-12-10",
      "endDate": "2026-12-10",
      "durationDays": 0,
      "isLongRunning": false,
      "timeLabel": "21:00",
      "startTime": "21:00",
      "hasTime": true,
      "venue": "Santana 27",
      "address": "Calle Telleria 27 48004 Bilbao",
      "district": null,
      "districts": [],
      "isFree": false,
      "priceLabel": "Evento de pago",
      "language": "es",
      "languageLabel": "Evento en castellano",
      "descriptionHtml": "",
      "infoHtml": "",
      "officialUrl": "https://www.bilbao.eus/cs/Satellite?c=BIO_Evento_FA&cid=1279251721325&language=es&pageid=1272990243152&pagename=Bilbaonet/BIO_Evento_FA/BIO_Evento",
      "status": "ongoing",
      "searchText": "kontzertua hard gz música santana 27 ..."
    }
  ]
}
```

### Campos

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | string | Identificador original del evento |
| `title` | string | Título limpio, con espacios normalizados |
| `titleLines` | string[] | Título dividido por saltos de línea originales, sin vacíos |
| `type` | string | Tipo original del feed |
| `typeSlug` | string | Slug estable para filtros y clases CSS |
| `startDate` | `YYYY-MM-DD` | Fecha de inicio |
| `endDate` | `YYYY-MM-DD` | Fecha de fin |
| `durationDays` | number | Días naturales entre inicio y fin |
| `isLongRunning` | boolean | `durationDays >= 90` |
| `timeLabel` | string \| null | Texto de hora original, limpio |
| `startTime` | `HH:MM` \| null | Primera hora detectable, para ordenar |
| `hasTime` | boolean | Indica si hay hora utilizable |
| `venue` | string \| null | Lugar |
| `address` | string \| null | Dirección |
| `district` | string \| null | Primer distrito no vacío |
| `districts` | string[] | Todos los distritos no vacíos |
| `isFree` | boolean | Derivado de `leyenda` |
| `priceLabel` | string \| null | "Evento gratuito" / "Evento de pago" |
| `language` | `es` \| `eu` \| `bilingual` \| `unknown` | Idioma derivado de `leyenda` |
| `languageLabel` | string \| null | Etiqueta original de idioma |
| `descriptionHtml` | string | `observaciones` limpio y decodificado; puede estar vacío |
| `infoHtml` | string | `info` limpio y decodificado; puede estar vacío |
| `officialUrl` | string \| null | URL oficial normalizada |
| `status` | `upcoming` \| `ongoing` \| `past` | Estado calculado en la generación |
| `searchText` | string | Texto normalizado para futuras búsquedas |

> `status` se calcula con la fecha de generación. La web debe recalcularlo en cliente para que siga siendo correcto si el JSON tiene varios días.

## 7. Reglas de normalización

### 7.1 Parseo tolerante
1. Leer el archivo como texto UTF-8.
2. Eliminar BOM si existe.
3. Sustituir caracteres de control literales (`\u0000`–`\u001F`) por espacios antes de `JSON.parse`. Esto convierte el feed en JSON válido sin alterar el contenido visible.
4. Si el parseo falla, abortar con error claro y no sobrescribir datos anteriores.

### 7.2 Limpieza de texto
- Decodificar entidades HTML: `&aacute;`, `&eacute;`, `&iacute;`, `&oacute;`, `&uacute;`, `&uuml;`, `&nbsp;`, `&amp;`, `&quot;`, `&#39;`, `&lt;`, `&gt;` y entidades numéricas.
- Normalizar `\r\n`, `\r`, `\n` y tabuladores.
- Colapsar espacios repetidos.
- Recortar espacios al inicio y al final.
- No cambiar mayúsculas, tildes ni idioma.
- No eliminar signos de puntuación originales.

### 7.3 Títulos
- `title` es el título limpio en una sola línea lógica.
- `titleLines` conserva las divisiones originales por saltos de línea, sin líneas vacías.
- Si la primera línea coincide con el nombre del lugar (ignorando punto final y mayúsculas), se puede omitir de `title` para evitar repetición, pero se conserva en `titleLines` si aporta contexto.
- No se separan títulos que contienen varios eventos unidos por `/`; se muestran completos.
- En tarjeta se limita a 3 líneas con CSS; en la ficha se muestra completo.

### 7.4 Fechas
- Entrada: `DD-MM-AAAA`.
- Salida: `AAAA-MM-DD`.
- `durationDays = diferencia en días naturales entre startDate y endDate`.
- Si `fecha_hasta` es anterior a `fecha_desde`, se usa `fecha_desde` como fin y se registra una advertencia.
- Si falta `fecha_hasta`, se usa `fecha_desde`.
- `isLongRunning = durationDays >= 90`.

### 7.5 Horas
- `timeLabel` conserva el texto original limpio.
- `startTime` se extrae con la primera coincidencia `\b([01]?\d|2[0-3]):[0-5]\d\b`.
- Si la hora es un rango (`20:00/19:00`), se usa la primera para ordenar.
- Si no hay hora detectable, `startTime = null` y `hasTime = false`.
- En la tarjeta, si no hay hora: "Consultar horario". No mostrar "00:00".
- Los eventos sin hora se ordenan después de los que sí la tienen, dentro del mismo día.

### 7.6 Etiquetas y precio
- De `leyenda`, buscar objeto con `tipo`.
- `Evento gratuito` → `isFree = true`, `priceLabel = "Evento gratuito"`.
- `Evento de pago` → `isFree = false`, `priceLabel = "Evento de pago"`.
- Si no hay etiqueta de precio, `isFree = null` y `priceLabel = null`. La UI no debe afirmar gratuidad.
- De `leyenda`, buscar objeto con `idioma`.
- `Evento en castellano` → `es`.
- `Evento en euskera` → `eu`.
- `Evento bilingüe (Euskera y Castellano)` → `bilingual`.
- Cualquier otro valor → `unknown`.

### 7.7 Distritos
- Usar el primer `distrito` no vacío como `district`.
- Guardar todos los valores no vacíos en `districts`.
- Si no hay distrito, `district = null` y `districts = []`.
- No inferir distrito por código postal ni por dirección.
- En la UI, si no hay distrito, no se muestra chip de distrito.

### 7.8 Descripciones y HTML
- `observaciones` → `descriptionHtml`.
- `info` → `infoHtml`.
- Decodificar entidades y limpiar espacios, pero conservar estructura HTML básica.
- **Sanear en cliente antes de inyectar** con una allowlist:
  - Etiquetas permitidas: `p`, `br`, `strong`, `b`, `em`, `i`, `ul`, `ol`, `li`, `a`, `span`.
  - Atributos permitidos: `href`, `target`, `rel`.
  - Eliminar `class`, `style`, `id`, `on*`, `script`, `iframe`, `object`, `embed`.
  - En enlaces: forzar `rel="noopener noreferrer"`, `target="_blank"` y rechazar protocolos distintos de `http:`/`https:`/`mailto:`.
- Si `descriptionHtml` está vacío, la ficha no muestra esa sección.

### 7.9 Observaciones sospechosas
Se ha detectado que varios eventos sin relación con el programa de infancia comparten el bloque genérico de "Gabongune y Gabonkide". Regla:

- Si `observaciones` contiene "Gabongune y Gabonkide" o "Gabongune" y el título no contiene "Gabon", considerar la observación sospechosa.
- En ese caso, `descriptionHtml = ""` y se registra una advertencia en el proceso de normalización.
- No se muestra ese texto en la ficha para no difundir información incorrecta.
- Si el evento sí es de ese programa, se conserva.

### 7.10 Enlaces oficiales
- `parametros` contiene `&amp;`; decodificar a `&`.
- Sustituir `http://www.bilbao.net/` por `https://www.bilbao.eus/`.
- Si la URL no es válida, `officialUrl = null`.
- En la ficha, mostrar "Ver información oficial" solo si existe.

### 7.11 Deduplicación
- Eliminar duplicados exactos por `id`.
- No deduplicar por título, fecha o lugar sin revisión humana.
- Registrar en consola los posibles duplicados detectados.

### 7.12 Validación de salida
El script debe comprobar:
- `events` es un array.
- Cada evento tiene `id`, `title`, `startDate`, `endDate`, `type`.
- No hay `id` duplicados.
- Las fechas son válidas y `endDate >= startDate`.
- `isLongRunning` coincide con la duración.
- `officialUrl` es `null` o empieza por `https://`.
- El número de eventos es mayor que 0.
- Si algo falla, no sobrescribir `data/agenda.json`.

## 8. Información y vistas

### 8.1 Cabecera
- Marca "Bilbao Agenda" y bajada breve: "Agenda cultural de Bilbao".
- Fecha actual en lenguaje natural: "Jueves, 10 de diciembre".
- Enlace discreto a la fuente oficial.
- Sin menú hamburguesa si no hay más páginas.

### 8.2 Navegación por periodo
Pestañas principales, en este orden:

1. **Hoy** — eventos que ocurren hoy.
2. **Esta semana** — desde hoy hasta hoy + 7 días.
3. **Próximos** — eventos que empiezan después de hoy + 7 días.
4. **En curso** — actividades de larga duración vigentes.

Comportamiento:
- La pestaña por defecto es **Hoy** si hay resultados; si no, **Esta semana**.
- Cada pestaña muestra su contador.
- "Hoy" incluye eventos que empiezan hoy y eventos multi-día en curso con duración menor de 90 días.
- "Esta semana" incluye el mismo criterio para el rango hoy–hoy+7.
- "En curso" incluye `isLongRunning === true` y `endDate >= hoy`.
- "Próximos" no incluye actividades de larga duración ya iniciadas.
- Los eventos con `endDate < hoy` no se muestran en las pestañas principales.

### 8.3 Filtros
Filtros combinables:

**Tipo**
- Chips multiselección: Música, Teatro y Danza, Exposiciones, Infantiles, Cursos/Becas/Talleres, Jornada/Conferencia/Congreso, Programas.
- Estado inicial: todos.
- Al seleccionar uno o varios, se muestran solo esos tipos.

**Distrito**
- Selector desplegable con distritos disponibles, ordenados alfabéticamente.
- Incluye "Todos los distritos".
- No mostrar distritos vacíos.
- Si un evento no tiene distrito, solo aparece con "Todos los distritos".

**Precio**
- Control segmentado: Todos / Gratis / De pago.
- Si `isFree` es `null`, solo aparece en "Todos".

**Limpieza**
- Botón "Limpiar filtros" visible cuando hay algún filtro activo.
- Contador de resultados: "12 planes".

### 8.4 Búsqueda
No forma parte del MVP. El modelo incluye `searchText` para facilitar una futura incorporación. No añadir campo de búsqueda en la primera versión salvo que el usuario lo pida explícitamente.

### 8.5 Listado de eventos
Cada tarjeta muestra:
- Bloque de fecha: día y mes abreviado. Si es multi-día, rango compacto.
- Tipo de evento como etiqueta de color.
- Título, máximo 3 líneas.
- Hora o "Consultar horario".
- Lugar y distrito si existen.
- Etiqueta Gratis / De pago si existe.
- Indicador de actividad de larga duración solo en "En curso".
- La tarjeta completa es un enlace a la ficha (`?evento=<id>`).

Orden:
1. Fecha de inicio ascendente.
2. Hora de inicio ascendente.
3. Eventos sin hora después de los que tienen hora.
4. Título alfabético como desempate.

### 8.6 Ficha de detalle
Se abre en un `<dialog>` modal, con enlace directo `?evento=<id>`.

Contenido:
- Tipo y etiquetas.
- Título completo.
- Fechas en lenguaje natural. Si es un solo día: "Jueves, 10 de diciembre de 2026". Si es rango: "Del 9 al 11 de diciembre de 2026".
- Hora original (`timeLabel`) o "Consultar horario".
- Lugar.
- Dirección.
- Distrito.
- Gratis / De pago.
- Idioma.
- Descripción (`descriptionHtml` saneado) si existe.
- Información adicional (`infoHtml` saneado) si existe.
- Enlace "Ver información oficial" si existe.
- Botón "Compartir" que copia el enlace directo. Feedback visual "Enlace copiado".
- Botón cerrar.

Comportamiento:
- Cierre con Escape, botón, clic en backdrop o gesto de retroceso del navegador.
- Al cerrar, se limpia `?evento` de la URL y se devuelve el foco al elemento que abrió el modal.
- En móvil, el modal ocupa toda la pantalla.
- Si el `id` de la URL no existe, se muestra un aviso y se ofrece volver al listado.
- No mostrar secciones vacías.

## 9. Estados

### Carga
- Skeleton o mensaje breve "Cargando agenda…".
- No bloquear la cabecera.

### Error
- Mensaje: "No hemos podido cargar la agenda."
- Explicación breve y enlace a la fuente oficial.
- Botón "Reintentar".

### Sin resultados
- Mensaje contextual: "No hay planes con estos filtros."
- Botón "Limpiar filtros".
- Si no hay eventos en la pestaña, sugerir otra pestaña.

### Datos desactualizados
- Si `meta.generatedAt` tiene más de 48 horas, mostrar un aviso discreto: "Datos actualizados por última vez el …".
- No bloquear la navegación.

## 10. Diseño visual

### Dirección
Editorial cultural, cálido y contemporáneo. Debe evocar papel de revista, programación de sala de conciertos y cartel cultural, sin caer en lo infantil ni en lo institucional frío.

### Paleta propuesta
- Fondo principal: crema cálido `#F7F1E8`.
- Superficie de tarjeta: `#FFFDF8`.
- Tinta principal: `#1E1A17`.
- Tinta secundaria: `#5E564E`.
- Acento principal: terracota `#C4552D`.
- Acento secundario: verde azulado `#1F5C55`.
- Acento cálido: mostaza `#D9A441`.
- Línea suave: `#DED4C7`.
- Éxito / gratis: `#2F6B4F`.

Los colores de categoría pueden derivarse de esta paleta. Deben mantener contraste AA sobre fondo claro.

### Tipografía
- Titulares: serif editorial expresiva (por ejemplo, Fraunces o equivalente), con fallback a Georgia.
- Texto e interfaz: sans legible (por ejemplo, Inter o equivalente), con fallback a system-ui.
- Preferencia: autoalojar las fuentes o usar stack del sistema. Evitar dependencias de terceros en runtime si es posible.
- Tamaño base mínimo: 16 px.
- Interlineado cómodo: 1.5–1.7 en texto corrido.
- Máximo de longitud de línea: 65–75 caracteres.

### Espaciado
- Escala basada en 4/8 px.
- Contenedor máximo: 1200–1280 px.
- Márgenes laterales mínimos en móvil: 16 px.

### Tarjetas
- Fondo claro, borde suave y sombra muy discreta.
- Radio generoso, 16–20 px.
- Bloque de fecha destacado visualmente.
- Etiqueta de tipo con color propio.
- Hover solo en dispositivos con puntero fino.
- Foco visible con anillo de 2–3 px.

### Layout
- Móvil: una columna, tarjetas apiladas, filtros en panel desplegable.
- Tablet: dos columnas.
- Escritorio: tres columnas.
- Cabecera con título grande y fecha; no ocupar más de ~30 % del viewport inicial.

## 11. Responsive

| Breakpoint | Comportamiento |
|---|---|
| 360–639 px | Una columna. Filtros en botón "Filtrar" que abre panel. Modal a pantalla completa. |
| 640–1023 px | Dos columnas. Filtros visibles en una fila con scroll horizontal si es necesario. |
| 1024 px+ | Tres columnas. Filtros en barra horizontal. Contenedor centrado. |

Requisitos:
- Sin scroll horizontal.
- Textos que no se solapen.
- Botones con área táctil mínima de 44 px.
- La cabecera y los filtros pueden ser sticky, pero sin robar demasiado espacio vertical.

## 12. Accesibilidad

- Estructura semántica y landmarks.
- Un `h1` y jerarquía de encabezados correcta.
- Enlace "Saltar al contenido".
- Todos los controles con etiqueta accesible.
- Foco visible y orden lógico.
- Modal con `aria-modal`, foco atrapado y retorno de foco.
- `aria-live="polite"` para el contador de resultados y mensajes de estado.
- Imágenes decorativas con `alt=""`; no hay imágenes de evento en el MVP.
- No usar solo color para transmitir información; añadir texto o icono.
- Respetar `prefers-reduced-motion`.
- Contraste AA.
- Contenido legible con zoom al 200 %.
- Enlaces externos identificables.

## 13. Rendimiento y privacidad

### Rendimiento
- Sin frameworks ni dependencias de runtime.
- CSS y JS propios, modulares y pequeños.
- Carga de datos una sola vez.
- Renderizado inicial sin esperas artificiales.
- Animaciones limitadas a `transform` y `opacity`.
- Objetivo: LCP < 2,5 s en 4G; CLS < 0,1; INP < 200 ms.
- Evitar fuentes que bloqueen el renderizado.

### Privacidad
- Sin cookies.
- Sin analítica.
- Sin píxeles de seguimiento.
- Sin formularios.
- Sin servicios externos en runtime salvo enlaces que el usuario decida abrir.
- Los enlaces externos se abren con `rel="noopener noreferrer"`.

## 14. Actualización de datos

### Script
`scripts/update-data.mjs` debe:
1. Descargar el JSON oficial con timeout y reintentos.
2. Guardar una copia del original en `data/source/agenda-YYYY-MM-DD.json` (opcional pero recomendable).
3. Normalizar con `scripts/normalize.mjs`.
4. Validar el resultado.
5. Escribir `data/agenda.json` de forma atómica.
6. Imprimir un resumen: número de eventos, descartes, advertencias y fecha de generación.

### Ejecución
- Manual: `node scripts/update-data.mjs`.
- Programada: se puede añadir un GitHub Action diario más adelante. No es parte del MVP.
- Si la descarga falla, se conserva el JSON anterior y se informa del error.

### Operación
- La web nunca depende del feed en vivo.
- Si el feed cambia de estructura, el script debe fallar de forma explícita y comprensible.
- Las advertencias de calidad se registran, no se ocultan.

## 15. Estructura de archivos

```text
bilbao-agenda/
├── index.html
├── agents.md
├── specs.md
├── README.md
├── EventosInfoBilbao.json
├── assets/
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   ├── app.js
│   │   ├── data.js
│   │   ├── dates.js
│   │   ├── filters.js
│   │   ├── modal.js
│   │   ├── render.js
│   │   └── utils.js
│   └── fonts/
├── data/
│   ├── agenda.json
│   └── source/
└── scripts/
    ├── normalize.mjs
    ├── update-data.mjs
    └── normalize.test.mjs
```

## 16. Criterios de aceptación

### Datos
- [ ] El script normaliza los 30 eventos actuales sin errores.
- [ ] Las fechas se convierten correctamente a ISO.
- [ ] Las entidades HTML se decodifican.
- [ ] Los títulos con saltos de línea se muestran limpios.
- [ ] Los eventos de larga duración se clasifican correctamente.
- [ ] Las observaciones sospechosas no se muestran en eventos no relacionados.
- [ ] Los enlaces oficiales son válidos y usan `https`.

### Experiencia
- [ ] La vista por defecto responde a "qué pasa hoy".
- [ ] Las pestañas y filtros funcionan combinados.
- [ ] El contador de resultados se actualiza.
- [ ] Se puede limpiar el estado con un solo botón.
- [ ] El estado se refleja en la URL y se puede compartir.
- [ ] La ficha se abre desde enlace directo.
- [ ] No se muestran campos vacíos.
- [ ] Los estados de carga, error y vacío están implementados.

### Diseño
- [ ] La web se ve cuidada en 360, 768, 1024 y 1440 px.
- [ ] No hay scroll horizontal.
- [ ] La jerarquía visual prioriza fecha, título y tipo.
- [ ] La estética es editorial, cálida y contemporánea.
- [ ] Los colores de categoría mantienen contraste.

### Accesibilidad
- [ ] Navegación completa por teclado.
- [ ] Foco visible.
- [ ] Modal accesible y con retorno de foco.
- [ ] Contraste AA.
- [ ] `prefers-reduced-motion` respetado.
- [ ] Contador de resultados anunciado con `aria-live`.

### Técnico
- [ ] Sin errores en consola.
- [ ] Sin dependencias de runtime.
- [ ] Sin cookies ni analítica.
- [ ] Carga correcta servida con `python3 -m http.server`.
- [ ] `README.md` documenta uso y actualización.

## 17. Riesgos y limitaciones conocidas

| Riesgo | Impacto | Mitigación |
|---|---|---|
| Feed con JSON no estricto | Rompe el parseo | Limpieza previa de caracteres de control |
| Campos HTML y entidades | Texto sucio o riesgo XSS | Decodificación + saneado con allowlist |
| `observaciones` duplicadas/erróneas | Información falsa | Heurística de descarte y aviso |
| Horas en texto libre | Orden y filtros imprecisos | Extraer primera hora; mostrar texto original |
| Eventos de larga duración | Inundan "Hoy" | Separar en "En curso" con umbral de 90 días |
| Sin coordenadas | No hay mapa | No incluir mapa en el MVP |
| Sin imágenes | Menos impacto visual | Diseño tipográfico y de color |
| Cambios en el feed | Script roto | Validación estricta y fallo seguro |
| Pocos eventos (30) | La web puede parecer vacía | Buena jerarquía, estados vacíos y enfoque editorial |

## 18. Futuras ampliaciones (fuera del MVP)

- Buscador de texto.
- Favoritos guardados en `localStorage`.
- Vista calendario mensual.
- Mapa con geocodificación manual o servicio externo.
- Filtro por idioma.
- Compartir en redes sociales con imagen generada.
- Modo oscuro.
- Suscripción RSS/ICS.
- Traducción de interfaz al euskera.
- Actualización automática diaria con GitHub Actions.

## 19. Decisión final

El MVP debe ser pequeño, sólido y muy bien ejecutado. Es preferible una web con cuatro vistas excelentes y tres filtros impecables que una web con muchas funciones a medio hacer.

La medida del éxito es simple: **una persona abre la web en el móvil y en menos de un minuto encuentra un plan al que le apetece ir.**
