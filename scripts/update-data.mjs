#!/usr/bin/env node
/**
 * Descarga el feed oficial, lo normaliza, lo valida y escribe data/agenda.json.
 *
 * Uso:
 *   node scripts/update-data.mjs
 *   node scripts/update-data.mjs --file EventosInfoBilbao.json
 */

import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_LICENSE,
  DEFAULT_LICENSE_URL,
  DEFAULT_SOURCE_NAME,
  DEFAULT_SOURCE_URL,
  assertValidAgenda,
  getTodayIso,
  normalizeFeed,
  parseSourceJson,
} from './normalize.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const SOURCE_DIR = path.join(DATA_DIR, 'source');
const OUTPUT_FILE = path.join(DATA_DIR, 'agenda.json');

const FETCH_ATTEMPTS = 3;
const FETCH_TIMEOUT_MS = 20_000;

function usage() {
  console.log(`Uso:
  node scripts/update-data.mjs
  node scripts/update-data.mjs --file <ruta-al-json>

Opciones:
  --file <ruta>   Usa un archivo local en lugar de descargar el feed oficial.
  --help          Muestra esta ayuda.`);
}

function readOption(name) {
  const index = process.argv.indexOf(name);
  return index === -1 ? null : process.argv[index + 1] ?? null;
}

async function fetchFeed(url) {
  let lastError = null;

  for (let attempt = 1; attempt <= FETCH_ATTEMPTS; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          'user-agent': 'BilbaoAgenda/0.1 (+https://github.com/DeBilbao/bilbao-agenda)',
          accept: 'application/json,text/plain;q=0.9,*/*;q=0.8',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status} ${response.statusText}`);
      }

      return await response.text();
    } catch (error) {
      lastError = error;
      if (attempt < FETCH_ATTEMPTS) {
        const waitMs = attempt * 1_000;
        console.warn(`Intento ${attempt}/${FETCH_ATTEMPTS} fallido: ${error.message}. Reintentando en ${waitMs} ms…`);
        await new Promise((resolve) => setTimeout(resolve, waitMs));
      }
    } finally {
      clearTimeout(timer);
    }
  }

  throw new Error(`No se pudo descargar el feed tras ${FETCH_ATTEMPTS} intentos: ${lastError?.message ?? 'error desconocido'}`);
}

async function writeAtomic(file, contents) {
  const temporary = `${file}.tmp-${process.pid}`;
  await writeFile(temporary, contents, 'utf8');
  await rename(temporary, file);
}

async function main() {
  if (process.argv.includes('--help')) {
    usage();
    return;
  }

  const localFile = readOption('--file');
  let rawText;
  let sourceDescription;

  if (localFile) {
    const absolutePath = path.resolve(process.cwd(), localFile);
    rawText = await readFile(absolutePath, 'utf8');
    sourceDescription = absolutePath;
  } else {
    console.log('Descargando feed oficial…');
    rawText = await fetchFeed(DEFAULT_SOURCE_URL);
    sourceDescription = DEFAULT_SOURCE_URL;
  }

  // Valida el parseo antes de continuar para dar un error temprano y claro.
  const rawEvents = parseSourceJson(rawText);
  console.log(`Feed leído: ${rawEvents.length} eventos.`);

  const now = new Date();
  const todayIso = getTodayIso('Europe/Madrid', now);
  const { agenda, warnings, skipped } = normalizeFeed(rawEvents, {
    generatedAt: now.toISOString(),
    today: todayIso,
    sourceUrl: DEFAULT_SOURCE_URL,
    sourceName: DEFAULT_SOURCE_NAME,
    license: DEFAULT_LICENSE,
    licenseUrl: DEFAULT_LICENSE_URL,
  });

  assertValidAgenda(agenda);

  await mkdir(SOURCE_DIR, { recursive: true });
  const sourceCopy = path.join(SOURCE_DIR, `agenda-${todayIso}.json`);
  await writeFile(sourceCopy, rawText, 'utf8');
  await writeAtomic(OUTPUT_FILE, `${JSON.stringify(agenda, null, 2)}\n`);

  console.log('');
  console.log('Agenda actualizada');
  console.log(`  Eventos:       ${agenda.events.length}`);
  console.log(`  Descartados:   ${skipped}`);
  console.log(`  Advertencias:  ${warnings.length}`);
  console.log(`  Generado:      ${agenda.meta.generatedAt}`);
  console.log(`  Fuente:        ${sourceDescription}`);
  console.log(`  Salida:        ${path.relative(ROOT_DIR, OUTPUT_FILE)}`);
  console.log(`  Copia fuente:  ${path.relative(ROOT_DIR, sourceCopy)}`);

  if (warnings.length) {
    console.log('');
    console.log('Advertencias:');
    for (const warning of warnings) console.log(`  - ${warning}`);
  }
}

main().catch((error) => {
  console.error(`\nError: ${error.message}`);
  console.error('No se ha modificado data/agenda.json.');
  process.exitCode = 1;
});
