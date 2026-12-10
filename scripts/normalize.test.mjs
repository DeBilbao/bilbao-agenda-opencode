import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import {
  buildTitle,
  cleanText,
  computeStatus,
  decodeHtmlEntities,
  durationInDays,
  extractStartTime,
  getTitleLines,
  getTodayIso,
  isSuspiciousObservations,
  normalizeDistricts,
  normalizeEvent,
  normalizeFeed,
  normalizeLegend,
  normalizeOfficialUrl,
  parseSourceDate,
  parseSourceJson,
  sanitizeJsonControlChars,
  validateAgenda,
} from './normalize.mjs';

const fixture = readFileSync(new URL('../EventosInfoBilbao.json', import.meta.url), 'utf8');

function normalizeFixture() {
  return normalizeFeed(fixture, {
    generatedAt: '2026-12-10T10:00:00.000Z',
    today: '2026-12-10',
  });
}

function makeRawEvent(overrides = {}) {
  return {
    id: 'evento-1',
    titulo: 'Evento de prueba',
    fecha_desde: '10-12-2026',
    fecha_hasta: '10-12-2026',
    hora: '20:00',
    tipo: 'Música',
    lugar: 'Sala de prueba',
    direccion: 'Calle de prueba 1',
    observaciones: '',
    info: '',
    leyenda: [{ tipo: 'Evento gratuito' }, { idioma: 'Evento en castellano' }],
    distritos: [{ distrito: 'Abando' }],
    parametros: 'https://www.bilbao.eus/evento?id=1&amp;language=es',
    ...overrides,
  };
}

test('convierte en JSON válido un feed con saltos de línea y tabuladores interiores', () => {
  const raw = `\uFEFF[
    {"id":"1","titulo":"Hola\r\nmundo","observaciones":"a\tb"}
  ]`;
  const parsed = parseSourceJson(raw);

  assert.equal(sanitizeJsonControlChars(raw).includes('\r'), false);
  assert.equal(parsed[0].titulo, 'Hola\r\nmundo');
  assert.equal(parsed[0].observaciones, 'a\tb');
});

test('decodifica entidades HTML habituales y numéricas', () => {
  assert.equal(decodeHtmlEntities('M&uacute;sica &amp; danza'), 'Música & danza');
  assert.equal(decodeHtmlEntities('&#39;hola&#x27;'), "'hola'");
  assert.equal(decodeHtmlEntities('&nbsp;'), '\u00a0');
  assert.equal(decodeHtmlEntities('&entidad-desconocida;'), '&entidad-desconocida;');
});

test('limpia espacios y conserva las líneas del título', () => {
  assert.equal(cleanText('  Kafe\tAntzokia.\r\nKontzertua  '), 'Kafe Antzokia. Kontzertua');
  assert.deepEqual(getTitleLines('Kafe Antzokia.\r\nKontzertua. Etzakit.'), [
    'Kafe Antzokia.',
    'Kontzertua. Etzakit.',
  ]);
});

test('elimina el nombre del lugar cuando repite la primera línea del título', () => {
  assert.equal(
    buildTitle(['Kafe Antzokia.', 'Kontzertua. Etzakit.'], 'Kafe Antzokia'),
    'Kontzertua. Etzakit.',
  );
  assert.equal(
    buildTitle(['Kontzertua. Hard GZ.'], 'Santana 27'),
    'Kontzertua. Hard GZ.',
  );
});

test('convierte fechas DD-MM-AAAA a ISO y rechaza fechas imposibles', () => {
  assert.equal(parseSourceDate('10-12-2026'), '2026-12-10');
  assert.equal(parseSourceDate('1-2-2026'), '2026-02-01');
  assert.equal(parseSourceDate('31-02-2026'), null);
  assert.equal(parseSourceDate('2026-12-10'), null);
  assert.equal(parseSourceDate(''), null);
});

test('extrae la primera hora detectable del texto libre', () => {
  assert.equal(extractStartTime('21:00'), '21:00');
  assert.equal(extractStartTime('20:00/19:00'), '20:00');
  assert.equal(extractStartTime('Día 10, 20:30. Día 11, 19:30/20:30'), '20:30');
  assert.equal(extractStartTime('Astelehenetik ostegunera'), null);
  assert.equal(extractStartTime(null), null);
});

test('normaliza precio, idioma y distritos', () => {
  assert.deepEqual(normalizeLegend([{ tipo: 'Evento gratuito' }, { idioma: 'Evento en euskera' }]), {
    isFree: true,
    priceLabel: 'Evento gratuito',
    language: 'eu',
    languageLabel: 'Evento en euskera',
  });

  assert.deepEqual(
    normalizeLegend([{ tipo: 'Evento de pago' }, { idioma: 'Evento bilingüe (Euskera y Castellano)' }]),
    {
      isFree: false,
      priceLabel: 'Evento de pago',
      language: 'bilingual',
      languageLabel: 'Evento bilingüe (Euskera y Castellano)',
    },
  );

  assert.deepEqual(normalizeDistricts([{ distrito: 'Abando' }, { distrito: '' }, { distrito: 'Deusto' }]), {
    district: 'Abando',
    districts: ['Abando', 'Deusto'],
  });
  assert.deepEqual(normalizeDistricts(null), { district: null, districts: [] });
});

