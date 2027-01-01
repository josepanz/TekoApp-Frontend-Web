# Informe de ejecución — e2e Playwright contra el backend real

| Campo          | Valor                                                                                                                                                                                                                                                                                        |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fecha y hora   | 2026-12-20 23:40                                                                                                                                                                                                                                                                             |
| Repo           | TekoApp-Frontend-Web                                                                                                                                                                                                                                                                         |
| Rama           | fix/w4-backlog-decisiones                                                                                                                                                                                                                                                                    |
| Commit         | 8c18205                                                                                                                                                                                                                                                                                      |
| Entorno        | local: backend REAL de e2e (TekoApp-Backend `pnpm e2e:up/e2e:seed/e2e:serve`, http://localhost:3100) + build standalone de Next en localhost:3001 (`scripts/e2e-real/serve.mjs`), Chromium (Version 1.61.1), Node v22.16.0, win32. Claves RSA y secret leídos en el arranque, no commiteados |
| Comando exacto | `pnpm qa:e2e-real` → `pnpm exec playwright test -c playwright.real.config.ts --reporter=html,json`                                                                                                                                                                                           |
| Ejecutor       | humano                                                                                                                                                                                                                                                                                       |

> **Historial de corridas completas de esta rama (2026-12-20/21).** Corrida 1: 132 pasaron, 7 fallaron, 5 no corrieron (contratos
> nuevos: aviso de contenido exigido al crear servicios, `connect_error`, baja sin verificar y calificada que pasa a "Editar", y la CSP
> en bloqueo que dejaba sin imagen los presignados de MinIO por http; se corrigieron specs y se agregó `CSP_EXTRA_IMG_SRC`).
> Corrida 2: 143 pasaron, 1 falló (CP-WEB-CMP-325, faltaba aceptar el aviso en un usuario descartable). Corridas 3 y 4 (commit `8c18205`):
> **144/144 en verde** cada una (47.5 min y 47.9 min). Este informe es el de la corrida 4. Stack local docker + proveedor fake; nunca
> Supabase ni la pasarela real.

## 1. Resumen

| Pasaron | Fallaron | Omitidos | Flaky | Total | Duración |
| ------- | -------- | -------- | ----- | ----- | -------- |
| 144     | 0        | 0        | 0     | 144   | 47.9 min |

Cobertura: No aplica en e2e.

Exit code del runner: 0.

## 2. Resultados por spec y caso

| Spec                                           | CP-             | Caso                                                                                                                                                                           | Estado | Duración | Reintentos |
| ---------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ | -------- | ---------- |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-201  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-201 una transicion invalida (aceptar/iniciar/completar repetidos) responde 409                                       | PASÓ   | 16.6 s   | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-202  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-202 dos aceptaciones concurrentes: solo una gana (409 la otra)                                                       | PASÓ   | 0.4 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-203  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-203 ofertas: doble postulacion 409, pro pendiente 403, solo el dueno las ve y responde                               | PASÓ   | 0.7 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-208  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-208 rechazar una oferta con motivo vacio responde 200 (motivo opcional, DEF-BE-027 descartado)                       | PASÓ   | 0.1 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-204  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-204 GET /services/:id solo para dueno, asignado o admin; el listado solo para admin o pro aprobado                   | PASÓ   | 0.6 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-205  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-205 aceptar con un pro pendiente o un cliente responde 403                                                           | PASÓ   | 0.1 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-206  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-206 cancelar con motivo vacio responde 400 y la transicion CANCELLED -> CANCELLED responde 409                       | PASÓ   | 0.1 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-207  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-207 otro cliente no puede cancelar ni editar el servicio ajeno                                                       | PASÓ   | 0.1 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-ONB-201  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-201 un profesional PENDING no es visible a un cliente (id, reference, listado, nearby, stats, services) pero si a admin    | PASÓ   | 0.2 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-ONB-202  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-202 suspender con motivo vacio responde 400 y no cambia el estado del profesional                                          | PASÓ   | 0.5 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-ONB-204  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-204 verificar a un profesional SUSPENDED responde 409 (contrato corregido, ex DEF-BE-028)                                  | PASÓ   | 0.5 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-ONB-205  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-205 suspender a un profesional ya SUSPENDED responde 409 (contrato corregido, ex DEF-BE-029)                               | PASÓ   | 0.5 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-ONB-203  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-203 rechazar un documento sin motivo responde 400 y con motivo se rechaza                                                  | PASÓ   | 0.6 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-IMG-201  | M3 contrato de uploads con presigned (via BFF) › CP-WEB-IMG-201 presigned-url: 403 sin permiso, 404 sin registro, TTL <= 300 s                                                 | PASÓ   | 0.2 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-IMG-202  | M3 contrato de uploads con presigned (via BFF) › CP-WEB-IMG-202 un documento sensible del profesional no es legible por otro cliente                                           | PASÓ   | 0.1 s    | 0          |
| `e2e/real/imagenes-presigned.spec.ts`          | CP-WEB-IMG-101  | Imagenes y documentos por presigned › CP-WEB-IMG-101 el portafolio propio y el perfil publico cargan la imagen por presigned                                                   | PASÓ   | 57.1 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`          | CP-WEB-IMG-102  | Imagenes y documentos por presigned › CP-WEB-IMG-102 ante 403 del presigned las vistas de portafolio muestran placeholder, no imagen rota                                      | PASÓ   | 36.7 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`          | CP-WEB-IMG-102  | Imagenes y documentos por presigned › CP-WEB-IMG-102 ante 404 del presigned las vistas de portafolio muestran placeholder, no imagen rota                                      | PASÓ   | 33.0 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`          | CP-WEB-IMG-103  | Imagenes y documentos por presigned › CP-WEB-IMG-103 la revision del admin muestra placeholder o aviso ante 403/404 del presigned                                              | PASÓ   | 33.6 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`          | CP-WEB-IMG-104  | Imagenes y documentos por presigned › CP-WEB-IMG-104 avatar: se sube, carga por presigned y ante imagen caida muestra las iniciales                                            | PASÓ   | 12.1 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-101 | M1 Auth › CP-WEB-AUTH-101 login OK de admin aterriza en /admin y la home del modo cliente sigue accesible                                                                      | PASÓ   | 23.1 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-102 | M1 Auth › CP-WEB-AUTH-102 login OK de cliente llega a la home del modo cliente                                                                                                 | PASÓ   | 8.9 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-103 | M1 Auth › CP-WEB-AUTH-103 login OK de profesional aterriza en /pro                                                                                                             | PASÓ   | 17.3 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-126 | M1 Auth › CP-WEB-AUTH-126 el from (returnTo) tiene prioridad sobre el aterrizaje por rol                                                                                       | PASÓ   | 2.5 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-127 | M1 Auth › CP-WEB-AUTH-127 compliance aterriza en su primera seccion permitida (Legal)                                                                                          | PASÓ   | 8.8 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-104 | M1 Auth › CP-WEB-AUTH-104 email inexistente muestra error generico y sigue en /login (regresion bug login:false)                                                               | PASÓ   | 1.6 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-105 | M1 Auth › CP-WEB-AUTH-105 password incorrecta muestra el mismo error y sigue en /login                                                                                         | PASÓ   | 1.7 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-106 | M1 Auth › CP-WEB-AUTH-106 registro de un usuario nuevo con email unico                                                                                                         | PASÓ   | 2.1 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-107 | M1 Auth › CP-WEB-AUTH-107 logout limpia las cookies, revoca el refresh en el backend y /admin vuelve a /login                                                                  | PASÓ   | 19.2 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-108 | M1 Auth › CP-WEB-AUTH-108 cliente_a en /admin ve la pantalla de sin acceso (no crash)                                                                                          | PASÓ   | 13.9 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-109 | M1 Auth › CP-WEB-AUTH-109 compliance ve las paginas legales                                                                                                                    | PASÓ   | 35.4 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-129 | M1 Auth › CP-WEB-AUTH-129 compliance ve solo Legal en el sidebar y /admin lo redirige a su primera seccion                                                                     | PASÓ   | 12.9 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-A11Y-010 | M1 Auth › CP-WEB-A11Y-010 /admin/legal/consent-audit sin violaciones axe serious/critical en claro y oscuro                                                                    | PASÓ   | 24.9 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-110 | M1 Auth › CP-WEB-AUTH-110 compliance no accede a las paginas de admin ajenas                                                                                                   | PASÓ   | 18.6 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-111 | M1 Auth › CP-WEB-AUTH-111 la sesion sobrevive a un reload y el JWT no es visible desde JS                                                                                      | PASÓ   | 9.4 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-130 | M1 Auth › CP-WEB-AUTH-130 cuatro logins fallidos muestran el bloqueo temporal con el tiempo de espera                                                                          | PASÓ   | 5.5 s    | 0          |
| `e2e/real/m2-catalogos.spec.ts`                | CP-WEB-CAT-101  | M2 Categorias: admin -> vista cliente › CP-WEB-CAT-101 admin crea, edita, oculta y borra una categoria y el cliente lo ve reflejado                                            | PASÓ   | 54.5 s   | 0          |
| `e2e/real/m2-catalogos.spec.ts`                | CP-WEB-CAT-102  | M2 Categorias: admin -> vista cliente › CP-WEB-CAT-102 un 400 del backend (nombre > 100 caracteres) se muestra como error del campo Nombre                                     | PASÓ   | 13.0 s   | 0          |
| `e2e/real/m2-catalogos.spec.ts`                | CP-WEB-CAT-103  | M2 Tabla admin de categorias con muchos registros › CP-WEB-CAT-103 la tabla admin de categorias pagina (no renderiza todo de una vez)                                          | PASÓ   | 21.7 s   | 0          |
| `e2e/real/m2-catalogos.spec.ts`                | CP-WEB-A11Y-009 | M2 Tabla admin de categorias con muchos registros › CP-WEB-A11Y-009 /admin/categories sin violaciones axe serious/critical en claro y oscuro                                   | PASÓ   | 25.4 s   | 0          |
| `e2e/real/marketplace.spec.ts`                 | CP-WEB-MKT-101  | M4 Marketplace › CP-WEB-MKT-101 solicitar -> aceptar -> iniciar -> completar, visto por ambos roles                                                                            | PASÓ   | 1.4 min  | 0          |
| `e2e/real/marketplace.spec.ts`                 | CP-WEB-MKT-102  | M4 Marketplace › CP-WEB-MKT-102 el cliente cancela un servicio pendiente y el profesional ya no lo ve                                                                          | PASÓ   | 44.0 s   | 0          |
| `e2e/real/marketplace.spec.ts`                 | CP-WEB-MKT-103  | M4 Marketplace › CP-WEB-MKT-103 conflicto: completar dos veces desde dos pestanas muestra el 409 explicado, sin crash                                                          | PASÓ   | 1.0 min  | 0          |
| `e2e/real/marketplace.spec.ts`                 | CP-WEB-MKT-104  | M4 Marketplace › CP-WEB-MKT-104 IDOR por UI: otro cliente no ve ni accede al servicio ajeno                                                                                    | PASÓ   | 37.4 s   | 0          |
| `e2e/real/marketplace.spec.ts`                 | CP-WEB-MKT-105  | M4 Marketplace › CP-WEB-MKT-105 pro_pendiente no puede ver ni aceptar solicitudes: mensaje claro                                                                               | PASÓ   | 52.6 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-101  | M3 Onboarding profesional › CP-WEB-ONB-101 un usuario nuevo se registra y se postula como profesional                                                                          | PASÓ   | 10.9 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-102  | M3 Onboarding profesional › CP-WEB-ONB-102 mientras esta PENDING el nuevo pro ve su estado y no puede ver solicitudes                                                          | PASÓ   | 16.9 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-103  | M3 Onboarding profesional › CP-WEB-ONB-103 subir un documento sin consentimiento muestra el pedido de aceptacion; al aceptar se sube                                           | PASÓ   | 12.1 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-104  | M3 Onboarding profesional › CP-WEB-ONB-104 un cliente no ve al profesional PENDING ni en el listado ni por URL directa (404 amable)                                            | PASÓ   | 21.0 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-105  | M3 Onboarding profesional › CP-WEB-ONB-105 el admin rechaza un documento (con motivo obligatorio) y aprueba otro                                                               | PASÓ   | 32.0 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-106  | M3 Onboarding profesional › CP-WEB-ONB-106 el admin verifica al profesional y el pro ve su estado actualizado en /pro                                                          | PASÓ   | 42.3 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-107  | M3 Onboarding profesional › CP-WEB-ONB-107 ya aprobado, el cliente ve su perfil por URL directa y en el listado al quedar disponible                                           | PASÓ   | 30.1 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-108  | M3 Onboarding profesional › CP-WEB-ONB-108 portafolio: el admin lo revisa y el perfil publico muestra solo lo aprobado y visible                                               | PASÓ   | 52.0 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-109  | M3 Onboarding profesional › CP-WEB-ONB-109 el admin suspende y reactiva al pro con motivo; el historial lo registra y el pro opera de nuevo                                    | PASÓ   | 1.0 min  | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-101  | M6 Pagos › CP-WEB-PAY-101 el cliente paga un servicio COMPLETED y lo ve en /mis-pagos; uno no completado da 409 claro                                                          | PASÓ   | 20.7 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-102  | M6 Pagos › CP-WEB-PAY-102 doble submit de "pagar" (doble click) crea un solo pago                                                                                              | PASÓ   | 0.6 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-103  | M6 Pagos › CP-WEB-PAY-103 metodos de pago por BFF: alta, default unico, baja y no se borra el ultimo                                                                           | PASÓ   | 0.6 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-104  | M6 Pagos › CP-WEB-PAY-104 un pago PENDING solo lo edita su pagador (PUT /payments/:id)                                                                                         | PASÓ   | 0.2 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-105  | M6 Pagos › CP-WEB-PAY-105 propina PERCENTAGE y FREE desde el detalle del pago (confirmacion simulada: no hay pasarela)                                                         | PASÓ   | 26.9 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-106  | M6 Pagos › CP-WEB-PAY-106 reembolso parcial y consecutivo desde /admin/payments/[id] (confirmacion simulada: no hay pasarela)                                                  | PASÓ   | 30.8 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-107  | M6 Pagos › CP-WEB-PAY-107 disputa por BFF: abrir, segunda activa 409, retirar y volver a abrir (confirmacion simulada: no hay pasarela)                                        | PASÓ   | 0.4 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-108  | M6 Pagos › CP-WEB-PAY-108 IDOR: cliente_b no abre por URL el pago de cliente_a ni opera sobre el                                                                               | PASÓ   | 12.7 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-109  | M6 Pagos › CP-WEB-PAY-109 los montos se ven con formato PYG (miles con punto, sin decimales) en tablas y detalle                                                               | PASÓ   | 40.9 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-112  | M6 Comision de plataforma › CP-WEB-PAY-112 la comision de plataforma no puede superar el monto ni dejar neto negativo                                                          | PASÓ   | 0.5 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-110  | M6 Promos › CP-WEB-PAY-110 el admin crea, edita y desactiva una promo en /admin/promotions                                                                                     | PASÓ   | 31.3 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-111  | M6 Promos › CP-WEB-PAY-111 el cliente aplica una promo valida y una vencida ve el error (BFF: la Web no tiene cupon del lado cliente)                                          | PASÓ   | 17.7 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-BUD-101  | M5 Presupuesto › CP-WEB-BUD-101 el pro arma un presupuesto multi-opcion y el cliente compara y elige                                                                           | PASÓ   | 16.1 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-BUD-102  | M5 Presupuesto › CP-WEB-BUD-102 elegir de nuevo una oferta que ya no esta PENDING responde 409 claro                                                                           | PASÓ   | 16.1 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-BUD-103  | M5 Presupuesto › CP-WEB-BUD-103 aislamiento: otro cliente no ve ni elige el presupuesto ajeno; el pro no elige                                                                 | PASÓ   | 16.1 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-CTR-101  | M5 Contrato › CP-WEB-CTR-101 el contrato nace pendiente del cliente y la firma es secuencial cliente -> pro                                                                    | PASÓ   | 15.6 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-CTR-102  | M5 Contrato › CP-WEB-CTR-102 el PDF antes de firmar es 403; firmado se descarga (application/pdf, %PDF)                                                                        | PASÓ   | 25.3 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-CTR-103  | M5 Contrato › CP-WEB-CTR-103 un tercero no ve, firma ni descarga el contrato ajeno                                                                                             | PASÓ   | 16.2 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-CTR-104  | M5 Contrato › CP-WEB-CTR-104 admin ve el contrato en /admin/contracts y puede filtrar por estado                                                                               | PASÓ   | 37.1 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-CTR-105  | M5 Contrato › CP-WEB-CTR-105 un cliente comun no accede a /admin/contracts ni a la cola de admin                                                                               | PASÓ   | 10.3 s   | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts`   | CP-WEB-BUD-201  | W3b-1 Builder de presupuesto › CP-WEB-BUD-201 el pro crea la oferta y arma un presupuesto de 2 opciones con catalogo; el cliente ve los totales                                | PASÓ   | 29.9 s   | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts`   | CP-WEB-BUD-202  | W3b-1 Builder de presupuesto › CP-WEB-BUD-202 ofertar dos veces sobre el mismo servicio muestra un mensaje claro; el limite de opciones deshabilita el boton                   | PASÓ   | 22.3 s   | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts`   | CP-WEB-BUD-203  | W3b-1 Builder de presupuesto › CP-WEB-BUD-203 otro cliente no ve el builder ajeno: el PUT de un tercero se rechaza                                                             | PASÓ   | 0.1 s    | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts`   | CP-WEB-BUD-204  | W3b-1 Defectos de backend corregidos › CP-WEB-BUD-204 DEF-BE-053: el profesional puede listar su propia oferta de un servicio                                                  | PASÓ   | 0.1 s    | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`            | CP-WEB-BUD-211  | W3b-2 Comparador de presupuestos › CP-WEB-BUD-211 el cliente compara las opciones lado a lado y elige Premium                                                                  | PASÓ   | 25.3 s   | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`            | CP-WEB-BUD-212  | W3b-2 Comparador de presupuestos › CP-WEB-BUD-212 si otra pestana ya eligio, la UI muestra el motivo del 409 y se refresca                                                     | PASÓ   | 16.6 s   | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`            | CP-WEB-BUD-213  | W3b-2 Comparador de presupuestos › CP-WEB-BUD-213 estados vacio y error: servicio sin ofertas y servicio ajeno                                                                 | PASÓ   | 34.0 s   | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`            | CP-WEB-BUD-214  | W3b-2 Defectos de backend corregidos › CP-WEB-BUD-214 DEF-BE-054: la oferta incluye el nombre del profesional para que el cliente sepa quien oferta                            | PASÓ   | 0.2 s    | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`              | CP-WEB-CTR-211  | W3b-3 Contrato › CP-WEB-CTR-211 cliente firma primero, el profesional despues, y ambos descargan el PDF                                                                        | PASÓ   | 58.7 s   | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`              | CP-WEB-CTR-212  | W3b-3 Contrato › CP-WEB-CTR-212 el profesional fuera de turno no ve el formulario; un tercero no accede al contrato                                                            | PASÓ   | 33.5 s   | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`              | CP-WEB-CTR-213  | W3b-3 Contrato › CP-WEB-CTR-213 un usuario sin contratos ve el estado vacio                                                                                                    | PASÓ   | 9.7 s    | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`              | CP-WEB-CTR-214  | W3b-3 Defectos de backend corregidos › CP-WEB-CTR-214 DEF-BE-056: el resumen de contratos incluye el servicio al que pertenece                                                 | PASÓ   | 0.5 s    | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-101   | W3b-4 Checkout embebido › CP-WEB-GW-101 el cliente paga con el iframe: Aprobar -> Procesando -> confirmado por polling                                                         | PASÓ   | 41.1 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-102   | W3b-4 Checkout embebido › CP-WEB-GW-102 Rechazar emite payment.failed: la UI informa el rechazo y permite intentar de nuevo                                                    | PASÓ   | 24.7 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-103   | W3b-4 Checkout embebido › CP-WEB-GW-103 un servicio no completado queda bloqueado con un mensaje claro; forzar el POST da 409                                                  | PASÓ   | 27.3 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-104   | W3b-4 Checkout embebido › CP-WEB-GW-104 un pago PENDING se retoma sin duplicar y cada checkout-session es nueva                                                                | PASÓ   | 23.8 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-105   | W3b-4 Checkout embebido › CP-WEB-GW-105 un postMessage de otro origen se ignora: el pago no se da por confirmado                                                               | PASÓ   | 15.7 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-106   | W3b-4 Checkout embebido › CP-WEB-GW-106 otro cliente no puede abrir el pago de un servicio ajeno                                                                               | PASÓ   | 17.3 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-107   | W3b-4 Defectos de backend corregidos › CP-WEB-GW-107 DEF-BE-055: tras un pago rechazado el cliente puede reintentar el pago del servicio                                       | PASÓ   | 0.4 s    | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`          | CP-WEB-PAY-211  | W3b-5 Metodos de pago › CP-WEB-PAY-211 alta, predeterminado unico, baja y proteccion del ultimo metodo por la UI                                                               | PASÓ   | 29.1 s   | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`          | CP-WEB-PAY-212  | W3b-5 Metodos de pago › CP-WEB-PAY-212 el efectivo se guarda sin datos de tarjeta                                                                                              | PASÓ   | 6.0 s    | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`          | CP-WEB-PAY-213  | W3b-5 Metodos de pago › CP-WEB-PAY-213 estado de error: si la lista falla se muestra el error con reintento                                                                    | PASÓ   | 9.6 s    | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`          | CP-WEB-PAY-214  | W3b-5 Defectos de backend corregidos › CP-WEB-PAY-214 DEF-BE-057: el backend rechaza detalles de tarjeta invalidos al crear un metodo                                          | PASÓ   | 0.7 s    | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-221  | W3b-6 Cupon › CP-WEB-PAY-221 el cliente valida, aplica un cupon y paga con el descuento                                                                                        | PASÓ   | 21.9 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-222  | W3b-6 Cupon › CP-WEB-PAY-222 un cupon vencido o inexistente muestra el motivo y no se puede aplicar                                                                            | PASÓ   | 17.5 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-223  | W3b-6 Cupon › CP-WEB-PAY-223 las reglas por categoria, por servicio y por monto minimo usan el serviceId                                                                       | PASÓ   | 17.4 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-224  | W3b-6 Cupon › CP-WEB-PAY-224 con un pago PENDING previo no se ofrece cupon: el monto del pago es inmutable                                                                     | PASÓ   | 21.8 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-225  | W3b-6 Cupon › CP-WEB-PAY-225 un cliente comun no puede crear ni editar cupones (solo usarlos)                                                                                  | PASÓ   | 0.0 s    | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-226  | W3b-6 Defectos de backend corregidos › CP-WEB-PAY-226 DEF-BE-058: el backend rechaza un pago por menos del monto acordado del servicio                                         | PASÓ   | 0.3 s    | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-231  | W3b-7 Disputas › CP-WEB-PAY-231 el cliente abre una disputa, la sigue y la retira; despues puede abrir otra                                                                    | PASÓ   | 27.7 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-232  | W3b-7 Disputas › CP-WEB-PAY-232 staff toma y resuelve con reembolso parcial; el cliente ve el seguimiento y staff confirma el reembolso manual con nota                        | PASÓ   | 1.1 min  | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-233  | W3b-7 Disputas › CP-WEB-PAY-233 aislamiento: otro cliente no abre disputas ajenas ni entra a la cola de staff                                                                  | PASÓ   | 10.8 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-234  | W3b-7 Disputas › CP-WEB-PAY-234 un reembolso parcial desde el detalle admin queda como manual y se informa                                                                     | PASÓ   | 18.3 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-235  | W3b-7 Disputas › CP-WEB-PAY-235 estados vacio y error de la cola de disputas y de reembolsos manuales                                                                          | PASÓ   | 25.2 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-236  | W3b-7 Defectos de backend corregidos › CP-WEB-PAY-236 DEF-BE-060: el swagger documenta el schema de la respuesta de reembolsos manuales pendientes                             | PASÓ   | 0.0 s    | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`        | CP-WEB-PAY-241  | W3b-8 Propina y recibo › CP-WEB-PAY-241 propina PERCENTAGE desde el hub del servicio, con el monto calculado                                                                   | PASÓ   | 33.6 s   | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`        | CP-WEB-PAY-242  | W3b-8 Propina y recibo › CP-WEB-PAY-242 propina FREE y recibo imprimible con el desglose en PYG                                                                                | PASÓ   | 29.3 s   | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`        | CP-WEB-PAY-243  | W3b-8 Propina y recibo › CP-WEB-PAY-243 un pago pendiente no tiene recibo ni propina; otro cliente no ve el recibo ajeno                                                       | PASÓ   | 34.8 s   | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`        | CP-WEB-PAY-244  | W3b-8 Propina y recibo › CP-WEB-PAY-244 la propina que llega por el hub tambien aparece en el detalle del pago                                                                 | PASÓ   | 13.0 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-301  | W4-1 Calificaciones › CP-WEB-RAT-301 el cliente califica desde la UI, el profesional ve la resena con el nombre, la UI pasa a editar y la duplicada da 409 con mensaje         | PASÓ   | 44.1 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-302  | W4-1 Calificaciones › CP-WEB-RAT-302 calificacion anonima: la UI la envia anonima y no expone la identidad en pantalla ni en las respuestas que consume                        | PASÓ   | 32.1 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-303  | W4-1 Calificaciones › CP-WEB-RAT-303 editar: solo el autor edita (403 al resto), PATCH con comment da 200 y la edicion se ve al profesional                                    | PASÓ   | 12.9 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-304  | W4-1 Calificaciones › CP-WEB-RAT-304 IDOR y reglas: ajeno no edita/borra; quien no participo no califica; una borrada por su autor deja de verse; /admin/ratings exige permiso | PASÓ   | 28.2 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-305  | W4-1 Calificaciones › CP-WEB-RAT-305 matriz de errores del dialogo de calificar: 401, 403, 404, 409, 422 y 500 se informan sin romper la pantalla                              | PASÓ   | 50.8 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-306  | W4-1 Calificaciones › CP-WEB-RAT-306 el profesional califica al cliente: anonima no expone autoria y la duplicada da 409                                                       | PASÓ   | 0.5 s    | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-307  | W4-1 Calificaciones › CP-WEB-RAT-307 DEF-BE-081: las reseñas no anónimas no exponen el email ni el teléfono del autor                                                          | PASÓ   | 0.2 s    | 0          |
| `e2e/real/w4-2-propinas-disputas-idor.spec.ts` | CP-WEB-PAY-251  | W4-2 Propinas y disputas › CP-WEB-PAY-251 propina: validaciones, segunda en 400 y otro usuario no la crea ni la ve                                                             | PASÓ   | 16.8 s   | 0          |
| `e2e/real/w4-2-propinas-disputas-idor.spec.ts` | CP-WEB-PAY-252  | W4-2 Propinas y disputas › CP-WEB-PAY-252 disputas: IDOR, una sola activa y retirar solo OPEN                                                                                  | PASÓ   | 3.9 s    | 0          |
| `e2e/real/w4-2-propinas-disputas-idor.spec.ts` | CP-WEB-PAY-253  | W4-2 Propinas y disputas › CP-WEB-PAY-253 staff transiciona y cierra una disputa sin reembolso; no se reabre ni se retira despues                                              | PASÓ   | 25.7 s   | 0          |
| `e2e/real/w4-2-propinas-disputas-idor.spec.ts` | CP-WEB-PAY-254  | W4-2 Propinas y disputas › CP-WEB-PAY-254 matriz de errores de la cola de disputas: 401, 403, 404, 409, 422 y 500 no rompen la pantalla                                        | PASÓ   | 41.0 s   | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-311  | W4-3 Seguimiento › CP-WEB-TRK-311 el WebSocket rechaza sin JWT, con JWT invalido y con un token que no es de acceso                                                            | PASÓ   | 1.4 s    | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-312  | W4-3 Seguimiento › CP-WEB-TRK-312 locations por REST: anonimo 401; otro usuario 403; cliente con servicio activo y admin 200; el modulo tracking no existe                     | PASÓ   | 0.2 s    | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-313  | W4-3 Seguimiento › CP-WEB-TRK-313 canales WS: la aproximada es global, la exacta solo en la sala autorizada y se corta al completarse el servicio                              | PASÓ   | 3.8 s    | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-314  | W4-3 Seguimiento › CP-WEB-TRK-314 UI cliente: la tarjeta de seguimiento sigue al profesional en vivo y se cierra al completarse el servicio                                    | PASÓ   | 21.0 s   | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-315  | W4-3 Seguimiento › CP-WEB-TRK-315 UI: otro cliente no ve el seguimiento ajeno; sin ticket el estado es "No disponible"; staff sigue a un profesional                           | PASÓ   | 58.4 s   | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-316  | W4-3 Seguimiento › CP-WEB-TRK-316 cliente sin servicio con ese profesional: la suscripcion exacta se deniega                                                                   | PASÓ   | 1.9 s    | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-321  | W4-4 Cumplimiento › CP-WEB-CMP-321 la foto de la bitacora y la subida de portafolio exigen el consentimiento de imagen; sin foto no                                            | PASÓ   | 31.3 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-322  | W4-4 Cumplimiento › CP-WEB-CMP-322 consentimientos: pendientes por tipo, aceptar es idempotente y revocar el de otro usuario da 404                                            | PASÓ   | 0.6 s    | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-323  | W4-4 Cumplimiento › CP-WEB-CMP-323 disclosure de IA: el dueño la declara, staff la ve en /admin/ai-disclosures y los demas no la retiran                                       | PASÓ   | 27.0 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-324  | W4-4 Cumplimiento › CP-WEB-CMP-324 baja de cuenta por la UI: pedir, la sesion sigue valida, cancelar y volver a confirmar                                                      | PASÓ   | 5.8 s    | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-325  | W4-4 Cumplimiento › CP-WEB-CMP-325 baja de cuenta: una cuenta sin verificar se borra de inmediato y un servicio activo la bloquea, con mensaje claro                           | PASÓ   | 4.9 s    | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-326  | W4-4 Cumplimiento › CP-WEB-CMP-326 analytics y roles exigen permiso: anonimo 401, sin permiso 403 y el admin del seed sigue viendo el dashboard                                | PASÓ   | 46.2 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-327  | W4-4 Cumplimiento › CP-WEB-CMP-327 el dashboard muestra la pantalla de sin acceso (no el error generico) ante 403                                                              | PASÓ   | 11.6 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-328  | W4-4 Cumplimiento › CP-WEB-CMP-328 matriz de errores del dashboard: 404, 409, 422 y 500 muestran el error de carga; 401 lleva al login                                         | PASÓ   | 41.7 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-SEC-331  | W4-4 Cumplimiento › CP-WEB-SEC-331 la Web responde con los headers de seguridad estaticos (la CSP en bloqueo se prueba en CP-WEB-SEC-332)                                      | PASÓ   | 0.4 s    | 0          |
| `e2e/real/w4-5-decisiones.spec.ts`             | CP-WEB-CMP-329  | W4-5 Decisiones del backlog › CP-WEB-CMP-329 crear un servicio sin el aviso de contenido aceptado: el backend da 403 CONSENT_REQUIRED y la UI pide la aceptación y continúa    | PASÓ   | 15.4 s   | 0          |
| `e2e/real/w4-5-decisiones.spec.ts`             | CP-WEB-RAT-308  | W4-5 Decisiones del backlog › CP-WEB-RAT-308 calificar pide el aviso, el autor edita su calificación dentro de la ventana y "Calificar" desaparece                             | PASÓ   | 16.5 s   | 0          |
| `e2e/real/w4-5-decisiones.spec.ts`             | CP-WEB-RAT-309  | W4-5 Decisiones del backlog › CP-WEB-RAT-309 el admin no ve "Eliminar" en /admin/ratings (el backend solo deja borrar al autor: admin 403)                                     | PASÓ   | 16.9 s   | 0          |
| `e2e/real/w4-5-decisiones.spec.ts`             | CP-WEB-CMP-330  | W4-5 Decisiones del backlog › CP-WEB-CMP-330 baja de cuenta: DELETION_NOT_AVAILABLE muestra un mensaje específico, no el genérico                                              | PASÓ   | 2.8 s    | 0          |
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
| `/admin/payments/044d6d03-683d-4d8c-95fd-d2880ed26b4e`              | 0                    | —                                |
| `/admin/payments/manual-refunds`                                    | 0                    | —                                |
| `/admin/professional-documents`                                     | 0                    | —                                |
| `/admin/professional-portfolio`                                     | 0                    | —                                |
| `/admin/professionals/4a7c5cbf-c1f4-4ddd-b715-57ad8751f7ef`         | 0                    | —                                |
| `/admin/promotions`                                                 | 0                    | —                                |
| `/admin/promotions/1ae8ad49-cb0f-4c44-9e56-69ad678ec637`            | 0                    | —                                |
| `/admin/ratings`                                                    | 0                    | —                                |
| `/admin/services/05946720-c639-47e7-a935-c65b69cc9c89`              | 0                    | —                                |
| `/login`                                                            | 0                    | —                                |
| `/mis-contratos`                                                    | 0                    | —                                |
| `/mis-contratos/33241b6b-b0b6-402b-b2a6-4a872d484791`               | 0                    | —                                |
| `/mis-contratos/90306981-cc19-4632-b129-bb5789a53733`               | 0                    | —                                |
| `/mis-pagos`                                                        | 0                    | —                                |
| `/mis-pagos/054e1544-ed66-44a7-b7dc-cdd6a2c66bb4`                   | 0                    | —                                |
| `/mis-pagos/2cb5a488-ee99-4439-88b5-b87e1c106845`                   | 0                    | —                                |
| `/mis-pagos/2fc14b25-550f-44bb-a256-5f2a42d27efc/recibo`            | 0                    | —                                |
| `/mis-pagos/a50b4f4f-736c-4d51-8df8-e19e9be65613`                   | 0                    | —                                |
| `/mis-pagos/c10fb3e0-3c3c-43aa-8805-b862864cdd85/recibo`            | 0                    | —                                |
| `/mis-pagos/f9c44e48-5384-4ef7-96a6-88a93bdd5b6b`                   | 0                    | —                                |
| `/mis-pagos/metodos`                                                | 0                    | —                                |
| `/mis-servicios`                                                    | 0                    | —                                |
| `/mis-servicios/02cd4f52-9a76-4585-bf0a-fa60c86b87f1/pagar`         | 0                    | —                                |
| `/mis-servicios/2a491e9f-db19-40a2-9cad-63a5c8ad68d1`               | 0                    | —                                |
| `/mis-servicios/391880f1-cd59-4f7a-bd66-7073ce5e46b1`               | 0                    | —                                |
| `/mis-servicios/391880f1-cd59-4f7a-bd66-7073ce5e46b1/pagar`         | 0                    | —                                |
| `/mis-servicios/3e3791fd-6dc8-4b35-8067-91b3f0713007`               | 0                    | —                                |
| `/mis-servicios/51c07c50-d139-407b-91ee-71d7b6a48ab7/pagar`         | 0                    | —                                |
| `/mis-servicios/5bcf5286-99fb-450d-8af1-457305d9cfb8/pagar`         | 0                    | —                                |
| `/mis-servicios/5f53e6c6-47b9-4cb9-9140-47ac29c8d892`               | 0                    | —                                |
| `/mis-servicios/60b4f84f-6743-4278-9796-de73681af903`               | 0                    | —                                |
| `/mis-servicios/7bd7ee09-c2d5-4485-a1f0-a23c0990dafd`               | 0                    | —                                |
| `/mis-servicios/7bd7ee09-c2d5-4485-a1f0-a23c0990dafd/pagar`         | 0                    | —                                |
| `/mis-servicios/8a708079-800c-4a38-8591-7089fdaa7dda/pagar`         | 0                    | —                                |
| `/mis-servicios/940bb037-77f5-438f-92e6-5305dde189a4`               | 0                    | —                                |
| `/mis-servicios/d406c4a4-c90a-4c6c-84ce-c0c574fd4a64/pagar`         | 0                    | —                                |
| `/mis-servicios/df2f41a3-cc68-4c7e-9d65-ad936653a18b/pagar`         | 0                    | —                                |
| `/mis-servicios/e329c495-eb68-4734-bcc6-dbef2706f1dc`               | 0                    | —                                |
| `/perfil`                                                           | 0                    | —                                |
| `/postularme-como-profesional`                                      | 0                    | —                                |
| `/pro/calificaciones`                                               | 0                    | —                                |
| `/pro/contratos`                                                    | 0                    | —                                |
| `/pro/contratos/33241b6b-b0b6-402b-b2a6-4a872d484791`               | 0                    | —                                |
| `/pro/contratos/90306981-cc19-4632-b129-bb5789a53733`               | 0                    | —                                |
| `/pro/mis-documentos`                                               | 0                    | —                                |
| `/pro/perfil`                                                       | 0                    | —                                |
| `/pro/portafolio`                                                   | 0                    | —                                |
| `/pro/servicios`                                                    | 0                    | —                                |
| `/pro/solicitudes`                                                  | 0                    | —                                |
| `/pro/solicitudes/0ae6572c-791a-4645-a5f3-e90b34fc498b/presupuesto` | 0                    | —                                |
| `/pro/solicitudes/1ab1d83a-926a-4730-88ae-913367a733c2/presupuesto` | 0                    | —                                |
| `/profesionales`                                                    | 0                    | —                                |
| `/profesionales/4a7c5cbf-c1f4-4ddd-b715-57ad8751f7ef`               | 0                    | —                                |
| `/profesionales/7b736f0e-c78b-4102-a56e-6e1b687f38cb`               | 0                    | —                                |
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
| backend         | 0      | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/backend.log`         |
| docker-mailhog  | 64190  | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-mailhog.log`  |
| docker-minio    | 0      | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-minio.log`    |
| docker-mongo    | 19440  | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-mongo.log`    |
| docker-postgres | 18     | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-postgres.log` |
| docker-redis    | 50     | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-redis.log`    |
| next            | 9131   | 0 (FATAL 0) | 0                           | 0   | 0            | 8    | `test/qa/informes/artefactos/e2e-real/logs/next.log`            |

### Explicación de señales

_Sin señales bloqueantes._
