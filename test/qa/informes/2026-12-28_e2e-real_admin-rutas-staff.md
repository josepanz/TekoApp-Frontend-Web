# Informe de ejecución — e2e Playwright contra el backend real

| Campo          | Valor                                                                                                                                                                                                                                                                                        |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fecha y hora   | 2026-12-28 22:45                                                                                                                                                                                                                                                                             |
| Repo           | TekoApp-Frontend-Web                                                                                                                                                                                                                                                                         |
| Rama           | feat/admin-rutas-staff                                                                                                                                                                                                                                                                       |
| Commit         | d8774e8                                                                                                                                                                                                                                                                                      |
| Entorno        | local: backend REAL de e2e (TekoApp-Backend `pnpm e2e:up/e2e:seed/e2e:serve`, http://localhost:3100) + build standalone de Next en localhost:3001 (`scripts/e2e-real/serve.mjs`), Chromium (Version 1.61.1), Node v22.16.0, win32. Claves RSA y secret leídos en el arranque, no commiteados |
| Comando exacto | `pnpm qa:e2e-real` → `pnpm exec playwright test -c playwright.real.config.ts --reporter=html,json`                                                                                                                                                                                           |
| Ejecutor       | humano                                                                                                                                                                                                                                                                                       |

## 1. Resumen

| Pasaron | Fallaron | Omitidos | Flaky | Total | Duración |
| ------- | -------- | -------- | ----- | ----- | -------- |
| 154     | 2        | 0        | 0     | 156   | 48.5 min |

Cobertura: No aplica en e2e.

Exit code del runner: 1.

## 2. Resultados por spec y caso

| Spec                                           | CP-             | Caso                                                                                                                                                                           | Estado | Duración | Reintentos |
| ---------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ | -------- | ---------- |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-201  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-201 una transicion invalida (aceptar/iniciar/completar repetidos) responde 409                                       | PASÓ   | 1.4 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-202  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-202 dos aceptaciones concurrentes: solo una gana (409 la otra)                                                       | PASÓ   | 0.5 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-203  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-203 ofertas: doble postulacion 409, pro pendiente 403, solo el dueno las ve y responde                               | PASÓ   | 1.0 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-208  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-208 rechazar una oferta con motivo vacio responde 200 (motivo opcional, DEF-BE-027 descartado)                       | PASÓ   | 0.2 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-204  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-204 GET /services/:id solo para dueno, asignado o admin; el listado solo para admin o pro aprobado                   | PASÓ   | 1.9 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-205  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-205 aceptar con un pro pendiente o un cliente responde 403                                                           | PASÓ   | 0.6 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-206  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-206 cancelar con motivo vacio responde 400 y la transicion CANCELLED -> CANCELLED responde 409                       | PASÓ   | 0.6 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-207  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-207 otro cliente no puede cancelar ni editar el servicio ajeno                                                       | PASÓ   | 0.3 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-ONB-201  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-201 un profesional PENDING no es visible a un cliente (id, reference, listado, nearby, stats, services) pero si a admin    | PASÓ   | 0.7 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-ONB-202  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-202 suspender con motivo vacio responde 400 y no cambia el estado del profesional                                          | PASÓ   | 1.3 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-ONB-204  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-204 verificar a un profesional SUSPENDED responde 409 (contrato corregido, ex DEF-BE-028)                                  | PASÓ   | 1.7 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-ONB-205  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-205 suspender a un profesional ya SUSPENDED responde 409 (contrato corregido, ex DEF-BE-029)                               | PASÓ   | 1.6 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-ONB-203  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-203 rechazar un documento sin motivo responde 400 y con motivo se rechaza                                                  | PASÓ   | 1.9 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-IMG-201  | M3 contrato de uploads con presigned (via BFF) › CP-WEB-IMG-201 presigned-url: 403 sin permiso, 404 sin registro, TTL <= 300 s                                                 | PASÓ   | 0.9 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-IMG-202  | M3 contrato de uploads con presigned (via BFF) › CP-WEB-IMG-202 un documento sensible del profesional no es legible por otro cliente                                           | PASÓ   | 0.4 s    | 0          |
| `e2e/real/imagenes-presigned.spec.ts`          | CP-WEB-IMG-101  | Imagenes y documentos por presigned › CP-WEB-IMG-101 el portafolio propio y el perfil publico cargan la imagen por presigned                                                   | PASÓ   | 59.6 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`          | CP-WEB-IMG-102  | Imagenes y documentos por presigned › CP-WEB-IMG-102 ante 403 del presigned las vistas de portafolio muestran placeholder, no imagen rota                                      | PASÓ   | 57.6 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`          | CP-WEB-IMG-102  | Imagenes y documentos por presigned › CP-WEB-IMG-102 ante 404 del presigned las vistas de portafolio muestran placeholder, no imagen rota                                      | PASÓ   | 33.4 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`          | CP-WEB-IMG-103  | Imagenes y documentos por presigned › CP-WEB-IMG-103 la revision del admin muestra placeholder o aviso ante 403/404 del presigned                                              | PASÓ   | 33.5 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`          | CP-WEB-IMG-104  | Imagenes y documentos por presigned › CP-WEB-IMG-104 avatar: se sube, carga por presigned y ante imagen caida muestra las iniciales                                            | PASÓ   | 11.6 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-101 | M1 Auth › CP-WEB-AUTH-101 login OK de admin aterriza en /admin y la home del modo cliente sigue accesible                                                                      | PASÓ   | 22.2 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-102 | M1 Auth › CP-WEB-AUTH-102 login OK de cliente llega a la home del modo cliente                                                                                                 | PASÓ   | 8.1 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-103 | M1 Auth › CP-WEB-AUTH-103 login OK de profesional aterriza en /pro                                                                                                             | PASÓ   | 16.5 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-126 | M1 Auth › CP-WEB-AUTH-126 el from (returnTo) tiene prioridad sobre el aterrizaje por rol                                                                                       | PASÓ   | 1.7 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-127 | M1 Auth › CP-WEB-AUTH-127 compliance aterriza en su primera seccion permitida (Legal)                                                                                          | PASÓ   | 8.5 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-104 | M1 Auth › CP-WEB-AUTH-104 email inexistente muestra error generico y sigue en /login (regresion bug login:false)                                                               | PASÓ   | 1.5 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-105 | M1 Auth › CP-WEB-AUTH-105 password incorrecta muestra el mismo error y sigue en /login                                                                                         | PASÓ   | 1.5 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-106 | M1 Auth › CP-WEB-AUTH-106 registro de un usuario nuevo con email unico                                                                                                         | PASÓ   | 2.1 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-107 | M1 Auth › CP-WEB-AUTH-107 logout limpia las cookies, revoca el refresh en el backend y /admin vuelve a /login                                                                  | PASÓ   | 13.9 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-108 | M1 Auth › CP-WEB-AUTH-108 cliente_a en /admin ve la pantalla de sin acceso (no crash)                                                                                          | PASÓ   | 10.1 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-109 | M1 Auth › CP-WEB-AUTH-109 compliance ve las paginas legales                                                                                                                    | PASÓ   | 35.0 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-129 | M1 Auth › CP-WEB-AUTH-129 compliance ve solo Legal en el sidebar y /admin lo redirige a su primera seccion                                                                     | PASÓ   | 12.4 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-A11Y-010 | M1 Auth › CP-WEB-A11Y-010 /admin/legal/consent-audit sin violaciones axe serious/critical en claro y oscuro                                                                    | PASÓ   | 27.5 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-110 | M1 Auth › CP-WEB-AUTH-110 compliance no accede a las paginas de admin ajenas                                                                                                   | PASÓ   | 16.4 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-111 | M1 Auth › CP-WEB-AUTH-111 la sesion sobrevive a un reload y el JWT no es visible desde JS                                                                                      | PASÓ   | 9.8 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-130 | M1 Auth › CP-WEB-AUTH-130 cuatro logins fallidos muestran el bloqueo temporal con el tiempo de espera                                                                          | PASÓ   | 3.6 s    | 0          |
| `e2e/real/m1-renovacion-sesion.spec.ts`        | CP-WEB-AUTH-318 | M1 Renovación de sesión › CP-WEB-AUTH-318 con access inválido y refresh válido el proxy y el ticket responden 200 y renuevan la cookie                                         | PASÓ   | 0.4 s    | 0          |
| `e2e/real/m1-renovacion-sesion.spec.ts`        | CP-WEB-AUTH-319 | M1 Renovación de sesión › CP-WEB-AUTH-319 con un refresh inválido responde 401 y limpia las cookies de sesión                                                                  | PASÓ   | 0.0 s    | 0          |
| `e2e/real/m1-renovacion-sesion.spec.ts`        | CP-WEB-AUTH-320 | M1 Renovación de sesión › CP-WEB-AUTH-320 sin la cookie del access, navegar a una ruta protegida no pide login                                                                 | PASÓ   | 9.2 s    | 0          |
| `e2e/real/m2-catalogos.spec.ts`                | CP-WEB-CAT-101  | M2 Categorias: admin -> vista cliente › CP-WEB-CAT-101 admin crea, edita, oculta y borra una categoria y el cliente lo ve reflejado                                            | PASÓ   | 41.3 s   | 0          |
| `e2e/real/m2-catalogos.spec.ts`                | CP-WEB-CAT-102  | M2 Categorias: admin -> vista cliente › CP-WEB-CAT-102 un 400 del backend (nombre > 100 caracteres) se muestra como error del campo Nombre                                     | PASÓ   | 12.5 s   | 0          |
| `e2e/real/m2-catalogos.spec.ts`                | CP-WEB-CAT-103  | M2 Tabla admin de categorias con muchos registros › CP-WEB-CAT-103 la tabla admin de categorias pagina (no renderiza todo de una vez)                                          | PASÓ   | 17.1 s   | 0          |
| `e2e/real/m2-catalogos.spec.ts`                | CP-WEB-A11Y-009 | M2 Tabla admin de categorias con muchos registros › CP-WEB-A11Y-009 /admin/categories sin violaciones axe serious/critical en claro y oscuro                                   | PASÓ   | 24.7 s   | 0          |
| `e2e/real/marketplace.spec.ts`                 | CP-WEB-MKT-101  | M4 Marketplace › CP-WEB-MKT-101 solicitar -> aceptar -> iniciar -> completar, visto por ambos roles                                                                            | PASÓ   | 1.1 min  | 0          |
| `e2e/real/marketplace.spec.ts`                 | CP-WEB-MKT-102  | M4 Marketplace › CP-WEB-MKT-102 el cliente cancela un servicio pendiente y el profesional ya no lo ve                                                                          | PASÓ   | 37.1 s   | 0          |
| `e2e/real/marketplace.spec.ts`                 | CP-WEB-MKT-103  | M4 Marketplace › CP-WEB-MKT-103 conflicto: completar dos veces desde dos pestanas muestra el 409 explicado, sin crash                                                          | PASÓ   | 54.0 s   | 0          |
| `e2e/real/marketplace.spec.ts`                 | CP-WEB-MKT-104  | M4 Marketplace › CP-WEB-MKT-104 IDOR por UI: otro cliente no ve ni accede al servicio ajeno                                                                                    | PASÓ   | 34.7 s   | 0          |
| `e2e/real/marketplace.spec.ts`                 | CP-WEB-MKT-105  | M4 Marketplace › CP-WEB-MKT-105 pro_pendiente no puede ver ni aceptar solicitudes: mensaje claro                                                                               | PASÓ   | 52.9 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-101  | M3 Onboarding profesional › CP-WEB-ONB-101 un usuario nuevo se registra y se postula como profesional                                                                          | PASÓ   | 11.8 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-102  | M3 Onboarding profesional › CP-WEB-ONB-102 mientras esta PENDING el nuevo pro ve su estado y no puede ver solicitudes                                                          | PASÓ   | 17.0 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-103  | M3 Onboarding profesional › CP-WEB-ONB-103 subir un documento sin consentimiento muestra el pedido de aceptacion; al aceptar se sube                                           | PASÓ   | 16.2 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-104  | M3 Onboarding profesional › CP-WEB-ONB-104 un cliente no ve al profesional PENDING ni en el listado ni por URL directa (404 amable)                                            | PASÓ   | 23.4 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-105  | M3 Onboarding profesional › CP-WEB-ONB-105 el admin rechaza un documento (con motivo obligatorio) y aprueba otro                                                               | PASÓ   | 31.8 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-106  | M3 Onboarding profesional › CP-WEB-ONB-106 el admin verifica al profesional y el pro ve su estado actualizado en /pro                                                          | PASÓ   | 42.0 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-107  | M3 Onboarding profesional › CP-WEB-ONB-107 ya aprobado, el cliente ve su perfil por URL directa y en el listado al quedar disponible                                           | PASÓ   | 29.9 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-108  | M3 Onboarding profesional › CP-WEB-ONB-108 portafolio: el admin lo revisa y el perfil publico muestra solo lo aprobado y visible                                               | PASÓ   | 46.0 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-109  | M3 Onboarding profesional › CP-WEB-ONB-109 el admin suspende y reactiva al pro con motivo; el historial lo registra y el pro opera de nuevo                                    | PASÓ   | 58.1 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-101  | M6 Pagos › CP-WEB-PAY-101 el cliente paga un servicio COMPLETED y lo ve en /mis-pagos; uno no completado da 409 claro                                                          | PASÓ   | 17.6 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-102  | M6 Pagos › CP-WEB-PAY-102 doble submit de "pagar" (doble click) crea un solo pago                                                                                              | PASÓ   | 0.5 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-103  | M6 Pagos › CP-WEB-PAY-103 metodos de pago por BFF: alta, default unico, baja y no se borra el ultimo                                                                           | PASÓ   | 0.5 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-104  | M6 Pagos › CP-WEB-PAY-104 un pago PENDING solo lo edita su pagador (PUT /payments/:id)                                                                                         | PASÓ   | 0.2 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-105  | M6 Pagos › CP-WEB-PAY-105 propina PERCENTAGE y FREE desde el detalle del pago (confirmacion simulada: no hay pasarela)                                                         | PASÓ   | 27.2 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-106  | M6 Pagos › CP-WEB-PAY-106 reembolso parcial y consecutivo desde /admin/payments/[id] (confirmacion simulada: no hay pasarela)                                                  | PASÓ   | 27.7 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-107  | M6 Pagos › CP-WEB-PAY-107 disputa por BFF: abrir, segunda activa 409, retirar y volver a abrir (confirmacion simulada: no hay pasarela)                                        | PASÓ   | 0.4 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-108  | M6 Pagos › CP-WEB-PAY-108 IDOR: cliente_b no abre por URL el pago de cliente_a ni opera sobre el                                                                               | PASÓ   | 12.0 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-109  | M6 Pagos › CP-WEB-PAY-109 los montos se ven con formato PYG (miles con punto, sin decimales) en tablas y detalle                                                               | PASÓ   | 40.8 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-112  | M6 Comision de plataforma › CP-WEB-PAY-112 la comision de plataforma no puede superar el monto ni dejar neto negativo                                                          | PASÓ   | 0.5 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-110  | M6 Promos › CP-WEB-PAY-110 el admin crea, edita y desactiva una promo en /admin/promotions                                                                                     | PASÓ   | 28.5 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-111  | M6 Promos › CP-WEB-PAY-111 el cliente aplica una promo valida y una vencida ve el error (BFF: la Web no tiene cupon del lado cliente)                                          | PASÓ   | 17.4 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-BUD-101  | M5 Presupuesto › CP-WEB-BUD-101 el pro arma un presupuesto multi-opcion y el cliente compara y elige                                                                           | PASÓ   | 17.3 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-BUD-102  | M5 Presupuesto › CP-WEB-BUD-102 elegir de nuevo una oferta que ya no esta PENDING responde 409 claro                                                                           | PASÓ   | 16.5 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-BUD-103  | M5 Presupuesto › CP-WEB-BUD-103 aislamiento: otro cliente no ve ni elige el presupuesto ajeno; el pro no elige                                                                 | PASÓ   | 14.7 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-CTR-101  | M5 Contrato › CP-WEB-CTR-101 el contrato nace pendiente del cliente y la firma es secuencial cliente -> pro                                                                    | PASÓ   | 15.0 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-CTR-102  | M5 Contrato › CP-WEB-CTR-102 el PDF antes de firmar es 403; firmado se descarga (application/pdf, %PDF)                                                                        | PASÓ   | 14.3 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-CTR-103  | M5 Contrato › CP-WEB-CTR-103 un tercero no ve, firma ni descarga el contrato ajeno                                                                                             | PASÓ   | 14.0 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-CTR-104  | M5 Contrato › CP-WEB-CTR-104 admin ve el contrato en /admin/contracts y puede filtrar por estado                                                                               | PASÓ   | 35.2 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-CTR-105  | M5 Contrato › CP-WEB-CTR-105 un cliente comun no accede a /admin/contracts ni a la cola de admin                                                                               | PASÓ   | 9.7 s    | 0          |
| `e2e/real/s1-bff-limites.spec.ts`              | CP-WEB-SEC-334  | CP-WEB-SEC-334 el proxy responde 400 a un segmento con separador codificado                                                                                                    | PASÓ   | 0.0 s    | 0          |
| `e2e/real/s1-bff-limites.spec.ts`              | CP-WEB-SEC-335  | CP-WEB-SEC-335 la CSP no abre el iframe ni el form POST a cualquier https                                                                                                      | PASÓ   | 0.0 s    | 0          |
| `e2e/real/s2-links-correo.spec.ts`             | CP-WEB-AUTH-145 | CP-WEB-AUTH-145 el link de verificación activa la cuenta, limpia la URL y no sirve dos veces                                                                                   | PASÓ   | 2.2 s    | 0          |
| `e2e/real/s2-links-correo.spec.ts`             | CP-WEB-AUTH-146 | CP-WEB-AUTH-146 el link de recuperación cambia la contraseña una sola vez                                                                                                      | PASÓ   | 3.1 s    | 0          |
| `e2e/real/s2-links-correo.spec.ts`             | CP-WEB-AUTH-147 | CP-WEB-AUTH-147 un token inválido al crear la contraseña ofrece pedir otro link                                                                                                | PASÓ   | 0.8 s    | 0          |
| `e2e/real/s2-olvide-contrasena.spec.ts`        | CP-WEB-AUTH-151 | CP-WEB-AUTH-151 pide el link desde el login, con la misma confirmación para un correo desconocido                                                                              | PASÓ   | 2.5 s    | 0          |
| `e2e/real/s2-olvide-contrasena.spec.ts`        | CP-WEB-AUTH-152 | CP-WEB-AUTH-152 una cuenta sin contraseña recibe desde el login el link para crearla                                                                                           | PASÓ   | 1.4 s    | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts`   | CP-WEB-BUD-201  | W3b-1 Builder de presupuesto › CP-WEB-BUD-201 el pro crea la oferta y arma un presupuesto de 2 opciones con catalogo; el cliente ve los totales                                | PASÓ   | 29.7 s   | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts`   | CP-WEB-BUD-202  | W3b-1 Builder de presupuesto › CP-WEB-BUD-202 ofertar dos veces sobre el mismo servicio muestra un mensaje claro; el limite de opciones deshabilita el boton                   | PASÓ   | 21.8 s   | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts`   | CP-WEB-BUD-203  | W3b-1 Builder de presupuesto › CP-WEB-BUD-203 otro cliente no ve el builder ajeno: el PUT de un tercero se rechaza                                                             | PASÓ   | 0.1 s    | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts`   | CP-WEB-BUD-204  | W3b-1 Defectos de backend corregidos › CP-WEB-BUD-204 DEF-BE-053: el profesional puede listar su propia oferta de un servicio                                                  | PASÓ   | 0.1 s    | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`            | CP-WEB-BUD-211  | W3b-2 Comparador de presupuestos › CP-WEB-BUD-211 el cliente compara las opciones lado a lado y elige Premium                                                                  | PASÓ   | 24.7 s   | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`            | CP-WEB-BUD-212  | W3b-2 Comparador de presupuestos › CP-WEB-BUD-212 si otra pestana ya eligio, la UI muestra el motivo del 409 y se refresca                                                     | PASÓ   | 16.6 s   | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`            | CP-WEB-BUD-213  | W3b-2 Comparador de presupuestos › CP-WEB-BUD-213 estados vacio y error: servicio sin ofertas y servicio ajeno                                                                 | PASÓ   | 34.1 s   | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`            | CP-WEB-BUD-214  | W3b-2 Defectos de backend corregidos › CP-WEB-BUD-214 DEF-BE-054: la oferta incluye el nombre del profesional para que el cliente sepa quien oferta                            | PASÓ   | 0.1 s    | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`              | CP-WEB-CTR-211  | W3b-3 Contrato › CP-WEB-CTR-211 cliente firma primero, el profesional despues, y ambos descargan el PDF                                                                        | PASÓ   | 58.5 s   | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`              | CP-WEB-CTR-212  | W3b-3 Contrato › CP-WEB-CTR-212 el profesional fuera de turno no ve el formulario; un tercero no accede al contrato                                                            | PASÓ   | 34.0 s   | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`              | CP-WEB-CTR-213  | W3b-3 Contrato › CP-WEB-CTR-213 un usuario sin contratos ve el estado vacio                                                                                                    | PASÓ   | 9.9 s    | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`              | CP-WEB-CTR-214  | W3b-3 Defectos de backend corregidos › CP-WEB-CTR-214 DEF-BE-056: el resumen de contratos incluye el servicio al que pertenece                                                 | PASÓ   | 0.7 s    | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-101   | W3b-4 Checkout embebido › CP-WEB-GW-101 el cliente paga con el iframe: Aprobar -> Procesando -> confirmado por polling                                                         | PASÓ   | 42.9 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-102   | W3b-4 Checkout embebido › CP-WEB-GW-102 Rechazar emite payment.failed: la UI informa el rechazo y permite intentar de nuevo                                                    | PASÓ   | 27.2 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-103   | W3b-4 Checkout embebido › CP-WEB-GW-103 un servicio no completado queda bloqueado con un mensaje claro; forzar el POST da 409                                                  | PASÓ   | 32.1 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-104   | W3b-4 Checkout embebido › CP-WEB-GW-104 un pago PENDING se retoma sin duplicar y cada checkout-session es nueva                                                                | PASÓ   | 29.5 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-105   | W3b-4 Checkout embebido › CP-WEB-GW-105 un postMessage de otro origen se ignora: el pago no se da por confirmado                                                               | PASÓ   | 16.2 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-106   | W3b-4 Checkout embebido › CP-WEB-GW-106 otro cliente no puede abrir el pago de un servicio ajeno                                                                               | PASÓ   | 17.8 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-107   | W3b-4 Defectos de backend corregidos › CP-WEB-GW-107 DEF-BE-055: tras un pago rechazado el cliente puede reintentar el pago del servicio                                       | PASÓ   | 0.5 s    | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`          | CP-WEB-PAY-211  | W3b-5 Metodos de pago › CP-WEB-PAY-211 alta, predeterminado unico, baja y proteccion del ultimo metodo por la UI                                                               | PASÓ   | 29.1 s   | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`          | CP-WEB-PAY-212  | W3b-5 Metodos de pago › CP-WEB-PAY-212 el efectivo se guarda sin datos de tarjeta                                                                                              | PASÓ   | 6.0 s    | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`          | CP-WEB-PAY-213  | W3b-5 Metodos de pago › CP-WEB-PAY-213 estado de error: si la lista falla se muestra el error con reintento                                                                    | PASÓ   | 9.1 s    | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`          | CP-WEB-PAY-214  | W3b-5 Defectos de backend corregidos › CP-WEB-PAY-214 DEF-BE-057: el backend rechaza detalles de tarjeta invalidos al crear un metodo                                          | PASÓ   | 0.7 s    | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-221  | W3b-6 Cupon › CP-WEB-PAY-221 el cliente valida, aplica un cupon y paga con el descuento                                                                                        | PASÓ   | 20.9 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-222  | W3b-6 Cupon › CP-WEB-PAY-222 un cupon vencido o inexistente muestra el motivo y no se puede aplicar                                                                            | PASÓ   | 16.8 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-223  | W3b-6 Cupon › CP-WEB-PAY-223 las reglas por categoria, por servicio y por monto minimo usan el serviceId                                                                       | PASÓ   | 17.3 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-224  | W3b-6 Cupon › CP-WEB-PAY-224 con un pago PENDING previo no se ofrece cupon: el monto del pago es inmutable                                                                     | PASÓ   | 22.1 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-225  | W3b-6 Cupon › CP-WEB-PAY-225 un cliente comun no puede crear ni editar cupones (solo usarlos)                                                                                  | PASÓ   | 0.0 s    | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-226  | W3b-6 Defectos de backend corregidos › CP-WEB-PAY-226 DEF-BE-058: el backend rechaza un pago por menos del monto acordado del servicio                                         | PASÓ   | 0.4 s    | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-231  | W3b-7 Disputas › CP-WEB-PAY-231 el cliente abre una disputa, la sigue y la retira; despues puede abrir otra                                                                    | PASÓ   | 28.8 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-232  | W3b-7 Disputas › CP-WEB-PAY-232 staff toma y resuelve con reembolso parcial; el cliente ve el seguimiento y staff confirma el reembolso manual con nota                        | PASÓ   | 1.1 min  | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-233  | W3b-7 Disputas › CP-WEB-PAY-233 aislamiento: otro cliente no abre disputas ajenas ni entra a la cola de staff                                                                  | PASÓ   | 17.8 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-234  | W3b-7 Disputas › CP-WEB-PAY-234 un reembolso parcial desde el detalle admin queda como manual y se informa                                                                     | PASÓ   | 22.7 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-235  | W3b-7 Disputas › CP-WEB-PAY-235 estados vacio y error de la cola de disputas y de reembolsos manuales                                                                          | PASÓ   | 24.9 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-236  | W3b-7 Defectos de backend corregidos › CP-WEB-PAY-236 DEF-BE-060: el swagger documenta el schema de la respuesta de reembolsos manuales pendientes                             | PASÓ   | 0.0 s    | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`        | CP-WEB-PAY-241  | W3b-8 Propina y recibo › CP-WEB-PAY-241 propina PERCENTAGE desde el hub del servicio, con el monto calculado                                                                   | PASÓ   | 21.9 s   | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`        | CP-WEB-PAY-242  | W3b-8 Propina y recibo › CP-WEB-PAY-242 propina FREE y recibo imprimible con el desglose en PYG                                                                                | PASÓ   | 24.1 s   | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`        | CP-WEB-PAY-243  | W3b-8 Propina y recibo › CP-WEB-PAY-243 un pago pendiente no tiene recibo ni propina; otro cliente no ve el recibo ajeno                                                       | PASÓ   | 34.2 s   | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`        | CP-WEB-PAY-244  | W3b-8 Propina y recibo › CP-WEB-PAY-244 la propina que llega por el hub tambien aparece en el detalle del pago                                                                 | PASÓ   | 13.1 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-301  | W4-1 Calificaciones › CP-WEB-RAT-301 el cliente califica desde la UI, el profesional ve la resena con el nombre, la UI pasa a editar y la duplicada da 409 con mensaje         | PASÓ   | 43.2 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-302  | W4-1 Calificaciones › CP-WEB-RAT-302 calificacion anonima: la UI la envia anonima y no expone la identidad en pantalla ni en las respuestas que consume                        | PASÓ   | 34.7 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-303  | W4-1 Calificaciones › CP-WEB-RAT-303 editar: solo el autor edita (403 al resto), PATCH con comment da 200 y la edicion se ve al profesional                                    | PASÓ   | 17.2 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-304  | W4-1 Calificaciones › CP-WEB-RAT-304 IDOR y reglas: ajeno no edita/borra; quien no participo no califica; una borrada por su autor deja de verse; /admin/ratings exige permiso | PASÓ   | 37.6 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-305  | W4-1 Calificaciones › CP-WEB-RAT-305 matriz de errores del dialogo de calificar: 401, 403, 404, 409, 422 y 500 se informan sin romper la pantalla                              | PASÓ   | 1.1 min  | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-306  | W4-1 Calificaciones › CP-WEB-RAT-306 el profesional califica al cliente: anonima no expone autoria y la duplicada da 409                                                       | PASÓ   | 0.6 s    | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-307  | W4-1 Calificaciones › CP-WEB-RAT-307 DEF-BE-081: las reseñas no anónimas no exponen el email ni el teléfono del autor                                                          | PASÓ   | 0.2 s    | 0          |
| `e2e/real/w4-2-propinas-disputas-idor.spec.ts` | CP-WEB-PAY-251  | W4-2 Propinas y disputas › CP-WEB-PAY-251 propina: validaciones, segunda en 400 y otro usuario no la crea ni la ve                                                             | PASÓ   | 17.5 s   | 0          |
| `e2e/real/w4-2-propinas-disputas-idor.spec.ts` | CP-WEB-PAY-252  | W4-2 Propinas y disputas › CP-WEB-PAY-252 disputas: IDOR, una sola activa y retirar solo OPEN                                                                                  | PASÓ   | 1.0 s    | 0          |
| `e2e/real/w4-2-propinas-disputas-idor.spec.ts` | CP-WEB-PAY-253  | W4-2 Propinas y disputas › CP-WEB-PAY-253 staff transiciona y cierra una disputa sin reembolso; no se reabre ni se retira despues                                              | PASÓ   | 23.8 s   | 0          |
| `e2e/real/w4-2-propinas-disputas-idor.spec.ts` | CP-WEB-PAY-254  | W4-2 Propinas y disputas › CP-WEB-PAY-254 matriz de errores de la cola de disputas: 401, 403, 404, 409, 422 y 500 no rompen la pantalla                                        | PASÓ   | 40.4 s   | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-311  | W4-3 Seguimiento › CP-WEB-TRK-311 el WebSocket rechaza sin credencial, con credencial invalida y con un ticket ya usado                                                        | PASÓ   | 1.6 s    | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-312  | W4-3 Seguimiento › CP-WEB-TRK-312 locations por REST: anonimo 401; otro usuario 403; cliente con servicio activo y admin 200; el modulo tracking no existe                     | PASÓ   | 0.3 s    | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-313  | W4-3 Seguimiento › CP-WEB-TRK-313 canales WS: la aproximada es global, la exacta solo en la sala autorizada y se corta al completarse el servicio                              | PASÓ   | 55.6 s   | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-314  | W4-3 Seguimiento › CP-WEB-TRK-314 UI cliente: la tarjeta de seguimiento sigue al profesional en vivo y se cierra al completarse el servicio                                    | PASÓ   | 1.0 min  | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-315  | W4-3 Seguimiento › CP-WEB-TRK-315 UI: otro cliente no ve el seguimiento ajeno; sin ticket el estado es "No disponible"; staff sigue a un profesional                           | PASÓ   | 1.1 min  | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-316  | W4-3 Seguimiento › CP-WEB-TRK-316 cliente sin servicio con ese profesional: la suscripcion exacta se deniega                                                                   | PASÓ   | 2.0 s    | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-321  | W4-4 Cumplimiento › CP-WEB-CMP-321 la foto de la bitacora y la subida de portafolio exigen el consentimiento de imagen; sin foto no                                            | PASÓ   | 30.9 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-322  | W4-4 Cumplimiento › CP-WEB-CMP-322 consentimientos: pendientes por tipo, aceptar es idempotente y revocar el de otro usuario da 404                                            | PASÓ   | 1.8 s    | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-323  | W4-4 Cumplimiento › CP-WEB-CMP-323 disclosure de IA: el dueño la declara, staff la ve en /admin/ai-disclosures y los demas no la retiran                                       | PASÓ   | 30.8 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-324  | W4-4 Cumplimiento › CP-WEB-CMP-324 baja de cuenta por la UI: pedir, la sesion sigue valida, cancelar y volver a confirmar                                                      | PASÓ   | 4.9 s    | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-325  | W4-4 Cumplimiento › CP-WEB-CMP-325 baja de cuenta: una cuenta sin verificar se borra de inmediato y un servicio activo la bloquea, con mensaje claro                           | PASÓ   | 4.2 s    | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-326  | W4-4 Cumplimiento › CP-WEB-CMP-326 analytics y roles exigen permiso: anonimo 401, sin permiso 403 y el admin del seed sigue viendo el dashboard                                | FALLÓ  | 0.1 s    | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-327  | W4-4 Cumplimiento › CP-WEB-CMP-327 el dashboard muestra la pantalla de sin acceso (no el error generico) ante 403                                                              | PASÓ   | 4.8 s    | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-328  | W4-4 Cumplimiento › CP-WEB-CMP-328 matriz de errores del dashboard: 404, 409, 422 y 500 muestran el error de carga; 401 lleva al login                                         | PASÓ   | 40.6 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-SEC-331  | W4-4 Cumplimiento › CP-WEB-SEC-331 la Web responde con los headers de seguridad estaticos (la CSP en bloqueo se prueba en CP-WEB-SEC-332)                                      | PASÓ   | 0.4 s    | 0          |
| `e2e/real/w4-5-decisiones.spec.ts`             | CP-WEB-CMP-329  | W4-5 Decisiones del backlog › CP-WEB-CMP-329 crear un servicio sin el aviso de contenido aceptado: el backend da 403 CONSENT_REQUIRED y la UI pide la aceptación y continúa    | PASÓ   | 14.6 s   | 0          |
| `e2e/real/w4-5-decisiones.spec.ts`             | CP-WEB-RAT-308  | W4-5 Decisiones del backlog › CP-WEB-RAT-308 calificar pide el aviso, el autor edita su calificación dentro de la ventana y "Calificar" desaparece                             | PASÓ   | 15.2 s   | 0          |
| `e2e/real/w4-5-decisiones.spec.ts`             | CP-WEB-RAT-309  | W4-5 Decisiones del backlog › CP-WEB-RAT-309 el admin no ve "Eliminar" en /admin/ratings (el backend solo deja borrar al autor: admin 403)                                     | PASÓ   | 17.3 s   | 0          |
| `e2e/real/w4-5-decisiones.spec.ts`             | CP-WEB-CMP-330  | W4-5 Decisiones del backlog › CP-WEB-CMP-330 baja de cuenta: DELETION_NOT_AVAILABLE muestra un mensaje específico, no el genérico                                              | PASÓ   | 2.7 s    | 0          |
| `e2e/real/w4-5-decisiones.spec.ts`             | CP-WEB-SEC-332  | W4-5 Decisiones del backlog › CP-WEB-SEC-332 la CSP responde en modo bloqueo, con el origen del backend en connect-src y sin unsafe-eval                                       | PASÓ   | 0.0 s    | 0          |
| `e2e/real/w5-1-reembolsos.spec.ts`             | CP-WEB-PAY-511  | W5-1 Solicitudes de reembolso › CP-WEB-PAY-511 el cliente solicita y el staff rechaza con motivo                                                                               | FALLÓ  | 39.8 s   | 0          |
| `e2e/real/w5-1-reembolsos.spec.ts`             | CP-WEB-PAY-512  | W5-1 Solicitudes de reembolso › CP-WEB-PAY-512 el staff aprueba y el pago queda reembolsado                                                                                    | PASÓ   | 38.9 s   | 0          |

#### Casos fallidos

| Spec                                 | Caso                                                                                                                                            | Mensaje                                                                                                                                                                                                                                                                                                 |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `e2e/real/w4-4-cumplimiento.spec.ts` | W4-4 Cumplimiento › CP-WEB-CMP-326 analytics y roles exigen permiso: anonimo 401, sin permiso 403 y el admin del seed sigue viendo el dashboard | Error: anonimo analytics/dashboard expect(received).toBe(expected) // Object.is equality Expected: 401 Received: 404                                                                                                                                                                                    |
| `e2e/real/w5-1-reembolsos.spec.ts`   | W5-1 Solicitudes de reembolso › CP-WEB-PAY-511 el cliente solicita y el staff rechaza con motivo                                                | Error: expect(locator).toBeVisible() failed Locator: getByText('Rechazada') Expected: visible Error: strict mode violation: getByText('Rechazada') resolved to 2 elements: 1) <span data-slot="badge" data-variant="destructive" class="group/badge inline-flex h-5 w-fit shrink-0 items-center justify |

