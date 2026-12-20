# Informe de ejecución — e2e Playwright contra el backend real

| Campo          | Valor                                                                                                                                                                                                                                                                                        |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fecha y hora   | 2026-12-20 14:02                                                                                                                                                                                                                                                                             |
| Repo           | TekoApp-Frontend-Web                                                                                                                                                                                                                                                                         |
| Rama           | test/e2e-w4-ratings-tracking-cumplimiento                                                                                                                                                                                                                                                    |
| Commit         | adb0d0d                                                                                                                                                                                                                                                                                      |
| Entorno        | local: backend REAL de e2e (TekoApp-Backend `pnpm e2e:up/e2e:seed/e2e:serve`, http://localhost:3100) + build standalone de Next en localhost:3001 (`scripts/e2e-real/serve.mjs`), Chromium (Version 1.61.1), Node v22.16.0, win32. Claves RSA y secret leídos en el arranque, no commiteados |
| Comando exacto | `pnpm qa:e2e-real` → `pnpm exec playwright test -c playwright.real.config.ts --reporter=html,json`                                                                                                                                                                                           |
| Ejecutor       | Claude Code (agente)                                                                                                                                                                                                                                                                         |

## 1. Resumen

| Pasaron | Fallaron | Omitidos | Flaky | Total | Duración |
| ------- | -------- | -------- | ----- | ----- | -------- |
| 139     | 0        | 0        | 0     | 139   | 44.3 min |

### Corridas consecutivas sobre el commit final (adb0d0d)

| Corrida                | Pasaron | Fallaron | Total | Duración | Resultado                |
| ---------------------- | ------- | -------- | ----- | -------- | ------------------------ |
| A                      | 139     | 0        | 139   | 46.3 min | verde, 0 violaciones axe |
| B                      | 139     | 0        | 139   | 43.8 min | verde, 0 violaciones axe |
| C (la de este informe) | 139     | 0        | 139   | 44.3 min | verde, 0 violaciones axe |

Corridas previas (no cuentan para las 3; cada una reinició la cuenta):

| Intento | Commit / estado | Pasaron | Fallaron | Duración | Motivo del reinicio                                                                                                                                                                   |
| ------- | --------------- | ------- | -------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0       | ace25dc         | 138     | 1        | 41.8 min | CP-WEB-TRK-312 fallaba con 404: el profesional del seed recién sembrado no tenía coordenadas (el caso dependía del estado que dejaran otras corridas). Se corrigió el test (ad26a68). |
| 1       | ad26a68         | 139     | 0        | 42.0 min | verde, pero el escaneo axe dejó 2 violaciones serious (`/perfil` y `/admin`): DEF-WEB-025 y DEF-WEB-026, corregidas (e41a3c4, adb0d0d).                                               |
| 2       | ad26a68         | 139     | 0        | 45.7 min | idem (mismas 2 violaciones).                                                                                                                                                          |

Los fallos y violaciones se registran en la sección 3. `test.fail` abiertos: ninguno (CP-WEB-RAT-307 pasó a test normal y CP-WEB-AUTH-130 nació ya corregido, con el `test.fail` solo entre sus dos commits).

Cobertura: No aplica en e2e.

Exit code del runner: 0.

## 2. Resultados por spec y caso

| Spec                                           | CP-             | Caso                                                                                                                                                                           | Estado | Duración | Reintentos |
| ---------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ | -------- | ---------- |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-201  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-201 una transicion invalida (aceptar/iniciar/completar repetidos) responde 409                                       | PASÓ   | 1.1 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-202  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-202 dos aceptaciones concurrentes: solo una gana (409 la otra)                                                       | PASÓ   | 0.4 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-203  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-203 ofertas: doble postulacion 409, pro pendiente 403, solo el dueno las ve y responde                               | PASÓ   | 0.6 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-208  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-208 rechazar una oferta con motivo vacio responde 200 (motivo opcional, DEF-BE-027 descartado)                       | PASÓ   | 0.1 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-204  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-204 GET /services/:id solo para dueno, asignado o admin; el listado solo para admin o pro aprobado                   | PASÓ   | 0.5 s    | 0          |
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
| `e2e/real/imagenes-presigned.spec.ts`          | CP-WEB-IMG-101  | Imagenes y documentos por presigned › CP-WEB-IMG-101 el portafolio propio y el perfil publico cargan la imagen por presigned                                                   | PASÓ   | 32.6 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`          | CP-WEB-IMG-102  | Imagenes y documentos por presigned › CP-WEB-IMG-102 ante 403 del presigned las vistas de portafolio muestran placeholder, no imagen rota                                      | PASÓ   | 30.1 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`          | CP-WEB-IMG-102  | Imagenes y documentos por presigned › CP-WEB-IMG-102 ante 404 del presigned las vistas de portafolio muestran placeholder, no imagen rota                                      | PASÓ   | 29.7 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`          | CP-WEB-IMG-103  | Imagenes y documentos por presigned › CP-WEB-IMG-103 la revision del admin muestra placeholder o aviso ante 403/404 del presigned                                              | PASÓ   | 31.8 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`          | CP-WEB-IMG-104  | Imagenes y documentos por presigned › CP-WEB-IMG-104 avatar: se sube, carga por presigned y ante imagen caida muestra las iniciales                                            | PASÓ   | 15.0 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-101 | M1 Auth › CP-WEB-AUTH-101 login OK de admin aterriza en /admin y la home del modo cliente sigue accesible                                                                      | PASÓ   | 22.3 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-102 | M1 Auth › CP-WEB-AUTH-102 login OK de cliente llega a la home del modo cliente                                                                                                 | PASÓ   | 8.1 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-103 | M1 Auth › CP-WEB-AUTH-103 login OK de profesional aterriza en /pro                                                                                                             | PASÓ   | 16.6 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-126 | M1 Auth › CP-WEB-AUTH-126 el from (returnTo) tiene prioridad sobre el aterrizaje por rol                                                                                       | PASÓ   | 2.2 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-127 | M1 Auth › CP-WEB-AUTH-127 compliance aterriza en su primera seccion permitida (Legal)                                                                                          | PASÓ   | 8.6 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-104 | M1 Auth › CP-WEB-AUTH-104 email inexistente muestra error generico y sigue en /login (regresion bug login:false)                                                               | PASÓ   | 1.6 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-105 | M1 Auth › CP-WEB-AUTH-105 password incorrecta muestra el mismo error y sigue en /login                                                                                         | PASÓ   | 1.7 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-106 | M1 Auth › CP-WEB-AUTH-106 registro de un usuario nuevo con email unico                                                                                                         | PASÓ   | 2.1 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-107 | M1 Auth › CP-WEB-AUTH-107 logout limpia las cookies, revoca el refresh en el backend y /admin vuelve a /login                                                                  | PASÓ   | 10.4 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-108 | M1 Auth › CP-WEB-AUTH-108 cliente_a en /admin ve la pantalla de sin acceso (no crash)                                                                                          | PASÓ   | 10.0 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-109 | M1 Auth › CP-WEB-AUTH-109 compliance ve las paginas legales                                                                                                                    | PASÓ   | 32.0 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-129 | M1 Auth › CP-WEB-AUTH-129 compliance ve solo Legal en el sidebar y /admin lo redirige a su primera seccion                                                                     | PASÓ   | 12.4 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-A11Y-010 | M1 Auth › CP-WEB-A11Y-010 /admin/legal/consent-audit sin violaciones axe serious/critical en claro y oscuro                                                                    | PASÓ   | 24.4 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-110 | M1 Auth › CP-WEB-AUTH-110 compliance no accede a las paginas de admin ajenas                                                                                                   | PASÓ   | 16.0 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-111 | M1 Auth › CP-WEB-AUTH-111 la sesion sobrevive a un reload y el JWT no es visible desde JS                                                                                      | PASÓ   | 8.6 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-130 | M1 Auth › CP-WEB-AUTH-130 cuatro logins fallidos muestran el bloqueo temporal con el tiempo de espera                                                                          | PASÓ   | 3.6 s    | 0          |
| `e2e/real/m2-catalogos.spec.ts`                | CP-WEB-CAT-101  | M2 Categorias: admin -> vista cliente › CP-WEB-CAT-101 admin crea, edita, oculta y borra una categoria y el cliente lo ve reflejado                                            | PASÓ   | 41.4 s   | 0          |
| `e2e/real/m2-catalogos.spec.ts`                | CP-WEB-CAT-102  | M2 Categorias: admin -> vista cliente › CP-WEB-CAT-102 un 400 del backend (nombre > 100 caracteres) se muestra como error del campo Nombre                                     | PASÓ   | 12.4 s   | 0          |
| `e2e/real/m2-catalogos.spec.ts`                | CP-WEB-CAT-103  | M2 Tabla admin de categorias con muchos registros › CP-WEB-CAT-103 la tabla admin de categorias pagina (no renderiza todo de una vez)                                          | PASÓ   | 18.8 s   | 0          |
| `e2e/real/m2-catalogos.spec.ts`                | CP-WEB-A11Y-009 | M2 Tabla admin de categorias con muchos registros › CP-WEB-A11Y-009 /admin/categories sin violaciones axe serious/critical en claro y oscuro                                   | PASÓ   | 24.9 s   | 0          |
| `e2e/real/marketplace.spec.ts`                 | CP-WEB-MKT-101  | M4 Marketplace › CP-WEB-MKT-101 solicitar -> aceptar -> iniciar -> completar, visto por ambos roles                                                                            | PASÓ   | 1.3 min  | 0          |
| `e2e/real/marketplace.spec.ts`                 | CP-WEB-MKT-102  | M4 Marketplace › CP-WEB-MKT-102 el cliente cancela un servicio pendiente y el profesional ya no lo ve                                                                          | PASÓ   | 38.8 s   | 0          |
| `e2e/real/marketplace.spec.ts`                 | CP-WEB-MKT-103  | M4 Marketplace › CP-WEB-MKT-103 conflicto: completar dos veces desde dos pestanas muestra el 409 explicado, sin crash                                                          | PASÓ   | 57.3 s   | 0          |
| `e2e/real/marketplace.spec.ts`                 | CP-WEB-MKT-104  | M4 Marketplace › CP-WEB-MKT-104 IDOR por UI: otro cliente no ve ni accede al servicio ajeno                                                                                    | PASÓ   | 34.9 s   | 0          |
| `e2e/real/marketplace.spec.ts`                 | CP-WEB-MKT-105  | M4 Marketplace › CP-WEB-MKT-105 pro_pendiente no puede ver ni aceptar solicitudes: mensaje claro                                                                               | PASÓ   | 52.2 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-101  | M3 Onboarding profesional › CP-WEB-ONB-101 un usuario nuevo se registra y se postula como profesional                                                                          | PASÓ   | 10.9 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-102  | M3 Onboarding profesional › CP-WEB-ONB-102 mientras esta PENDING el nuevo pro ve su estado y no puede ver solicitudes                                                          | PASÓ   | 16.8 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-103  | M3 Onboarding profesional › CP-WEB-ONB-103 subir un documento sin consentimiento muestra el pedido de aceptacion; al aceptar se sube                                           | PASÓ   | 15.3 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-104  | M3 Onboarding profesional › CP-WEB-ONB-104 un cliente no ve al profesional PENDING ni en el listado ni por URL directa (404 amable)                                            | PASÓ   | 21.3 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-105  | M3 Onboarding profesional › CP-WEB-ONB-105 el admin rechaza un documento (con motivo obligatorio) y aprueba otro                                                               | PASÓ   | 31.9 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-106  | M3 Onboarding profesional › CP-WEB-ONB-106 el admin verifica al profesional y el pro ve su estado actualizado en /pro                                                          | PASÓ   | 42.0 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-107  | M3 Onboarding profesional › CP-WEB-ONB-107 ya aprobado, el cliente ve su perfil por URL directa y en el listado al quedar disponible                                           | PASÓ   | 29.3 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-108  | M3 Onboarding profesional › CP-WEB-ONB-108 portafolio: el admin lo revisa y el perfil publico muestra solo lo aprobado y visible                                               | PASÓ   | 47.1 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-109  | M3 Onboarding profesional › CP-WEB-ONB-109 el admin suspende y reactiva al pro con motivo; el historial lo registra y el pro opera de nuevo                                    | PASÓ   | 58.9 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-101  | M6 Pagos › CP-WEB-PAY-101 el cliente paga un servicio COMPLETED y lo ve en /mis-pagos; uno no completado da 409 claro                                                          | PASÓ   | 21.6 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-102  | M6 Pagos › CP-WEB-PAY-102 doble submit de "pagar" (doble click) crea un solo pago                                                                                              | PASÓ   | 0.5 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-103  | M6 Pagos › CP-WEB-PAY-103 metodos de pago por BFF: alta, default unico, baja y no se borra el ultimo                                                                           | PASÓ   | 0.5 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-104  | M6 Pagos › CP-WEB-PAY-104 un pago PENDING solo lo edita su pagador (PUT /payments/:id)                                                                                         | PASÓ   | 0.2 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-105  | M6 Pagos › CP-WEB-PAY-105 propina PERCENTAGE y FREE desde el detalle del pago (confirmacion simulada: no hay pasarela)                                                         | PASÓ   | 26.7 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-106  | M6 Pagos › CP-WEB-PAY-106 reembolso parcial y consecutivo desde /admin/payments/[id] (confirmacion simulada: no hay pasarela)                                                  | PASÓ   | 30.6 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-107  | M6 Pagos › CP-WEB-PAY-107 disputa por BFF: abrir, segunda activa 409, retirar y volver a abrir (confirmacion simulada: no hay pasarela)                                        | PASÓ   | 0.4 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-108  | M6 Pagos › CP-WEB-PAY-108 IDOR: cliente_b no abre por URL el pago de cliente_a ni opera sobre el                                                                               | PASÓ   | 12.0 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-109  | M6 Pagos › CP-WEB-PAY-109 los montos se ven con formato PYG (miles con punto, sin decimales) en tablas y detalle                                                               | PASÓ   | 41.0 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-112  | M6 Comision de plataforma › CP-WEB-PAY-112 la comision de plataforma no puede superar el monto ni dejar neto negativo                                                          | PASÓ   | 0.5 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-110  | M6 Promos › CP-WEB-PAY-110 el admin crea, edita y desactiva una promo en /admin/promotions                                                                                     | PASÓ   | 31.6 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-111  | M6 Promos › CP-WEB-PAY-111 el cliente aplica una promo valida y una vencida ve el error (BFF: la Web no tiene cupon del lado cliente)                                          | PASÓ   | 17.6 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-BUD-101  | M5 Presupuesto › CP-WEB-BUD-101 el pro arma un presupuesto multi-opcion y el cliente compara y elige                                                                           | PASÓ   | 14.9 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-BUD-102  | M5 Presupuesto › CP-WEB-BUD-102 elegir de nuevo una oferta que ya no esta PENDING responde 409 claro                                                                           | PASÓ   | 15.0 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-BUD-103  | M5 Presupuesto › CP-WEB-BUD-103 aislamiento: otro cliente no ve ni elige el presupuesto ajeno; el pro no elige                                                                 | PASÓ   | 14.3 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-CTR-101  | M5 Contrato › CP-WEB-CTR-101 el contrato nace pendiente del cliente y la firma es secuencial cliente -> pro                                                                    | PASÓ   | 14.5 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-CTR-102  | M5 Contrato › CP-WEB-CTR-102 el PDF antes de firmar es 403; firmado se descarga (application/pdf, %PDF)                                                                        | PASÓ   | 15.3 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-CTR-103  | M5 Contrato › CP-WEB-CTR-103 un tercero no ve, firma ni descarga el contrato ajeno                                                                                             | PASÓ   | 15.2 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-CTR-104  | M5 Contrato › CP-WEB-CTR-104 admin ve el contrato en /admin/contracts y puede filtrar por estado                                                                               | PASÓ   | 36.6 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-CTR-105  | M5 Contrato › CP-WEB-CTR-105 un cliente comun no accede a /admin/contracts ni a la cola de admin                                                                               | PASÓ   | 10.3 s   | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts`   | CP-WEB-BUD-201  | W3b-1 Builder de presupuesto › CP-WEB-BUD-201 el pro crea la oferta y arma un presupuesto de 2 opciones con catalogo; el cliente ve los totales                                | PASÓ   | 29.9 s   | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts`   | CP-WEB-BUD-202  | W3b-1 Builder de presupuesto › CP-WEB-BUD-202 ofertar dos veces sobre el mismo servicio muestra un mensaje claro; el limite de opciones deshabilita el boton                   | PASÓ   | 22.3 s   | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts`   | CP-WEB-BUD-203  | W3b-1 Builder de presupuesto › CP-WEB-BUD-203 otro cliente no ve el builder ajeno: el PUT de un tercero se rechaza                                                             | PASÓ   | 0.1 s    | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts`   | CP-WEB-BUD-204  | W3b-1 Defectos de backend corregidos › CP-WEB-BUD-204 DEF-BE-053: el profesional puede listar su propia oferta de un servicio                                                  | PASÓ   | 0.1 s    | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`            | CP-WEB-BUD-211  | W3b-2 Comparador de presupuestos › CP-WEB-BUD-211 el cliente compara las opciones lado a lado y elige Premium                                                                  | PASÓ   | 25.0 s   | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`            | CP-WEB-BUD-212  | W3b-2 Comparador de presupuestos › CP-WEB-BUD-212 si otra pestana ya eligio, la UI muestra el motivo del 409 y se refresca                                                     | PASÓ   | 16.7 s   | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`            | CP-WEB-BUD-213  | W3b-2 Comparador de presupuestos › CP-WEB-BUD-213 estados vacio y error: servicio sin ofertas y servicio ajeno                                                                 | PASÓ   | 33.7 s   | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`            | CP-WEB-BUD-214  | W3b-2 Defectos de backend corregidos › CP-WEB-BUD-214 DEF-BE-054: la oferta incluye el nombre del profesional para que el cliente sepa quien oferta                            | PASÓ   | 0.1 s    | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`              | CP-WEB-CTR-211  | W3b-3 Contrato › CP-WEB-CTR-211 cliente firma primero, el profesional despues, y ambos descargan el PDF                                                                        | PASÓ   | 58.2 s   | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`              | CP-WEB-CTR-212  | W3b-3 Contrato › CP-WEB-CTR-212 el profesional fuera de turno no ve el formulario; un tercero no accede al contrato                                                            | PASÓ   | 32.7 s   | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`              | CP-WEB-CTR-213  | W3b-3 Contrato › CP-WEB-CTR-213 un usuario sin contratos ve el estado vacio                                                                                                    | PASÓ   | 9.2 s    | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`              | CP-WEB-CTR-214  | W3b-3 Defectos de backend corregidos › CP-WEB-CTR-214 DEF-BE-056: el resumen de contratos incluye el servicio al que pertenece                                                 | PASÓ   | 0.5 s    | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-101   | W3b-4 Checkout embebido › CP-WEB-GW-101 el cliente paga con el iframe: Aprobar -> Procesando -> confirmado por polling                                                         | PASÓ   | 41.5 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-102   | W3b-4 Checkout embebido › CP-WEB-GW-102 Rechazar emite payment.failed: la UI informa el rechazo y permite intentar de nuevo                                                    | PASÓ   | 21.1 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-103   | W3b-4 Checkout embebido › CP-WEB-GW-103 un servicio no completado queda bloqueado con un mensaje claro; forzar el POST da 409                                                  | PASÓ   | 24.7 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-104   | W3b-4 Checkout embebido › CP-WEB-GW-104 un pago PENDING se retoma sin duplicar y cada checkout-session es nueva                                                                | PASÓ   | 22.0 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-105   | W3b-4 Checkout embebido › CP-WEB-GW-105 un postMessage de otro origen se ignora: el pago no se da por confirmado                                                               | PASÓ   | 15.6 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-106   | W3b-4 Checkout embebido › CP-WEB-GW-106 otro cliente no puede abrir el pago de un servicio ajeno                                                                               | PASÓ   | 17.2 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-107   | W3b-4 Defectos de backend corregidos › CP-WEB-GW-107 DEF-BE-055: tras un pago rechazado el cliente puede reintentar el pago del servicio                                       | PASÓ   | 0.4 s    | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`          | CP-WEB-PAY-211  | W3b-5 Metodos de pago › CP-WEB-PAY-211 alta, predeterminado unico, baja y proteccion del ultimo metodo por la UI                                                               | PASÓ   | 28.6 s   | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`          | CP-WEB-PAY-212  | W3b-5 Metodos de pago › CP-WEB-PAY-212 el efectivo se guarda sin datos de tarjeta                                                                                              | PASÓ   | 9.2 s    | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`          | CP-WEB-PAY-213  | W3b-5 Metodos de pago › CP-WEB-PAY-213 estado de error: si la lista falla se muestra el error con reintento                                                                    | PASÓ   | 10.4 s   | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`          | CP-WEB-PAY-214  | W3b-5 Defectos de backend corregidos › CP-WEB-PAY-214 DEF-BE-057: el backend rechaza detalles de tarjeta invalidos al crear un metodo                                          | PASÓ   | 2.0 s    | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-221  | W3b-6 Cupon › CP-WEB-PAY-221 el cliente valida, aplica un cupon y paga con el descuento                                                                                        | PASÓ   | 26.0 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-222  | W3b-6 Cupon › CP-WEB-PAY-222 un cupon vencido o inexistente muestra el motivo y no se puede aplicar                                                                            | PASÓ   | 18.9 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-223  | W3b-6 Cupon › CP-WEB-PAY-223 las reglas por categoria, por servicio y por monto minimo usan el serviceId                                                                       | PASÓ   | 17.6 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-224  | W3b-6 Cupon › CP-WEB-PAY-224 con un pago PENDING previo no se ofrece cupon: el monto del pago es inmutable                                                                     | PASÓ   | 22.6 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-225  | W3b-6 Cupon › CP-WEB-PAY-225 un cliente comun no puede crear ni editar cupones (solo usarlos)                                                                                  | PASÓ   | 0.0 s    | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-226  | W3b-6 Defectos de backend corregidos › CP-WEB-PAY-226 DEF-BE-058: el backend rechaza un pago por menos del monto acordado del servicio                                         | PASÓ   | 0.3 s    | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-231  | W3b-7 Disputas › CP-WEB-PAY-231 el cliente abre una disputa, la sigue y la retira; despues puede abrir otra                                                                    | PASÓ   | 27.8 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-232  | W3b-7 Disputas › CP-WEB-PAY-232 staff toma y resuelve con reembolso parcial; el cliente ve el seguimiento y staff confirma el reembolso manual con nota                        | PASÓ   | 1.1 min  | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-233  | W3b-7 Disputas › CP-WEB-PAY-233 aislamiento: otro cliente no abre disputas ajenas ni entra a la cola de staff                                                                  | PASÓ   | 11.3 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-234  | W3b-7 Disputas › CP-WEB-PAY-234 un reembolso parcial desde el detalle admin queda como manual y se informa                                                                     | PASÓ   | 18.4 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-235  | W3b-7 Disputas › CP-WEB-PAY-235 estados vacio y error de la cola de disputas y de reembolsos manuales                                                                          | PASÓ   | 24.9 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-236  | W3b-7 Defectos de backend corregidos › CP-WEB-PAY-236 DEF-BE-060: el swagger documenta el schema de la respuesta de reembolsos manuales pendientes                             | PASÓ   | 0.0 s    | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`        | CP-WEB-PAY-241  | W3b-8 Propina y recibo › CP-WEB-PAY-241 propina PERCENTAGE desde el hub del servicio, con el monto calculado                                                                   | PASÓ   | 22.1 s   | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`        | CP-WEB-PAY-242  | W3b-8 Propina y recibo › CP-WEB-PAY-242 propina FREE y recibo imprimible con el desglose en PYG                                                                                | PASÓ   | 24.6 s   | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`        | CP-WEB-PAY-243  | W3b-8 Propina y recibo › CP-WEB-PAY-243 un pago pendiente no tiene recibo ni propina; otro cliente no ve el recibo ajeno                                                       | PASÓ   | 33.7 s   | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`        | CP-WEB-PAY-244  | W3b-8 Propina y recibo › CP-WEB-PAY-244 la propina que llega por el hub tambien aparece en el detalle del pago                                                                 | PASÓ   | 13.7 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-301  | W4-1 Calificaciones › CP-WEB-RAT-301 el cliente califica desde la UI, el profesional ve la resena con el nombre y la duplicada da 409 con mensaje                              | PASÓ   | 45.2 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-302  | W4-1 Calificaciones › CP-WEB-RAT-302 calificacion anonima: la UI la envia anonima y no expone la identidad en pantalla ni en las respuestas que consume                        | PASÓ   | 31.8 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-303  | W4-1 Calificaciones › CP-WEB-RAT-303 editar: solo el autor edita (403 al resto), PATCH con comment da 200 y la edicion se ve al profesional                                    | PASÓ   | 12.8 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-304  | W4-1 Calificaciones › CP-WEB-RAT-304 IDOR y reglas: ajeno no edita/borra; quien no participo no califica; una borrada por su autor deja de verse; /admin/ratings exige permiso | PASÓ   | 28.8 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-305  | W4-1 Calificaciones › CP-WEB-RAT-305 matriz de errores del dialogo de calificar: 401, 403, 404, 409, 422 y 500 se informan sin romper la pantalla                              | PASÓ   | 52.2 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-306  | W4-1 Calificaciones › CP-WEB-RAT-306 el profesional califica al cliente: anonima no expone autoria y la duplicada da 409                                                       | PASÓ   | 0.6 s    | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-307  | W4-1 Calificaciones › CP-WEB-RAT-307 DEF-BE-081: las reseñas no anónimas no exponen el email ni el teléfono del autor                                                          | PASÓ   | 0.3 s    | 0          |
| `e2e/real/w4-2-propinas-disputas-idor.spec.ts` | CP-WEB-PAY-251  | W4-2 Propinas y disputas › CP-WEB-PAY-251 propina: validaciones, segunda en 400 y otro usuario no la crea ni la ve                                                             | PASÓ   | 17.4 s   | 0          |
| `e2e/real/w4-2-propinas-disputas-idor.spec.ts` | CP-WEB-PAY-252  | W4-2 Propinas y disputas › CP-WEB-PAY-252 disputas: IDOR, una sola activa y retirar solo OPEN                                                                                  | PASÓ   | 0.9 s    | 0          |
| `e2e/real/w4-2-propinas-disputas-idor.spec.ts` | CP-WEB-PAY-253  | W4-2 Propinas y disputas › CP-WEB-PAY-253 staff transiciona y cierra una disputa sin reembolso; no se reabre ni se retira despues                                              | PASÓ   | 24.0 s   | 0          |
| `e2e/real/w4-2-propinas-disputas-idor.spec.ts` | CP-WEB-PAY-254  | W4-2 Propinas y disputas › CP-WEB-PAY-254 matriz de errores de la cola de disputas: 401, 403, 404, 409, 422 y 500 no rompen la pantalla                                        | PASÓ   | 41.3 s   | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-311  | W4-3 Seguimiento › CP-WEB-TRK-311 el WebSocket rechaza sin JWT, con JWT invalido y con un token que no es de acceso                                                            | PASÓ   | 1.4 s    | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-312  | W4-3 Seguimiento › CP-WEB-TRK-312 locations por REST: anonimo 401; otro usuario 403; cliente con servicio activo y admin 200; el modulo tracking no existe                     | PASÓ   | 0.2 s    | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-313  | W4-3 Seguimiento › CP-WEB-TRK-313 canales WS: la aproximada es global, la exacta solo en la sala autorizada y se corta al completarse el servicio                              | PASÓ   | 3.8 s    | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-314  | W4-3 Seguimiento › CP-WEB-TRK-314 UI cliente: la tarjeta de seguimiento sigue al profesional en vivo y se cierra al completarse el servicio                                    | PASÓ   | 20.9 s   | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-315  | W4-3 Seguimiento › CP-WEB-TRK-315 UI: otro cliente no ve el seguimiento ajeno; sin ticket el estado es "No disponible"; staff sigue a un profesional                           | PASÓ   | 1.0 min  | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-316  | W4-3 Seguimiento › CP-WEB-TRK-316 cliente sin servicio con ese profesional: la suscripcion exacta se deniega                                                                   | PASÓ   | 2.0 s    | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-321  | W4-4 Cumplimiento › CP-WEB-CMP-321 la foto de la bitacora y la subida de portafolio exigen el consentimiento de imagen; sin foto no                                            | PASÓ   | 33.5 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-322  | W4-4 Cumplimiento › CP-WEB-CMP-322 consentimientos: pendientes por tipo, aceptar es idempotente y revocar el de otro usuario da 404                                            | PASÓ   | 0.6 s    | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-323  | W4-4 Cumplimiento › CP-WEB-CMP-323 disclosure de IA: el dueño la declara, staff la ve en /admin/ai-disclosures y los demas no la retiran                                       | PASÓ   | 27.8 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-324  | W4-4 Cumplimiento › CP-WEB-CMP-324 baja de cuenta por la UI: pedir, la sesion sigue valida, cancelar y volver a confirmar                                                      | PASÓ   | 6.0 s    | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-325  | W4-4 Cumplimiento › CP-WEB-CMP-325 baja de cuenta: una cuenta sin verificar no puede pedirla y un servicio activo la bloquea, con mensaje claro                                | PASÓ   | 8.8 s    | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-326  | W4-4 Cumplimiento › CP-WEB-CMP-326 analytics y roles exigen permiso: anonimo 401, sin permiso 403 y el admin del seed sigue viendo el dashboard                                | PASÓ   | 45.7 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-327  | W4-4 Cumplimiento › CP-WEB-CMP-327 el dashboard muestra la pantalla de sin acceso (no el error generico) ante 403                                                              | PASÓ   | 16.7 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-328  | W4-4 Cumplimiento › CP-WEB-CMP-328 matriz de errores del dashboard: 404, 409, 422 y 500 muestran el error de carga; 401 lleva al login                                         | PASÓ   | 45.5 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-SEC-331  | W4-4 Cumplimiento › CP-WEB-SEC-331 la Web responde con los headers de seguridad y la CSP en Report-Only                                                                        | PASÓ   | 9.1 s    | 0          |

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
| `/admin/payments/c5775eba-8aaa-4692-b21d-65ec643d610f`              | 0                    | —                                |
| `/admin/payments/manual-refunds`                                    | 0                    | —                                |
| `/admin/professional-documents`                                     | 0                    | —                                |
| `/admin/professional-portfolio`                                     | 0                    | —                                |
| `/admin/professionals/a2b57c23-7b19-4443-99a1-8a9b242d0a00`         | 0                    | —                                |
| `/admin/promotions`                                                 | 0                    | —                                |
| `/admin/promotions/425275cf-a3f6-4fa0-9a6a-ded4c887374e`            | 0                    | —                                |
| `/admin/ratings`                                                    | 0                    | —                                |
| `/admin/services/eef39352-5b1e-473c-83f1-b9b149a8a6bc`              | 0                    | —                                |
| `/login`                                                            | 0                    | —                                |
| `/mis-contratos`                                                    | 0                    | —                                |
| `/mis-contratos/72ce406e-e0d4-431e-9a9b-e5c8b764972a`               | 0                    | —                                |
| `/mis-contratos/8366359d-8bac-4d75-a3be-3bc3ad903d25`               | 0                    | —                                |
| `/mis-pagos`                                                        | 0                    | —                                |
| `/mis-pagos/03df32be-ce99-47be-9c82-7f555a66806c`                   | 0                    | —                                |
| `/mis-pagos/0660f9ca-91d5-416f-a65e-e79412fc4538/recibo`            | 0                    | —                                |
| `/mis-pagos/334e547c-b3d1-4848-9c9a-48bd73ba50bd`                   | 0                    | —                                |
| `/mis-pagos/5e42bf39-6538-428b-855d-13b208cfca5a/recibo`            | 0                    | —                                |
| `/mis-pagos/d15c077b-cb78-48d5-9ff3-14f2b619849a`                   | 0                    | —                                |
| `/mis-pagos/dc93a265-795c-4f88-9e2e-ca7bb0f4b9c1`                   | 0                    | —                                |
| `/mis-pagos/metodos`                                                | 0                    | —                                |
| `/mis-servicios`                                                    | 0                    | —                                |
| `/mis-servicios/0019566c-3b5e-4534-afd0-6a981e73f5d0`               | 0                    | —                                |
| `/mis-servicios/0019566c-3b5e-4534-afd0-6a981e73f5d0/pagar`         | 0                    | —                                |
| `/mis-servicios/0b6481cb-f87f-4168-a193-34c7271cd7b2/pagar`         | 0                    | —                                |
| `/mis-servicios/189dadb9-7b0b-45fb-8031-c46068f4c098`               | 0                    | —                                |
| `/mis-servicios/27e4a1bb-0f8a-4b61-8822-a31cdd93229f/pagar`         | 0                    | —                                |
| `/mis-servicios/594840bd-c320-4847-985d-13c689d36677/pagar`         | 0                    | —                                |
| `/mis-servicios/621d997b-162d-4895-b86b-99d83b2c951a/pagar`         | 0                    | —                                |
| `/mis-servicios/8b265e08-d3b9-48d9-bcc5-a3b2482f76e0`               | 0                    | —                                |
| `/mis-servicios/be620ea9-e842-4fc2-99cd-b757da812d5b/pagar`         | 0                    | —                                |
| `/mis-servicios/c1101275-5beb-4c7e-9105-979faa58f39e`               | 0                    | —                                |
| `/mis-servicios/ce978f83-27b8-435b-8e48-87d51516dc63`               | 0                    | —                                |
| `/mis-servicios/dc1e27e6-d772-4d1a-bc78-4e1a9a19ad0b`               | 0                    | —                                |
| `/mis-servicios/dd057a6b-b7dc-4a79-95f9-bf82e2ad90a7/pagar`         | 0                    | —                                |
| `/mis-servicios/e3f0c18a-068a-4eb0-8ad8-ac93d3431338`               | 0                    | —                                |
| `/mis-servicios/fc45d10b-cc9a-4440-9220-84e3a1bcd29f`               | 0                    | —                                |
| `/mis-servicios/fc45d10b-cc9a-4440-9220-84e3a1bcd29f/pagar`         | 0                    | —                                |
| `/perfil`                                                           | 0                    | —                                |
| `/postularme-como-profesional`                                      | 0                    | —                                |
| `/pro/calificaciones`                                               | 0                    | —                                |
| `/pro/contratos`                                                    | 0                    | —                                |
| `/pro/contratos/72ce406e-e0d4-431e-9a9b-e5c8b764972a`               | 0                    | —                                |
| `/pro/contratos/8366359d-8bac-4d75-a3be-3bc3ad903d25`               | 0                    | —                                |
| `/pro/mis-documentos`                                               | 0                    | —                                |
| `/pro/perfil`                                                       | 0                    | —                                |
| `/pro/portafolio`                                                   | 0                    | —                                |
| `/pro/servicios`                                                    | 0                    | —                                |
| `/pro/solicitudes`                                                  | 0                    | —                                |
| `/pro/solicitudes/187f2ea8-c2bd-43e6-ab17-e89f5eae0322/presupuesto` | 0                    | —                                |
| `/pro/solicitudes/2bfa2e13-f8fe-4805-bd21-791c4376f8b0/presupuesto` | 0                    | —                                |
| `/profesionales`                                                    | 0                    | —                                |
| `/profesionales/7387ca63-fa70-473b-842e-c23538c1072a`               | 0                    | —                                |
| `/profesionales/a2b57c23-7b19-4443-99a1-8a9b242d0a00`               | 0                    | —                                |
| `/register`                                                         | 0                    | —                                |
| `/solicitar`                                                        | 0                    | —                                |

## 3. Defectos encontrados

| ID          | Severidad       | Caso que lo detectó   | Descripción                                                                                                                                                                                                                                                                             | Estado               |
| ----------- | --------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| DEF-WEB-021 | —               | CP-WEB-CMP-327        | **Retirado (falso positivo).** Se creyó que el dashboard mostraba el error genérico ante un 403; el `QueryProvider` ya propaga el 403 al boundary de sin acceso. El caso fija ese comportamiento.                                                                                       | Retirado (53996ab)   |
| DEF-WEB-022 | media           | CP-WEB-RAT-302        | Los diálogos de calificar enviaban `isAnonymous: false` fijo; faltaba la casilla de calificación anónima (cliente y profesional).                                                                                                                                                       | Corregido            |
| DEF-WEB-023 | media           | CP-WEB-AUTH-130       | Con el bloqueo temporal del login (429 `ACCOUNT_TEMPORARILY_LOCKED`) la pantalla mostraba solo el mensaje crudo del backend, sin decir cuánto esperar. Ahora muestra los minutos (o segundos) de `retryAfter`. Primero `test.fail` (69b0cf0), luego el fix con test unitario (5a84532). | Corregido            |
| DEF-WEB-024 | media           | CP-WEB-AUTH-130 (axe) | `color-contrast` serious en el aviso destructivo del login en tema oscuro (descripción con `text-destructive/90`). Ahora usa `text-destructive-text`.                                                                                                                                   | Corregido (2405c9f)  |
| DEF-WEB-025 | media           | CP-WEB-CMP-324 (axe)  | `color-contrast` serious en el aviso de advertencia de la baja de cuenta pendiente (`/perfil`): descripción con `text-warning/90` (igual para `info`).                                                                                                                                  | Corregido (e41a3c4)  |
| DEF-WEB-026 | media           | CP-WEB-CMP-328 (axe)  | `color-contrast` serious en `/admin`: el hover turquesa (`hover:bg-accent`) de las filas del resumen con el texto `muted` de la fecha. Ahora `hover:bg-muted`.                                                                                                                          | Corregido (adb0d0d)  |
| DEF-BE-081  | media (backend) | CP-WEB-RAT-307        | `GET /professionals/:id/reviews` exponía email, teléfono e id del autor; antes DEF-BE-W4-01. El Backend ahora devuelve solo `{firstName, lastName}`. El caso pasó de `test.fail` a test normal.                                                                                         | Corregido en Backend |
| DEF-BE-070  | alta (backend)  | CP-WEB-AUTH-130       | El login bloqueaba de forma permanente; ahora 429 desde el 4.º fallo, 5 min con backoff, con `retryAfter`. Verificado por el e2e con un usuario descartable.                                                                                                                            | Corregido en Backend |

**Hallazgos de backend y observaciones (no son defectos de la Web):**

| ID            | Tipo                | Descripción                                                                                                                                                                                                    |
| ------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| OBS-BE-W4-01  | baja                | `PATCH /ratings/:id` devuelve `userName` y `professionalName` en `null`, a diferencia de `GET /ratings/:id`. Inconsistencia de forma, no expone datos. Abierta.                                                |
| OBS-BE-W4-02  | decisión de negocio | `DELETE /ratings/:id` solo lo permite al autor dentro de la ventana de edición; el admin recibe 403 aunque `/admin/ratings` ofrezca "Eliminar". No existe moderación de calificaciones por staff. Decide José. |
| OBS-BE-W4-03  | decisión legal      | El backend no exige `USER_CONTENT_LIABILITY` a un profesional nuevo (los pendientes son IMAGE_USAGE_CONSENT y DATA_PROCESSING_CONSENT, entre otros). Decide José con asesoría legal.                           |
| OBS-BE-W4-04  | baja                | `subscribeToProfessional` (WS) toma el id NUMÉRICO del profesional; el resto de la API usa `referenceId`. La Web lo toma del detalle del servicio.                                                             |
| OBS-WEB-W4-01 | baja                | El mapa de Google necesita `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` (el entorno e2e no la tiene): el seguimiento muestra coordenadas, hora y enlace "Ver en el mapa".                                                 |
| OBS-WEB-W4-02 | baja                | La Web no tiene pantalla para editar una calificación (solo por API) ni oculta "Calificar profesional" tras calificar: el reintento da 409 con el mensaje del backend.                                         |
| OBS-WEB-W4-03 | baja                | Ante `DELETION_NOT_AVAILABLE` (cuenta sin verificar) la UI muestra el error genérico; un mensaje específico queda como mejora.                                                                                 |

## 4. Desvíos y observaciones

- **Entorno**: Windows 11, Docker Desktop; `pnpm e2e:up` levantó sin cambios (sin conflicto en el puerto 58025). Backend en :3100 (`pnpm e2e:serve`) con el commit b3f4d90, sin tocar.
- **0 flakies, 0 reintentos y 0 omitidos** en las tres corridas finales. Total 139 casos (incluye CP-WEB-AUTH-130, nuevo, y CP-WEB-RAT-307 ya sin `test.fail`).
- **Usuario descartable**: CP-WEB-AUTH-130 registra su propio usuario y lo bloquea; nunca usa los del seed. Cada corrida deja un usuario más en el stack (no se limpia; el stack es efímero).
- **Los defectos de contraste (DEF-WEB-024/025/026) no hacen fallar el caso** porque `scanA11y` solo registra la anotación `a11y`; por eso las corridas 1 y 2 salieron en verde con 2 violaciones. Se trataron como defecto y reiniciaron la cuenta de tres corridas.
- **Log del backend**: `serve.log` acumula desde el arranque del stack (no solo la corrida) y registra cada request en varias líneas, por eso la sección 7 muestra millones de líneas y 458 WARN. Todos los WARN son el esperado "El usuario no ha verificado su cuenta" (usuarios recién registrados por los tests) y 0 ERROR.
- **Log de Next**: 8 WARN, todos "Login fallido" (casos negativos de login, incluido el bloqueo) más un "El backend rechazo el logout; se limpian las cookies igual".
- **Migración**: `pnpm e2e:up` aplicó la migración `20261220120000_add_login_lockout_to_user_credentials` del backend.
- Anonimización que purga credenciales (cambio de backend): sin impacto visible en la Web, no se prueba aquí.
- El script de reporte devuelve exit code 1 con cualquier caso fallido; en las corridas A/B/C fue 0.
- Capturas de pantalla: `test/qa/informes/artefactos/e2e-real/screens/` (ignoradas por git).

## 5. Evidencia

- Reporte HTML de Playwright: `test/qa/informes/artefactos/playwright-report-real/index.html` (abrir con `pnpm exec playwright show-report test/qa/informes/artefactos/playwright-report-real`; ignorado por git).
- JSON crudo: `test/qa/informes/artefactos/e2e-real.json` (ignorado por git).
- Trazas/capturas de fallos: `test-results/` (ignorado por git).
- Logs de servicios: `test/qa/informes/artefactos/e2e-real/logs/` (ignorado por git; resumen en la sección 7).

## 6. Veredicto

**APROBADO CON OBSERVACIONES.** 139/139 en tres corridas completas consecutivas sobre el commit final (A, B y C), 0 flakies, 0 violaciones axe serious/critical en las páginas visitadas y 0 errores sin explicar en los logs. Las observaciones son las de la sección 3 (OBS-BE-W4-01..04 y OBS-WEB-W4-01..03, ninguna bloqueante). Los defectos DEF-WEB-022..026 están corregidos y DEF-BE-070/081 corregidos en el Backend; DEF-WEB-021 fue un falso positivo.

## 7. Logs de servicios

| Servicio        | Líneas  | ERROR/FATAL | de ellos HTTP 4xx manejados | 5xx | No manejados | WARN | Archivo                                                         |
| --------------- | ------- | ----------- | --------------------------- | --- | ------------ | ---- | --------------------------------------------------------------- |
| backend         | 2169442 | 0 (FATAL 0) | 0                           | 0   | 0            | 457  | `test/qa/informes/artefactos/e2e-real/logs/backend.log`         |
| docker-mailhog  | 60782   | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-mailhog.log`  |
| docker-minio    | 0       | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-minio.log`    |
| docker-mongo    | 18066   | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-mongo.log`    |
| docker-postgres | 18      | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-postgres.log` |
| docker-redis    | 45      | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-redis.log`    |
| next            | 4320    | 0 (FATAL 0) | 0                           | 0   | 0            | 8    | `test/qa/informes/artefactos/e2e-real/logs/next.log`            |

### Explicación de señales

_Sin señales bloqueantes._
