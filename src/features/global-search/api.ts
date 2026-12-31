// Búsqueda de datos de la paleta — ver openspec/specs/admin-global-search.md. No existe ningún
// endpoint agregador (`GET /admin/search`) en el backend, así que este feature no hace una
// llamada propia: agrega client-side los dos listados que YA soportan un filtro de texto en
// nombre (ver `useDataSearch` en `./hooks`):
//   - GET /professionals?search=... (tiene `search` real, documentado, parcial e insensible a
//     mayúsculas).
//   - GET /admin/users?name=... (NO tiene un `search` unificado — `name` es lo más cercano:
//     contains + insensitive sobre firstName/lastName, ver comentario en `features/users/api.ts`.
//     No matchea por email/documentNumber — limitación real).
export type DataSearchType = 'users' | 'professionals';

export interface DataSearchResult {
  id: string;
  label: string;
  detail: string;
  href: string;
}

export interface DataSearchGroup {
  type: DataSearchType;
  status: 'loading' | 'error' | 'ready';
  results: DataSearchResult[];
}
