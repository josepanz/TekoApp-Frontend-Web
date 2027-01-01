# Informe de ejecución — e2e Playwright contra el backend real

| Campo          | Valor                                                                                                                                                                                                                                                                                        |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fecha y hora   | 2026-12-28 19:56                                                                                                                                                                                                                                                                             |
| Repo           | TekoApp-Frontend-Web                                                                                                                                                                                                                                                                         |
| Rama           | feat/ws-ticket-referenceid                                                                                                                                                                                                                                                                   |
| Commit         | 24d07df                                                                                                                                                                                                                                                                                      |
| Entorno        | local: backend REAL de e2e (TekoApp-Backend `pnpm e2e:up/e2e:seed/e2e:serve`, http://localhost:3100) + build standalone de Next en localhost:3001 (`scripts/e2e-real/serve.mjs`), Chromium (Version 1.61.1), Node v22.16.0, win32. Claves RSA y secret leídos en el arranque, no commiteados |
| Comando exacto | `pnpm qa:e2e-real` → `pnpm exec playwright test -c playwright.real.config.ts --reporter=html,json`                                                                                                                                                                                           |
| Ejecutor       | humano                                                                                                                                                                                                                                                                                       |

## 1. Resumen

| Pasaron | Fallaron | Omitidos | Flaky | Total | Duración |
| ------- | -------- | -------- | ----- | ----- | -------- |
| 154     | 0        | 0        | 0     | 154   | 45.9 min |

Cobertura: No aplica en e2e.

Exit code del runner: 0.

## 2. Resultados por spec y caso

| Spec                                           | CP-             | Caso                                                                                                                                                                           | Estado | Duración | Reintentos |
| ---------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ | -------- | ---------- |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-201  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-201 una transicion invalida (aceptar/iniciar/completar repetidos) responde 409                                       | PASÓ   | 1.2 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-202  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-202 dos aceptaciones concurrentes: solo una gana (409 la otra)                                                       | PASÓ   | 0.4 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-203  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-203 ofertas: doble postulacion 409, pro pendiente 403, solo el dueno las ve y responde                               | PASÓ   | 0.7 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-208  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-208 rechazar una oferta con motivo vacio responde 200 (motivo opcional, DEF-BE-027 descartado)                       | PASÓ   | 0.1 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-204  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-204 GET /services/:id solo para dueno, asignado o admin; el listado solo para admin o pro aprobado                   | PASÓ   | 0.5 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-205  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-205 aceptar con un pro pendiente o un cliente responde 403                                                           | PASÓ   | 0.1 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-206  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-206 cancelar con motivo vacio responde 400 y la transicion CANCELLED -> CANCELLED responde 409                       | PASÓ   | 0.1 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-207  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-207 otro cliente no puede cancelar ni editar el servicio ajeno                                                       | PASÓ   | 0.1 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-ONB-201  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-201 un profesional PENDING no es visible a un cliente (id, reference, listado, nearby, stats, services) pero si a admin    | PASÓ   | 0.2 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-ONB-202  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-202 suspender con motivo vacio responde 400 y no cambia el estado del profesional                                          | PASÓ   | 0.5 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-ONB-204  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-204 verificar a un profesional SUSPENDED responde 409 (contrato corregido, ex DEF-BE-028)                                  | PASÓ   | 0.6 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-ONB-205  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-205 suspender a un profesional ya SUSPENDED responde 409 (contrato corregido, ex DEF-BE-029)                               | PASÓ   | 0.5 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-ONB-203  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-203 rechazar un documento sin motivo responde 400 y con motivo se rechaza                                                  | PASÓ   | 0.6 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-IMG-201  | M3 contrato de uploads con presigned (via BFF) › CP-WEB-IMG-201 presigned-url: 403 sin permiso, 404 sin registro, TTL <= 300 s                                                 | PASÓ   | 0.2 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-IMG-202  | M3 contrato de uploads con presigned (via BFF) › CP-WEB-IMG-202 un documento sensible del profesional no es legible por otro cliente                                           | PASÓ   | 0.2 s    | 0          |
| `e2e/real/imagenes-presigned.spec.ts`          | CP-WEB-IMG-101  | Imagenes y documentos por presigned › CP-WEB-IMG-101 el portafolio propio y el perfil publico cargan la imagen por presigned                                                   | PASÓ   | 32.7 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`          | CP-WEB-IMG-102  | Imagenes y documentos por presigned › CP-WEB-IMG-102 ante 403 del presigned las vistas de portafolio muestran placeholder, no imagen rota                                      | PASÓ   | 30.6 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`          | CP-WEB-IMG-102  | Imagenes y documentos por presigned › CP-WEB-IMG-102 ante 404 del presigned las vistas de portafolio muestran placeholder, no imagen rota                                      | PASÓ   | 30.8 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`          | CP-WEB-IMG-103  | Imagenes y documentos por presigned › CP-WEB-IMG-103 la revision del admin muestra placeholder o aviso ante 403/404 del presigned                                              | PASÓ   | 31.9 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`          | CP-WEB-IMG-104  | Imagenes y documentos por presigned › CP-WEB-IMG-104 avatar: se sube, carga por presigned y ante imagen caida muestra las iniciales                                            | PASÓ   | 11.7 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-101 | M1 Auth › CP-WEB-AUTH-101 login OK de admin aterriza en /admin y la home del modo cliente sigue accesible                                                                      | PASÓ   | 22.4 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-102 | M1 Auth › CP-WEB-AUTH-102 login OK de cliente llega a la home del modo cliente                                                                                                 | PASÓ   | 8.6 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-103 | M1 Auth › CP-WEB-AUTH-103 login OK de profesional aterriza en /pro                                                                                                             | PASÓ   | 16.6 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-126 | M1 Auth › CP-WEB-AUTH-126 el from (returnTo) tiene prioridad sobre el aterrizaje por rol                                                                                       | PASÓ   | 2.2 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-127 | M1 Auth › CP-WEB-AUTH-127 compliance aterriza en su primera seccion permitida (Legal)                                                                                          | PASÓ   | 8.6 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-104 | M1 Auth › CP-WEB-AUTH-104 email inexistente muestra error generico y sigue en /login (regresion bug login:false)                                                               | PASÓ   | 1.5 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-105 | M1 Auth › CP-WEB-AUTH-105 password incorrecta muestra el mismo error y sigue en /login                                                                                         | PASÓ   | 1.7 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-106 | M1 Auth › CP-WEB-AUTH-106 registro de un usuario nuevo con email unico                                                                                                         | PASÓ   | 2.1 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-107 | M1 Auth › CP-WEB-AUTH-107 logout limpia las cookies, revoca el refresh en el backend y /admin vuelve a /login                                                                  | PASÓ   | 10.5 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-108 | M1 Auth › CP-WEB-AUTH-108 cliente_a en /admin ve la pantalla de sin acceso (no crash)                                                                                          | PASÓ   | 10.0 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-109 | M1 Auth › CP-WEB-AUTH-109 compliance ve las paginas legales                                                                                                                    | PASÓ   | 32.0 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-129 | M1 Auth › CP-WEB-AUTH-129 compliance ve solo Legal en el sidebar y /admin lo redirige a su primera seccion                                                                     | PASÓ   | 12.4 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-A11Y-010 | M1 Auth › CP-WEB-A11Y-010 /admin/legal/consent-audit sin violaciones axe serious/critical en claro y oscuro                                                                    | PASÓ   | 24.5 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-110 | M1 Auth › CP-WEB-AUTH-110 compliance no accede a las paginas de admin ajenas                                                                                                   | PASÓ   | 16.0 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-111 | M1 Auth › CP-WEB-AUTH-111 la sesion sobrevive a un reload y el JWT no es visible desde JS                                                                                      | PASÓ   | 9.2 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-130 | M1 Auth › CP-WEB-AUTH-130 cuatro logins fallidos muestran el bloqueo temporal con el tiempo de espera                                                                          | PASÓ   | 3.7 s    | 0          |
| `e2e/real/m1-renovacion-sesion.spec.ts`        | CP-WEB-AUTH-318 | M1 Renovación de sesión › CP-WEB-AUTH-318 con access inválido y refresh válido el proxy y el ticket responden 200 y renuevan la cookie                                         | PASÓ   | 0.4 s    | 0          |
| `e2e/real/m1-renovacion-sesion.spec.ts`        | CP-WEB-AUTH-319 | M1 Renovación de sesión › CP-WEB-AUTH-319 con un refresh inválido responde 401 y limpia las cookies de sesión                                                                  | PASÓ   | 0.0 s    | 0          |
| `e2e/real/m1-renovacion-sesion.spec.ts`        | CP-WEB-AUTH-320 | M1 Renovación de sesión › CP-WEB-AUTH-320 sin la cookie del access, navegar a una ruta protegida no pide login                                                                 | PASÓ   | 9.6 s    | 0          |
| `e2e/real/m2-catalogos.spec.ts`                | CP-WEB-CAT-101  | M2 Categorias: admin -> vista cliente › CP-WEB-CAT-101 admin crea, edita, oculta y borra una categoria y el cliente lo ve reflejado                                            | PASÓ   | 41.7 s   | 0          |
| `e2e/real/m2-catalogos.spec.ts`                | CP-WEB-CAT-102  | M2 Categorias: admin -> vista cliente › CP-WEB-CAT-102 un 400 del backend (nombre > 100 caracteres) se muestra como error del campo Nombre                                     | PASÓ   | 12.4 s   | 0          |
| `e2e/real/m2-catalogos.spec.ts`                | CP-WEB-CAT-103  | M2 Tabla admin de categorias con muchos registros › CP-WEB-CAT-103 la tabla admin de categorias pagina (no renderiza todo de una vez)                                          | PASÓ   | 17.2 s   | 0          |
| `e2e/real/m2-catalogos.spec.ts`                | CP-WEB-A11Y-009 | M2 Tabla admin de categorias con muchos registros › CP-WEB-A11Y-009 /admin/categories sin violaciones axe serious/critical en claro y oscuro                                   | PASÓ   | 24.9 s   | 0          |
| `e2e/real/marketplace.spec.ts`                 | CP-WEB-MKT-101  | M4 Marketplace › CP-WEB-MKT-101 solicitar -> aceptar -> iniciar -> completar, visto por ambos roles                                                                            | PASÓ   | 1.1 min  | 0          |
| `e2e/real/marketplace.spec.ts`                 | CP-WEB-MKT-102  | M4 Marketplace › CP-WEB-MKT-102 el cliente cancela un servicio pendiente y el profesional ya no lo ve                                                                          | PASÓ   | 38.8 s   | 0          |
| `e2e/real/marketplace.spec.ts`                 | CP-WEB-MKT-103  | M4 Marketplace › CP-WEB-MKT-103 conflicto: completar dos veces desde dos pestanas muestra el 409 explicado, sin crash                                                          | PASÓ   | 53.9 s   | 0          |
| `e2e/real/marketplace.spec.ts`                 | CP-WEB-MKT-104  | M4 Marketplace › CP-WEB-MKT-104 IDOR por UI: otro cliente no ve ni accede al servicio ajeno                                                                                    | PASÓ   | 35.6 s   | 0          |
| `e2e/real/marketplace.spec.ts`                 | CP-WEB-MKT-105  | M4 Marketplace › CP-WEB-MKT-105 pro_pendiente no puede ver ni aceptar solicitudes: mensaje claro                                                                               | PASÓ   | 52.6 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-101  | M3 Onboarding profesional › CP-WEB-ONB-101 un usuario nuevo se registra y se postula como profesional                                                                          | PASÓ   | 11.2 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-102  | M3 Onboarding profesional › CP-WEB-ONB-102 mientras esta PENDING el nuevo pro ve su estado y no puede ver solicitudes                                                          | PASÓ   | 17.4 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-103  | M3 Onboarding profesional › CP-WEB-ONB-103 subir un documento sin consentimiento muestra el pedido de aceptacion; al aceptar se sube                                           | PASÓ   | 11.9 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-104  | M3 Onboarding profesional › CP-WEB-ONB-104 un cliente no ve al profesional PENDING ni en el listado ni por URL directa (404 amable)                                            | PASÓ   | 20.8 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-105  | M3 Onboarding profesional › CP-WEB-ONB-105 el admin rechaza un documento (con motivo obligatorio) y aprueba otro                                                               | PASÓ   | 31.6 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-106  | M3 Onboarding profesional › CP-WEB-ONB-106 el admin verifica al profesional y el pro ve su estado actualizado en /pro                                                          | PASÓ   | 43.0 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-107  | M3 Onboarding profesional › CP-WEB-ONB-107 ya aprobado, el cliente ve su perfil por URL directa y en el listado al quedar disponible                                           | PASÓ   | 31.0 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-108  | M3 Onboarding profesional › CP-WEB-ONB-108 portafolio: el admin lo revisa y el perfil publico muestra solo lo aprobado y visible                                               | PASÓ   | 46.7 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-109  | M3 Onboarding profesional › CP-WEB-ONB-109 el admin suspende y reactiva al pro con motivo; el historial lo registra y el pro opera de nuevo                                    | PASÓ   | 59.5 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-101  | M6 Pagos › CP-WEB-PAY-101 el cliente paga un servicio COMPLETED y lo ve en /mis-pagos; uno no completado da 409 claro                                                          | PASÓ   | 18.4 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-102  | M6 Pagos › CP-WEB-PAY-102 doble submit de "pagar" (doble click) crea un solo pago                                                                                              | PASÓ   | 0.5 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-103  | M6 Pagos › CP-WEB-PAY-103 metodos de pago por BFF: alta, default unico, baja y no se borra el ultimo                                                                           | PASÓ   | 0.6 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-104  | M6 Pagos › CP-WEB-PAY-104 un pago PENDING solo lo edita su pagador (PUT /payments/:id)                                                                                         | PASÓ   | 0.2 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-105  | M6 Pagos › CP-WEB-PAY-105 propina PERCENTAGE y FREE desde el detalle del pago (confirmacion simulada: no hay pasarela)                                                         | PASÓ   | 26.7 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-106  | M6 Pagos › CP-WEB-PAY-106 reembolso parcial y consecutivo desde /admin/payments/[id] (confirmacion simulada: no hay pasarela)                                                  | PASÓ   | 28.8 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-107  | M6 Pagos › CP-WEB-PAY-107 disputa por BFF: abrir, segunda activa 409, retirar y volver a abrir (confirmacion simulada: no hay pasarela)                                        | PASÓ   | 0.4 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-108  | M6 Pagos › CP-WEB-PAY-108 IDOR: cliente_b no abre por URL el pago de cliente_a ni opera sobre el                                                                               | PASÓ   | 12.5 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-109  | M6 Pagos › CP-WEB-PAY-109 los montos se ven con formato PYG (miles con punto, sin decimales) en tablas y detalle                                                               | PASÓ   | 40.7 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-112  | M6 Comision de plataforma › CP-WEB-PAY-112 la comision de plataforma no puede superar el monto ni dejar neto negativo                                                          | PASÓ   | 0.5 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-110  | M6 Promos › CP-WEB-PAY-110 el admin crea, edita y desactiva una promo en /admin/promotions                                                                                     | PASÓ   | 29.3 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-111  | M6 Promos › CP-WEB-PAY-111 el cliente aplica una promo valida y una vencida ve el error (BFF: la Web no tiene cupon del lado cliente)                                          | PASÓ   | 17.5 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-BUD-101  | M5 Presupuesto › CP-WEB-BUD-101 el pro arma un presupuesto multi-opcion y el cliente compara y elige                                                                           | PASÓ   | 15.1 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-BUD-102  | M5 Presupuesto › CP-WEB-BUD-102 elegir de nuevo una oferta que ya no esta PENDING responde 409 claro                                                                           | PASÓ   | 15.3 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-BUD-103  | M5 Presupuesto › CP-WEB-BUD-103 aislamiento: otro cliente no ve ni elige el presupuesto ajeno; el pro no elige                                                                 | PASÓ   | 16.8 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-CTR-101  | M5 Contrato › CP-WEB-CTR-101 el contrato nace pendiente del cliente y la firma es secuencial cliente -> pro                                                                    | PASÓ   | 14.7 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-CTR-102  | M5 Contrato › CP-WEB-CTR-102 el PDF antes de firmar es 403; firmado se descarga (application/pdf, %PDF)                                                                        | PASÓ   | 15.3 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-CTR-103  | M5 Contrato › CP-WEB-CTR-103 un tercero no ve, firma ni descarga el contrato ajeno                                                                                             | PASÓ   | 15.3 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-CTR-104  | M5 Contrato › CP-WEB-CTR-104 admin ve el contrato en /admin/contracts y puede filtrar por estado                                                                               | PASÓ   | 36.6 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-CTR-105  | M5 Contrato › CP-WEB-CTR-105 un cliente comun no accede a /admin/contracts ni a la cola de admin                                                                               | PASÓ   | 11.2 s   | 0          |
| `e2e/real/s1-bff-limites.spec.ts`              | CP-WEB-SEC-334  | CP-WEB-SEC-334 el proxy responde 400 a un segmento con separador codificado                                                                                                    | PASÓ   | 0.0 s    | 0          |
| `e2e/real/s1-bff-limites.spec.ts`              | CP-WEB-SEC-335  | CP-WEB-SEC-335 la CSP no abre el iframe ni el form POST a cualquier https                                                                                                      | PASÓ   | 0.0 s    | 0          |
| `e2e/real/s2-links-correo.spec.ts`             | CP-WEB-AUTH-145 | CP-WEB-AUTH-145 el link de verificación activa la cuenta, limpia la URL y no sirve dos veces                                                                                   | PASÓ   | 2.2 s    | 0          |
| `e2e/real/s2-links-correo.spec.ts`             | CP-WEB-AUTH-146 | CP-WEB-AUTH-146 el link de recuperación cambia la contraseña una sola vez                                                                                                      | PASÓ   | 2.9 s    | 0          |
| `e2e/real/s2-links-correo.spec.ts`             | CP-WEB-AUTH-147 | CP-WEB-AUTH-147 un token inválido al crear la contraseña ofrece pedir otro link                                                                                                | PASÓ   | 0.8 s    | 0          |
| `e2e/real/s2-olvide-contrasena.spec.ts`        | CP-WEB-AUTH-151 | CP-WEB-AUTH-151 pide el link desde el login, con la misma confirmación para un correo desconocido                                                                              | PASÓ   | 2.5 s    | 0          |
| `e2e/real/s2-olvide-contrasena.spec.ts`        | CP-WEB-AUTH-152 | CP-WEB-AUTH-152 una cuenta sin contraseña recibe desde el login el link para crearla                                                                                           | PASÓ   | 1.5 s    | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts`   | CP-WEB-BUD-201  | W3b-1 Builder de presupuesto › CP-WEB-BUD-201 el pro crea la oferta y arma un presupuesto de 2 opciones con catalogo; el cliente ve los totales                                | PASÓ   | 29.7 s   | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts`   | CP-WEB-BUD-202  | W3b-1 Builder de presupuesto › CP-WEB-BUD-202 ofertar dos veces sobre el mismo servicio muestra un mensaje claro; el limite de opciones deshabilita el boton                   | PASÓ   | 21.4 s   | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts`   | CP-WEB-BUD-203  | W3b-1 Builder de presupuesto › CP-WEB-BUD-203 otro cliente no ve el builder ajeno: el PUT de un tercero se rechaza                                                             | PASÓ   | 0.1 s    | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts`   | CP-WEB-BUD-204  | W3b-1 Defectos de backend corregidos › CP-WEB-BUD-204 DEF-BE-053: el profesional puede listar su propia oferta de un servicio                                                  | PASÓ   | 0.1 s    | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`            | CP-WEB-BUD-211  | W3b-2 Comparador de presupuestos › CP-WEB-BUD-211 el cliente compara las opciones lado a lado y elige Premium                                                                  | PASÓ   | 25.3 s   | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`            | CP-WEB-BUD-212  | W3b-2 Comparador de presupuestos › CP-WEB-BUD-212 si otra pestana ya eligio, la UI muestra el motivo del 409 y se refresca                                                     | PASÓ   | 17.1 s   | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`            | CP-WEB-BUD-213  | W3b-2 Comparador de presupuestos › CP-WEB-BUD-213 estados vacio y error: servicio sin ofertas y servicio ajeno                                                                 | PASÓ   | 33.2 s   | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`            | CP-WEB-BUD-214  | W3b-2 Defectos de backend corregidos › CP-WEB-BUD-214 DEF-BE-054: la oferta incluye el nombre del profesional para que el cliente sepa quien oferta                            | PASÓ   | 0.1 s    | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`              | CP-WEB-CTR-211  | W3b-3 Contrato › CP-WEB-CTR-211 cliente firma primero, el profesional despues, y ambos descargan el PDF                                                                        | PASÓ   | 58.4 s   | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`              | CP-WEB-CTR-212  | W3b-3 Contrato › CP-WEB-CTR-212 el profesional fuera de turno no ve el formulario; un tercero no accede al contrato                                                            | PASÓ   | 33.2 s   | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`              | CP-WEB-CTR-213  | W3b-3 Contrato › CP-WEB-CTR-213 un usuario sin contratos ve el estado vacio                                                                                                    | PASÓ   | 9.3 s    | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`              | CP-WEB-CTR-214  | W3b-3 Defectos de backend corregidos › CP-WEB-CTR-214 DEF-BE-056: el resumen de contratos incluye el servicio al que pertenece                                                 | PASÓ   | 0.5 s    | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-101   | W3b-4 Checkout embebido › CP-WEB-GW-101 el cliente paga con el iframe: Aprobar -> Procesando -> confirmado por polling                                                         | PASÓ   | 41.2 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-102   | W3b-4 Checkout embebido › CP-WEB-GW-102 Rechazar emite payment.failed: la UI informa el rechazo y permite intentar de nuevo                                                    | PASÓ   | 21.5 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-103   | W3b-4 Checkout embebido › CP-WEB-GW-103 un servicio no completado queda bloqueado con un mensaje claro; forzar el POST da 409                                                  | PASÓ   | 25.2 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-104   | W3b-4 Checkout embebido › CP-WEB-GW-104 un pago PENDING se retoma sin duplicar y cada checkout-session es nueva                                                                | PASÓ   | 21.4 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-105   | W3b-4 Checkout embebido › CP-WEB-GW-105 un postMessage de otro origen se ignora: el pago no se da por confirmado                                                               | PASÓ   | 15.5 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-106   | W3b-4 Checkout embebido › CP-WEB-GW-106 otro cliente no puede abrir el pago de un servicio ajeno                                                                               | PASÓ   | 16.8 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-107   | W3b-4 Defectos de backend corregidos › CP-WEB-GW-107 DEF-BE-055: tras un pago rechazado el cliente puede reintentar el pago del servicio                                       | PASÓ   | 0.4 s    | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`          | CP-WEB-PAY-211  | W3b-5 Metodos de pago › CP-WEB-PAY-211 alta, predeterminado unico, baja y proteccion del ultimo metodo por la UI                                                               | PASÓ   | 28.7 s   | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`          | CP-WEB-PAY-212  | W3b-5 Metodos de pago › CP-WEB-PAY-212 el efectivo se guarda sin datos de tarjeta                                                                                              | PASÓ   | 5.9 s    | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`          | CP-WEB-PAY-213  | W3b-5 Metodos de pago › CP-WEB-PAY-213 estado de error: si la lista falla se muestra el error con reintento                                                                    | PASÓ   | 9.1 s    | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`          | CP-WEB-PAY-214  | W3b-5 Defectos de backend corregidos › CP-WEB-PAY-214 DEF-BE-057: el backend rechaza detalles de tarjeta invalidos al crear un metodo                                          | PASÓ   | 0.7 s    | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-221  | W3b-6 Cupon › CP-WEB-PAY-221 el cliente valida, aplica un cupon y paga con el descuento                                                                                        | PASÓ   | 21.5 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-222  | W3b-6 Cupon › CP-WEB-PAY-222 un cupon vencido o inexistente muestra el motivo y no se puede aplicar                                                                            | PASÓ   | 16.9 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-223  | W3b-6 Cupon › CP-WEB-PAY-223 las reglas por categoria, por servicio y por monto minimo usan el serviceId                                                                       | PASÓ   | 19.4 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-224  | W3b-6 Cupon › CP-WEB-PAY-224 con un pago PENDING previo no se ofrece cupon: el monto del pago es inmutable                                                                     | PASÓ   | 22.4 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-225  | W3b-6 Cupon › CP-WEB-PAY-225 un cliente comun no puede crear ni editar cupones (solo usarlos)                                                                                  | PASÓ   | 0.0 s    | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-226  | W3b-6 Defectos de backend corregidos › CP-WEB-PAY-226 DEF-BE-058: el backend rechaza un pago por menos del monto acordado del servicio                                         | PASÓ   | 0.4 s    | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-231  | W3b-7 Disputas › CP-WEB-PAY-231 el cliente abre una disputa, la sigue y la retira; despues puede abrir otra                                                                    | PASÓ   | 28.0 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-232  | W3b-7 Disputas › CP-WEB-PAY-232 staff toma y resuelve con reembolso parcial; el cliente ve el seguimiento y staff confirma el reembolso manual con nota                        | PASÓ   | 1.1 min  | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-233  | W3b-7 Disputas › CP-WEB-PAY-233 aislamiento: otro cliente no abre disputas ajenas ni entra a la cola de staff                                                                  | PASÓ   | 10.7 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-234  | W3b-7 Disputas › CP-WEB-PAY-234 un reembolso parcial desde el detalle admin queda como manual y se informa                                                                     | PASÓ   | 17.9 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-235  | W3b-7 Disputas › CP-WEB-PAY-235 estados vacio y error de la cola de disputas y de reembolsos manuales                                                                          | PASÓ   | 24.9 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-236  | W3b-7 Defectos de backend corregidos › CP-WEB-PAY-236 DEF-BE-060: el swagger documenta el schema de la respuesta de reembolsos manuales pendientes                             | PASÓ   | 0.0 s    | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`        | CP-WEB-PAY-241  | W3b-8 Propina y recibo › CP-WEB-PAY-241 propina PERCENTAGE desde el hub del servicio, con el monto calculado                                                                   | PASÓ   | 21.2 s   | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`        | CP-WEB-PAY-242  | W3b-8 Propina y recibo › CP-WEB-PAY-242 propina FREE y recibo imprimible con el desglose en PYG                                                                                | PASÓ   | 24.1 s   | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`        | CP-WEB-PAY-243  | W3b-8 Propina y recibo › CP-WEB-PAY-243 un pago pendiente no tiene recibo ni propina; otro cliente no ve el recibo ajeno                                                       | PASÓ   | 33.2 s   | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`        | CP-WEB-PAY-244  | W3b-8 Propina y recibo › CP-WEB-PAY-244 la propina que llega por el hub tambien aparece en el detalle del pago                                                                 | PASÓ   | 13.0 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-301  | W4-1 Calificaciones › CP-WEB-RAT-301 el cliente califica desde la UI, el profesional ve la resena con el nombre, la UI pasa a editar y la duplicada da 409 con mensaje         | PASÓ   | 42.8 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-302  | W4-1 Calificaciones › CP-WEB-RAT-302 calificacion anonima: la UI la envia anonima y no expone la identidad en pantalla ni en las respuestas que consume                        | PASÓ   | 31.3 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-303  | W4-1 Calificaciones › CP-WEB-RAT-303 editar: solo el autor edita (403 al resto), PATCH con comment da 200 y la edicion se ve al profesional                                    | PASÓ   | 12.9 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-304  | W4-1 Calificaciones › CP-WEB-RAT-304 IDOR y reglas: ajeno no edita/borra; quien no participo no califica; una borrada por su autor deja de verse; /admin/ratings exige permiso | PASÓ   | 27.3 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-305  | W4-1 Calificaciones › CP-WEB-RAT-305 matriz de errores del dialogo de calificar: 401, 403, 404, 409, 422 y 500 se informan sin romper la pantalla                              | PASÓ   | 49.5 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-306  | W4-1 Calificaciones › CP-WEB-RAT-306 el profesional califica al cliente: anonima no expone autoria y la duplicada da 409                                                       | PASÓ   | 0.5 s    | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-307  | W4-1 Calificaciones › CP-WEB-RAT-307 DEF-BE-081: las reseñas no anónimas no exponen el email ni el teléfono del autor                                                          | PASÓ   | 0.2 s    | 0          |
| `e2e/real/w4-2-propinas-disputas-idor.spec.ts` | CP-WEB-PAY-251  | W4-2 Propinas y disputas › CP-WEB-PAY-251 propina: validaciones, segunda en 400 y otro usuario no la crea ni la ve                                                             | PASÓ   | 18.3 s   | 0          |
| `e2e/real/w4-2-propinas-disputas-idor.spec.ts` | CP-WEB-PAY-252  | W4-2 Propinas y disputas › CP-WEB-PAY-252 disputas: IDOR, una sola activa y retirar solo OPEN                                                                                  | PASÓ   | 2.3 s    | 0          |
| `e2e/real/w4-2-propinas-disputas-idor.spec.ts` | CP-WEB-PAY-253  | W4-2 Propinas y disputas › CP-WEB-PAY-253 staff transiciona y cierra una disputa sin reembolso; no se reabre ni se retira despues                                              | PASÓ   | 29.4 s   | 0          |
| `e2e/real/w4-2-propinas-disputas-idor.spec.ts` | CP-WEB-PAY-254  | W4-2 Propinas y disputas › CP-WEB-PAY-254 matriz de errores de la cola de disputas: 401, 403, 404, 409, 422 y 500 no rompen la pantalla                                        | PASÓ   | 41.3 s   | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-311  | W4-3 Seguimiento › CP-WEB-TRK-311 el WebSocket rechaza sin credencial, con credencial invalida y con un ticket ya usado                                                        | PASÓ   | 1.6 s    | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-312  | W4-3 Seguimiento › CP-WEB-TRK-312 locations por REST: anonimo 401; otro usuario 403; cliente con servicio activo y admin 200; el modulo tracking no existe                     | PASÓ   | 0.4 s    | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-313  | W4-3 Seguimiento › CP-WEB-TRK-313 canales WS: la aproximada es global, la exacta solo en la sala autorizada y se corta al completarse el servicio                              | PASÓ   | 55.7 s   | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-314  | W4-3 Seguimiento › CP-WEB-TRK-314 UI cliente: la tarjeta de seguimiento sigue al profesional en vivo y se cierra al completarse el servicio                                    | PASÓ   | 1.0 min  | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-315  | W4-3 Seguimiento › CP-WEB-TRK-315 UI: otro cliente no ve el seguimiento ajeno; sin ticket el estado es "No disponible"; staff sigue a un profesional                           | PASÓ   | 1.1 min  | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-316  | W4-3 Seguimiento › CP-WEB-TRK-316 cliente sin servicio con ese profesional: la suscripcion exacta se deniega                                                                   | PASÓ   | 2.0 s    | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-321  | W4-4 Cumplimiento › CP-WEB-CMP-321 la foto de la bitacora y la subida de portafolio exigen el consentimiento de imagen; sin foto no                                            | PASÓ   | 31.0 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-322  | W4-4 Cumplimiento › CP-WEB-CMP-322 consentimientos: pendientes por tipo, aceptar es idempotente y revocar el de otro usuario da 404                                            | PASÓ   | 0.6 s    | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-323  | W4-4 Cumplimiento › CP-WEB-CMP-323 disclosure de IA: el dueño la declara, staff la ve en /admin/ai-disclosures y los demas no la retiran                                       | PASÓ   | 26.1 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-324  | W4-4 Cumplimiento › CP-WEB-CMP-324 baja de cuenta por la UI: pedir, la sesion sigue valida, cancelar y volver a confirmar                                                      | PASÓ   | 5.0 s    | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-325  | W4-4 Cumplimiento › CP-WEB-CMP-325 baja de cuenta: una cuenta sin verificar se borra de inmediato y un servicio activo la bloquea, con mensaje claro                           | PASÓ   | 4.3 s    | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-326  | W4-4 Cumplimiento › CP-WEB-CMP-326 analytics y roles exigen permiso: anonimo 401, sin permiso 403 y el admin del seed sigue viendo el dashboard                                | PASÓ   | 42.8 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-327  | W4-4 Cumplimiento › CP-WEB-CMP-327 el dashboard muestra la pantalla de sin acceso (no el error generico) ante 403                                                              | PASÓ   | 11.1 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-328  | W4-4 Cumplimiento › CP-WEB-CMP-328 matriz de errores del dashboard: 404, 409, 422 y 500 muestran el error de carga; 401 lleva al login                                         | PASÓ   | 40.6 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-SEC-331  | W4-4 Cumplimiento › CP-WEB-SEC-331 la Web responde con los headers de seguridad estaticos (la CSP en bloqueo se prueba en CP-WEB-SEC-332)                                      | PASÓ   | 0.4 s    | 0          |
| `e2e/real/w4-5-decisiones.spec.ts`             | CP-WEB-CMP-329  | W4-5 Decisiones del backlog › CP-WEB-CMP-329 crear un servicio sin el aviso de contenido aceptado: el backend da 403 CONSENT_REQUIRED y la UI pide la aceptación y continúa    | PASÓ   | 14.9 s   | 0          |
| `e2e/real/w4-5-decisiones.spec.ts`             | CP-WEB-RAT-308  | W4-5 Decisiones del backlog › CP-WEB-RAT-308 calificar pide el aviso, el autor edita su calificación dentro de la ventana y "Calificar" desaparece                             | PASÓ   | 14.6 s   | 0          |
| `e2e/real/w4-5-decisiones.spec.ts`             | CP-WEB-RAT-309  | W4-5 Decisiones del backlog › CP-WEB-RAT-309 el admin no ve "Eliminar" en /admin/ratings (el backend solo deja borrar al autor: admin 403)                                     | PASÓ   | 16.9 s   | 0          |
| `e2e/real/w4-5-decisiones.spec.ts`             | CP-WEB-CMP-330  | W4-5 Decisiones del backlog › CP-WEB-CMP-330 baja de cuenta: DELETION_NOT_AVAILABLE muestra un mensaje específico, no el genérico                                              | PASÓ   | 3.7 s    | 0          |
| `e2e/real/w4-5-decisiones.spec.ts`             | CP-WEB-SEC-332  | W4-5 Decisiones del backlog › CP-WEB-SEC-332 la CSP responde en modo bloqueo, con el origen del backend en connect-src y sin unsafe-eval                                       | PASÓ   | 0.1 s    | 0          |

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
| `/admin/payments/6f57c554-b7fb-43df-b65e-3fd1bd27ac17`              | 0                    | —                                |
| `/admin/payments/manual-refunds`                                    | 0                    | —                                |
| `/admin/professional-documents`                                     | 0                    | —                                |
| `/admin/professional-portfolio`                                     | 0                    | —                                |
| `/admin/professionals/9276173f-b064-42a3-83ac-d73b8f469124`         | 0                    | —                                |
| `/admin/promotions`                                                 | 0                    | —                                |
| `/admin/promotions/526517f2-4419-461d-9480-ff5a7820c63c`            | 0                    | —                                |
| `/admin/ratings`                                                    | 0                    | —                                |
| `/admin/services/ca2041df-329f-409d-a950-82d519cf5f35`              | 0                    | —                                |
| `/auth/forgot-password`                                             | 0                    | —                                |
| `/auth/reset-password`                                              | 0                    | —                                |
| `/auth/verify-email/confirm`                                        | 0                    | —                                |
| `/login`                                                            | 0                    | —                                |
| `/mis-contratos`                                                    | 0                    | —                                |
| `/mis-contratos/6a1dc256-6439-4f5f-9654-45fa8f5e8309`               | 0                    | —                                |
| `/mis-contratos/7671aa7a-5227-4294-a029-61e6b1e9d3f7`               | 0                    | —                                |
| `/mis-pagos`                                                        | 0                    | —                                |
| `/mis-pagos/3c6271a5-51b2-43c0-a5a0-ac1aacb1f1c4`                   | 0                    | —                                |
| `/mis-pagos/91802f87-26da-462d-9b71-32ad64e6c7be`                   | 0                    | —                                |
| `/mis-pagos/b03a3636-aa50-4204-b23e-985724340636/recibo`            | 0                    | —                                |
| `/mis-pagos/cb60a642-11cd-485b-bb5e-9581bcc10736/recibo`            | 0                    | —                                |
| `/mis-pagos/e2ff27cf-07df-4413-88de-cad1e0e6c22d`                   | 0                    | —                                |
| `/mis-pagos/f8ad21af-6c5f-4629-8671-ede859cc3a15`                   | 0                    | —                                |
| `/mis-pagos/metodos`                                                | 0                    | —                                |
| `/mis-servicios`                                                    | 0                    | —                                |
| `/mis-servicios/4e33cada-9f52-4592-9dfe-60af69577bac`               | 0                    | —                                |
| `/mis-servicios/6bffc4df-3f27-4da0-8955-66db2ce07d1d`               | 0                    | —                                |
| `/mis-servicios/7c14ea9f-69d0-4d7a-94b3-8b4dbba43e86/pagar`         | 0                    | —                                |
| `/mis-servicios/9da0f6e2-81e8-4949-9395-e8d989f9be82/pagar`         | 0                    | —                                |
| `/mis-servicios/9e686b52-cc10-406b-b5a3-708fc8e52195`               | 0                    | —                                |
| `/mis-servicios/9e686b52-cc10-406b-b5a3-708fc8e52195/pagar`         | 0                    | —                                |
| `/mis-servicios/a1498687-efa8-41ea-8e4d-32a44c859ba3`               | 0                    | —                                |
| `/mis-servicios/a4477321-a7ab-4c75-9be5-79d5fd2559ce/pagar`         | 0                    | —                                |
| `/mis-servicios/a7f06b8b-2bce-43fa-bc4e-d910c44f8f40/pagar`         | 0                    | —                                |
| `/mis-servicios/ac4a406b-870d-462c-959c-c8cea18eab49`               | 0                    | —                                |
| `/mis-servicios/ac4a406b-870d-462c-959c-c8cea18eab49/pagar`         | 0                    | —                                |
| `/mis-servicios/bfe2df12-24bc-4bfe-9a50-4c046c96cb99`               | 0                    | —                                |
| `/mis-servicios/de1d07f3-9894-4e6a-bb26-8f48991ec22d`               | 0                    | —                                |
| `/mis-servicios/ed562bfa-2e26-4b1f-89f5-282c88410f6f`               | 0                    | —                                |
| `/mis-servicios/f4f38fdc-88a8-49c9-aaa9-8511aaeb502f/pagar`         | 0                    | —                                |
| `/mis-servicios/ffbeff6b-0dc1-4fe0-82e4-7e9ca41c1a87/pagar`         | 0                    | —                                |
| `/perfil`                                                           | 0                    | —                                |
| `/postularme-como-profesional`                                      | 0                    | —                                |
| `/pro/calificaciones`                                               | 0                    | —                                |
| `/pro/contratos`                                                    | 0                    | —                                |
| `/pro/contratos/6a1dc256-6439-4f5f-9654-45fa8f5e8309`               | 0                    | —                                |
| `/pro/contratos/7671aa7a-5227-4294-a029-61e6b1e9d3f7`               | 0                    | —                                |
| `/pro/mis-documentos`                                               | 0                    | —                                |
| `/pro/perfil`                                                       | 0                    | —                                |
| `/pro/portafolio`                                                   | 0                    | —                                |
| `/pro/servicios`                                                    | 0                    | —                                |
| `/pro/solicitudes`                                                  | 0                    | —                                |
| `/pro/solicitudes/4a4e9274-887f-4489-8e2d-7d3cf1840718/presupuesto` | 0                    | —                                |
| `/pro/solicitudes/c4e6f702-363f-453e-932a-07bac1c62afc/presupuesto` | 0                    | —                                |
| `/profesionales`                                                    | 0                    | —                                |
| `/profesionales/8196be63-312e-4099-a58a-26cf5556749b`               | 0                    | —                                |
| `/profesionales/9276173f-b064-42a3-83ac-d73b8f469124`               | 0                    | —                                |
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
| backend         | 557747 | 0 (FATAL 0) | 0                           | 0   | 0            | 475  | `test/qa/informes/artefactos/e2e-real/logs/backend.log`         |
| docker-mailhog  | 49233  | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-mailhog.log`  |
| docker-minio    | 0      | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-minio.log`    |
| docker-mongo    | 18740  | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-mongo.log`    |
| docker-postgres | 18     | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-postgres.log` |
| docker-redis    | 50     | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-redis.log`    |
| next            | 6354   | 0 (FATAL 0) | 0                           | 0   | 0            | 8    | `test/qa/informes/artefactos/e2e-real/logs/next.log`            |

### Explicación de señales

_Sin señales bloqueantes._

## Nota: corrida anterior (151/154)

La primera corrida completa contra el backend integrado dio 151/154. Causas y resolución:

- CP-WEB-AUTH-318 y CP-WEB-AUTH-320: el backend servido no registraba `cookie-parser`, así que
  `POST /auth/refresh-token` respondía 401 aunque el refresh fuera válido (los e2e del backend no lo
  veían porque su harness lo registraba aparte). Corregido en TekoApp-Backend #73.
- CP-WEB-TRK-312: el test consultaba `GET /locations/professional/:id` con el id numérico; ahora la
  ruta recibe el `referenceId`. Test ajustado.

Esta corrida (154/154) es contra el backend con #71, #72 y #73.
