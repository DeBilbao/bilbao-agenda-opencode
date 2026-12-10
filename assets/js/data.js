export async function loadAgenda() {
  const response = await fetch(new URL('../../data/agenda.json', import.meta.url), {
    cache: 'no-cache',
    headers: { accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`No se pudo cargar data/agenda.json (HTTP ${response.status}).`);
  }

  const agenda = await response.json();

  if (!agenda || !agenda.meta || !Array.isArray(agenda.events)) {
    throw new Error('El archivo de agenda no tiene el formato esperado.');
  }

  return agenda;
}
