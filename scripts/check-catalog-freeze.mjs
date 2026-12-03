#!/usr/bin/env node
/**
 * Guardrail de congelación de catálogo (propuesta).
 * No modifica archivos. Solo inspecciona git diff.
 *
 * Uso:
 *   node scripts/check-catalog-freeze.mjs
 *   CATALOG_CHANGE_APPROVED=1 node scripts/check-catalog-freeze.mjs
 *
 * Exit 0: sin cambios congelados, o override explícito.
 * Exit 1: hay cambios congelados sin override.
 */
import { execSync } from 'node:child_process';

const APPROVED = process.env.CATALOG_CHANGE_APPROVED === '1';
const FROZEN = [
  /^src\/data\/seed\.ts$/,
  /^public\/img\/.*\.(webp|png|jpe?g|avif|svg)$/i,
];

function getChangedFiles() {
  const cmds = [
    'git diff --name-only --cached',
    'git diff --name-only',
    'git diff --name-only --diff-filter=A --cached',
  ];
  const files = new Set();
  for (const cmd of cmds) {
    try {
      const out = execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
      for (const line of out.split(/\r?\n/)) {
        const f = line.trim().replace(/\\/g, '/');
        if (f) files.add(f);
      }
    } catch {
      // git no disponible o no es repo; no bloquear por infraestructura del guard.
    }
  }
  return [...files];
}

const changed = getChangedFiles();
const frozenTouched = changed.filter((f) => FROZEN.some((re) => re.test(f)));

if (frozenTouched.length === 0) {
  console.log('catalog-freeze: OK (sin cambios en rutas congeladas)');
  process.exit(0);
}

console.log('catalog-freeze: se detectaron cambios en rutas congeladas:');
for (const f of frozenTouched) console.log(` - ${f}`);

if (APPROVED) {
  console.log('catalog-freeze: override CATALOG_CHANGE_APPROVED=1 detectado. Continúa bajo responsabilidad explícita.');
  process.exit(0);
}

console.error('\nBloqueado. Si el cambio es intencional:');
console.error('  1) Documenta motivo y fuente/ERP.');
console.error('  2) Ejecuta con CATALOG_CHANGE_APPROVED=1 solo en el caso aprobado.');
console.error('  3) Actualiza docs/contraste-catalogo.json si aplica.');
process.exit(1);
