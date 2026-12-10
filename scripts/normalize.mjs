/**
 * Normalización del feed de la Agenda Municipal de Bilbao.
 *
 * Este módulo no hace red ni escribe archivos: recibe el texto o el array del
 * feed y devuelve una agenda normalizada. Así se puede probar de forma aislada.
 */

export const DEFAULT_SOURCE_URL =
  'https://www.bilbao.eus/cs/Satellite?c=Page&cid=1272990237857&pageid=1272990237857&idioma=es&pagename=Bilbaonet/Page/BIO_ListadoEventosAppInfoBilbao&todos=si';

export const DEFAULT_SOURCE_NAME = 'Agenda Municipal de Bilbao';
export const DEFAULT_LICENSE = 'CC BY 3.0 ES';
export const DEFAULT_LICENSE_URL = 'https://creativecommons.org/licenses/by/3.0/es/';
export const LONG_RUNNING_THRESHOLD_DAYS = 90;

const HTML_ENTITIES = {
  amp: '&',
  apos: "'",
  gt: '>',
  lt: '<',
  quot: '"',
  nbsp: '\u00a0',
  aacute: 'á',
  eacute: 'é',
  iacute: 'í',
  oacute: 'ó',
  uacute: 'ú',
  ntilde: 'ñ',
  uuml: 'ü',
  Aacute: 'Á',
  Eacute: 'É',
  Iacute: 'Í',
  Oacute: 'Ó',
  Uacute: 'Ú',
  Ntilde: 'Ñ',
  Uuml: 'Ü',
  agrave: 'à',
  egrave: 'è',
  igrave: 'ì',
  ograve: 'ò',
  ugrave: 'ù',
  ccedil: 'ç',
  Ccedil: 'Ç',
  laquo: '«',
  raquo: '»',
  ndash: '–',
  mdash: '—',
  hellip: '…',
  euro: '€',
  deg: '°',
  ordf: 'ª',
  ordm: 'º',
  middot: '·',
  bull: '•',
  times: '×',
  divide: '÷',
  iquest: '¿',
  iexcl: '¡',
  shy: '\u00ad',
};

/**
 * Convierte un feed con caracteres de control literales dentro de strings en
 * JSON válido. Los saltos de línea y tabuladores interiores se escapan para no
 * perder la estructura original de títulos y descripciones.
 */
export function sanitizeJsonControlChars(raw) {
  const source = String(raw ?? '').replace(/^\uFEFF/, '');
  let result = '';
  let inString = false;
  let escaped = false;

  for (const char of source) {
    const code = char.charCodeAt(0);

    if (!inString) {
      if (char === '"') inString = true;
      result += char;
      continue;
    }

    if (escaped) {
      escaped = false;
      result += char;
      continue;
    }

    if (char === '\\') {
      escaped = true;
      result += char;
      continue;
    }

    if (char === '"') {
      inString = false;
      result += char;
      continue;
    }

    if (code < 0x20) {
      if (char === '\b') result += '\\b';
      else if (char === '\f') result += '\\f';
      else if (char === '\n') result += '\\n';
      else if (char === '\r') result += '\\r';
      else if (char === '\t') result += '\\t';
      else result += `\\u${code.toString(16).padStart(4, '0')}`;
      continue;
    }

    result += char;
  }

  return result;
}

export function parseSourceJson(raw) {
  const parsed = JSON.parse(sanitizeJsonControlChars(raw));
  if (!Array.isArray(parsed)) {
    throw new Error('El feed no contiene un array de eventos.');
  }
  return parsed;
}

export function decodeHtmlEntities(value) {
  const text = value == null ? '' : String(value);
  return text.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]+);/g, (match, entity) => {
    if (entity.startsWith('#x') || entity.startsWith('#X')) {
      const code = Number.parseInt(entity.slice(2), 16);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : match;
    }

    if (entity.startsWith('#')) {
      const code = Number.parseInt(entity.slice(1), 10);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : match;
    }

    return Object.prototype.hasOwnProperty.call(HTML_ENTITIES, entity)
      ? HTML_ENTITIES[entity]
      : match;
  });
}

