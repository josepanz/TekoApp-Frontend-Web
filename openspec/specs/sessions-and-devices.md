# Dispositivos y sesiones activas

AUTH-1 slice 3. Pantalla `/perfil/sesiones`, accesible desde `/perfil` (clientes y profesionales).

## Contrato con el backend (vía BFF `/api/backend/*`)

| Llamada                                | Respuesta                                                                                                     |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `GET /v1/auth/sessions`                | envelope con `{id, userAgent, ip, createdAt, lastUsedAt, expiresAt, current}[]`, por `lastUsedAt` descendente |
| `DELETE /v1/auth/sessions/:id`         | 204; 404 si no existe o no es del usuario                                                                     |
| `POST /v1/auth/sessions/revoke-others` | `{revoked}`; 409 `CURRENT_SESSION_UNKNOWN`                                                                    |

## Comportamiento

- Cada fila muestra navegador y sistema operativo (o "Dispositivo desconocido"), IP, última actividad relativa y la marca "Este dispositivo".
- Todo cierre pide confirmación. Cerrar la sesión actual usa el logout de siempre (`POST /api/auth/logout`), sin `DELETE`.
- Una sesión revocada conserva su access token hasta que vence: la interfaz avisa que el efecto demora unos minutos.
- Ante `CURRENT_SESSION_UNKNOWN` se pide volver a ingresar.

## BFF

- `auth/sessions*` se renueva y reintenta ante un 401, igual que `auth/me`.
- El login y la renovación reenvían el `User-Agent` del navegador; sin eso el backend registraría el agente del BFF.
