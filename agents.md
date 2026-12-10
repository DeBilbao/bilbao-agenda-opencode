# AGENTS.md — Encargo para el agente de desarrollo

## 1. Misión

Construir **Bilbao Agenda**, una web estática, rápida y muy cuidada que muestre la agenda cultural publicada por el Ayuntamiento de Bilbao, con una experiencia excelente en móvil, tablet y escritorio.

La web debe sentirse como una **revista cultural contemporánea**, no como un listado administrativo. El visitante debe entender en segundos qué ocurre hoy, qué ocurre esta semana y qué planes gratuitos o de su distrito tiene disponibles.

Este documento define **cómo debe trabajar el agente**. El qué y el para qué están en `specs.md`, que es la fuente de verdad del producto.

## 2. Documentos de referencia

| Documento | Uso |
|---|---|
| `specs.md` | Especificación funcional, visual y técnica. Tiene prioridad sobre cualquier suposición. |
| `EventosInfoBilbao.json` | Copia de referencia del feed original. **No modificar nunca.** |
| `agents.md` | Este documento: misión, flujo de trabajo y reglas de ejecución. |

Antes de tocar código, el agente debe leer `specs.md` completo. Si hay contradicción entre una idea propia y `specs.md`, gana `specs.md`. Si `specs.md` es ambiguo, aplicar la solución más simple, accesible y coherente con el resto del documento, y dejarlo anotado en la respuesta final.

## 3. Contexto técnico ya decidido

- **Stack:** HTML, CSS y JavaScript vanilla. Sin framework, sin bundler y sin paso de build.
- **Datos:** copia estática normalizada generada por un script de Node.js. La web no llama al feed municipal en tiempo de ejecución.
- **Idioma de interfaz:** español. Los títulos y descripciones originales se respetan tal cual, aunque estén en euskera o sean bilingües.
- **Estilo:** editorial cultural, cálido y contemporáneo.
- **MVP:** vistas Hoy / Esta semana, filtros por tipo, distrito y precio, y ficha de detalle en modal.
- **Despliegue previsto:** hosting estático, compatible con GitHub Pages.

## 4. Principios irrenunciables

1. **No inventar datos.** Si un campo no existe o no es fiable, se oculta o se indica que no está disponible. Nunca se rellena con suposiciones.
2. **La fuente manda.** El texto del Ayuntamiento no se reescribe ni se "mejora" salvo limpieza técnica de espacios, entidades HTML y saltos de línea.
3. **Móvil primero de verdad.** La experiencia en 360–430 px es el caso principal, no una adaptación posterior.
4. **Accesibilidad como requisito, no como extra.** Objetivo WCAG 2.2 AA.
5. **Sin dependencias innecesarias.** No añadir librerías, frameworks, CDN de JS ni paquetes npm sin aprobación explícita.
6. **Datos locales, privacidad total.** Sin cookies, sin analítica, sin trackers y sin llamadas a servicios externos en runtime.
7. **Rendimiento visible.** La página debe cargar y ser usable casi al instante en una conexión móvil normal.
8. **Atribución obligatoria.** La fuente y la licencia CC BY 3.0 ES deben estar visibles en el pie y en la ficha de cada evento.

## 5. Flujo de trabajo obligatorio

El agente debe trabajar por fases y no saltar a la fase siguiente sin cerrar la anterior.

### Fase 0 — Lectura y verificación
- Leer `specs.md` y este archivo.
- Inspeccionar `EventosInfoBilbao.json` y confirmar que las reglas de normalización descritas siguen siendo válidas.
- Comprobar el entorno: Node.js disponible, servidor local para probar.

### Fase 1 — Capa de datos
- Crear `scripts/normalize.mjs` con funciones puras y exportadas.
- Crear `scripts/update-data.mjs` para descargar, validar y generar `data/agenda.json`.
- Generar también una copia fechada del feed original en `data/source/` si el script lo considera útil.
- No modificar el JSON de referencia de la raíz.
- Añadir pruebas con `node:test` para las funciones críticas: fechas, horas, etiquetas, distritos, títulos y detección de actividades de larga duración.
- Validar el resultado contra los 30 eventos actuales.

### Fase 2 — Shell, sistema visual y listado base
- Crear `index.html`, `assets/css/` y `assets/js/`.
- Implementar tokens de diseño, tipografía, layout, cabecera, navegación de periodos y pie.
- Renderizar las tarjetas de evento agrupadas por día.
- Implementar las pestañas Hoy / Esta semana / Próximos / En curso y su sincronización básica con la URL.
- Incluir estados de carga, error y lista vacía desde el principio.

