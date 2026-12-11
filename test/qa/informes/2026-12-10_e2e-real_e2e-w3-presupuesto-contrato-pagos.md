# Informe de ejecución — e2e Playwright contra el backend real

| Campo          | Valor                                                                                                                                                                                                                                                                                        |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fecha y hora   | 2026-12-10 22:14                                                                                                                                                                                                                                                                             |
| Repo           | TekoApp-Frontend-Web                                                                                                                                                                                                                                                                         |
| Rama           | test/e2e-w3-presupuesto-contrato-pagos                                                                                                                                                                                                                                                       |
| Commit         | d38a00b                                                                                                                                                                                                                                                                                      |
| Entorno        | local: backend REAL de e2e (TekoApp-Backend `pnpm e2e:up/e2e:seed/e2e:serve`, http://localhost:3100) + build standalone de Next en localhost:3001 (`scripts/e2e-real/serve.mjs`), Chromium (Version 1.61.1), Node v22.16.0, win32. Claves RSA y secret leídos en el arranque, no commiteados |
| Comando exacto | `pnpm qa:e2e-real` → `pnpm exec playwright test -c playwright.real.config.ts --reporter=html,json`                                                                                                                                                                                           |
| Ejecutor       | humano                                                                                                                                                                                                                                                                                       |

## 1. Resumen

| Pasaron | Fallaron | Omitidos | Flaky | Total | Duración |
| ------- | -------- | -------- | ----- | ----- | -------- |
| 112     | 0        | 0        | 0     | 112   | 35.5 min |

Cobertura: No aplica en e2e.

Exit code del runner: 0.

## 2. Resultados por spec y caso

| Spec                                         | CP-             | Caso                                                                                                                                                                        | Estado | Duración | Reintentos |
| -------------------------------------------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | -------- | ---------- |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-MKT-201  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-201 una transicion invalida (aceptar/iniciar/completar repetidos) responde 409                                    | PASÓ   | 1.2 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-MKT-202  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-202 dos aceptaciones concurrentes: solo una gana (409 la otra)                                                    | PASÓ   | 0.4 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-MKT-203  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-203 ofertas: doble postulacion 409, pro pendiente 403, solo el dueno las ve y responde                            | PASÓ   | 0.8 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-MKT-208  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-208 rechazar una oferta con motivo vacio responde 200 (motivo opcional, DEF-BE-027 descartado)                    | PASÓ   | 0.1 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-MKT-204  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-204 GET /services/:id solo para dueno, asignado o admin; el listado solo para admin o pro aprobado                | PASÓ   | 0.5 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-MKT-205  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-205 aceptar con un pro pendiente o un cliente responde 403                                                        | PASÓ   | 0.1 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-MKT-206  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-206 cancelar con motivo vacio responde 400 y la transicion CANCELLED -> CANCELLED responde 409                    | PASÓ   | 0.1 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-MKT-207  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-207 otro cliente no puede cancelar ni editar el servicio ajeno                                                    | PASÓ   | 0.1 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-ONB-201  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-201 un profesional PENDING no es visible a un cliente (id, reference, listado, nearby, stats, services) pero si a admin | PASÓ   | 0.2 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-ONB-202  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-202 suspender con motivo vacio responde 400 y no cambia el estado del profesional                                       | PASÓ   | 0.5 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-ONB-204  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-204 verificar a un profesional SUSPENDED responde 409 (contrato corregido, ex DEF-BE-028)                               | PASÓ   | 1.1 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-ONB-205  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-205 suspender a un profesional ya SUSPENDED responde 409 (contrato corregido, ex DEF-BE-029)                            | PASÓ   | 0.6 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-ONB-203  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-203 rechazar un documento sin motivo responde 400 y con motivo se rechaza                                               | PASÓ   | 0.8 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-IMG-201  | M3 contrato de uploads con presigned (via BFF) › CP-WEB-IMG-201 presigned-url: 403 sin permiso, 404 sin registro, TTL <= 300 s                                              | PASÓ   | 0.3 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`       | CP-WEB-IMG-202  | M3 contrato de uploads con presigned (via BFF) › CP-WEB-IMG-202 un documento sensible del profesional no es legible por otro cliente                                        | PASÓ   | 0.2 s    | 0          |
| `e2e/real/imagenes-presigned.spec.ts`        | CP-WEB-IMG-101  | Imagenes y documentos por presigned › CP-WEB-IMG-101 el portafolio propio y el perfil publico cargan la imagen por presigned                                                | PASÓ   | 33.1 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`        | CP-WEB-IMG-102  | Imagenes y documentos por presigned › CP-WEB-IMG-102 ante 403 del presigned las vistas de portafolio muestran placeholder, no imagen rota                                   | PASÓ   | 31.8 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`        | CP-WEB-IMG-102  | Imagenes y documentos por presigned › CP-WEB-IMG-102 ante 404 del presigned las vistas de portafolio muestran placeholder, no imagen rota                                   | PASÓ   | 31.6 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`        | CP-WEB-IMG-103  | Imagenes y documentos por presigned › CP-WEB-IMG-103 la revision del admin muestra placeholder o aviso ante 403/404 del presigned                                           | PASÓ   | 32.7 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`        | CP-WEB-IMG-104  | Imagenes y documentos por presigned › CP-WEB-IMG-104 avatar: se sube, carga por presigned y ante imagen caida muestra las iniciales                                         | PASÓ   | 12.2 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-101 | M1 Auth › CP-WEB-AUTH-101 login OK de admin aterriza en /admin y la home del modo cliente sigue accesible                                                                   | PASÓ   | 23.2 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-102 | M1 Auth › CP-WEB-AUTH-102 login OK de cliente llega a la home del modo cliente                                                                                              | PASÓ   | 8.8 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-103 | M1 Auth › CP-WEB-AUTH-103 login OK de profesional aterriza en /pro                                                                                                          | PASÓ   | 16.8 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-126 | M1 Auth › CP-WEB-AUTH-126 el from (returnTo) tiene prioridad sobre el aterrizaje por rol                                                                                    | PASÓ   | 2.4 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-127 | M1 Auth › CP-WEB-AUTH-127 compliance aterriza en su primera seccion permitida (Legal)                                                                                       | PASÓ   | 8.7 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-104 | M1 Auth › CP-WEB-AUTH-104 email inexistente muestra error generico y sigue en /login (regresion bug login:false)                                                            | PASÓ   | 1.7 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-105 | M1 Auth › CP-WEB-AUTH-105 password incorrecta muestra el mismo error y sigue en /login                                                                                      | PASÓ   | 1.9 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-106 | M1 Auth › CP-WEB-AUTH-106 registro de un usuario nuevo con email unico                                                                                                      | PASÓ   | 2.5 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-107 | M1 Auth › CP-WEB-AUTH-107 logout limpia las cookies, revoca el refresh en el backend y /admin vuelve a /login                                                               | PASÓ   | 10.2 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-108 | M1 Auth › CP-WEB-AUTH-108 cliente_a en /admin ve la pantalla de sin acceso (no crash)                                                                                       | PASÓ   | 10.2 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-109 | M1 Auth › CP-WEB-AUTH-109 compliance ve las paginas legales                                                                                                                 | PASÓ   | 32.7 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-129 | M1 Auth › CP-WEB-AUTH-129 compliance ve solo Legal en el sidebar y /admin lo redirige a su primera seccion                                                                  | PASÓ   | 12.6 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-A11Y-010 | M1 Auth › CP-WEB-A11Y-010 /admin/legal/consent-audit sin violaciones axe serious/critical en claro y oscuro                                                                 | PASÓ   | 25.1 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-110 | M1 Auth › CP-WEB-AUTH-110 compliance no accede a las paginas de admin ajenas                                                                                                | PASÓ   | 16.2 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                   | CP-WEB-AUTH-111 | M1 Auth › CP-WEB-AUTH-111 la sesion sobrevive a un reload y el JWT no es visible desde JS                                                                                   | PASÓ   | 9.3 s    | 0          |
| `e2e/real/m2-catalogos.spec.ts`              | CP-WEB-CAT-101  | M2 Categorias: admin -> vista cliente › CP-WEB-CAT-101 admin crea, edita, oculta y borra una categoria y el cliente lo ve reflejado                                         | PASÓ   | 43.4 s   | 0          |
| `e2e/real/m2-catalogos.spec.ts`              | CP-WEB-CAT-102  | M2 Categorias: admin -> vista cliente › CP-WEB-CAT-102 un 400 del backend (nombre > 100 caracteres) se muestra como error del campo Nombre                                  | PASÓ   | 13.8 s   | 0          |
| `e2e/real/m2-catalogos.spec.ts`              | CP-WEB-CAT-103  | M2 Tabla admin de categorias con muchos registros › CP-WEB-CAT-103 la tabla admin de categorias pagina (no renderiza todo de una vez)                                       | PASÓ   | 17.8 s   | 0          |
| `e2e/real/m2-catalogos.spec.ts`              | CP-WEB-A11Y-009 | M2 Tabla admin de categorias con muchos registros › CP-WEB-A11Y-009 /admin/categories sin violaciones axe serious/critical en claro y oscuro                                | PASÓ   | 25.8 s   | 0          |
| `e2e/real/marketplace.spec.ts`               | CP-WEB-MKT-101  | M4 Marketplace › CP-WEB-MKT-101 solicitar -> aceptar -> iniciar -> completar, visto por ambos roles                                                                         | PASÓ   | 1.1 min  | 0          |
| `e2e/real/marketplace.spec.ts`               | CP-WEB-MKT-102  | M4 Marketplace › CP-WEB-MKT-102 el cliente cancela un servicio pendiente y el profesional ya no lo ve                                                                       | PASÓ   | 38.9 s   | 0          |
| `e2e/real/marketplace.spec.ts`               | CP-WEB-MKT-103  | M4 Marketplace › CP-WEB-MKT-103 conflicto: completar dos veces desde dos pestanas muestra el 409 explicado, sin crash                                                       | PASÓ   | 56.1 s   | 0          |
| `e2e/real/marketplace.spec.ts`               | CP-WEB-MKT-104  | M4 Marketplace › CP-WEB-MKT-104 IDOR por UI: otro cliente no ve ni accede al servicio ajeno                                                                                 | PASÓ   | 35.9 s   | 0          |
| `e2e/real/marketplace.spec.ts`               | CP-WEB-MKT-105  | M4 Marketplace › CP-WEB-MKT-105 pro_pendiente no puede ver ni aceptar solicitudes: mensaje claro                                                                            | PASÓ   | 54.7 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`    | CP-WEB-ONB-101  | M3 Onboarding profesional › CP-WEB-ONB-101 un usuario nuevo se registra y se postula como profesional                                                                       | PASÓ   | 12.5 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`    | CP-WEB-ONB-102  | M3 Onboarding profesional › CP-WEB-ONB-102 mientras esta PENDING el nuevo pro ve su estado y no puede ver solicitudes                                                       | PASÓ   | 18.0 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`    | CP-WEB-ONB-103  | M3 Onboarding profesional › CP-WEB-ONB-103 subir un documento sin consentimiento muestra el pedido de aceptacion; al aceptar se sube                                        | PASÓ   | 12.4 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`    | CP-WEB-ONB-104  | M3 Onboarding profesional › CP-WEB-ONB-104 un cliente no ve al profesional PENDING ni en el listado ni por URL directa (404 amable)                                         | PASÓ   | 21.3 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`    | CP-WEB-ONB-105  | M3 Onboarding profesional › CP-WEB-ONB-105 el admin rechaza un documento (con motivo obligatorio) y aprueba otro                                                            | PASÓ   | 32.9 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`    | CP-WEB-ONB-106  | M3 Onboarding profesional › CP-WEB-ONB-106 el admin verifica al profesional y el pro ve su estado actualizado en /pro                                                       | PASÓ   | 43.6 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`    | CP-WEB-ONB-107  | M3 Onboarding profesional › CP-WEB-ONB-107 ya aprobado, el cliente ve su perfil por URL directa y en el listado al quedar disponible                                        | PASÓ   | 31.2 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`    | CP-WEB-ONB-108  | M3 Onboarding profesional › CP-WEB-ONB-108 portafolio: el admin lo revisa y el perfil publico muestra solo lo aprobado y visible                                            | PASÓ   | 50.2 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`    | CP-WEB-ONB-109  | M3 Onboarding profesional › CP-WEB-ONB-109 el admin suspende y reactiva al pro con motivo; el historial lo registra y el pro opera de nuevo                                 | PASÓ   | 1.0 min  | 0          |
| `e2e/real/pagos-promos.spec.ts`              | CP-WEB-PAY-101  | M6 Pagos › CP-WEB-PAY-101 el cliente paga un servicio COMPLETED y lo ve en /mis-pagos; uno no completado da 409 claro                                                       | PASÓ   | 19.8 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`              | CP-WEB-PAY-102  | M6 Pagos › CP-WEB-PAY-102 doble submit de "pagar" (doble click) crea un solo pago                                                                                           | PASÓ   | 0.6 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`              | CP-WEB-PAY-103  | M6 Pagos › CP-WEB-PAY-103 metodos de pago por BFF: alta, default unico, baja y no se borra el ultimo                                                                        | PASÓ   | 0.7 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`              | CP-WEB-PAY-104  | M6 Pagos › CP-WEB-PAY-104 un pago PENDING solo lo edita su pagador (PUT /payments/:id)                                                                                      | PASÓ   | 0.2 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`              | CP-WEB-PAY-105  | M6 Pagos › CP-WEB-PAY-105 propina PERCENTAGE y FREE desde el detalle del pago (confirmacion simulada: no hay pasarela)                                                      | PASÓ   | 27.9 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`              | CP-WEB-PAY-106  | M6 Pagos › CP-WEB-PAY-106 reembolso parcial y consecutivo desde /admin/payments/[id] (confirmacion simulada: no hay pasarela)                                               | PASÓ   | 29.6 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`              | CP-WEB-PAY-107  | M6 Pagos › CP-WEB-PAY-107 disputa por BFF: abrir, segunda activa 409, retirar y volver a abrir (confirmacion simulada: no hay pasarela)                                     | PASÓ   | 0.6 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`              | CP-WEB-PAY-108  | M6 Pagos › CP-WEB-PAY-108 IDOR: cliente_b no abre por URL el pago de cliente_a ni opera sobre el                                                                            | PASÓ   | 13.0 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`              | CP-WEB-PAY-109  | M6 Pagos › CP-WEB-PAY-109 los montos se ven con formato PYG (miles con punto, sin decimales) en tablas y detalle                                                            | PASÓ   | 41.9 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`              | CP-WEB-PAY-112  | M6 Comision de plataforma › CP-WEB-PAY-112 la comision de plataforma no puede superar el monto ni dejar neto negativo                                                       | PASÓ   | 0.5 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`              | CP-WEB-PAY-110  | M6 Promos › CP-WEB-PAY-110 el admin crea, edita y desactiva una promo en /admin/promotions                                                                                  | PASÓ   | 31.3 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`              | CP-WEB-PAY-111  | M6 Promos › CP-WEB-PAY-111 el cliente aplica una promo valida y una vencida ve el error (BFF: la Web no tiene cupon del lado cliente)                                       | PASÓ   | 18.5 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`      | CP-WEB-BUD-101  | M5 Presupuesto › CP-WEB-BUD-101 el pro arma un presupuesto multi-opcion y el cliente compara y elige                                                                        | PASÓ   | 15.0 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`      | CP-WEB-BUD-102  | M5 Presupuesto › CP-WEB-BUD-102 elegir de nuevo una oferta que ya no esta PENDING responde 409 claro                                                                        | PASÓ   | 15.2 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`      | CP-WEB-BUD-103  | M5 Presupuesto › CP-WEB-BUD-103 aislamiento: otro cliente no ve ni elige el presupuesto ajeno; el pro no elige                                                              | PASÓ   | 15.0 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`      | CP-WEB-CTR-101  | M5 Contrato › CP-WEB-CTR-101 el contrato nace pendiente del cliente y la firma es secuencial cliente -> pro                                                                 | PASÓ   | 15.1 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`      | CP-WEB-CTR-102  | M5 Contrato › CP-WEB-CTR-102 el PDF antes de firmar es 403; firmado se descarga (application/pdf, %PDF)                                                                     | PASÓ   | 15.4 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`      | CP-WEB-CTR-103  | M5 Contrato › CP-WEB-CTR-103 un tercero no ve, firma ni descarga el contrato ajeno                                                                                          | PASÓ   | 15.1 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`      | CP-WEB-CTR-104  | M5 Contrato › CP-WEB-CTR-104 admin ve el contrato en /admin/contracts y puede filtrar por estado                                                                            | PASÓ   | 39.4 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`      | CP-WEB-CTR-105  | M5 Contrato › CP-WEB-CTR-105 un cliente comun no accede a /admin/contracts ni a la cola de admin                                                                            | PASÓ   | 10.6 s   | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts` | CP-WEB-BUD-201  | W3b-1 Builder de presupuesto › CP-WEB-BUD-201 el pro crea la oferta y arma un presupuesto de 2 opciones con catalogo; el cliente ve los totales                             | PASÓ   | 31.8 s   | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts` | CP-WEB-BUD-202  | W3b-1 Builder de presupuesto › CP-WEB-BUD-202 ofertar dos veces sobre el mismo servicio muestra un mensaje claro; el limite de opciones deshabilita el boton                | PASÓ   | 22.9 s   | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts` | CP-WEB-BUD-203  | W3b-1 Builder de presupuesto › CP-WEB-BUD-203 otro cliente no ve el builder ajeno: el PUT de un tercero se rechaza                                                          | PASÓ   | 0.2 s    | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts` | CP-WEB-BUD-204  | W3b-1 Defectos de backend corregidos › CP-WEB-BUD-204 DEF-BE-053: el profesional puede listar su propia oferta de un servicio                                               | PASÓ   | 0.2 s    | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`          | CP-WEB-BUD-211  | W3b-2 Comparador de presupuestos › CP-WEB-BUD-211 el cliente compara las opciones lado a lado y elige Premium                                                               | PASÓ   | 25.6 s   | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`          | CP-WEB-BUD-212  | W3b-2 Comparador de presupuestos › CP-WEB-BUD-212 si otra pestana ya eligio, la UI muestra el motivo del 409 y se refresca                                                  | PASÓ   | 17.3 s   | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`          | CP-WEB-BUD-213  | W3b-2 Comparador de presupuestos › CP-WEB-BUD-213 estados vacio y error: servicio sin ofertas y servicio ajeno                                                              | PASÓ   | 35.1 s   | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`          | CP-WEB-BUD-214  | W3b-2 Defectos de backend corregidos › CP-WEB-BUD-214 DEF-BE-054: la oferta incluye el nombre del profesional para que el cliente sepa quien oferta                         | PASÓ   | 0.2 s    | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`            | CP-WEB-CTR-211  | W3b-3 Contrato › CP-WEB-CTR-211 cliente firma primero, el profesional despues, y ambos descargan el PDF                                                                     | PASÓ   | 60.0 s   | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`            | CP-WEB-CTR-212  | W3b-3 Contrato › CP-WEB-CTR-212 el profesional fuera de turno no ve el formulario; un tercero no accede al contrato                                                         | PASÓ   | 34.8 s   | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`            | CP-WEB-CTR-213  | W3b-3 Contrato › CP-WEB-CTR-213 un usuario sin contratos ve el estado vacio                                                                                                 | PASÓ   | 10.2 s   | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`            | CP-WEB-CTR-214  | W3b-3 Defectos de backend corregidos › CP-WEB-CTR-214 DEF-BE-056: el resumen de contratos incluye el servicio al que pertenece                                              | PASÓ   | 0.6 s    | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`            | CP-WEB-GW-101   | W3b-4 Checkout embebido › CP-WEB-GW-101 el cliente paga con el iframe: Aprobar -> Procesando -> confirmado por polling                                                      | PASÓ   | 43.5 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`            | CP-WEB-GW-102   | W3b-4 Checkout embebido › CP-WEB-GW-102 Rechazar emite payment.failed: la UI informa el rechazo y permite intentar de nuevo                                                 | PASÓ   | 22.2 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`            | CP-WEB-GW-103   | W3b-4 Checkout embebido › CP-WEB-GW-103 un servicio no completado queda bloqueado con un mensaje claro; forzar el POST da 409                                               | PASÓ   | 26.0 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`            | CP-WEB-GW-104   | W3b-4 Checkout embebido › CP-WEB-GW-104 un pago PENDING se retoma sin duplicar y cada checkout-session es nueva                                                             | PASÓ   | 22.5 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`            | CP-WEB-GW-105   | W3b-4 Checkout embebido › CP-WEB-GW-105 un postMessage de otro origen se ignora: el pago no se da por confirmado                                                            | PASÓ   | 16.0 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`            | CP-WEB-GW-106   | W3b-4 Checkout embebido › CP-WEB-GW-106 otro cliente no puede abrir el pago de un servicio ajeno                                                                            | PASÓ   | 17.9 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`            | CP-WEB-GW-107   | W3b-4 Defectos de backend corregidos › CP-WEB-GW-107 DEF-BE-055: tras un pago rechazado el cliente puede reintentar el pago del servicio                                    | PASÓ   | 0.6 s    | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`        | CP-WEB-PAY-211  | W3b-5 Metodos de pago › CP-WEB-PAY-211 alta, predeterminado unico, baja y proteccion del ultimo metodo por la UI                                                            | PASÓ   | 30.7 s   | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`        | CP-WEB-PAY-212  | W3b-5 Metodos de pago › CP-WEB-PAY-212 el efectivo se guarda sin datos de tarjeta                                                                                           | PASÓ   | 7.1 s    | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`        | CP-WEB-PAY-213  | W3b-5 Metodos de pago › CP-WEB-PAY-213 estado de error: si la lista falla se muestra el error con reintento                                                                 | PASÓ   | 10.3 s   | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`        | CP-WEB-PAY-214  | W3b-5 Defectos de backend corregidos › CP-WEB-PAY-214 DEF-BE-057: el backend rechaza detalles de tarjeta invalidos al crear un metodo                                       | PASÓ   | 0.8 s    | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`               | CP-WEB-PAY-221  | W3b-6 Cupon › CP-WEB-PAY-221 el cliente valida, aplica un cupon y paga con el descuento                                                                                     | PASÓ   | 24.5 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`               | CP-WEB-PAY-222  | W3b-6 Cupon › CP-WEB-PAY-222 un cupon vencido o inexistente muestra el motivo y no se puede aplicar                                                                         | PASÓ   | 21.3 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`               | CP-WEB-PAY-223  | W3b-6 Cupon › CP-WEB-PAY-223 las reglas por categoria, por servicio y por monto minimo usan el serviceId                                                                    | PASÓ   | 19.1 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`               | CP-WEB-PAY-224  | W3b-6 Cupon › CP-WEB-PAY-224 con un pago PENDING previo no se ofrece cupon: el monto del pago es inmutable                                                                  | PASÓ   | 23.0 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`               | CP-WEB-PAY-225  | W3b-6 Cupon › CP-WEB-PAY-225 un cliente comun no puede crear ni editar cupones (solo usarlos)                                                                               | PASÓ   | 0.0 s    | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`               | CP-WEB-PAY-226  | W3b-6 Defectos de backend corregidos › CP-WEB-PAY-226 DEF-BE-058: el backend rechaza un pago por menos del monto acordado del servicio                                      | PASÓ   | 0.5 s    | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`            | CP-WEB-PAY-231  | W3b-7 Disputas › CP-WEB-PAY-231 el cliente abre una disputa, la sigue y la retira; despues puede abrir otra                                                                 | PASÓ   | 29.4 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`            | CP-WEB-PAY-232  | W3b-7 Disputas › CP-WEB-PAY-232 staff toma y resuelve con reembolso parcial; el cliente ve el seguimiento y staff confirma el reembolso manual con nota                     | PASÓ   | 1.1 min  | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`            | CP-WEB-PAY-233  | W3b-7 Disputas › CP-WEB-PAY-233 aislamiento: otro cliente no abre disputas ajenas ni entra a la cola de staff                                                               | PASÓ   | 11.1 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`            | CP-WEB-PAY-234  | W3b-7 Disputas › CP-WEB-PAY-234 un reembolso parcial desde el detalle admin queda como manual y se informa                                                                  | PASÓ   | 18.5 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`            | CP-WEB-PAY-235  | W3b-7 Disputas › CP-WEB-PAY-235 estados vacio y error de la cola de disputas y de reembolsos manuales                                                                       | PASÓ   | 25.5 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`            | CP-WEB-PAY-236  | W3b-7 Defectos de backend corregidos › CP-WEB-PAY-236 DEF-BE-060: el swagger documenta el schema de la respuesta de reembolsos manuales pendientes                          | PASÓ   | 0.1 s    | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`      | CP-WEB-PAY-241  | W3b-8 Propina y recibo › CP-WEB-PAY-241 propina PERCENTAGE desde el hub del servicio, con el monto calculado                                                                | PASÓ   | 22.6 s   | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`      | CP-WEB-PAY-242  | W3b-8 Propina y recibo › CP-WEB-PAY-242 propina FREE y recibo imprimible con el desglose en PYG                                                                             | PASÓ   | 25.3 s   | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`      | CP-WEB-PAY-243  | W3b-8 Propina y recibo › CP-WEB-PAY-243 un pago pendiente no tiene recibo ni propina; otro cliente no ve el recibo ajeno                                                    | PASÓ   | 34.7 s   | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`      | CP-WEB-PAY-244  | W3b-8 Propina y recibo › CP-WEB-PAY-244 la propina que llega por el hub tambien aparece en el detalle del pago                                                              | PASÓ   | 13.9 s   | 0          |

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
| `/admin/payments/040461eb-fa4d-4c8b-b995-8170ef67b05f`              | 0                    | —                                |
| `/admin/payments/manual-refunds`                                    | 0                    | —                                |
| `/admin/professional-documents`                                     | 0                    | —                                |
| `/admin/professional-portfolio`                                     | 0                    | —                                |
| `/admin/professionals/c87bf1db-230f-4b88-8815-5dcbe3b37bad`         | 1                    | color-contrast / serious x1      |
| `/admin/promotions`                                                 | 0                    | —                                |
| `/admin/promotions/1c12947a-9f64-4cb6-b694-c67524fb29b3`            | 0                    | —                                |
| `/login`                                                            | 0                    | —                                |
| `/mis-contratos`                                                    | 0                    | —                                |
| `/mis-contratos/0b0ed5f7-5ed3-4e4e-8793-eed253a44d1b`               | 0                    | —                                |
| `/mis-contratos/f80fe468-d4ba-4f84-a2ea-5bcc8fb5d826`               | 0                    | —                                |
| `/mis-pagos`                                                        | 0                    | —                                |
| `/mis-pagos/152a484a-a646-4e6e-aa2b-f15959805cb9/recibo`            | 0                    | —                                |
| `/mis-pagos/90268747-eb50-4cbd-a47d-a3fdfbcadf8b`                   | 0                    | —                                |
| `/mis-pagos/a354dd5c-3568-4723-a100-35ea72819c96`                   | 0                    | —                                |
| `/mis-pagos/abb32fc4-820e-4310-b5c6-17a50e4dd623`                   | 0                    | —                                |
| `/mis-pagos/ce72fe30-da96-47dd-818f-82518287b8a2`                   | 0                    | —                                |
| `/mis-pagos/cf5cf2de-2c39-410c-8bc4-d243412541b1/recibo`            | 0                    | —                                |
| `/mis-pagos/metodos`                                                | 0                    | —                                |
| `/mis-servicios`                                                    | 0                    | —                                |
| `/mis-servicios/2de2e5db-91d7-4023-aa69-2879ba726ae6/pagar`         | 0                    | —                                |
| `/mis-servicios/363af78e-f0a8-4228-bd46-af93b7c04413/pagar`         | 0                    | —                                |
| `/mis-servicios/392f84e0-bae6-44a0-ac6d-f7b42b3d46cc`               | 0                    | —                                |
| `/mis-servicios/392f84e0-bae6-44a0-ac6d-f7b42b3d46cc/pagar`         | 0                    | —                                |
| `/mis-servicios/45dd3b0d-b6c4-4ef4-9f55-a151bacd1555/pagar`         | 0                    | —                                |
| `/mis-servicios/49d195bd-7c2c-4277-836a-032a94606069`               | 0                    | —                                |
| `/mis-servicios/62400812-d5a7-4b9c-acf7-675bd4b1198d`               | 0                    | —                                |
| `/mis-servicios/62400812-d5a7-4b9c-acf7-675bd4b1198d/pagar`         | 0                    | —                                |
| `/mis-servicios/659c92b0-76bd-4248-a118-dab907024743/pagar`         | 0                    | —                                |
| `/mis-servicios/804db5f1-386c-4980-9479-401cabab5f2c/pagar`         | 0                    | —                                |
| `/mis-servicios/98b1d92e-4218-4620-88d7-a581d1d8ff7c/pagar`         | 0                    | —                                |
| `/mis-servicios/a9838e5f-daed-4f74-8e5d-5415a85735b8`               | 0                    | —                                |
| `/mis-servicios/fc05fd0d-b971-456f-8faa-21163023104b`               | 0                    | —                                |
| `/perfil`                                                           | 0                    | —                                |
| `/postularme-como-profesional`                                      | 0                    | —                                |
| `/pro/contratos`                                                    | 0                    | —                                |
| `/pro/contratos/0b0ed5f7-5ed3-4e4e-8793-eed253a44d1b`               | 0                    | —                                |
| `/pro/contratos/f80fe468-d4ba-4f84-a2ea-5bcc8fb5d826`               | 0                    | —                                |
| `/pro/mis-documentos`                                               | 0                    | —                                |
| `/pro/perfil`                                                       | 0                    | —                                |
| `/pro/portafolio`                                                   | 0                    | —                                |
| `/pro/servicios`                                                    | 0                    | —                                |
| `/pro/solicitudes`                                                  | 0                    | —                                |
| `/pro/solicitudes/67f8f367-6013-4fb6-9fc6-ceda6b922ab0/presupuesto` | 0                    | —                                |
| `/pro/solicitudes/79535f0a-0a11-47fc-9f27-1b0da92042b1/presupuesto` | 0                    | —                                |
| `/profesionales`                                                    | 0                    | —                                |
| `/profesionales/c87bf1db-230f-4b88-8815-5dcbe3b37bad`               | 0                    | —                                |
| `/profesionales/cea05e98-8139-4c6d-9b71-60e0e8bef1d8`               | 0                    | —                                |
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

| Servicio        | Líneas  | ERROR/FATAL | de ellos HTTP 4xx manejados | 5xx | No manejados | WARN | Archivo                                                         |
| --------------- | ------- | ----------- | --------------------------- | --- | ------------ | ---- | --------------------------------------------------------------- |
| backend         | 1698816 | 0 (FATAL 0) | 0                           | 0   | 0            | 346  | `test/qa/informes/artefactos/e2e-real/logs/backend.log`         |
| docker-mailhog  | 44126   | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-mailhog.log`  |
| docker-minio    | 0       | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-minio.log`    |
| docker-mongo    | 14269   | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-mongo.log`    |
| docker-postgres | 14      | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-postgres.log` |
| docker-redis    | 35      | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-redis.log`    |
| next            | 3326    | 0 (FATAL 0) | 0                           | 0   | 0            | 3    | `test/qa/informes/artefactos/e2e-real/logs/next.log`            |

### Explicación de señales

_Sin señales bloqueantes._
