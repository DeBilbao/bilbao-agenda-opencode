import {
  formatDayNumber,
  formatEventRange,
  formatMonthShort,
} from './dates.js';
import { getAlternativePeriod, getPeriodMeta } from './filters.js';
import { escapeHtml, formatPlanCount } from './utils.js';

const SOURCE_URL =
  'https://www.bilbao.eus/opendata/es/catalogo/dato-agenda-cultural';

const ICON_CLOCK = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="9"></circle>
    <path d="M12 7v5l3 2"></path>
  </svg>`;

const ICON_PIN = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"></path>
    <circle cx="12" cy="10" r="2.5"></circle>
  </svg>`;

const ICON_CALENDAR = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <rect x="3" y="5" width="18" height="16" rx="2"></rect>
    <path d="M16 3v4M8 3v4M3 11h18"></path>
  </svg>`;

function getDateBadge(event) {
  if (event.isLongRunning) {
    return { top: 'En', bottom: 'curso', modifier: ' is-long' };
  }

  if (event.startDate === event.endDate) {
    return {
      top: formatDayNumber(event.startDate),
      bottom: formatMonthShort(event.startDate),
      modifier: '',
    };
  }

  const sameMonth = event.startDate.slice(0, 7) === event.endDate.slice(0, 7);
  if (sameMonth) {
    return {
      top: `${formatDayNumber(event.startDate)}–${formatDayNumber(event.endDate)}`,
      bottom: formatMonthShort(event.startDate),
      modifier: ' is-range',
    };
  }

  return {
    top: formatDayNumber(event.startDate),
    bottom: formatMonthShort(event.startDate),
    modifier: '',
  };
}

function renderMetaItem(icon, text, title = text) {
  return `
    <li class="event-card__meta-item">
      ${icon}
      <span class="event-card__meta-text" title="${escapeHtml(title)}">${escapeHtml(text)}</span>
    </li>`;
}

function renderEventCard(event, { today }) {
  const badge = getDateBadge(event);
  const timeText = event.hasTime && event.timeLabel ? event.timeLabel : 'Consultar horario';
  const place = event.venue || event.address || null;
  const range = formatEventRange(event, today);

  const meta = [renderMetaItem(ICON_CLOCK, timeText)];
  if (place) meta.push(renderMetaItem(ICON_PIN, place));
  if (range) meta.push(renderMetaItem(ICON_CALENDAR, range));

  const tags = [];
  if (event.isFree === true) {
    tags.push('<span class="tag tag--free">Gratis</span>');
  } else if (event.isFree === false) {
    tags.push('<span class="tag tag--paid">De pago</span>');
  }
  if (event.district) {
    tags.push(`<span class="tag tag--district">${escapeHtml(event.district)}</span>`);
  }

  return `
    <article
      class="event-card"
      data-type="${escapeHtml(event.typeSlug)}"
      data-event-id="${escapeHtml(event.id)}"
      aria-labelledby="event-title-${escapeHtml(event.id)}"
    >
      <time class="event-card__date" datetime="${escapeHtml(event.startDate)}">
        <span class="event-card__day${badge.modifier}">${escapeHtml(badge.top)}</span>
        <span class="event-card__month">${escapeHtml(badge.bottom)}</span>
      </time>
      <div class="event-card__body">
        <div class="event-card__topline">
          <span class="event-card__type">${escapeHtml(event.type)}</span>
        </div>
        <h4 class="event-card__title" id="event-title-${escapeHtml(event.id)}" title="${escapeHtml(event.title)}">
          ${escapeHtml(event.title)}
        </h4>
        <ul class="event-card__meta">
          ${meta.join('')}
        </ul>
        ${tags.length ? `<div class="event-card__footer">${tags.join('')}</div>` : ''}
      </div>
    </article>`;
}

function renderDayGroup(group, context) {
  const groupId = `group-${escapeHtml(group.key)}`;
  const cards = group.events
    .map((event) => renderEventCard(event, context))
    .join('');

  return `
    <section class="day-group" aria-labelledby="${groupId}">
      <header class="day-group__heading">
        <div>
          <p class="day-group__eyebrow">${escapeHtml(group.eyebrow)}</p>
          <h3 class="day-group__title" id="${groupId}">${escapeHtml(group.title)}</h3>
        </div>
        <p class="day-group__count">${escapeHtml(formatPlanCount(group.events.length))}</p>
      </header>
      <div class="event-grid">
        ${cards}
      </div>
    </section>`;
}

export function renderAgenda(groups, context) {
  return groups.map((group) => renderDayGroup(group, context)).join('');
}

export function renderEmptyState(period, counts) {
  const meta = getPeriodMeta(period);
  const alternative = getAlternativePeriod(period, counts);

  let title = `No hay planes para ${meta.label.toLowerCase()}.`;
  if (period === 'proximos') title = 'No hay planes próximamente.';
  if (period === 'en-curso') title = 'No hay actividades permanentes ahora mismo.';

  return `
    <div class="status" role="status">
      <span class="status__mark" aria-hidden="true">·</span>
      <p class="status__eyebrow">Sin planes</p>
      <h3>${escapeHtml(title)}</h3>
      <p>
        La agenda municipal puede cambiar. Prueba con otro periodo o consulta la
        información oficial para no perderte nada.
      </p>
      <div class="status__actions">
        ${
          alternative
            ? `<button class="button" type="button" data-go-period="${escapeHtml(alternative.id)}">
                Ver ${escapeHtml(alternative.label.toLowerCase())}
              </button>`
            : ''
        }
        <a class="button button--ghost" href="${SOURCE_URL}" target="_blank" rel="noopener noreferrer">
          Fuente oficial
        </a>
      </div>
    </div>`;
}

export function renderErrorState() {
  return `
    <div class="status status--error" role="alert">
      <span class="status__mark" aria-hidden="true">!</span>
      <p class="status__eyebrow">Error de carga</p>
      <h3>No hemos podido cargar la agenda.</h3>
      <p>
        Comprueba tu conexión e inténtalo de nuevo. La información oficial sigue
        disponible en bilbao.eus.
      </p>
      <div class="status__actions">
        <button class="button" type="button" data-action="retry">Reintentar</button>
        <a class="button button--ghost" href="${SOURCE_URL}" target="_blank" rel="noopener noreferrer">
          Fuente oficial
        </a>
      </div>
    </div>`;
}

function skeletonCard() {
  return `
    <div class="skeleton-card">
      <span class="skeleton-block skeleton-block--date"></span>
      <span class="skeleton-block skeleton-block--title"></span>
      <span class="skeleton-block skeleton-block--line"></span>
      <span class="skeleton-block skeleton-block--line short"></span>
    </div>`;
}

export function renderSkeleton() {
  return `
    <div class="skeleton-grid" aria-hidden="true">
      ${Array.from({ length: 6 }, skeletonCard).join('')}
    </div>
    <p class="sr-only">Cargando la agenda cultural de Bilbao…</p>`;
}