### Fase 3 — Filtros
- Implementar filtros combinables por tipo, distrito y precio.
- Mostrar contador de resultados y botón de limpiar filtros.
- Sincronizar el estado de los filtros con la URL.

### Fase 4 — Ficha de detalle
- Implementar modal accesible con `<dialog>`.
- Abrir mediante enlace compartible `?evento=<id>`.
- Gestionar foco, Escape, botón cerrar, clic en backdrop y navegación con teclado.
- Renderizar solo HTML saneado.

### Fase 5 — Responsive, accesibilidad y pulido
- Revisar 360, 390, 768, 1024, 1280 y 1440 px.
- Revisar teclado, lector de pantalla básico, contraste y zoom al 200 %.
- Revisar `prefers-reduced-motion`.
- Ajustar microinteracciones y estados hover/focus/active.
- Comprobar presupuesto de rendimiento.

### Fase 6 — Documentación y entrega
- Actualizar `README.md` con instrucciones de uso y actualización de datos.
- Verificar todos los criterios de aceptación de `specs.md`.
- Entregar un resumen con decisiones, limitaciones y siguientes pasos.

## 6. Convenciones técnicas

### HTML
- HTML5 semántico: `header`, `main`, `nav`, `section`, `article`, `footer`.
- Un solo `h1` por página.
- Los controles interactivos deben ser elementos nativos (`button`, `a`, `input`, `select`, `dialog`) siempre que sea posible.
- Nada de `onclick` inline. Los eventos se registran en JS.
- Los enlaces externos llevan `target="_blank"` y `rel="noopener noreferrer"`.

### CSS
- CSS moderno con custom properties para color, espaciado, tipografía, radios y sombras.
- Sin Tailwind ni preprocesadores.
- Nombres de clase claros y estables, en kebab-case.
- Evitar `!important` salvo caso justificado.
- Usar `clamp()` para tipografía fluida y `min()/max()` cuando aporte.
- Respetar `prefers-reduced-motion` y `prefers-color-scheme` si se implementa modo oscuro.
- No usar imágenes decorativas pesadas.

### JavaScript
- ES Modules nativos (`<script type="module">`).
- Separar en módulos pequeños y legibles: carga de datos, normalización de fechas, render, filtros, modal, utilidades.
- Estado de la aplicación centralizado y explícito; evitar variables globales sueltas.
- Funciones puras para lógica de fechas, filtros y ordenación.
- Delegación de eventos en listas.
- Manejo de errores visible para el usuario, nunca solo en consola.
- Comentarios en español solo cuando aporten contexto; identificadores en inglés.

### Datos
- El JSON normalizado vive en `data/agenda.json`.
- El esquema y las reglas están en `specs.md`.
- El build de datos debe ser determinista: mismo input, mismo output.
- La escritura del JSON debe ser atómica: escribir en temporal y renombrar al final.
- Si la descarga o la validación fallan, el script termina con código distinto de 0 y no deja datos a medias.

## 7. Reglas de datos que el agente no puede saltarse

- Parsear el feed con tolerancia a caracteres de control dentro de strings.
- Decodificar entidades HTML (`&aacute;`, `&nbsp;`, `&amp;`, `&quot;`, etc.).
- Normalizar `\r\n`, `\n` y tabuladores.
- Convertir fechas `DD-MM-AAAA` a ISO `AAAA-MM-DD`.
- Conservar el texto original de títulos y descripciones, limpio pero no reescrito.
- No confiar en `observaciones` cuando contiene el bloque genérico de "Gabongune y Gabonkide" y el evento no es de ese programa.
- No deduplicar por similitud sin revisión humana; solo por `id`.
- No geocodificar direcciones ni inventar coordenadas.
- No mostrar imágenes que no existan en la fuente.
- Marcar como actividad de larga duración todo evento con una duración igual o superior a 90 días.
- Los eventos de larga duración no deben inundar la vista "Hoy"; se muestran en "En curso".
- El enlace oficial se normaliza a `https://www.bilbao.eus/...` y se decodifican los `&amp;`.

## 8. Calidad mínima exigida

### Accesibilidad
- Contraste mínimo 4.5:1 en texto normal y 3:1 en texto grande.
- Foco visible en todos los interactivos.
- Áreas táctiles de al menos 44×44 px.
- Navegación completa por teclado.
- Etiquetas accesibles en filtros y botones.
- `aria-live` para el contador de resultados.
- Modal con foco atrapado, cierre con Escape y retorno del foco al elemento que lo abrió.
- Respeto de `prefers-reduced-motion`.

