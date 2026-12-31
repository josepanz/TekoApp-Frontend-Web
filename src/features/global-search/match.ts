/** Minúsculas y sin acentos, para comparar lo que se escribe con lo que se muestra. */
export function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

export interface Searchable {
  label: string;
  keywords?: readonly string[];
}

/**
 * Qué tan bien responde una entrada (menor es mejor) o `undefined` si no responde. Todas las
 * palabras de la consulta deben aparecer en el texto o en los sinónimos.
 */
export function scoreEntry(
  entry: Searchable,
  query: string,
): number | undefined {
  const needle = normalize(query);
  if (!needle) return 0;
  const tokens = needle.split(/\s+/);
  const label = normalize(entry.label);
  const keywords = (entry.keywords ?? []).map(normalize);
  const inLabel = (token: string) => label.includes(token);
  const inKeywords = (token: string) =>
    keywords.some((word) => word.includes(token));

  if (!tokens.every((token) => inLabel(token) || inKeywords(token))) {
    return undefined;
  }
  if (label.startsWith(needle)) return 0;
  if (label.split(/\s+/).some((word) => word.startsWith(needle))) return 1;
  return tokens.every(inLabel) ? 2 : 3;
}

/** Entradas que responden a la consulta, las mejores primero (a igualdad, orden original). */
export function filterEntries<T extends Searchable>(
  entries: readonly T[],
  query: string,
): T[] {
  return entries
    .map((entry) => ({ entry, score: scoreEntry(entry, query) }))
    .filter(
      (item): item is { entry: T; score: number } => item.score !== undefined,
    )
    .sort((a, b) => a.score - b.score)
    .map((item) => item.entry);
}