### Escaneo a11y (axe, reglas serious/critical) por página visitada

| Página                                                              | Violaciones (reglas) | Detalle (regla / impacto, nodos) |
| ------------------------------------------------------------------- | -------------------- | -------------------------------- |
| `/`                                                                 | 0                    | —                                |
| `/admin`                                                            | 0                    | —                                |
| `/admin/ai-disclosures`                                             | 0                    | —                                |
| `/admin/categories`                                                 | 0                    | —                                |
| `/admin/contracts`                                                  | 0                    | —                                |
| `/admin/disputes`                                                   | 0                    | —                                |
| `/admin/legal/consent-audit`                                        | 0                    | —                                |
| `/admin/legal/document-versions`                                    | 0                    | —                                |
| `/admin/legal/retention-policies`                                   | 0                    | —                                |
| `/admin/locations`                                                  | 0                    | —                                |
| `/admin/payments`                                                   | 0                    | —                                |
| `/admin/payments/eb20efb2-2c9c-48ad-8aae-ca3f3ff88a79`              | 0                    | —                                |
| `/admin/payments/manual-refunds`                                    | 0                    | —                                |
| `/admin/professional-documents`                                     | 0                    | —                                |
| `/admin/professional-portfolio`                                     | 0                    | —                                |
| `/admin/professionals/aa3e7b7c-0278-421e-8c4c-8f512e375bcc`         | 0                    | —                                |
| `/admin/promotions`                                                 | 0                    | —                                |
| `/admin/promotions/9d68d6ab-22b3-4622-bd4a-9c2edbc88983`            | 0                    | —                                |
| `/admin/ratings`                                                    | 0                    | —                                |
| `/admin/refund-requests`                                            | 0                    | —                                |
| `/admin/refund-requests/d9239414-aead-49a2-bb35-a5a073fce116`       | 0                    | —                                |
| `/admin/services/13b85a1e-7063-4f96-bf87-54c2af7d1b2e`              | 0                    | —                                |
| `/auth/forgot-password`                                             | 0                    | —                                |
| `/auth/reset-password`                                              | 0                    | —                                |
| `/auth/verify-email/confirm`                                        | 0                    | —                                |
| `/login`                                                            | 0                    | —                                |
| `/mis-contratos`                                                    | 0                    | —                                |
| `/mis-contratos/0ae2af2b-6203-48c5-aa97-20e705722473`               | 0                    | —                                |
| `/mis-contratos/b71f4024-1f88-4df7-a62c-954419debff3`               | 0                    | —                                |
| `/mis-pagos`                                                        | 0                    | —                                |
| `/mis-pagos/09f9fea2-3f73-493a-8237-0dc3578f5983`                   | 0                    | —                                |
| `/mis-pagos/4715d596-24e8-4356-8a8a-add0f785e15f`                   | 0                    | —                                |
| `/mis-pagos/4b9387d1-2cfe-462f-8c0d-5b6ea2b36400`                   | 0                    | —                                |
| `/mis-pagos/56217fe9-4d3e-469e-8543-69f294ed2390/recibo`            | 0                    | —                                |
| `/mis-pagos/724f4070-a7fe-4796-895b-58d0488e92d0/recibo`            | 0                    | —                                |
| `/mis-pagos/a67089de-b196-432d-9547-2107d6d4786c`                   | 0                    | —                                |
| `/mis-pagos/fec010a4-7154-4e9f-827d-1c8b55b10c2a`                   | 0                    | —                                |
| `/mis-pagos/metodos`                                                | 0                    | —                                |
| `/mis-servicios`                                                    | 0                    | —                                |
| `/mis-servicios/005a22cd-3446-43a5-b292-2554a8435bd4/pagar`         | 0                    | —                                |
| `/mis-servicios/04db537f-ffaa-4980-8e77-5a3853ec4e81`               | 0                    | —                                |
| `/mis-servicios/04db537f-ffaa-4980-8e77-5a3853ec4e81/pagar`         | 0                    | —                                |
| `/mis-servicios/077724a2-128b-416a-938b-fa2dca7bf4af/pagar`         | 0                    | —                                |
| `/mis-servicios/190b65a9-afe3-4218-aa47-a41acceff6e5`               | 0                    | —                                |
| `/mis-servicios/223d0886-89f6-4c84-9237-f12b5ca6a341/pagar`         | 0                    | —                                |
| `/mis-servicios/38377a3d-dbca-4381-b1f4-c38f1c0aa242`               | 0                    | —                                |
| `/mis-servicios/3922cc0f-9a66-4ecd-8528-993e8f10e8f8`               | 0                    | —                                |
| `/mis-servicios/6c9d01c3-d388-4f9c-84d6-3f71d3b39e6f/pagar`         | 0                    | —                                |
| `/mis-servicios/75e45585-a2ee-41b2-aef4-f57d2250f985`               | 0                    | —                                |
| `/mis-servicios/75e45585-a2ee-41b2-aef4-f57d2250f985/pagar`         | 0                    | —                                |
| `/mis-servicios/8a2331d5-a5e7-4776-8721-e4af0ff668a0`               | 0                    | —                                |
| `/mis-servicios/a56aa857-fe14-4761-a499-0cc4456ca565/pagar`         | 0                    | —                                |
| `/mis-servicios/bb8fe42f-d6ad-4348-9e06-39207aee8a74/pagar`         | 0                    | —                                |
| `/mis-servicios/e3303fd5-ae47-4591-a311-1602347ca248`               | 0                    | —                                |
| `/mis-servicios/fdbf451c-c15d-4371-ae9f-383bcb27c647`               | 0                    | —                                |
| `/perfil`                                                           | 0                    | —                                |
| `/postularme-como-profesional`                                      | 0                    | —                                |
| `/pro/calificaciones`                                               | 0                    | —                                |
| `/pro/contratos`                                                    | 0                    | —                                |
| `/pro/contratos/0ae2af2b-6203-48c5-aa97-20e705722473`               | 0                    | —                                |
| `/pro/contratos/b71f4024-1f88-4df7-a62c-954419debff3`               | 0                    | —                                |
| `/pro/mis-documentos`                                               | 0                    | —                                |
| `/pro/perfil`                                                       | 0                    | —                                |
| `/pro/portafolio`                                                   | 0                    | —                                |
| `/pro/servicios`                                                    | 0                    | —                                |
| `/pro/solicitudes`                                                  | 0                    | —                                |
| `/pro/solicitudes/d9fee87f-82e0-4125-b267-fb56aac739f4/presupuesto` | 0                    | —                                |
| `/pro/solicitudes/e0915625-fdef-45a4-9a12-10e24435378c/presupuesto` | 0                    | —                                |
| `/profesionales`                                                    | 0                    | —                                |
| `/profesionales/5b6ca7b1-c3bb-44e9-8aa9-e6d4ebd21031`               | 0                    | —                                |
| `/profesionales/aa3e7b7c-0278-421e-8c4c-8f512e375bcc`               | 0                    | —                                |
| `/register`                                                         | 0                    | —                                |
| `/solicitar`                                                        | 0                    | —                                |

