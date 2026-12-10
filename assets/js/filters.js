import { addDays, diffDays, formatDayDate, getEffectiveDate } from './dates.js';

export const PERIODS = [
  {
    id: 'hoy',
    label: 'Hoy',
    subtitle: 'Planes para hoy en Bilbao',
  },
  {
    id: 'semana',
    label: 'Esta semana',
    subtitle: 'Siete días de cultura por delante',
  },
  {
    id: 'proximos',
    label: 'Próximos',
    subtitle: 'Lo que viene después de esta semana',
  },
  {
    id: 'en-curso',
    label: 'En curso',
    subtitle: 'Exposiciones y actividades de larga duración',
  },
];

const PERIOD_IDS = new Set(PERIODS.map((period) => period.id));

export function isValidPeriod(period) {
  return PERIOD_IDS.has(period);
}

export function getPeriodMeta(period) {
  return PERIODS.find((item) => item.id === period) ?? PERIODS[0];
}

export function filterByPeriod(events, period, today) {
  const weekEnd = addDays(today, 7);

  switch (period) {
    case 'hoy':
      return events.filter(
        (event) =>
          !event.isLongRunning &&
          event.startDate <= today &&
          event.endDate >= today,
      );

    case 'semana':
      return events.filter(
        (event) =>
          !event.isLongRunning &&
          event.startDate <= weekEnd &&
          event.endDate >= today,
      );

    case 'proximos':
      return events.filter(
        (event) => !event.isLongRunning && event.startDate > weekEnd,
      );

    case 'en-curso':
      return events.filter(
        (event) => event.isLongRunning && event.endDate >= today,
      );

    default:
      return [];
  }
}

export function getCounts(events, today) {
  return Object.fromEntries(
    PERIODS.map((period) => [
      period.id,
      filterByPeriod(events, period.id, today).length,
    ]),
  );
}

export function getDefaultPeriod(counts) {
  for (const period of ['hoy', 'semana', 'en-curso', 'proximos']) {
    if ((counts[period] ?? 0) > 0) return period;
  }
  return 'hoy';
}

function compareTime(a, b) {
  if (a.startTime && !b.startTime) return -1;
  if (!a.startTime && b.startTime) return 1;
  if (a.startTime && b.startTime) {
    const timeOrder = a.startTime.localeCompare(b.startTime);
    if (timeOrder !== 0) return timeOrder;
  }
  return a.title.localeCompare(b.title, 'es');
}

function sortForPeriod(events, period, today) {
  const sorted = [...events];

  if (period === 'en-curso') {
    sorted.sort((a, b) => {
      const endOrder = a.endDate.localeCompare(b.endDate);
      return endOrder !== 0 ? endOrder : a.title.localeCompare(b.title, 'es');
    });
    return sorted;
  }

  if (period === 'hoy') {
    sorted.sort(compareTime);
    return sorted;
  }

  sorted.sort((a, b) => {
    const dateOrder = getEffectiveDate(a, today).localeCompare(
      getEffectiveDate(b, today),
    );
    return dateOrder !== 0 ? dateOrder : compareTime(a, b);
  });
  return sorted;
}

function dayEyebrow(date, today) {
  const difference = diffDays(today, date);
  if (difference === 0) return 'Hoy';
  if (difference === 1) return 'Mañana';
  if (difference > 1 && difference <= 7) return 'Esta semana';
  return 'Próximos';
}

export function groupEvents(events, period, today) {
  if (!events.length) return [];

  if (period === 'en-curso') {
    return [
      {
        key: 'en-curso',
        eyebrow: 'Actividades permanentes',
        title: 'En curso',
        events: sortForPeriod(events, period, today),
      },
    ];
  }

  const grouped = new Map();

  for (const event of events) {
    const date = period === 'hoy' ? today : getEffectiveDate(event, today);
    if (!grouped.has(date)) grouped.set(date, []);
    grouped.get(date).push(event);
  }

  return [...grouped.entries()]
    .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
    .map(([date, group]) => ({
      key: date,
      eyebrow: period === 'hoy' ? 'Hoy' : dayEyebrow(date, today),
      title: formatDayDate(date, today),
      events: sortForPeriod(group, period, today),
    }));
}

export function getAlternativePeriod(period, counts) {
  const preferences = {
    hoy: ['semana', 'en-curso', 'proximos'],
    semana: ['hoy', 'en-curso', 'proximos'],
    proximos: ['en-curso', 'semana', 'hoy'],
    'en-curso': ['hoy', 'semana', 'proximos'],
  };

  const alternative = (preferences[period] ?? []).find(
    (id) => (counts[id] ?? 0) > 0,
  );

  return alternative ? getPeriodMeta(alternative) : null;
}