### Responsive
- 360 px: una columna, filtros en panel desplegable, modal a pantalla completa.
- 768 px: dos columnas, filtros visibles.
- 1024 px+: tres columnas y contenedor centrado con ancho máximo.
- Sin scroll horizontal en ningún breakpoint.

### Rendimiento
- Sin dependencias de runtime.
- CSS y JS propios, pequeños y sin duplicación.
- Datos cargados una sola vez.
- Evitar animaciones costosas; usar `transform` y `opacity`.
- Objetivo: primera renderización útil por debajo de 2,5 s en 4G y sin bloqueos perceptibles.

### Compatibilidad
- Últimas dos versiones de Chrome, Edge, Firefox y Safari.
- iOS Safari 16+ y Chrome Android actual.
- Sin Internet Explorer.

## 9. Comandos de trabajo previstos

```bash
# Servir la web en local
python3 -m http.server 8000

# Actualizar y normalizar datos
node scripts/update-data.mjs

# Ejecutar pruebas de normalización
node --test scripts/
```

El agente puede añadir un `package.json` mínimo solo si aporta valor claro (por ejemplo, scripts de comodidad), pero **no debe introducir dependencias de producción**.

## 10. Estructura de archivos objetivo

```text
bilbao-agenda/
├── index.html
├── agents.md
├── specs.md
├── README.md
├── EventosInfoBilbao.json        # referencia original, no tocar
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
│   └── fonts/                    # solo si se autoalojan fuentes
├── data/
│   ├── agenda.json               # datos normalizados
│   └── source/                   # copias fechadas del feed, opcional
└── scripts/
    ├── normalize.mjs
    ├── update-data.mjs
    └── normalize.test.mjs
```

El agente puede reorganizar módulos si el resultado es más claro, pero debe mantener la separación entre datos, lógica y presentación.

## 11. Definition of Done

Una entrega se considera terminada cuando:

- [ ] La web carga correctamente servida en local.
- [ ] Los 30 eventos actuales se muestran sin errores.
- [ ] Las pestañas Hoy, Esta semana, Próximos y En curso funcionan con datos reales.
- [ ] Los filtros por tipo, distrito y precio se combinan correctamente.
- [ ] El estado de filtros y pestaña se refleja en la URL.
- [ ] Cada tarjeta abre una ficha de detalle accesible.
- [ ] El enlace `?evento=<id>` abre directamente la ficha.
- [ ] No hay errores en consola.
- [ ] No hay scroll horizontal en 360, 768, 1024 y 1440 px.
- [ ] Se puede recorrer y operar toda la web solo con teclado.
- [ ] El modal devuelve el foco al cerrarse.
- [ ] El contraste cumple AA en textos y controles.
- [ ] La atribución y la licencia son visibles.
- [ ] El script de datos valida el esquema y falla de forma segura.
- [ ] `README.md` explica cómo servir y actualizar la web.
- [ ] Las limitaciones conocidas están documentadas.

## 12. Qué no debe hacer el agente

- No construir un backend.
- No scrapear otras webs.
- No geocodificar direcciones.
- No añadir mapa, precios, aforos ni imágenes inventadas.
- No reescribir los textos del Ayuntamiento.
- No eliminar `EventosInfoBilbao.json`.
- No introducir React, Vue, Angular, Tailwind, Bootstrap ni librerías equivalentes.
- No añadir cookies, analítica, píxeles de seguimiento ni formularios de recogida de datos.
- No publicar datos personales.
- No optimizar prematuramente con soluciones que rompan la legibilidad.
- No hacer cambios masivos no explicados.

## 13. Protocolo de comunicación

Al terminar cada fase, el agente debe indicar:

1. Qué ha hecho.
2. Qué archivos ha creado o modificado.
3. Cómo probarlo.
4. Qué decisiones ha tomado ante ambigüedades.
5. Qué queda pendiente o bloqueado.

Si detecta un problema en los datos que afecte a la experiencia, debe señalarlo y proponer una solución, pero no ocultarlo silenciosamente.

## 14. Criterio final

La web debe poder enseñarse a cualquier vecino o visitante y que entienda, sin explicación previa, **qué puede hacer hoy en Bilbao y cómo encontrar un plan que le encaje**. Si una decisión técnica mejora el código pero empeora esa experiencia, la decisión es incorrecta.
