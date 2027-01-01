// Compuerta del job `semgrep` de .github/workflows/security.yml.
// Lee el SARIF generado por semgrep y falla (exit 1) si hay hallazgos de severidad ERROR.
// WARNING e INFO no bloquean: quedan visibles en code scanning.
import { readFileSync } from 'node:fs';

const archivo = process.argv[2] ?? 'semgrep.sarif';
const sarif = JSON.parse(readFileSync(archivo, 'utf8'));
const errores = sarif.runs
  .flatMap((run) => run.results ?? [])
  .filter((resultado) => resultado.level === 'error');

for (const r of errores) {
  const loc = r.locations?.[0]?.physicalLocation;
  console.log(
    `${r.ruleId} ${loc?.artifactLocation?.uri}:${loc?.region?.startLine}`,
  );
}
console.log(`semgrep: ${errores.length} hallazgo(s) de severidad ERROR`);
process.exit(errores.length > 0 ? 1 : 0);
