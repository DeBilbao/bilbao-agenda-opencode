const DAY_MS = 86_400_000;

const longDateFormatter = new Intl.DateTimeFormat('es-ES', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

const dayDateFormatter = new Intl.DateTimeFormat('es-ES', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
});

const dayDateWithYearFormatter = new Intl.DateTimeFormat('es-ES', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

const weekdayFormatter = new Intl.DateTimeFormat('es-ES', {
  weekday: 'long',
  timeZone: 'UTC',
});

const shortDateFormatter = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

const shortDateWithYearFormatter = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const monthFormatter = new Intl.DateTimeFormat('es-ES', {
  month: 'short',
  timeZone: 'UTC',
});

const generatedDayFormatter = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'short',
  timeZone: 'Europe/Madrid',
});

const generatedTimeFormatter = new Intl.DateTimeFormat('es-ES', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Madrid',
});

function capitalize(value) {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : value;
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

export function parseIsoDate(isoDate) {
  const [year, month, day] = String(isoDate).split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12));
}

export function addDays(isoDate, days) {
  const date = parseIsoDate(isoDate);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function diffDays(fromIso, toIso) {
  const from = parseIsoDate(fromIso);
  const to = parseIsoDate(toIso);
  return Math.round((to - from) / DAY_MS);
}

export function formatFullDate(isoDate) {
  return capitalize(longDateFormatter.format(parseIsoDate(isoDate)));
}

export function formatDayDate(isoDate, referenceIso) {
  const date = parseIsoDate(isoDate);
  const sameYear = isoDate.slice(0, 4) === referenceIso.slice(0, 4);
  return capitalize(
    (sameYear ? dayDateFormatter : dayDateWithYearFormatter).format(date),
  );
}

export function formatWeekday(isoDate) {
  return capitalize(weekdayFormatter.format(parseIsoDate(isoDate)));
}

export function formatDayNumber(isoDate) {
  return String(Number(isoDate.slice(8, 10)));
}

export function formatMonthShort(isoDate) {
  return monthFormatter
    .format(parseIsoDate(isoDate))
    .replace(/\.$/, '')
    .toUpperCase();
}

export function formatShortDate(isoDate, { includeYear = false } = {}) {
  const date = parseIsoDate(isoDate);
  return (includeYear ? shortDateWithYearFormatter : shortDateFormatter)
    .format(date)
    .replace(/\.$/, '');
}

export function formatDateRange(startDate, endDate) {
  if (startDate === endDate) return formatFullDate(startDate);

  const [startYear, startMonth, startDay] = startDate.split('-');
  const [endYear, endMonth, endDay] = endDate.split('-');
  const startMonthName = new Intl.DateTimeFormat('es-ES', {
    month: 'long',
    timeZone: 'UTC',
  }).format(parseIsoDate(startDate));
  const endMonthName = new Intl.DateTimeFormat('es-ES', {
    month: 'long',
    timeZone: 'UTC',
  }).format(parseIsoDate(endDate));

  if (startYear === endYear && startMonth === endMonth) {
    return `Del ${Number(startDay)} al ${Number(endDay)} de ${startMonthName} de ${startYear}`;
  }

  if (startYear === endYear) {
    return `Del ${Number(startDay)} de ${startMonthName} al ${Number(endDay)} de ${endMonthName} de ${startYear}`;
  }

  return `Del ${Number(startDay)} de ${startMonthName} de ${startYear} al ${Number(endDay)} de ${endMonthName} de ${endYear}`;
}

export function formatEventRange(event, today) {
  if (event.startDate === event.endDate) return null;

  const endYearDifferent = event.endDate.slice(0, 4) !== today.slice(0, 4);
  const endLabel = formatShortDate(event.endDate, { includeYear: endYearDifferent });

  if (event.isLongRunning || (event.startDate < today && event.endDate >= today)) {
    return `Hasta el ${endLabel}`;
  }

  return `Del ${formatShortDate(event.startDate)} al ${endLabel}`;
}

export function formatGeneratedAt(isoDate) {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return null;
  return `el ${generatedDayFormatter.format(date)} a las ${generatedTimeFormatter.format(date)}`;
}

export function isOlderThan(isoDate, hours = 48) {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return false;
  return Date.now() - date.getTime() > hours * 3_600_000;
}

export function getEffectiveDate(event, today) {
  return event.startDate < today && event.endDate >= today ? today : event.startDate;
}