## 3. Defectos encontrados

_Completar a mano: ID `DEF-WEB-NNN`, severidad, caso que lo detectó, repro y estado. Si no hay, escribir "Ninguno"._

## 4. Desvíos y observaciones

_Completar a mano: flakies, timeouts, entorno y omitidos con su motivo._

## 5. Evidencia

- Reporte HTML de Playwright: `test/qa/informes/artefactos/playwright-report-real/index.html` (abrir con `pnpm exec playwright show-report test/qa/informes/artefactos/playwright-report-real`; ignorado por git).
- JSON crudo: `test/qa/informes/artefactos/e2e-real.json` (ignorado por git).
- Trazas/capturas de fallos: `test-results/` (ignorado por git).
- Logs de servicios: `test/qa/informes/artefactos/e2e-real/logs/` (ignorado por git; resumen en la sección 7).

## 6. Veredicto

_Completar a mano: APROBADO / APROBADO CON OBSERVACIONES / RECHAZADO, con su criterio._

## 7. Logs de servicios

| Servicio        | Líneas | ERROR/FATAL | de ellos HTTP 4xx manejados | 5xx | No manejados | WARN | Archivo                                                         |
| --------------- | ------ | ----------- | --------------------------- | --- | ------------ | ---- | --------------------------------------------------------------- |
| backend         | 457739 | 0 (FATAL 0) | 0                           | 0   | 0            | 478  | `test/qa/informes/artefactos/e2e-real/logs/backend.log`         |
| docker-mailhog  | 51279  | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-mailhog.log`  |
| docker-minio    | 0      | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-minio.log`    |
| docker-mongo    | 19188  | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-mongo.log`    |
| docker-postgres | 20     | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-postgres.log` |
| docker-redis    | 50     | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-redis.log`    |
| next            | 5122   | 0 (FATAL 0) | 0                           | 0   | 0            | 8    | `test/qa/informes/artefactos/e2e-real/logs/next.log`            |

### Explicación de señales

_Sin señales bloqueantes._

## Nota: fallas de esta corrida y re-ejecución

Corrida completa: 154/156. Las dos fallas eran de los tests, no de la app:

- CP-WEB-CMP-326 todavía llamaba a `analytics/dashboard`, `analytics/categories` y `roles`, que ahora viven bajo `/admin` (404). Test actualizado.
- CP-WEB-PAY-511 buscaba el texto "Rechazada" sin coincidencia exacta y encontraba también el aviso "Solicitud rechazada.". Selector exacto.

Re-ejecución de las dos suites contra el mismo backend: `w4-4-cumplimiento` 9/9 y `w5-1-reembolsos` 2/2.