export function cleanText(value) {
  return decodeHtmlEntities(value)
    .replace(/\u00a0/g, ' ')
    .replace(/[\t\r\n ]+/g, ' ')
    .trim();
}

function cleanHtml(value) {
  return decodeHtmlEntities(value)
    .replace(/\u00a0/g, ' ')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

export function getTitleLines(value) {
  return decodeHtmlEntities(value)
    .replace(/\u00a0/g, ' ')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter(Boolean);
}

function comparableText(value) {
  return cleanText(value)
    .toLowerCase()
    .replace(/[.:;,·\-–—]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildTitle(titleLines, venue) {
  if (!titleLines.length) return '';

  let lines = titleLines;
  if (titleLines.length > 1 && venue) {
    const firstLine = comparableText(titleLines[0]);
    const venueName = comparableText(venue);
    if (firstLine && firstLine === venueName) {
      lines = titleLines.slice(1);
    }
  }

  return (lines.join(' ') || titleLines.join(' ')).replace(/\s+/g, ' ').trim();
}

export function parseSourceDate(value) {
  const match = /^(\d{1,2})-(\d{1,2})-(\d{4})$/.exec(cleanText(value));
  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function isValidIsoDate(value) {
  return typeof value === 'string' && parseSourceDate(`${value.slice(8, 10)}-${value.slice(5, 7)}-${value.slice(0, 4)}`) === value;
}

export function durationInDays(startDate, endDate) {
  const start = Date.parse(`${startDate}T00:00:00Z`);
  const end = Date.parse(`${endDate}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    throw new Error(`Fechas no válidas: ${startDate} / ${endDate}`);
  }
  return Math.round((end - start) / 86_400_000);
}

export function extractStartTime(value) {
  const match = /\b([01]?\d|2[0-3]):([0-5]\d)\b/.exec(cleanText(value));
  return match ? `${match[1].padStart(2, '0')}:${match[2]}` : null;
}

export function normalizeLegend(legend) {
  const items = Array.isArray(legend) ? legend : [];
  let priceLabel = null;
  let isFree = null;
  let languageLabel = null;
  let language = 'unknown';

  for (const item of items) {
    if (!item || typeof item !== 'object') continue;

    if (!priceLabel && item.tipo) {
      const label = cleanText(item.tipo);
      if (label) {
        priceLabel = label;
        const lower = label.toLowerCase();
        if (lower.includes('gratuit')) isFree = true;
        else if (lower.includes('pago')) isFree = false;
      }
    }

    if (!languageLabel && item.idioma) {
      const label = cleanText(item.idioma);
      if (label) {
        languageLabel = label;
        const lower = label.toLowerCase();
        if (lower.includes('biling')) language = 'bilingual';
        else if (lower.includes('euskera')) language = 'eu';
        else if (lower.includes('castellano')) language = 'es';
      }
    }
  }

  return { isFree, priceLabel, language, languageLabel };
}

export function normalizeDistricts(distritos) {
  const values = Array.isArray(distritos)
    ? distritos.map((item) => cleanText(item?.distrito)).filter(Boolean)
    : [];
  const districts = [...new Set(values)];
  return { district: districts[0] ?? null, districts };
}

export function normalizeOfficialUrl(value) {
  let text = cleanText(value);
  if (!text) return null;

  text = text.replace(/^http:\/\/www\.bilbao\.net\//i, 'https://www.bilbao.eus/');

  try {
    const url = new URL(text);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    if (url.protocol === 'http:') url.protocol = 'https:';
    return url.toString();
  } catch {
    return null;
  }
}

export function slugify(value) {
  return cleanText(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function stripHtml(value) {
  return cleanText(String(value ?? '').replace(/<[^>]*>/g, ' '));
}

export function isSuspiciousObservations(observations, title) {
  const text = stripHtml(observations).toLowerCase();
  const titleText = cleanText(title).toLowerCase();
  const mentionsProgram = text.includes('gabongune') || text.includes('gabonkide');
  return mentionsProgram && !titleText.includes('gabon');
}

export function getTodayIso(timeZone = 'Europe/Madrid', now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const get = (type) => parts.find((part) => part.type === type)?.value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

export function computeStatus(startDate, endDate, today = getTodayIso()) {
  if (endDate < today) return 'past';
  if (startDate > today) return 'upcoming';
  return 'ongoing';
}

function buildSearchText(event) {
  const pieces = [
    event.title,
    event.type,
    event.venue,
    event.address,
    event.district,
    event.timeLabel,
    event.priceLabel,
    event.languageLabel,
    stripHtml(event.descriptionHtml),
    stripHtml(event.infoHtml),
  ];

  return pieces
    .filter(Boolean)
    .join(' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeEvent(rawEvent, options = {}) {
  if (!rawEvent || typeof rawEvent !== 'object') {
    throw new Error('El evento no es un objeto.');
  }

  const today = options.today ?? getTodayIso();
  const id = cleanText(rawEvent.id);
  if (!id) throw new Error('Falta el id.');

  const titleLines = getTitleLines(rawEvent.titulo);
  if (!titleLines.length) throw new Error('Falta el título.');

  const venue = cleanText(rawEvent.lugar) || null;
  const title = buildTitle(titleLines, venue);
  const startDate = parseSourceDate(rawEvent.fecha_desde);
  if (!startDate) throw new Error(`Fecha de inicio no válida: ${rawEvent.fecha_desde}`);

  let endDate = parseSourceDate(rawEvent.fecha_hasta) ?? startDate;
  if (endDate < startDate) endDate = startDate;

  const durationDays = durationInDays(startDate, endDate);
  const timeLabel = cleanText(rawEvent.hora) || null;
  const startTime = extractStartTime(timeLabel);
  const legend = normalizeLegend(rawEvent.leyenda);
  const { district, districts } = normalizeDistricts(rawEvent.distritos);
  const descriptionHtml = isSuspiciousObservations(rawEvent.observaciones, rawEvent.titulo)
    ? ''
    : cleanHtml(rawEvent.observaciones);
  const infoHtml = cleanHtml(rawEvent.info);
  const type = cleanText(rawEvent.tipo) || 'Otros';

  const event = {
    id,
    title,
    titleLines,
    type,
    typeSlug: slugify(type) || 'otros',
    startDate,
    endDate,
    durationDays,
    isLongRunning: durationDays >= LONG_RUNNING_THRESHOLD_DAYS,
    timeLabel,
    startTime,
    hasTime: Boolean(startTime),
    venue,
    address: cleanText(rawEvent.direccion) || null,
    district,
    districts,
    isFree: legend.isFree,
    priceLabel: legend.priceLabel,
    language: legend.language,
    languageLabel: legend.languageLabel,
    descriptionHtml,
    infoHtml,
    officialUrl: normalizeOfficialUrl(rawEvent.parametros),
    status: computeStatus(startDate, endDate, today),
  };

  event.searchText = buildSearchText(event);
  return event;
}

export function compareEvents(a, b) {
  const dateOrder = a.startDate.localeCompare(b.startDate);
  if (dateOrder !== 0) return dateOrder;

  if (a.startTime && !b.startTime) return -1;
  if (!a.startTime && b.startTime) return 1;
  if (a.startTime && b.startTime) {
    const timeOrder = a.startTime.localeCompare(b.startTime);
    if (timeOrder !== 0) return timeOrder;
  }

  return a.title.localeCompare(b.title, 'es');
}

export function normalizeFeed(rawSource, options = {}) {
  const rawEvents = typeof rawSource === 'string' ? parseSourceJson(rawSource) : rawSource;
  if (!Array.isArray(rawEvents)) {
    throw new Error('El feed no contiene un array de eventos.');
  }

  const generatedAt = options.generatedAt ?? new Date().toISOString();
  const today = options.today ?? getTodayIso('Europe/Madrid', new Date(generatedAt));
  const events = [];
  const warnings = [];
  let skipped = 0;

  rawEvents.forEach((rawEvent, index) => {
    const reference = rawEvent?.id ? `Evento ${rawEvent.id}` : `Evento #${index + 1}`;

    try {
      const event = normalizeEvent(rawEvent, { today });
      events.push(event);

      const rawStart = parseSourceDate(rawEvent?.fecha_desde);
      const rawEnd = parseSourceDate(rawEvent?.fecha_hasta);
      if (rawStart && rawEnd && rawEnd < rawStart) {
        warnings.push(`${reference}: fecha_hasta anterior a fecha_desde; se usa fecha_desde como fin.`);
      }
      if (isSuspiciousObservations(rawEvent?.observaciones, rawEvent?.titulo)) {
        warnings.push(`${reference}: observaciones descartadas por contener el bloque genérico de Gabongune/Gabonkide.`);
      }
      if (!event.officialUrl) {
        warnings.push(`${reference}: enlace oficial ausente o no válido.`);
      }
    } catch (error) {
      skipped += 1;
      warnings.push(`${reference}: descartado (${error.message})`);
    }
  });

  events.sort(compareEvents);

  const agenda = {
    meta: {
      generatedAt,
      sourceUrl: options.sourceUrl ?? DEFAULT_SOURCE_URL,
      sourceName: options.sourceName ?? DEFAULT_SOURCE_NAME,
      license: options.license ?? DEFAULT_LICENSE,
      licenseUrl: options.licenseUrl ?? DEFAULT_LICENSE_URL,
      count: events.length,
    },
    events,
  };

  return { agenda, warnings, skipped };
}

export function validateAgenda(agenda) {
  const errors = [];

  if (!agenda || typeof agenda !== 'object') {
    return { ok: false, errors: ['La agenda no es un objeto.'] };
  }

  if (!agenda.meta || typeof agenda.meta !== 'object') {
    errors.push('Falta meta.');
  } else {
    for (const field of ['generatedAt', 'sourceUrl', 'sourceName', 'license', 'licenseUrl']) {
      if (!agenda.meta[field]) errors.push(`meta.${field} es obligatorio.`);
    }
  }

  if (!Array.isArray(agenda.events)) {
    return { ok: false, errors: [...errors, 'events no es un array.'] };
  }

  if (agenda.meta?.count !== agenda.events.length) {
    errors.push(`meta.count (${agenda.meta?.count}) no coincide con events.length (${agenda.events.length}).`);
  }

  if (agenda.events.length === 0) {
    errors.push('La agenda no contiene eventos.');
  }

  const ids = new Set();

  agenda.events.forEach((event, index) => {
    const label = `events[${index}]${event?.id ? ` (${event.id})` : ''}`;

    if (!event || typeof event !== 'object') {
      errors.push(`${label}: no es un objeto.`);
      return;
    }

    for (const field of ['id', 'title', 'type', 'typeSlug']) {
      if (typeof event[field] !== 'string' || !event[field].trim()) {
        errors.push(`${label}.${field} es obligatorio.`);
      }
    }

    if (ids.has(event.id)) errors.push(`${label}: id duplicado.`);
    ids.add(event.id);

    if (!isValidIsoDate(event.startDate)) errors.push(`${label}.startDate no es una fecha ISO válida.`);
    if (!isValidIsoDate(event.endDate)) errors.push(`${label}.endDate no es una fecha ISO válida.`);
    if (isValidIsoDate(event.startDate) && isValidIsoDate(event.endDate) && event.endDate < event.startDate) {
      errors.push(`${label}: endDate es anterior a startDate.`);
    }

    if (isValidIsoDate(event.startDate) && isValidIsoDate(event.endDate)) {
      const expectedDuration = durationInDays(event.startDate, event.endDate);
      if (event.durationDays !== expectedDuration) {
        errors.push(`${label}.durationDays no coincide con las fechas.`);
      }
    }

    if (event.isLongRunning !== (event.durationDays >= LONG_RUNNING_THRESHOLD_DAYS)) {
      errors.push(`${label}.isLongRunning no coincide con la duración.`);
    }

    if (event.startTime !== null && !/^([01]\d|2[0-3]):[0-5]\d$/.test(event.startTime)) {
      errors.push(`${label}.startTime no es una hora HH:MM válida.`);
    }

    if (event.officialUrl !== null && !/^https:\/\//.test(event.officialUrl)) {
      errors.push(`${label}.officialUrl debe ser https o null.`);
    }
  });

  return { ok: errors.length === 0, errors };
}

export function assertValidAgenda(agenda) {
  const result = validateAgenda(agenda);
  if (!result.ok) {
    throw new Error(`La agenda normalizada no es válida:\n- ${result.errors.join('\n- ')}`);
  }
}
