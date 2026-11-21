# Informe de ejecución — e2e Playwright contra el backend real

| Campo          | Valor                                                                                                                                                                                                                                                                                        |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fecha y hora   | 2026-11-20 21:29                                                                                                                                                                                                                                                                             |
| Repo           | TekoApp-Frontend-Web                                                                                                                                                                                                                                                                         |
| Rama           | test/e2e-w3-presupuesto-contrato-pagos                                                                                                                                                                                                                                                       |
| Commit         | df78fa2 (árbol con cambios sin commitear)                                                                                                                                                                                                                                                    |
| Entorno        | local: backend REAL de e2e (TekoApp-Backend `pnpm e2e:up/e2e:seed/e2e:serve`, http://localhost:3100) + build standalone de Next en 127.0.0.1:3002 (`scripts/e2e-real/serve.mjs`), Chromium (Version 1.61.1), Node v22.16.0, win32. Claves RSA y secret leídos en el arranque, no commiteados |
| Comando exacto | `pnpm qa:e2e-real` → `pnpm exec playwright test -c playwright.real.config.ts --reporter=html,json`                                                                                                                                                                                           |
| Ejecutor       | agente Sonnet 5.5 (Claude Code)                                                                                                                                                                                                                                                              |

## 1. Resumen

| Pasaron | Fallaron | Omitidos | Flaky | Total | Duración |
| ------- | -------- | -------- | ----- | ----- | -------- |
| 72      | 0        | 0        | 0     | 73    | 10.5 min |

Cobertura: No aplica en e2e.

Casos con defecto conocido (`test.fail()`, fallo esperado, no cuentan como fallo del run): 1.

Exit code del runner: 0.

## 2. Resultados por spec y caso

| Spec                                      | CP-             | Caso                                                                                                                                                                        | Estado                   | Duración | Reintentos |
| ----------------------------------------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ | -------- | ---------- |
| `e2e/real/backend-contrato-w2.spec.ts`    | CP-WEB-MKT-201  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-201 una transicion invalida (aceptar/iniciar/completar repetidos) responde 409                                    | PASÓ                     | 1.2 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`    | CP-WEB-MKT-202  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-202 dos aceptaciones concurrentes: solo una gana (409 la otra)                                                    | PASÓ                     | 0.3 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`    | CP-WEB-MKT-203  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-203 ofertas: doble postulacion 409, pro pendiente 403, solo el dueno las ve y responde                            | PASÓ                     | 1.2 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`    | CP-WEB-MKT-208  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-208 rechazar una oferta con motivo vacio responde 200 (motivo opcional, DEF-BE-027 descartado)                    | PASÓ                     | 0.9 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`    | CP-WEB-MKT-204  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-204 GET /services/:id solo para dueno, asignado o admin; el listado solo para admin o pro aprobado                | PASÓ                     | 1.4 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`    | CP-WEB-MKT-205  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-205 aceptar con un pro pendiente o un cliente responde 403                                                        | PASÓ                     | 0.4 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`    | CP-WEB-MKT-206  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-206 cancelar con motivo vacio responde 400 y la transicion CANCELLED -> CANCELLED responde 409                    | PASÓ                     | 0.3 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`    | CP-WEB-MKT-207  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-207 otro cliente no puede cancelar ni editar el servicio ajeno                                                    | PASÓ                     | 0.4 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`    | CP-WEB-ONB-201  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-201 un profesional PENDING no es visible a un cliente (id, reference, listado, nearby, stats, services) pero si a admin | PASÓ                     | 0.1 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`    | CP-WEB-ONB-202  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-202 suspender con motivo vacio responde 400 y no cambia el estado del profesional                                       | PASÓ                     | 1.0 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`    | CP-WEB-ONB-204  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-204 verificar a un profesional SUSPENDED responde 409 (contrato corregido, ex DEF-BE-028)                               | PASÓ                     | 0.6 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`    | CP-WEB-ONB-205  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-205 suspender a un profesional ya SUSPENDED responde 409 (contrato corregido, ex DEF-BE-029)                            | PASÓ                     | 0.5 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`    | CP-WEB-ONB-203  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-203 rechazar un documento sin motivo responde 400 y con motivo se rechaza                                               | PASÓ                     | 0.6 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`    | CP-WEB-IMG-201  | M3 contrato de uploads con presigned (via BFF) › CP-WEB-IMG-201 presigned-url: 403 sin permiso, 404 sin registro, TTL <= 300 s                                              | PASÓ                     | 0.1 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`    | CP-WEB-IMG-202  | M3 contrato de uploads con presigned (via BFF) › CP-WEB-IMG-202 un documento sensible del profesional no es legible por otro cliente                                        | PASÓ                     | 0.1 s    | 0          |
| `e2e/real/imagenes-presigned.spec.ts`     | CP-WEB-IMG-101  | Imagenes y documentos por presigned › CP-WEB-IMG-101 el portafolio propio y el perfil publico cargan la imagen por presigned                                                | PASÓ                     | 12.6 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`     | CP-WEB-IMG-102  | Imagenes y documentos por presigned › CP-WEB-IMG-102 ante 403 del presigned las vistas de portafolio muestran placeholder, no imagen rota                                   | PASÓ                     | 11.5 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`     | CP-WEB-IMG-102  | Imagenes y documentos por presigned › CP-WEB-IMG-102 ante 404 del presigned las vistas de portafolio muestran placeholder, no imagen rota                                   | PASÓ                     | 11.0 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`     | CP-WEB-IMG-103  | Imagenes y documentos por presigned › CP-WEB-IMG-103 la revision del admin muestra placeholder o aviso ante 403/404 del presigned                                           | PASÓ                     | 17.4 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`     | CP-WEB-IMG-104  | Imagenes y documentos por presigned › CP-WEB-IMG-104 avatar: se sube, carga por presigned y ante imagen caida muestra las iniciales                                         | PASÓ                     | 3.7 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                | CP-WEB-AUTH-101 | M1 Auth › CP-WEB-AUTH-101 login OK de admin aterriza en /admin y la home del modo cliente sigue accesible                                                                   | PASÓ                     | 11.2 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                | CP-WEB-AUTH-102 | M1 Auth › CP-WEB-AUTH-102 login OK de cliente llega a la home del modo cliente                                                                                              | PASÓ                     | 1.2 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                | CP-WEB-AUTH-103 | M1 Auth › CP-WEB-AUTH-103 login OK de profesional aterriza en /pro                                                                                                          | PASÓ                     | 5.3 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                | CP-WEB-AUTH-126 | M1 Auth › CP-WEB-AUTH-126 el from (returnTo) tiene prioridad sobre el aterrizaje por rol                                                                                    | PASÓ                     | 1.2 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                | CP-WEB-AUTH-127 | M1 Auth › CP-WEB-AUTH-127 compliance aterriza en su primera seccion permitida (Legal)                                                                                       | PASÓ                     | 1.1 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                | CP-WEB-AUTH-104 | M1 Auth › CP-WEB-AUTH-104 email inexistente muestra error generico y sigue en /login (regresion bug login:false)                                                            | PASÓ                     | 0.6 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                | CP-WEB-AUTH-105 | M1 Auth › CP-WEB-AUTH-105 password incorrecta muestra el mismo error y sigue en /login                                                                                      | PASÓ                     | 0.6 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                | CP-WEB-AUTH-106 | M1 Auth › CP-WEB-AUTH-106 registro de un usuario nuevo con email unico                                                                                                      | PASÓ                     | 1.6 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                | CP-WEB-AUTH-107 | M1 Auth › CP-WEB-AUTH-107 logout limpia las cookies, revoca el refresh en el backend y /admin vuelve a /login                                                               | PASÓ                     | 1.7 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                | CP-WEB-AUTH-108 | M1 Auth › CP-WEB-AUTH-108 cliente_a en /admin ve la pantalla de sin acceso (no crash)                                                                                       | PASÓ                     | 1.1 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                | CP-WEB-AUTH-109 | M1 Auth › CP-WEB-AUTH-109 compliance ve las paginas legales                                                                                                                 | PASÓ                     | 15.0 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                | CP-WEB-AUTH-129 | M1 Auth › CP-WEB-AUTH-129 compliance ve solo Legal en el sidebar y /admin lo redirige a su primera seccion                                                                  | PASÓ                     | 1.4 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                | CP-WEB-A11Y-010 | M1 Auth › CP-WEB-A11Y-010 /admin/legal/consent-audit sin violaciones axe serious/critical en claro y oscuro                                                                 | PASÓ                     | 11.5 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                | CP-WEB-AUTH-110 | M1 Auth › CP-WEB-AUTH-110 compliance no accede a las paginas de admin ajenas                                                                                                | PASÓ                     | 5.4 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                | CP-WEB-AUTH-111 | M1 Auth › CP-WEB-AUTH-111 la sesion sobrevive a un reload y el JWT no es visible desde JS                                                                                   | PASÓ                     | 1.4 s    | 0          |
| `e2e/real/m2-catalogos.spec.ts`           | CP-WEB-CAT-101  | M2 Categorias: admin -> vista cliente › CP-WEB-CAT-101 admin crea, edita, oculta y borra una categoria y el cliente lo ve reflejado                                         | PASÓ                     | 11.1 s   | 0          |
| `e2e/real/m2-catalogos.spec.ts`           | CP-WEB-CAT-102  | M2 Categorias: admin -> vista cliente › CP-WEB-CAT-102 un 400 del backend (nombre > 100 caracteres) se muestra como error del campo Nombre                                  | PASÓ                     | 1.7 s    | 0          |
| `e2e/real/m2-catalogos.spec.ts`           | CP-WEB-CAT-103  | M2 Tabla admin de categorias con muchos registros › CP-WEB-CAT-103 la tabla admin de categorias pagina (no renderiza todo de una vez)                                       | PASÓ                     | 5.9 s    | 0          |
| `e2e/real/m2-catalogos.spec.ts`           | CP-WEB-A11Y-009 | M2 Tabla admin de categorias con muchos registros › CP-WEB-A11Y-009 /admin/categories sin violaciones axe serious/critical en claro y oscuro                                | PASÓ                     | 11.0 s   | 0          |
| `e2e/real/marketplace.spec.ts`            | CP-WEB-MKT-101  | M4 Marketplace › CP-WEB-MKT-101 solicitar -> aceptar -> iniciar -> completar, visto por ambos roles                                                                         | PASÓ                     | 40.1 s   | 0          |
| `e2e/real/marketplace.spec.ts`            | CP-WEB-MKT-102  | M4 Marketplace › CP-WEB-MKT-102 el cliente cancela un servicio pendiente y el profesional ya no lo ve                                                                       | PASÓ                     | 15.4 s   | 0          |
| `e2e/real/marketplace.spec.ts`            | CP-WEB-MKT-103  | M4 Marketplace › CP-WEB-MKT-103 conflicto: completar dos veces desde dos pestanas muestra el 409 explicado, sin crash                                                       | PASÓ                     | 26.6 s   | 0          |
| `e2e/real/marketplace.spec.ts`            | CP-WEB-MKT-104  | M4 Marketplace › CP-WEB-MKT-104 IDOR por UI: otro cliente no ve ni accede al servicio ajeno                                                                                 | PASÓ                     | 12.7 s   | 0          |
| `e2e/real/marketplace.spec.ts`            | CP-WEB-MKT-105  | M4 Marketplace › CP-WEB-MKT-105 pro_pendiente no puede ver ni aceptar solicitudes: mensaje claro                                                                            | PASÓ                     | 30.1 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts` | CP-WEB-ONB-101  | M3 Onboarding profesional › CP-WEB-ONB-101 un usuario nuevo se registra y se postula como profesional                                                                       | PASÓ                     | 7.3 s    | 0          |
| `e2e/real/onboarding-profesional.spec.ts` | CP-WEB-ONB-102  | M3 Onboarding profesional › CP-WEB-ONB-102 mientras esta PENDING el nuevo pro ve su estado y no puede ver solicitudes                                                       | PASÓ                     | 10.1 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts` | CP-WEB-ONB-103  | M3 Onboarding profesional › CP-WEB-ONB-103 subir un documento sin consentimiento muestra el pedido de aceptacion; al aceptar se sube                                        | PASÓ                     | 8.4 s    | 0          |
| `e2e/real/onboarding-profesional.spec.ts` | CP-WEB-ONB-104  | M3 Onboarding profesional › CP-WEB-ONB-104 un cliente no ve al profesional PENDING ni en el listado ni por URL directa (404 amable)                                         | PASÓ                     | 9.9 s    | 0          |
| `e2e/real/onboarding-profesional.spec.ts` | CP-WEB-ONB-105  | M3 Onboarding profesional › CP-WEB-ONB-105 el admin rechaza un documento (con motivo obligatorio) y aprueba otro                                                            | PASÓ                     | 17.2 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts` | CP-WEB-ONB-106  | M3 Onboarding profesional › CP-WEB-ONB-106 el admin verifica al profesional y el pro ve su estado actualizado en /pro                                                       | PASÓ                     | 20.7 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts` | CP-WEB-ONB-107  | M3 Onboarding profesional › CP-WEB-ONB-107 ya aprobado, el cliente ve su perfil por URL directa y en el listado al quedar disponible                                        | PASÓ                     | 15.0 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts` | CP-WEB-ONB-108  | M3 Onboarding profesional › CP-WEB-ONB-108 portafolio: el admin lo revisa y el perfil publico muestra solo lo aprobado y visible                                            | PASÓ                     | 25.2 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts` | CP-WEB-ONB-109  | M3 Onboarding profesional › CP-WEB-ONB-109 el admin suspende y reactiva al pro con motivo; el historial lo registra y el pro opera de nuevo                                 | PASÓ                     | 28.4 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`           | CP-WEB-PAY-101  | M6 Pagos › CP-WEB-PAY-101 el cliente paga un servicio COMPLETED y lo ve en /mis-pagos; uno no completado da 409 claro                                                       | PASÓ                     | 8.0 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`           | CP-WEB-PAY-102  | M6 Pagos › CP-WEB-PAY-102 doble submit de "pagar" (doble click) crea un solo pago                                                                                           | PASÓ                     | 0.3 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`           | CP-WEB-PAY-103  | M6 Pagos › CP-WEB-PAY-103 metodos de pago por BFF: alta, default unico, baja y no se borra el ultimo                                                                        | PASÓ                     | 0.5 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`           | CP-WEB-PAY-104  | M6 Pagos › CP-WEB-PAY-104 un pago PENDING solo lo edita su pagador (PUT /payments/:id)                                                                                      | PASÓ                     | 0.2 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`           | CP-WEB-PAY-105  | M6 Pagos › CP-WEB-PAY-105 propina PERCENTAGE y FREE desde el detalle del pago (confirmacion simulada: no hay pasarela)                                                      | PASÓ                     | 15.1 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`           | CP-WEB-PAY-106  | M6 Pagos › CP-WEB-PAY-106 reembolso parcial y consecutivo desde /admin/payments/[id] (confirmacion simulada: no hay pasarela)                                               | PASÓ                     | 17.9 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`           | CP-WEB-PAY-107  | M6 Pagos › CP-WEB-PAY-107 disputa por BFF: abrir, segunda activa 409, retirar y volver a abrir (confirmacion simulada: no hay pasarela)                                     | PASÓ                     | 0.5 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`           | CP-WEB-PAY-108  | M6 Pagos › CP-WEB-PAY-108 IDOR: cliente_b no abre por URL el pago de cliente_a ni opera sobre el                                                                            | PASÓ                     | 3.8 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`           | CP-WEB-PAY-109  | M6 Pagos › CP-WEB-PAY-109 los montos se ven con formato PYG (miles con punto, sin decimales) en tablas y detalle                                                            | PASÓ                     | 19.3 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`           | CP-WEB-PAY-112  | M6 Defectos de backend abiertos › CP-WEB-PAY-112 DEF-BE-051: la comision de plataforma no puede superar el monto ni dejar neto negativo                                     | DEFECTO (fallo esperado) | 1.1 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`           | CP-WEB-PAY-110  | M6 Promos › CP-WEB-PAY-110 el admin crea, edita y desactiva una promo en /admin/promotions                                                                                  | PASÓ                     | 19.0 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`           | CP-WEB-PAY-111  | M6 Promos › CP-WEB-PAY-111 el cliente aplica una promo valida y una vencida ve el error (BFF: la Web no tiene cupon del lado cliente)                                       | PASÓ                     | 6.3 s    | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`   | CP-WEB-BUD-101  | M5 Presupuesto › CP-WEB-BUD-101 el pro arma un presupuesto multi-opcion y el cliente compara y elige                                                                        | PASÓ                     | 6.8 s    | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`   | CP-WEB-BUD-102  | M5 Presupuesto › CP-WEB-BUD-102 elegir de nuevo una oferta que ya no esta PENDING responde 409 claro                                                                        | PASÓ                     | 6.6 s    | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`   | CP-WEB-BUD-103  | M5 Presupuesto › CP-WEB-BUD-103 aislamiento: otro cliente no ve ni elige el presupuesto ajeno; el pro no elige                                                              | PASÓ                     | 6.4 s    | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`   | CP-WEB-CTR-101  | M5 Contrato › CP-WEB-CTR-101 el contrato nace pendiente del cliente y la firma es secuencial cliente -> pro                                                                 | PASÓ                     | 6.1 s    | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`   | CP-WEB-CTR-102  | M5 Contrato › CP-WEB-CTR-102 el PDF antes de firmar es 403; firmado se descarga (application/pdf, %PDF)                                                                     | PASÓ                     | 6.5 s    | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`   | CP-WEB-CTR-103  | M5 Contrato › CP-WEB-CTR-103 un tercero no ve, firma ni descarga el contrato ajeno                                                                                          | PASÓ                     | 6.2 s    | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`   | CP-WEB-CTR-104  | M5 Contrato › CP-WEB-CTR-104 admin ve el contrato en /admin/contracts y puede filtrar por estado                                                                            | PASÓ                     | 17.0 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`   | CP-WEB-CTR-105  | M5 Contrato › CP-WEB-CTR-105 un cliente comun no accede a /admin/contracts ni a la cola de admin                                                                            | PASÓ                     | 1.8 s    | 0          |

### Escaneo a11y (axe, reglas serious/critical) por página visitada

| Página                                                      | Violaciones (reglas) | Detalle (regla / impacto, nodos) |
| ----------------------------------------------------------- | -------------------- | -------------------------------- |
| `/`                                                         | 0                    | —                                |
| `/admin`                                                    | 0                    | —                                |
| `/admin/categories`                                         | 0                    | —                                |
| `/admin/contracts`                                          | 0                    | —                                |
| `/admin/legal/consent-audit`                                | 0                    | —                                |
| `/admin/legal/document-versions`                            | 0                    | —                                |
| `/admin/legal/retention-policies`                           | 0                    | —                                |
| `/admin/payments`                                           | 0                    | —                                |
| `/admin/payments/ddb7edc1-aad9-4653-9caa-061e840b3401`      | 0                    | —                                |
| `/admin/professional-documents`                             | 0                    | —                                |
| `/admin/professional-portfolio`                             | 0                    | —                                |
| `/admin/professionals/111504dd-9d51-4034-86be-281d2788d3af` | 0                    | —                                |
| `/admin/promotions`                                         | 0                    | —                                |
| `/admin/promotions/3c77b971-9d9d-40ac-aa78-a9f000912d7c`    | 0                    | —                                |
| `/login`                                                    | 0                    | —                                |
| `/mis-pagos`                                                | 0                    | —                                |
| `/mis-pagos/6a7c699a-06df-445c-a1ed-b3824a249cc5`           | 0                    | —                                |
| `/mis-pagos/de54142c-8461-4ed0-9a70-f44113ba7661`           | 0                    | —                                |
| `/mis-servicios`                                            | 0                    | —                                |
| `/perfil`                                                   | 0                    | —                                |
| `/postularme-como-profesional`                              | 0                    | —                                |
| `/pro/mis-documentos`                                       | 0                    | —                                |
| `/pro/perfil`                                               | 0                    | —                                |
| `/pro/portafolio`                                           | 0                    | —                                |
| `/pro/servicios`                                            | 0                    | —                                |
| `/pro/solicitudes`                                          | 0                    | —                                |
| `/profesionales`                                            | 0                    | —                                |
| `/profesionales/111504dd-9d51-4034-86be-281d2788d3af`       | 0                    | —                                |
| `/profesionales/50f4212b-d2b3-421f-a9dd-52a323b3d4f7`       | 0                    | —                                |
| `/register`                                                 | 0                    | —                                |
| `/solicitar`                                                | 0                    | —                                |

## 3. Defectos encontrados

| ID          | Sev.         | Caso que lo detectó  | Repro                                                                                                                                                                                                                                                                                                                                                                                                                 | Estado                                             |
| ----------- | ------------ | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| DEF-WEB-015 | media        | CP-WEB-PAY-110       | Admin crea una promoción con un código ya existente: el toast decía "No se pudo crear la promoción. Intentá de nuevo." y no el motivo del backend ("El código de promoción ya existe"); igual en editar y desactivar.                                                                                                                                                                                                 | Corregido (7013b27), unitarias CP-WEB-PAY-201..204 |
| DEF-WEB-016 | media        | CP-WEB-PAY-106       | Admin hace un reembolso parcial en `/admin/payments/[id]`: el botón "Reembolsar" desaparece (la Web solo lo ofrecía en PAID/COMPLETED) aunque el backend admite parciales sucesivos; además el monto propuesto era el total y no el saldo.                                                                                                                                                                            | Corregido (1b0a1ce), unitarias CP-WEB-PAY-205/206  |
| DEF-WEB-017 | media (a11y) | CP-WEB-CTR-104 (axe) | `/admin/contracts`: `scrollable-region-focusable` serious, el contenedor con `overflow-x-auto` de la tabla no era enfocable por teclado (celdas de solo texto).                                                                                                                                                                                                                                                       | Corregido (a4fa5c1), unitarias CP-WEB-A11Y-017     |
| DEF-BE-051  | alta         | CP-WEB-PAY-112       | `POST /payments` {amount 100000, CASH} sobre un servicio COMPLETED: `platformFee` 500.000, `totalAmount` 600.000, `professionalNetAmount` -400.000. El seed guarda `platform_commission_config.percentage = 5` y `FeeCalculatorService.calculatePlatformFee` multiplica `amount * percentage` sin dividir por 100 (comisión de 500 %). Propuesta: guardar la fracción (0.05) o dividir por 100, y alinear seed y DTO. | **Abierto** (`test.fail()`, backend no tocado)     |

Huecos de producto registrados (no son defectos de la Web, son pantallas que no existen y que se cubrieron por el BFF): builder y comparador de presupuesto; vista, firma y descarga de PDF del contrato para cliente y profesional; flujo de "pagar"; gestión de métodos de pago; disputas (cliente y cola de staff); cupón del lado cliente. Detalle en `casos/CP-BUD.md`, `CP-CTR.md` y `CP-PAY.md`.

DEF-BE-049 y DEF-BE-050 ya figuran como abiertos en el repo del backend (promos con campos descartados; `PUT /payments/:id` sin recalcular totales): no se duplican aquí.

## 4. Desvíos y observaciones

- Código bajo prueba: `df78fa2` (HEAD de los fixes y specs); los commits posteriores solo agregan documentación QA. El generador marca "árbol con cambios" porque en ese momento los casos CP- aún no estaban commiteados.
- Backend en `test/e2e-w3-presupuesto-contrato-pagos` (limpio, no modificado), servido con `pnpm e2e:serve` redirigido a `test/qa/informes/artefactos/backend-e2e-serve.log`.
- **Confirmación de pago simulada: no hay pasarela.** El backend no tiene pasarela (nada escribe `PaymentStatus.COMPLETED`): los casos de propina, reembolso, disputa e IDOR de pago usan `markPaymentCompleted` (`UPDATE payments` por `docker exec tekoapp-e2e-postgres psql`, credenciales leídas de `.env.e2e`, aborta si no es local). No se prueba el cobro real.
- 3 corridas consecutivas de la suite completa W1+W2+W3: 73/73, 73/73, 73/73 (11.4, 10.7 y 10.5 min), 0 flaky, 0 omitidos, 1 `test.fail()` esperado (CP-WEB-PAY-112, DEF-BE-051; el informe lo marca "DEFECTO (fallo esperado)").
- Primeras corridas de diagnóstico (sin contar para el 3/3): la primera detectó DEF-WEB-017 (axe en `/admin/contracts`); las tres siguientes mostraron una violación `color-contrast` intermitente en `/pro/mis-documentos` (CP-WEB-ONB-103): axe medía el color intermedio del hover de "Acepto y continuar" durante la transición CSS. No es un defecto del color (el estado final ya cumple AA, DEF-WEB-012): se estabilizó `scanA11y` esperando las transiciones finitas (`document.getAnimations`, df78fa2) y las 3 corridas finales dieron 0 violaciones.
- Escaneo axe: 77 páginas escaneadas por corrida, 0 violaciones serious/critical en las 3 corridas finales. Páginas nuevas de W3: `/admin/contracts` (+filtrado, sin acceso), `/mis-pagos`, `/mis-pagos/[id]` (+ajeno), `/admin/payments`, `/admin/payments/[id]`, `/admin/promotions`, `/admin/promotions/[id]` y la lista con promo desactivada.
- Logs (§7, revisados en las 3 corridas, copias en `artefactos/logs-run1..3`): 0 ERROR/FATAL, 0 5xx y 0 no manejados en backend, Next y los 5 contenedores. Los ~220 WARN del backend son 4xx de casos negativos esperados (401 de login inválido, 403/409/400 de los CP- de IDOR, firma fuera de orden, doble pago, segunda disputa) y 404 de `GET /professionals/me` que la Web consulta para cada usuario sin perfil profesional; los 3 WARN de Next son el rechazo del logout y los 401 esperados.
- Datos: el backend e2e acumula servicios, pagos y promos entre corridas; los specs usan títulos/códigos con sufijo único y `findRowAcrossPages`.
- Fake-backend: `pnpm test:e2e` 14/14 en verde.
- Ejecutado por el agente Sonnet 5.5 (Claude Code) en modo no interactivo.

## 5. Evidencia

- Reporte HTML de Playwright: `test/qa/informes/artefactos/playwright-report-real/index.html` (abrir con `pnpm exec playwright show-report test/qa/informes/artefactos/playwright-report-real`; ignorado por git).
- JSON crudo: `test/qa/informes/artefactos/e2e-real.json` (ignorado por git).
- Trazas/capturas de fallos: `test-results/` (ignorado por git).
- Logs de servicios: `test/qa/informes/artefactos/e2e-real/logs/` (ignorado por git; resumen en la sección 7).

## 6. Veredicto

**APROBADO.** 73/73 casos en 3 corridas consecutivas (incluido el defecto de backend abierto como `test.fail()`), 0 flaky, 0 violaciones axe serious/critical, logs limpios (§7) y DEF-WEB-015, 016 y 017 corregidos con prueba unitaria. Queda abierto DEF-BE-051 (backend, alta) y los huecos de producto listados en §3; ninguno bloquea el veredicto porque el defecto está cubierto por un caso `test.fail()` y los huecos son funcionalidad ausente, no regresiones.

## 7. Logs de servicios

| Servicio        | Líneas  | ERROR/FATAL | de ellos HTTP 4xx manejados | 5xx | No manejados | WARN | Archivo                                                         |
| --------------- | ------- | ----------- | --------------------------- | --- | ------------ | ---- | --------------------------------------------------------------- |
| backend         | 1517476 | 0 (FATAL 0) | 0                           | 0   | 0            | 222  | `test/qa/informes/artefactos/e2e-real/logs/backend.log`         |
| docker-mailhog  | 24185   | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-mailhog.log`  |
| docker-minio    | 0       | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-minio.log`    |
| docker-mongo    | 4219    | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-mongo.log`    |
| docker-postgres | 4       | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-postgres.log` |
| docker-redis    | 10      | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-redis.log`    |
| next            | 1903    | 0 (FATAL 0) | 0                           | 0   | 0            | 3    | `test/qa/informes/artefactos/e2e-real/logs/next.log`            |

### Explicación de señales

_Sin señales bloqueantes._
