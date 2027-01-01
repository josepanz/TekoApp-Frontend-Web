export const MAX_RECENT = 8;

/** Los recientes son de cada usuario: en un navegador compartido no se ven los de otro. */
export const recentKey = (userKey: string): string =>
  `tekoapp:palette:recent:${userKey}`;

/** Claves usadas, la más nueva primero. Solo pantallas y acciones: nunca datos de personas. */
export function readRecent(userKey: string): string[] {
  try {
    const parsed: unknown = JSON.parse(
      localStorage.getItem(recentKey(userKey)) ?? '[]',
    );
    return Array.isArray(parsed)
      ? parsed
          .filter((item): item is string => typeof item === 'string')
          .slice(0, MAX_RECENT)
      : [];
  } catch {
    return [];
  }
}

export function addRecent(userKey: string, entry: string): void {
  const next = [
    entry,
    ...readRecent(userKey).filter((item) => item !== entry),
  ].slice(0, MAX_RECENT);
  try {
    localStorage.setItem(recentKey(userKey), JSON.stringify(next));
  } catch {
    // Sin almacenamiento (modo privado o cuota llena) no hay recientes.
  }
}
