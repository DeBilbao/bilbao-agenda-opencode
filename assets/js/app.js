import { loadAgenda } from './data.js';
import {
  formatDayNumber,
  formatFullDate,
  formatGeneratedAt,
  formatMonthShort,
  formatWeekday,
  getTodayIso,
  isOlderThan,
} from './dates.js';
import {
  filterByPeriod,
  getCounts,
  getDefaultPeriod,
  getPeriodMeta,
  groupEvents,
  isValidPeriod,
} from './filters.js';
import {
  renderAgenda,
  renderEmptyState,
  renderErrorState,
  renderSkeleton,
} from './render.js';
import { formatPlanCount } from './utils.js';

const elements = {
  agenda: document.querySelector('#agenda'),
  content: document.querySelector('#agenda-content'),
  subtitle: document.querySelector('#agenda-subtitle'),
  results: document.querySelector('#results-count'),
  tabs: document.querySelector('#period-tabs'),
  tabButtons: [...document.querySelectorAll('[data-period]')],
  heroDate: document.querySelector('#hero-date'),
  todayDay: document.querySelector('#today-day'),
  todayMonth: document.querySelector('#today-month'),
  todayWeekday: document.querySelector('#today-weekday'),
  todayCount: document.querySelector('#today-count'),
  dataUpdated: document.querySelector('#data-updated'),
  footerUpdated: document.querySelector('#footer-updated'),
};

const state = {
  agenda: null,
  period: null,
  today: getTodayIso(),
  counts: null,
};

function readPeriodFromUrl() {
  return new URLSearchParams(window.location.search).get('periodo');
}

function syncPeriodToUrl(period) {
  const url = new URL(window.location.href);
  url.searchParams.set('periodo', period);
  window.history.replaceState({ period }, '', url);
}

function setLoading() {
  elements.agenda.setAttribute('aria-busy', 'true');
  elements.content.innerHTML = renderSkeleton();
  elements.results.textContent = 'Cargando planes…';
  elements.subtitle.textContent = 'Cargando la agenda…';
}

function renderHero() {
  const todayCount = state.counts.hoy ?? 0;

  elements.heroDate.textContent = formatFullDate(state.today);
  elements.todayDay.textContent = formatDayNumber(state.today);
  elements.todayMonth.textContent = formatMonthShort(state.today);
  elements.todayWeekday.textContent = formatWeekday(state.today);
  elements.todayCount.innerHTML = `<strong>${todayCount}</strong> ${
    todayCount === 1 ? 'plan hoy' : 'planes hoy'
  }`;
}

function renderFreshness(meta) {
  const generatedAt = formatGeneratedAt(meta.generatedAt);
  if (!generatedAt) return;

  const stale = isOlderThan(meta.generatedAt, 48);
  elements.dataUpdated.textContent = stale
    ? `Datos actualizados por última vez ${generatedAt}`
    : `Actualizado ${generatedAt}`;
  elements.dataUpdated.classList.toggle('is-stale', stale);
  elements.footerUpdated.textContent = `Datos ${generatedAt}`;
}

function renderTabs(counts) {
  for (const button of elements.tabButtons) {
    const period = button.dataset.period;
    const count = counts[period] ?? 0;
    const label = getPeriodMeta(period).label;
    const countElement = button.querySelector('[data-count]');

    if (countElement) countElement.textContent = count;
    button.setAttribute('aria-pressed', String(period === state.period));
    button.setAttribute('aria-label', `${label}: ${formatPlanCount(count)}`);
  }
}

function renderView() {
  const events = filterByPeriod(state.agenda.events, state.period, state.today);
  const groups = groupEvents(events, state.period, state.today);
  const meta = getPeriodMeta(state.period);

  elements.agenda.setAttribute('aria-busy', 'false');
  elements.content.innerHTML = groups.length
    ? renderAgenda(groups, { today: state.today, period: state.period })
    : renderEmptyState(state.period, state.counts);
  elements.results.textContent = formatPlanCount(events.length);
  elements.subtitle.textContent = meta.subtitle;
  document.title = `${meta.label} — Bilbao Agenda`;
}

function renderAll() {
  state.counts = getCounts(state.agenda.events, state.today);
  renderHero();
  renderFreshness(state.agenda.meta);
  renderTabs(state.counts);
  renderView();
}

function setPeriod(period, { updateUrl = true } = {}) {
  if (!state.agenda || !isValidPeriod(period)) return;

  state.period = period;
  if (updateUrl) syncPeriodToUrl(period);
  renderTabs(state.counts);
  renderView();
}

function showError() {
  elements.agenda.setAttribute('aria-busy', 'false');
  elements.content.innerHTML = renderErrorState();
  elements.results.textContent = 'No disponible';
  elements.subtitle.textContent = 'La agenda no está disponible';
  document.title = 'Error — Bilbao Agenda';
}

async function load() {
  setLoading();

  try {
    const agenda = await loadAgenda();
    state.agenda = agenda;
    state.today = getTodayIso();
    state.counts = getCounts(agenda.events, state.today);

    const requestedPeriod = readPeriodFromUrl();
    state.period = isValidPeriod(requestedPeriod)
      ? requestedPeriod
      : getDefaultPeriod(state.counts);

    renderAll();
  } catch (error) {
    console.error(error);
    showError();
  }
}

function bindEvents() {
  elements.tabs.addEventListener('click', (event) => {
    const button = event.target.closest('[data-period]');
    if (button) setPeriod(button.dataset.period);
  });

  elements.content.addEventListener('click', (event) => {
    const retry = event.target.closest('[data-action="retry"]');
    if (retry) {
      load();
      return;
    }

    const goToPeriod = event.target.closest('[data-go-period]');
    if (goToPeriod) setPeriod(goToPeriod.dataset.goPeriod);
  });

  window.addEventListener('popstate', () => {
    if (!state.agenda) return;

    const requestedPeriod = readPeriodFromUrl();
    state.period = isValidPeriod(requestedPeriod)
      ? requestedPeriod
      : getDefaultPeriod(state.counts);
    renderTabs(state.counts);
    renderView();
  });
}

function init() {
  bindEvents();
  load();
}

init();
