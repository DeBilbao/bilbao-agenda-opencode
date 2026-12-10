import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import {
  addDays,
  formatDateRange,
  formatEventRange,
  formatFullDate,
  getTodayIso,
} from '../assets/js/dates.js';
import {
  filterByPeriod,
  getCounts,
  getDefaultPeriod,
  groupEvents,
} from '../assets/js/filters.js';
import {
  renderAgenda,
  renderEmptyState,
  renderErrorState,
} from '../assets/js/render.js';
import { escapeHtml, formatPlanCount } from '../assets/js/utils.js';

const agenda = JSON.parse(
  readFileSync(new URL('../data/agenda.json', import.meta.url), 'utf8'),
);
const today = '2026-12-10';

test('calcula los contadores de cada periodo con los datos reales', () => {
  const counts = getCounts(agenda.events, today);

  assert.equal(counts.hoy, 19);
  assert.equal(counts.semana, 19);
  assert.equal(counts.proximos, 0);
  assert.equal(counts['en-curso'], 11);
  assert.equal(getDefaultPeriod(counts), 'hoy');
});

test('filtra hoy sin incluir actividades de larga duración', () => {
  const events = filterByPeriod(agenda.events, 'hoy', today);

  assert.equal(events.length, 19);
  assert.ok(events.every((event) => !event.isLongRunning));
  assert.ok(events.every((event) => event.startDate <= today && event.endDate >= today));
});

test('agrupa los planes de hoy en un único bloque', () => {
  const events = filterByPeriod(agenda.events, 'hoy', today);
  const groups = groupEvents(events, 'hoy', today);

  assert.equal(groups.length, 1);
  assert.equal(groups[0].key, today);
  assert.equal(groups[0].eyebrow, 'Hoy');
  assert.match(groups[0].title, /Jueves, 10 de diciembre/);
  assert.equal(groups[0].events.length, 19);
});

test('agrupa las actividades en curso en un bloque independiente', () => {
  const events = filterByPeriod(agenda.events, 'en-curso', today);
  const groups = groupEvents(events, 'en-curso', today);

  assert.equal(groups.length, 1);
  assert.equal(groups[0].key, 'en-curso');
  assert.equal(groups[0].title, 'En curso');
  assert.equal(groups[0].events.length, 11);
});

test('formatea fechas y rangos en español', () => {
  assert.equal(formatFullDate('2026-12-10'), 'Jueves, 10 de diciembre de 2026');
  assert.equal(
    formatDateRange('2026-12-09', '2026-12-11'),
    'Del 9 al 11 de diciembre de 2026',
  );
  assert.equal(
    formatDateRange('2026-12-30', '2027-01-02'),
    'Del 30 de diciembre de 2026 al 2 de enero de 2027',
  );
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(getTodayIso('UTC', new Date('2026-12-10T23:00:00Z')), '2026-12-10');
  assert.equal(getTodayIso('Europe/Madrid', new Date('2026-12-10T23:00:00Z')), '2026-12-11');
});

test('describe el rango visible de una actividad de larga duración', () => {
  const longRunning = agenda.events.find((event) => event.id === '1279239720707');
  assert.equal(formatEventRange(longRunning, today), 'Hasta el 31 dic');
});

test('renderiza tarjetas con datos escapados y atributos de categoría', () => {
  const events = filterByPeriod(agenda.events, 'hoy', today);
  const html = renderAgenda(groupEvents(events, 'hoy', today), {
    today,
    period: 'hoy',
  });

  assert.match(html, /class="event-card"/);
  assert.match(html, /data-type="musica"/);
  assert.match(html, /data-event-id=/);
  assert.match(html, /Gratis|De pago/);
  assert.doesNotMatch(html, /undefined/);
});

test('los estados vacío y error ofrecen acciones útiles', () => {
  const counts = getCounts(agenda.events, today);
  const empty = renderEmptyState('proximos', counts);
  const error = renderErrorState();

  assert.match(empty, /No hay planes próximamente/);
  assert.match(empty, /data-go-period="en-curso"/);
  assert.match(error, /data-action="retry"/);
  assert.match(error, /Fuente oficial/);
});

test('escapa HTML y pluraliza correctamente', () => {
  assert.equal(
    escapeHtml('<script>alert("x")</script>'),
    '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;',
  );
  assert.equal(formatPlanCount(1), '1 plan');
  assert.equal(formatPlanCount(12), '12 planes');
});