test('normaliza la URL oficial y elimina entidades', () => {
  assert.equal(
    normalizeOfficialUrl('http://www.bilbao.net/cs/Satellite?c=BIO_Evento_FA&amp;cid=1'),
    'https://www.bilbao.eus/cs/Satellite?c=BIO_Evento_FA&cid=1',
  );
  assert.equal(normalizeOfficialUrl('javascript:alert(1)'), null);
  assert.equal(normalizeOfficialUrl(''), null);
});

test('detecta observaciones genéricas ajenas al programa de infancia', () => {
  const generic = '<p>Programa Gabongune y Gabonkide. Inscripción abierta.</p>';
  assert.equal(isSuspiciousObservations(generic, 'Red de Caminantes de diciembre'), true);
  assert.equal(isSuspiciousObservations(generic, 'Gabongune y Gabonkide 2026'), false);
});

test('calcula duración, estado y hora de Madrid', () => {
  assert.equal(durationInDays('2026-12-09', '2026-12-11'), 2);
  assert.equal(computeStatus('2026-12-09', '2026-12-10', '2026-12-10'), 'ongoing');
  assert.equal(computeStatus('2026-12-11', '2026-12-11', '2026-12-10'), 'upcoming');
  assert.equal(computeStatus('2026-12-09', '2026-12-09', '2026-12-10'), 'past');
  assert.equal(getTodayIso('UTC', new Date('2026-12-10T23:00:00Z')), '2026-12-10');
  assert.equal(getTodayIso('Europe/Madrid', new Date('2026-12-10T23:00:00Z')), '2026-12-11');
});

test('normaliza el feed completo de referencia y lo valida', () => {
  const { agenda, warnings, skipped } = normalizeFixture();

  assert.equal(agenda.events.length, 30);
  assert.equal(agenda.meta.count, 30);
  assert.equal(skipped, 0);
  assert.equal(validateAgenda(agenda).ok, true);
  assert.ok(warnings.some((warning) => warning.includes('Gabongune')));

  const hardGz = agenda.events.find((event) => event.id === '1279251721325');
  assert.equal(hardGz.title, 'Kontzertua. Hard GZ.');
  assert.equal(hardGz.startTime, '21:00');
  assert.equal(hardGz.isFree, false);
  assert.equal(hardGz.language, 'es');
  assert.equal(hardGz.district, null);
  assert.match(hardGz.officialUrl, /^https:\/\/www\.bilbao\.eus\//);
  assert.equal(hardGz.officialUrl.includes('&amp;'), false);

  const kafe = agenda.events.find((event) => event.id === '1279251720559');
  assert.equal(kafe.title, 'Kontzertua. Etzakit.');
  assert.deepEqual(kafe.titleLines, ['Kafe Antzokia.', 'Kontzertua. Etzakit.']);

  const longRunning = agenda.events.find((event) => event.id === '1279239720707');
  assert.equal(longRunning.isLongRunning, true);
  assert.equal(longRunning.status, 'ongoing');
  assert.ok(longRunning.durationDays > 90);

  const suspicious = agenda.events.find((event) => event.id === '1279249493112');
  assert.equal(suspicious.title, 'EUSKAL MUSEOA. Ra Asensi. ”Uhinak / Ondas”.');
  assert.equal(suspicious.descriptionHtml, '');

  const gabongune = agenda.events.find((event) => event.id === '1279251715732');
  assert.notEqual(gabongune.descriptionHtml, '');
});

test('ordena por fecha y hora, dejando sin hora al final del día', () => {
  const { agenda } = normalizeFeed(
    [
      makeRawEvent({ id: 'sin-hora', titulo: 'Sin hora', hora: null }),
      makeRawEvent({ id: 'tarde', titulo: 'Tarde', hora: '21:00' }),
      makeRawEvent({ id: 'manana', titulo: 'Mañana', hora: '09:00' }),
    ],
    { generatedAt: '2026-12-10T10:00:00.000Z', today: '2026-12-10' },
  );

  assert.deepEqual(
    agenda.events.map((event) => event.id),
    ['manana', 'tarde', 'sin-hora'],
  );
});

test('descarta eventos inválidos sin romper el resto del feed', () => {
  const { agenda, skipped, warnings } = normalizeFeed(
    [makeRawEvent(), makeRawEvent({ id: 'sin-fecha', fecha_desde: 'no-es-fecha' })],
    { generatedAt: '2026-12-10T10:00:00.000Z', today: '2026-12-10' },
  );

  assert.equal(agenda.events.length, 1);
  assert.equal(skipped, 1);
  assert.ok(warnings.some((warning) => warning.includes('sin-fecha')));
});

test('valida una agenda normalizada y detecta duplicados', () => {
  const { agenda } = normalizeFixture();
  assert.equal(validateAgenda(agenda).ok, true);

  const duplicated = {
    ...agenda,
    events: [agenda.events[0], agenda.events[0]],
    meta: { ...agenda.meta, count: 2 },
  };
  const result = validateAgenda(duplicated);
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((error) => error.includes('duplicado')));
});

test('normalizeEvent exige id y título', () => {
  assert.throws(() => normalizeEvent(makeRawEvent({ id: '' })), /id/);
  assert.throws(() => normalizeEvent(makeRawEvent({ titulo: '' })), /título/);
});
