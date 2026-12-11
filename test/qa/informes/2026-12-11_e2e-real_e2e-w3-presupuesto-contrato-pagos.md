# Informe de ejecución — e2e Playwright contra el backend real

| Campo          | Valor                                                                                                                                                                                                                                                                                        |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fecha y hora   | 2026-12-11 00:07                                                                                                                                                                                                                                                                             |
| Repo           | TekoApp-Frontend-Web                                                                                                                                                                                                                                                                         |
| Rama           | test/e2e-w3-presupuesto-contrato-pagos                                                                                                                                                                                                                                                       |
| Commit         | db819f1                                                                                                                                                                                                                                                                                      |
| Entorno        | local: backend REAL de e2e (TekoApp-Backend `pnpm e2e:up/e2e:seed/e2e:serve`, http://localhost:3100) + build standalone de Next en localhost:3001 (`scripts/e2e-real/serve.mjs`), Chromium (Version 1.61.1), Node v22.16.0, win32. Claves RSA y secret leídos en el arranque, no commiteados |
| Comando exacto | `pnpm qa:e2e-real` → `pnpm exec playwright test -c playwright.real.config.ts --reporter=html,json`                                                                                                                                                                                           |
| Ejecutor       | humano                                                                                                                                                                                                                                                                                       |

## 1. Resumen

| Pasaron | Fallaron | Omitidos | Flaky | Total | Duración |
| ------- | -------- | -------- | ----- | ----- | -------- |
| 112     | 0        | 0        | 0     | 112   | 34.0 min |

Cobertura: No aplica en e2e.

Exit code del runner: 0.

## 2. Resultados por spec y caso

| Spec                                         | CP-             | Caso                                                                                                                                                                        | Estado | Duración | Reintentos |
| -------------------------------------------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | -------- | ---------- |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-MKT-201  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-201 una transicion invalida (aceptar/iniciar/completar repetidos) responde 409                                    | PASÓ   | 1.1 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-MKT-202  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-202 dos aceptaciones concurrentes: solo una gana (409 la otra)                                                    | PASÓ   | 0.4 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-MKT-203  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-203 ofertas: doble postulacion 409, pro pendiente 403, solo el dueno las ve y responde                            | PASÓ   | 0.7 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-MKT-208  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-208 rechazar una oferta con motivo vacio responde 200 (motivo opcional, DEF-BE-027 descartado)                    | PASÓ   | 0.1 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-MKT-204  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-204 GET /services/:id solo para dueno, asignado o admin; el listado solo para admin o pro aprobado                | PASÓ   | 0.5 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-MKT-205  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-205 aceptar con un pro pendiente o un cliente responde 403                                                        | PASÓ   | 0.1 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-MKT-206  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-206 cancelar con motivo vacio responde 400 y la transicion CANCELLED -> CANCELLED responde 409                    | PASÓ   | 0.1 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-MKT-207  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-207 otro cliente no puede cancelar ni editar el servicio ajeno                                                    | PASÓ   | 0.1 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-ONB-201  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-201 un profesional PENDING no es visible a un cliente (id, reference, listado, nearby, stats, services) pero si a admin | PASÓ   | 0.2 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-ONB-202  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-202 suspender con motivo vacio responde 400 y no cambia el estado del profesional                                       | PASÓ   | 0.5 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-ONB-204  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-204 verificar a un profesional SUSPENDED responde 409 (contrato corregido, ex DEF-BE-028)                               | PASÓ   | 0.5 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-ONB-205  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-205 suspender a un profesional ya SUSPENDED responde 409 (contrato corregido, ex DEF-BE-029)                            | PASÓ   | 0.5 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-ONB-203  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-203 rechazar un documento sin motivo responde 400 y con motivo se rechaza                                               | PASÓ   | 0.6 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-IMG-201  | M3 contrato de uploads con presigned (via BFF) › CP-WEB-IMG-201 presigned-url: 403 sin permiso, 404 sin registro, TTL <= 300 s                                              | PASÓ   | 0.1 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-IMG-202  | M3 contrato de uploads con presigned (via BFF) › CP-WEB-IMG-202 un documento sensible del profesional no es legible por otro cliente                                        | PASÓ   | 0.1 s    | 0          |
| `e2e/real/imagenes-presigned.spec.ts`        | CP-WEB-IMG-101  | Imagenes y documentos por presigned › CP-WEB-IMG-101 el portafolio propio y el perfil publico cargan la imagen por presigned                                                | PASÓ   | 31.7 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`        | CP-WEB-IMG-102  | Imagenes y documentos por presigned › CP-WEB-IMG-102 ante 403 del presigned las vistas de portafolio muestran placeholder, no imagen rota                                   | PASÓ   | 30.6 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`        | CP-WEB-IMG-102  | Imagenes y documentos por presigned › CP-WEB-IMG-102 ante 404 del presigned las vistas de portafolio muestran placeholder, no imagen rota                                   | PASÓ   | 30.1 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`        | CP-WEB-IMG-103  | Imagenes y documentos por presigned › CP-WEB-IMG-103 la revision del admin muestra placeholder o aviso ante 403/404 del presigned                                           | PASÓ   | 31.5 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`        | CP-WEB-IMG-104  | Imagenes y documentos por presigned › CP-WEB-IMG-104 avatar: se sube, carga por presigned y ante imagen caida muestra las iniciales                                         | PASÓ   | 11.7 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-101 | M1 Auth › CP-WEB-AUTH-101 login OK de admin aterriza en /admin y la home del modo cliente sigue accesible                                                                   | PASÓ   | 22.4 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-102 | M1 Auth › CP-WEB-AUTH-102 login OK de cliente llega a la home del modo cliente                                                                                              | PASÓ   | 8.1 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-103 | M1 Auth › CP-WEB-AUTH-103 login OK de profesional aterriza en /pro                                                                                                          | PASÓ   | 16.8 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-126 | M1 Auth › CP-WEB-AUTH-126 el from (returnTo) tiene prioridad sobre el aterrizaje por rol                                                                                    | PASÓ   | 2.7 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-127 | M1 Auth › CP-WEB-AUTH-127 compliance aterriza en su primera seccion permitida (Legal)                                                                                       | PASÓ   | 8.5 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-104 | M1 Auth › CP-WEB-AUTH-104 email inexistente muestra error generico y sigue en /login (regresion bug login:false)                                                            | PASÓ   | 1.6 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-105 | M1 Auth › CP-WEB-AUTH-105 password incorrecta muestra el mismo error y sigue en /login                                                                                      | PASÓ   | 1.8 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-106 | M1 Auth › CP-WEB-AUTH-106 registro de un usuario nuevo con email unico                                                                                                      | PASÓ   | 2.2 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-107 | M1 Auth › CP-WEB-AUTH-107 logout limpia las cookies, revoca el refresh en el backend y /admin vuelve a /login                                                               | PASÓ   | 10.4 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-108 | M1 Auth › CP-WEB-AUTH-108 cliente_a en /admin ve la pantalla de sin acceso (no crash)                                                                                       | PASÓ   | 9.4 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-109 | M1 Auth › CP-WEB-AUTH-109 compliance ve las paginas legales                                                                                                                 | PASÓ   | 32.0 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-129 | M1 Auth › CP-WEB-AUTH-129 compliance ve solo Legal en el sidebar y /admin lo redirige a su primera seccion                                                                  | PASÓ   | 12.4 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-A11Y-010 | M1 Auth › CP-WEB-A11Y-010 /admin/legal/consent-audit sin violaciones axe serious/critical en claro y oscuro                                                                 | PASÓ   | 24.4 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-110 | M1 Auth › CP-WEB-AUTH-110 compliance no accede a las paginas de admin ajenas                                                                                                | PASÓ   | 16.0 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-111 | M1 Auth › CP-WEB-AUTH-111 la sesion sobrevive a un reload y el JWT no es visible desde JS                                                                                   | PASÓ   | 9.1 s    | 0          |
| `e2e/real/m2-catalogos.spec.ts`              | CP-WEB-CAT-101  | M2 Categorias: admin -> vista cliente › CP-WEB-CAT-101 admin crea, edita, oculta y borra una categoria y el cliente lo ve reflejado                                         | PASÓ   | 41.8 s   | 0          |
| `e2e/real/m2-catalogos.spec.ts`              | CP-WEB-CAT-102  | M2 Categorias: admin -> vista cliente › CP-WEB-CAT-102 un 400 del backend (nombre > 100 caracteres) se muestra como error del campo Nombre                                  | PASÓ   | 12.4 s   | 0          |
| `e2e/real/m2-catalogos.spec.ts`              | CP-WEB-CAT-103  | M2 Tabla admin de categorias con muchos registros › CP-WEB-CAT-103 la tabla admin de categorias pagina (no renderiza todo de una vez)                                       | PASÓ   | 16.6 s   | 0          |
| `e2e/real/m2-catalogos.spec.ts`              | CP-WEB-A11Y-009 | M2 Tabla admin de categorias con muchos registros › CP-WEB-A11Y-009 /admin/categories sin violaciones axe serious/critical en claro y oscuro                                | PASÓ   | 24.9 s   | 0          |
| `e2e/real/marketplace.spec.ts`               | CP-WEB-MKT-101  | M4 Marketplace › CP-WEB-MKT-101 solicitar -> aceptar -> iniciar -> completar, visto por ambos roles                                                                         | PASÓ   | 1.2 min  | 0          |
| `e2e/real/marketplace.spec.ts`               | CP-WEB-MKT-102  | M4 Marketplace › CP-WEB-MKT-102 el cliente cancela un servicio pendiente y el profesional ya no lo ve                                                                       | PASÓ   | 37.4 s   | 0          |
| `e2e/real/marketplace.spec.ts`               | CP-WEB-MKT-103  | M4 Marketplace › CP-WEB-MKT-103 conflicto: completar dos veces desde dos pestanas muestra el 409 explicado, sin crash                                                       | PASÓ   | 55.7 s   | 0          |
| `e2e/real/marketplace.spec.ts`               | CP-WEB-MKT-104  | M4 Marketplace › CP-WEB-MKT-104 IDOR por UI: otro cliente no ve ni accede al servicio ajeno                                                                                 | PASÓ   | 34.0 s   | 0          |
| `e2e/real/marketplace.spec.ts`               | CP-WEB-MKT-105  | M4 Marketplace › CP-WEB-MKT-105 pro_pendiente no puede ver ni aceptar solicitudes: mensaje claro                                                                            | PASÓ   | 51.7 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`    | CP-WEB-ONB-101  | M3 Onboarding profesional › CP-WEB-ONB-101 un usuario nuevo se registra y se postula como profesional                                                                       | PASÓ   | 10.9 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`    | CP-WEB-ONB-102  | M3 Onboarding profesional › CP-WEB-ONB-102 mientras esta PENDING el nuevo pro ve su estado y no puede ver solicitudes                                                       | PASÓ   | 17.0 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`    | CP-WEB-ONB-103  | M3 Onboarding profesional › CP-WEB-ONB-103 subir un documento sin consentimiento muestra el pedido de aceptacion; al aceptar se sube                                        | PASÓ   | 11.9 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`    | CP-WEB-ONB-104  | M3 Onboarding profesional › CP-WEB-ONB-104 un cliente no ve al profesional PENDING ni en el listado ni por URL directa (404 amable)                                         | PASÓ   | 20.7 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`    | CP-WEB-ONB-105  | M3 Onboarding profesional › CP-WEB-ONB-105 el admin rechaza un documento (con motivo obligatorio) y aprueba otro                                                            | PASÓ   | 32.9 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`    | CP-WEB-ONB-106  | M3 Onboarding profesional › CP-WEB-ONB-106 el admin verifica al profesional y el pro ve su estado actualizado en /pro                                                       | PASÓ   | 42.0 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`    | CP-WEB-ONB-107  | M3 Onboarding profesional › CP-WEB-ONB-107 ya aprobado, el cliente ve su perfil por URL directa y en el listado al quedar disponible                                        | PASÓ   | 29.1 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`    | CP-WEB-ONB-108  | M3 Onboarding profesional › CP-WEB-ONB-108 portafolio: el admin lo revisa y el perfil publico muestra solo lo aprobado y visible                                            | PASÓ   | 46.6 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`    | CP-WEB-ONB-109  | M3 Onboarding profesional › CP-WEB-ONB-109 el admin suspende y reactiva al pro con motivo; el historial lo registra y el pro opera de nuevo                                 | PASÓ   | 57.7 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`              | CP-WEB-PAY-101  | M6 Pagos › CP-WEB-PAY-101 el cliente paga un servicio COMPLETED y lo ve en /mis-pagos; uno no completado da 409 claro                                                       | PASÓ   | 20.2 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`              | CP-WEB-PAY-102  | M6 Pagos › CP-WEB-PAY-102 doble submit de "pagar" (doble click) crea un solo pago                                                                                           | PASÓ   | 0.5 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`              | CP-WEB-PAY-103  | M6 Pagos › CP-WEB-PAY-103 metodos de pago por BFF: alta, default unico, baja y no se borra el ultimo                                                                        | PASÓ   | 0.5 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`              | CP-WEB-PAY-104  | M6 Pagos › CP-WEB-PAY-104 un pago PENDING solo lo edita su pagador (PUT /payments/:id)                                                                                      | PASÓ   | 0.2 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`              | CP-WEB-PAY-105  | M6 Pagos › CP-WEB-PAY-105 propina PERCENTAGE y FREE desde el detalle del pago (confirmacion simulada: no hay pasarela)                                                      | PASÓ   | 26.4 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`              | CP-WEB-PAY-106  | M6 Pagos › CP-WEB-PAY-106 reembolso parcial y consecutivo desde /admin/payments/[id] (confirmacion simulada: no hay pasarela)                                               | PASÓ   | 29.1 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`              | CP-WEB-PAY-107  | M6 Pagos › CP-WEB-PAY-107 disputa por BFF: abrir, segunda activa 409, retirar y volver a abrir (confirmacion simulada: no hay pasarela)                                     | PASÓ   | 0.5 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`              | CP-WEB-PAY-108  | M6 Pagos › CP-WEB-PAY-108 IDOR: cliente_b no abre por URL el pago de cliente_a ni opera sobre el                                                                            | PASÓ   | 12.4 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`              | CP-WEB-PAY-109  | M6 Pagos › CP-WEB-PAY-109 los montos se ven con formato PYG (miles con punto, sin decimales) en tablas y detalle                                                            | PASÓ   | 41.0 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`              | CP-WEB-PAY-112  | M6 Comision de plataforma › CP-WEB-PAY-112 la comision de plataforma no puede superar el monto ni dejar neto negativo                                                       | PASÓ   | 0.5 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`              | CP-WEB-PAY-110  | M6 Promos › CP-WEB-PAY-110 el admin crea, edita y desactiva una promo en /admin/promotions                                                                                  | PASÓ   | 30.4 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`              | CP-WEB-PAY-111  | M6 Promos › CP-WEB-PAY-111 el cliente aplica una promo valida y una vencida ve el error (BFF: la Web no tiene cupon del lado cliente)                                       | PASÓ   | 17.1 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`      | CP-WEB-BUD-101  | M5 Presupuesto › CP-WEB-BUD-101 el pro arma un presupuesto multi-opcion y el cliente compara y elige                                                                        | PASÓ   | 14.2 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`      | CP-WEB-BUD-102  | M5 Presupuesto › CP-WEB-BUD-102 elegir de nuevo una oferta que ya no esta PENDING responde 409 claro                                                                        | PASÓ   | 14.2 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`      | CP-WEB-BUD-103  | M5 Presupuesto › CP-WEB-BUD-103 aislamiento: otro cliente no ve ni elige el presupuesto ajeno; el pro no elige                                                              | PASÓ   | 14.4 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`      | CP-WEB-CTR-101  | M5 Contrato › CP-WEB-CTR-101 el contrato nace pendiente del cliente y la firma es secuencial cliente -> pro                                                                 | PASÓ   | 14.4 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`      | CP-WEB-CTR-102  | M5 Contrato › CP-WEB-CTR-102 el PDF antes de firmar es 403; firmado se descarga (application/pdf, %PDF)                                                                     | PASÓ   | 14.5 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`      | CP-WEB-CTR-103  | M5 Contrato › CP-WEB-CTR-103 un tercero no ve, firma ni descarga el contrato ajeno                                                                                          | PASÓ   | 14.3 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`      | CP-WEB-CTR-104  | M5 Contrato › CP-WEB-CTR-104 admin ve el contrato en /admin/contracts y puede filtrar por estado                                                                            | PASÓ   | 35.6 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`      | CP-WEB-CTR-105  | M5 Contrato › CP-WEB-CTR-105 un cliente comun no accede a /admin/contracts ni a la cola de admin                                                                            | PASÓ   | 9.8 s    | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts` | CP-WEB-BUD-201  | W3b-1 Builder de presupuesto › CP-WEB-BUD-201 el pro crea la oferta y arma un presupuesto de 2 opciones con catalogo; el cliente ve los totales                             | PASÓ   | 29.7 s   | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts` | CP-WEB-BUD-202  | W3b-1 Builder de presupuesto › CP-WEB-BUD-202 ofertar dos veces sobre el mismo servicio muestra un mensaje claro; el limite de opciones deshabilita el boton                | PASÓ   | 21.4 s   | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts` | CP-WEB-BUD-203  | W3b-1 Builder de presupuesto › CP-WEB-BUD-203 otro cliente no ve el builder ajeno: el PUT de un tercero se rechaza                                                          | PASÓ   | 0.1 s    | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts` | CP-WEB-BUD-204  | W3b-1 Defectos de backend corregidos › CP-WEB-BUD-204 DEF-BE-053: el profesional puede listar su propia oferta de un servicio                                               | PASÓ   | 0.1 s    | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`          | CP-WEB-BUD-211  | W3b-2 Comparador de presupuestos › CP-WEB-BUD-211 el cliente compara las opciones lado a lado y elige Premium                                                               | PASÓ   | 24.2 s   | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`          | CP-WEB-BUD-212  | W3b-2 Comparador de presupuestos › CP-WEB-BUD-212 si otra pestana ya eligio, la UI muestra el motivo del 409 y se refresca                                                  | PASÓ   | 16.4 s   | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`          | CP-WEB-BUD-213  | W3b-2 Comparador de presupuestos › CP-WEB-BUD-213 estados vacio y error: servicio sin ofertas y servicio ajeno                                                              | PASÓ   | 33.5 s   | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`          | CP-WEB-BUD-214  | W3b-2 Defectos de backend corregidos › CP-WEB-BUD-214 DEF-BE-054: la oferta incluye el nombre del profesional para que el cliente sepa quien oferta                         | PASÓ   | 0.1 s    | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`            | CP-WEB-CTR-211  | W3b-3 Contrato › CP-WEB-CTR-211 cliente firma primero, el profesional despues, y ambos descargan el PDF                                                                     | PASÓ   | 57.6 s   | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`            | CP-WEB-CTR-212  | W3b-3 Contrato › CP-WEB-CTR-212 el profesional fuera de turno no ve el formulario; un tercero no accede al contrato                                                         | PASÓ   | 32.8 s   | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`            | CP-WEB-CTR-213  | W3b-3 Contrato › CP-WEB-CTR-213 un usuario sin contratos ve el estado vacio                                                                                                 | PASÓ   | 9.3 s    | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`            | CP-WEB-CTR-214  | W3b-3 Defectos de backend corregidos › CP-WEB-CTR-214 DEF-BE-056: el resumen de contratos incluye el servicio al que pertenece                                              | PASÓ   | 0.5 s    | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`            | CP-WEB-GW-101   | W3b-4 Checkout embebido › CP-WEB-GW-101 el cliente paga con el iframe: Aprobar -> Procesando -> confirmado por polling                                                      | PASÓ   | 41.7 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`            | CP-WEB-GW-102   | W3b-4 Checkout embebido › CP-WEB-GW-102 Rechazar emite payment.failed: la UI informa el rechazo y permite intentar de nuevo                                                 | PASÓ   | 21.7 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`            | CP-WEB-GW-103   | W3b-4 Checkout embebido › CP-WEB-GW-103 un servicio no completado queda bloqueado con un mensaje claro; forzar el POST da 409                                               | PASÓ   | 25.2 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`            | CP-WEB-GW-104   | W3b-4 Checkout embebido › CP-WEB-GW-104 un pago PENDING se retoma sin duplicar y cada checkout-session es nueva                                                             | PASÓ   | 21.3 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`            | CP-WEB-GW-105   | W3b-4 Checkout embebido › CP-WEB-GW-105 un postMessage de otro origen se ignora: el pago no se da por confirmado                                                            | PASÓ   | 15.5 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`            | CP-WEB-GW-106   | W3b-4 Checkout embebido › CP-WEB-GW-106 otro cliente no puede abrir el pago de un servicio ajeno                                                                            | PASÓ   | 16.7 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`            | CP-WEB-GW-107   | W3b-4 Defectos de backend corregidos › CP-WEB-GW-107 DEF-BE-055: tras un pago rechazado el cliente puede reintentar el pago del servicio                                    | PASÓ   | 0.4 s    | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`        | CP-WEB-PAY-211  | W3b-5 Metodos de pago › CP-WEB-PAY-211 alta, predeterminado unico, baja y proteccion del ultimo metodo por la UI                                                            | PASÓ   | 28.7 s   | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`        | CP-WEB-PAY-212  | W3b-5 Metodos de pago › CP-WEB-PAY-212 el efectivo se guarda sin datos de tarjeta                                                                                           | PASÓ   | 6.5 s    | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`        | CP-WEB-PAY-213  | W3b-5 Metodos de pago › CP-WEB-PAY-213 estado de error: si la lista falla se muestra el error con reintento                                                                 | PASÓ   | 9.8 s    | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`        | CP-WEB-PAY-214  | W3b-5 Defectos de backend corregidos › CP-WEB-PAY-214 DEF-BE-057: el backend rechaza detalles de tarjeta invalidos al crear un metodo                                       | PASÓ   | 0.7 s    | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`               | CP-WEB-PAY-221  | W3b-6 Cupon › CP-WEB-PAY-221 el cliente valida, aplica un cupon y paga con el descuento                                                                                     | PASÓ   | 21.1 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`               | CP-WEB-PAY-222  | W3b-6 Cupon › CP-WEB-PAY-222 un cupon vencido o inexistente muestra el motivo y no se puede aplicar                                                                         | PASÓ   | 16.8 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`               | CP-WEB-PAY-223  | W3b-6 Cupon › CP-WEB-PAY-223 las reglas por categoria, por servicio y por monto minimo usan el serviceId                                                                    | PASÓ   | 16.9 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`               | CP-WEB-PAY-224  | W3b-6 Cupon › CP-WEB-PAY-224 con un pago PENDING previo no se ofrece cupon: el monto del pago es inmutable                                                                  | PASÓ   | 21.8 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`               | CP-WEB-PAY-225  | W3b-6 Cupon › CP-WEB-PAY-225 un cliente comun no puede crear ni editar cupones (solo usarlos)                                                                               | PASÓ   | 0.0 s    | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`               | CP-WEB-PAY-226  | W3b-6 Defectos de backend corregidos › CP-WEB-PAY-226 DEF-BE-058: el backend rechaza un pago por menos del monto acordado del servicio                                      | PASÓ   | 0.3 s    | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`            | CP-WEB-PAY-231  | W3b-7 Disputas › CP-WEB-PAY-231 el cliente abre una disputa, la sigue y la retira; despues puede abrir otra                                                                 | PASÓ   | 27.7 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`            | CP-WEB-PAY-232  | W3b-7 Disputas › CP-WEB-PAY-232 staff toma y resuelve con reembolso parcial; el cliente ve el seguimiento y staff confirma el reembolso manual con nota                     | PASÓ   | 1.1 min  | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`            | CP-WEB-PAY-233  | W3b-7 Disputas › CP-WEB-PAY-233 aislamiento: otro cliente no abre disputas ajenas ni entra a la cola de staff                                                               | PASÓ   | 13.0 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`            | CP-WEB-PAY-234  | W3b-7 Disputas › CP-WEB-PAY-234 un reembolso parcial desde el detalle admin queda como manual y se informa                                                                  | PASÓ   | 17.9 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`            | CP-WEB-PAY-235  | W3b-7 Disputas › CP-WEB-PAY-235 estados vacio y error de la cola de disputas y de reembolsos manuales                                                                       | PASÓ   | 25.1 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`            | CP-WEB-PAY-236  | W3b-7 Defectos de backend corregidos › CP-WEB-PAY-236 DEF-BE-060: el swagger documenta el schema de la respuesta de reembolsos manuales pendientes                          | PASÓ   | 0.0 s    | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`      | CP-WEB-PAY-241  | W3b-8 Propina y recibo › CP-WEB-PAY-241 propina PERCENTAGE desde el hub del servicio, con el monto calculado                                                                | PASÓ   | 21.1 s   | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`      | CP-WEB-PAY-242  | W3b-8 Propina y recibo › CP-WEB-PAY-242 propina FREE y recibo imprimible con el desglose en PYG                                                                             | PASÓ   | 24.1 s   | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`      | CP-WEB-PAY-243  | W3b-8 Propina y recibo › CP-WEB-PAY-243 un pago pendiente no tiene recibo ni propina; otro cliente no ve el recibo ajeno                                                    | PASÓ   | 33.3 s   | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`      | CP-WEB-PAY-244  | W3b-8 Propina y recibo › CP-WEB-PAY-244 la propina que llega por el hub tambien aparece en el detalle del pago                                                              | PASÓ   | 13.0 s   | 0          |

### Escaneo a11y (axe, reglas serious/critical) por página visitada

| Página                                                              | Violaciones (reglas) | Detalle (regla / impacto, nodos) |
| ------------------------------------------------------------------- | -------------------- | -------------------------------- |
| `/`                                                                 | 0                    | —                                |
| `/admin`                                                            | 0                    | —                                |
| `/admin/categories`                                                 | 0                    | —                                |
| `/admin/contracts`                                                  | 0                    | —                                |
| `/admin/disputes`                                                   | 0                    | —                                |
| `/admin/legal/consent-audit`                                        | 0                    | —                                |
| `/admin/legal/document-versions`                                    | 0                    | —                                |
| `/admin/legal/retention-policies`                                   | 0                    | —                                |
| `/admin/payments`                                                   | 0                    | —                                |
| `/admin/payments/34494887-6ad8-4270-9154-a420a5f191b8`              | 0                    | —                                |
| `/admin/payments/manual-refunds`                                    | 0                    | —                                |
| `/admin/professional-documents`                                     | 0                    | —                                |
| `/admin/professional-portfolio`                                     | 0                    | —                                |
| `/admin/professionals/bcd1052f-a8a3-4ee1-8cc3-20d749b35455`         | 0                    | —                                |
| `/admin/promotions`                                                 | 0                    | —                                |
| `/admin/promotions/6a900c8a-2f44-4cf2-b1c0-16ae8acb93ea`            | 0                    | —                                |
| `/login`                                                            | 0                    | —                                |
| `/mis-contratos`                                                    | 0                    | —                                |
| `/mis-contratos/72b5f8ec-a1dc-44da-8f28-0f86958a2a0e`               | 0                    | —                                |
| `/mis-contratos/e2b587d5-c758-44f9-9ee5-6b518f5e4528`               | 0                    | —                                |
| `/mis-pagos`                                                        | 0                    | —                                |
| `/mis-pagos/026e19cb-05c8-4dac-b5b9-978936e07c54/recibo`            | 0                    | —                                |
| `/mis-pagos/44516979-4602-4266-9110-a5f4049d14a7`                   | 0                    | —                                |
| `/mis-pagos/48241c62-b376-40e2-bbef-1904f1bf9443`                   | 0                    | —                                |
| `/mis-pagos/abc26d8b-ae15-4206-b4e8-05965ab53edd`                   | 0                    | —                                |
| `/mis-pagos/dc892fa2-4472-48fa-abd0-23102f7a3b92`                   | 0                    | —                                |
| `/mis-pagos/f8f5f522-2bf5-4943-9d3d-1d5ad201e3a4/recibo`            | 0                    | —                                |
| `/mis-pagos/metodos`                                                | 0                    | —                                |
| `/mis-servicios`                                                    | 0                    | —                                |
| `/mis-servicios/066e0055-2193-4f42-960a-c434eee8b68d`               | 0                    | —                                |
| `/mis-servicios/32f20ae0-bb33-4d6c-aedf-0c7323ef2766`               | 0                    | —                                |
| `/mis-servicios/47a74172-2f22-4fd0-ae00-b612e68ce2e6/pagar`         | 0                    | —                                |
| `/mis-servicios/5383c019-4e52-4176-8eaa-c0c60f44a8c0/pagar`         | 0                    | —                                |
| `/mis-servicios/61c02cc0-1f77-4b59-86e3-9b6a526ff8eb`               | 0                    | —                                |
| `/mis-servicios/6899b1fc-e0ff-48bb-8c1d-f98d0c7cee3e/pagar`         | 0                    | —                                |
| `/mis-servicios/adfb6ccb-6829-4b36-aac3-c28df105545e/pagar`         | 0                    | —                                |
| `/mis-servicios/c4078c28-4e9d-4ccf-b011-79832de47025`               | 0                    | —                                |
| `/mis-servicios/c4078c28-4e9d-4ccf-b011-79832de47025/pagar`         | 0                    | —                                |
| `/mis-servicios/c8b22f0a-6e5e-456a-9ce4-8913bacac551/pagar`         | 0                    | —                                |
| `/mis-servicios/d5dae816-613b-4633-ae5f-a71dd184280d`               | 0                    | —                                |
| `/mis-servicios/d5dae816-613b-4633-ae5f-a71dd184280d/pagar`         | 0                    | —                                |
| `/mis-servicios/fe744194-d3f4-40b0-87b0-423598ceefe1/pagar`         | 0                    | —                                |
| `/perfil`                                                           | 0                    | —                                |
| `/postularme-como-profesional`                                      | 0                    | —                                |
| `/pro/contratos`                                                    | 0                    | —                                |
| `/pro/contratos/72b5f8ec-a1dc-44da-8f28-0f86958a2a0e`               | 0                    | —                                |
| `/pro/contratos/e2b587d5-c758-44f9-9ee5-6b518f5e4528`               | 0                    | —                                |
| `/pro/mis-documentos`                                               | 0                    | —                                |
| `/pro/perfil`                                                       | 0                    | —                                |
| `/pro/portafolio`                                                   | 0                    | —                                |
| `/pro/servicios`                                                    | 0                    | —                                |
| `/pro/solicitudes`                                                  | 0                    | —                                |
| `/pro/solicitudes/b68e71f3-4a3c-4d7c-8a94-0ee86c3c335a/presupuesto` | 0                    | —                                |
| `/pro/solicitudes/d58defc4-50d9-4772-818a-90da2f92aa5f/presupuesto` | 0                    | —                                |
| `/profesionales`                                                    | 0                    | —                                |
| `/profesionales/bcd1052f-a8a3-4ee1-8cc3-20d749b35455`               | 0                    | —                                |
| `/profesionales/cea05e98-8139-4c6d-9b71-60e0e8bef1d8`               | 0                    | —                                |
| `/register`                                                         | 0                    | —                                |
| `/solicitar`                                                        | 0                    | —                                |

## 3. Defectos encontrados

| ID          | Sev.         | Caso que lo detectó                               | Descripción                                                                                                                                                                                                                                                | Estado                                                                                                                                  |
| ----------- | ------------ | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| DEF-WEB-019 | media (a11y) | CP-WEB-ONB-106 (axe, `/admin/professionals/[id]`) | Tras UI-WEB-009 el detalle admin muestra el estado PENDING con `Badge variant="warning"`: `text-warning` sobre `bg-warning/10` da `color-contrast` serious (1 nodo) en claro. El test no falla por axe (solo registra), lo detectó el escaneo del informe. | **Corregido** (db819f1): texto del variant en claro con `color-mix` hacia negro; oscuro intacto. Las 3 corridas finales: 0 violaciones. |
| DEF-WEB-020 | baja (test)  | CP-WEB-CAT-101                                    | `e2e/real/m2-catalogos.spec.ts` buscaba los botones Editar y Eliminar en la fila; desde UI-WEB-004 viven en el menú de la fila. 1 fallo + 1 sin correr en la primera corrida con la UI nueva.                                                              | **Corregido** (d38a00b): se ajustó el test (menú `Acciones de la fila`), no la UI. Reinició el conteo del 3/3.                          |

DEF-BE nuevos: ninguno.

## 4. Desvíos y observaciones

- **Corridas contadas (3/3, build db819f1, backend W3 2f132bd):** 1 = 112/112 en 34.0 min; 2 = 112/112 en 33.7 min; 3 = 112/112 en 34.0 min. 0 fallos, 0 flaky, 0 omitidos. Este informe contiene los datos de la 3.ª (tabla por caso, axe y logs); los totales de las otras dos salen de sus JSON (`artefactos/e2e-real-run1..3.json` si existen, o del log de cada corrida).
- **Corridas descartadas (no cuentan):** (a) primera con la UI de UI-WEB-001..011: 110/112, falló CP-WEB-CAT-101 (DEF-WEB-020) y 1 quedó sin correr; (b) corrida interrumpida a propósito tras detectar DEF-WEB-019 en el escaneo axe: se corrigió y se reinició el conteo.
- **Entorno (desvío):** Docker Desktop estaba apagado (se levantó a mano). `pnpm e2e:up` falló al publicar MailHog en 58025: el puerto cae en un rango excluido de Windows (Hyper-V, 58009-58208; sin admin no se puede liberar). Sin tocar el repo del Backend se levantó el stack con `docker compose -f docker-compose.e2e.yml -f <override fuera del repo>` publicando la UI de MailHog en 58300 (SMTP 51025 intacto) y se corrieron a mano `prisma migrate deploy` y `e2e:seed`. La Web no usa MailHog; el backend lo usa solo por SMTP. `.env.e2e` y Supabase: no se tocó Supabase.
- El conteo de líneas del backend en §7 es acumulado desde el inicio del log de `e2e:serve` (no se truncó entre corridas); sirve para detectar señales, no para comparar tamaños.
- Los informes de las corridas 1 y 2 se pisaron entre sí por el generador (mismo nombre por día); por eso solo queda el de la 3.ª.

### Revisión visual

Capturas `fullPage` por pantalla visitada de la corrida 3: `test/qa/informes/artefactos/e2e-real/screens/` (gitignoreado; también `screens-run1..3`). La revisión UI/UX detallada se hizo sobre el set determinista del fake-backend (`C:\workspace\ui-review\web\`, regenerado en esta pasada); las capturas reales no se revisaron una a una. Hallazgo nuevo de esta corrida: UI-WEB-012, contraste del badge `warning` en claro (ver DEF-WEB-019), corregido. Estado por hallazgo en `C:\workspace\ui-review\web\REVIEW.md`: 001/002/003/004/006/009/011 corregidos; 005/007/008/010 parciales con motivo (005: el autocompletado de dirección requiere geocoding pago y no se agregó).

## 5. Evidencia

- Reporte HTML de Playwright: `test/qa/informes/artefactos/playwright-report-real/index.html` (abrir con `pnpm exec playwright show-report test/qa/informes/artefactos/playwright-report-real`; ignorado por git).
- JSON crudo: `test/qa/informes/artefactos/e2e-real.json` (ignorado por git).
- Trazas/capturas de fallos: `test-results/` (ignorado por git).
- Logs de servicios: `test/qa/informes/artefactos/e2e-real/logs/` (ignorado por git; resumen en la sección 7).

## 6. Veredicto

**APROBADO CON OBSERVACIONES.** 112/112 en 3 corridas consecutivas con el build final (db819f1), 0 flaky, 0 violaciones axe serious/critical en las páginas visitadas, 0 ERROR/FATAL, 0 5xx y 0 excepciones no manejadas en backend, Next y contenedores (§7). Observaciones: entorno (puerto 58025 excluido por Windows, resuelto sin tocar el Backend), UI-WEB-005/007/008/010 parciales por motivos externos a la rama (geocoding pago, falta de serie histórica en el backend) y baselines visuales solo Windows/Chromium.

## 7. Logs de servicios

| Servicio        | Líneas  | ERROR/FATAL | de ellos HTTP 4xx manejados | 5xx | No manejados | WARN | Archivo                                                         |
| --------------- | ------- | ----------- | --------------------------- | --- | ------------ | ---- | --------------------------------------------------------------- |
| backend         | 3984292 | 0 (FATAL 0) | 0                           | 0   | 0            | 345  | `test/qa/informes/artefactos/e2e-real/logs/backend.log`         |
| docker-mailhog  | 44107   | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-mailhog.log`  |
| docker-minio    | 0       | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-minio.log`    |
| docker-mongo    | 13852   | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-mongo.log`    |
| docker-postgres | 13      | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-postgres.log` |
| docker-redis    | 35      | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-redis.log`    |
| next            | 3327    | 0 (FATAL 0) | 0                           | 0   | 0            | 3    | `test/qa/informes/artefactos/e2e-real/logs/next.log`            |

### Explicación de señales

_Sin señales bloqueantes._
