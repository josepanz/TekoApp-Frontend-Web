# CP-LEG — Página pública de la política de privacidad

Especificación según `openspec/ecosystem/qa-doc-standard.md` §2. Precondiciones: unitarias con `env` y
logger mockeados y MSW; e2e contra el fake-backend.

| ID             | Título                                  | Tipo     | Prioridad | Resultado esperado                                 | Automatizado en            |
| -------------- | --------------------------------------- | -------- | --------- | -------------------------------------------------- | -------------------------- |
| CP-WEB-LEG-001 | `/privacidad` se abre con o sin sesión  | unitaria | P1        | Sin redirección, con CSP                           | `proxy.test.ts`            |
| CP-WEB-LEG-002 | Lee la política con el token de cliente | unitaria | P1        | Bearer de cliente, país PY, caché de una hora      | `privacy-policy.test.ts`   |
| CP-WEB-LEG-003 | Sin documento publicado                 | unitaria | P1        | Estado `missing`                                   | `privacy-policy.test.ts`   |
| CP-WEB-LEG-004 | Backend con fallo                       | unitaria | P1        | Estado `error`                                     | `privacy-policy.test.ts`   |
| CP-WEB-LEG-005 | Enlace que no es `http(s)`              | unitaria | P1        | Se rechaza                                         | `privacy-policy.test.ts`   |
| CP-WEB-LEG-006 | Fallo al renovar la caché               | unitaria | P2        | Conserva el último documento                       | `privacy-policy.test.ts`   |
| CP-WEB-LEG-007 | Muestra versión, fecha y enlace         | unitaria | P1        | Enlace con `rel="noopener noreferrer"`             | `privacidad/page.test.tsx` |
| CP-WEB-LEG-008 | Estado vacío                            | unitaria | P1        | Mensaje sin enlace                                 | `privacidad/page.test.tsx` |
| CP-WEB-LEG-009 | Estado de error                         | unitaria | P2        | Aviso (`role="alert"`) sin enlace                  | `privacidad/page.test.tsx` |
| CP-WEB-LEG-100 | Página pública sin sesión               | e2e      | P1        | Muestra la política vigente sin pasar por `/login` | `e2e/privacy.spec.ts`      |
