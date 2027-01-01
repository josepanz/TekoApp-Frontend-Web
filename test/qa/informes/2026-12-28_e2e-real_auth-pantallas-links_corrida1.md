# Informe de ejecución — e2e Playwright contra el backend real

| Campo          | Valor                                                                                                                                                                                                                                                                                        |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fecha y hora   | 2026-12-28 12:29                                                                                                                                                                                                                                                                             |
| Repo           | TekoApp-Frontend-Web                                                                                                                                                                                                                                                                         |
| Rama           | feat/auth-pantallas-links                                                                                                                                                                                                                                                                    |
| Commit         | 52fc980                                                                                                                                                                                                                                                                                      |
| Entorno        | local: backend REAL de e2e (TekoApp-Backend `pnpm e2e:up/e2e:seed/e2e:serve`, http://localhost:3100) + build standalone de Next en localhost:3001 (`scripts/e2e-real/serve.mjs`), Chromium (Version 1.61.1), Node v22.16.0, win32. Claves RSA y secret leídos en el arranque, no commiteados |
| Comando exacto | `pnpm qa:e2e-real` → `pnpm exec playwright test -c playwright.real.config.ts --reporter=html,json`                                                                                                                                                                                           |
| Ejecutor       | humano                                                                                                                                                                                                                                                                                       |

## 1. Resumen

| Pasaron | Fallaron | Omitidos | Flaky | Total | Duración |
| ------- | -------- | -------- | ----- | ----- | -------- |
| 150     | 1        | 0        | 0     | 151   | 60.8 min |

Cobertura: No aplica en e2e.

Exit code del runner: 1.

## 2. Resultados por spec y caso

| Spec                                           | CP-             | Caso                                                                                                                                                                           | Estado | Duración | Reintentos |
| ---------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ | -------- | ---------- |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-201  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-201 una transicion invalida (aceptar/iniciar/completar repetidos) responde 409                                       | PASÓ   | 5.4 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-202  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-202 dos aceptaciones concurrentes: solo una gana (409 la otra)                                                       | PASÓ   | 1.1 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-203  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-203 ofertas: doble postulacion 409, pro pendiente 403, solo el dueno las ve y responde                               | PASÓ   | 2.9 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-208  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-208 rechazar una oferta con motivo vacio responde 200 (motivo opcional, DEF-BE-027 descartado)                       | PASÓ   | 0.8 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-204  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-204 GET /services/:id solo para dueno, asignado o admin; el listado solo para admin o pro aprobado                   | PASÓ   | 2.9 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-205  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-205 aceptar con un pro pendiente o un cliente responde 403                                                           | PASÓ   | 0.7 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-206  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-206 cancelar con motivo vacio responde 400 y la transicion CANCELLED -> CANCELLED responde 409                       | PASÓ   | 0.7 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-MKT-207  | M4 contrato de servicios y ofertas (via BFF) › CP-WEB-MKT-207 otro cliente no puede cancelar ni editar el servicio ajeno                                                       | PASÓ   | 0.6 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-ONB-201  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-201 un profesional PENDING no es visible a un cliente (id, reference, listado, nearby, stats, services) pero si a admin    | PASÓ   | 1.2 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-ONB-202  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-202 suspender con motivo vacio responde 400 y no cambia el estado del profesional                                          | PASÓ   | 1.4 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-ONB-204  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-204 verificar a un profesional SUSPENDED responde 409 (contrato corregido, ex DEF-BE-028)                                  | PASÓ   | 1.8 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-ONB-205  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-205 suspender a un profesional ya SUSPENDED responde 409 (contrato corregido, ex DEF-BE-029)                               | PASÓ   | 1.5 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-ONB-203  | M3 contrato de profesionales (via BFF) › CP-WEB-ONB-203 rechazar un documento sin motivo responde 400 y con motivo se rechaza                                                  | PASÓ   | 2.3 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-IMG-201  | M3 contrato de uploads con presigned (via BFF) › CP-WEB-IMG-201 presigned-url: 403 sin permiso, 404 sin registro, TTL <= 300 s                                                 | PASÓ   | 1.3 s    | 0          |
| `e2e/real/backend-contrato-w2.spec.ts`         | CP-WEB-IMG-202  | M3 contrato de uploads con presigned (via BFF) › CP-WEB-IMG-202 un documento sensible del profesional no es legible por otro cliente                                           | PASÓ   | 0.6 s    | 0          |
| `e2e/real/imagenes-presigned.spec.ts`          | CP-WEB-IMG-101  | Imagenes y documentos por presigned › CP-WEB-IMG-101 el portafolio propio y el perfil publico cargan la imagen por presigned                                                   | PASÓ   | 45.5 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`          | CP-WEB-IMG-102  | Imagenes y documentos por presigned › CP-WEB-IMG-102 ante 403 del presigned las vistas de portafolio muestran placeholder, no imagen rota                                      | PASÓ   | 41.5 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`          | CP-WEB-IMG-102  | Imagenes y documentos por presigned › CP-WEB-IMG-102 ante 404 del presigned las vistas de portafolio muestran placeholder, no imagen rota                                      | PASÓ   | 39.6 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`          | CP-WEB-IMG-103  | Imagenes y documentos por presigned › CP-WEB-IMG-103 la revision del admin muestra placeholder o aviso ante 403/404 del presigned                                              | PASÓ   | 53.5 s   | 0          |
| `e2e/real/imagenes-presigned.spec.ts`          | CP-WEB-IMG-104  | Imagenes y documentos por presigned › CP-WEB-IMG-104 avatar: se sube, carga por presigned y ante imagen caida muestra las iniciales                                            | PASÓ   | 21.6 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-101 | M1 Auth › CP-WEB-AUTH-101 login OK de admin aterriza en /admin y la home del modo cliente sigue accesible                                                                      | PASÓ   | 31.3 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-102 | M1 Auth › CP-WEB-AUTH-102 login OK de cliente llega a la home del modo cliente                                                                                                 | PASÓ   | 10.9 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-103 | M1 Auth › CP-WEB-AUTH-103 login OK de profesional aterriza en /pro                                                                                                             | PASÓ   | 20.4 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-126 | M1 Auth › CP-WEB-AUTH-126 el from (returnTo) tiene prioridad sobre el aterrizaje por rol                                                                                       | PASÓ   | 6.9 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-127 | M1 Auth › CP-WEB-AUTH-127 compliance aterriza en su primera seccion permitida (Legal)                                                                                          | PASÓ   | 11.6 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-104 | M1 Auth › CP-WEB-AUTH-104 email inexistente muestra error generico y sigue en /login (regresion bug login:false)                                                               | PASÓ   | 3.7 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-105 | M1 Auth › CP-WEB-AUTH-105 password incorrecta muestra el mismo error y sigue en /login                                                                                         | PASÓ   | 3.6 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-106 | M1 Auth › CP-WEB-AUTH-106 registro de un usuario nuevo con email unico                                                                                                         | PASÓ   | 7.5 s    | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-107 | M1 Auth › CP-WEB-AUTH-107 logout limpia las cookies, revoca el refresh en el backend y /admin vuelve a /login                                                                  | PASÓ   | 13.4 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-108 | M1 Auth › CP-WEB-AUTH-108 cliente_a en /admin ve la pantalla de sin acceso (no crash)                                                                                          | PASÓ   | 12.1 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-109 | M1 Auth › CP-WEB-AUTH-109 compliance ve las paginas legales                                                                                                                    | PASÓ   | 42.2 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-129 | M1 Auth › CP-WEB-AUTH-129 compliance ve solo Legal en el sidebar y /admin lo redirige a su primera seccion                                                                     | PASÓ   | 22.4 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-A11Y-010 | M1 Auth › CP-WEB-A11Y-010 /admin/legal/consent-audit sin violaciones axe serious/critical en claro y oscuro                                                                    | PASÓ   | 32.8 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-110 | M1 Auth › CP-WEB-AUTH-110 compliance no accede a las paginas de admin ajenas                                                                                                   | PASÓ   | 19.1 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-111 | M1 Auth › CP-WEB-AUTH-111 la sesion sobrevive a un reload y el JWT no es visible desde JS                                                                                      | PASÓ   | 28.9 s   | 0          |
| `e2e/real/m1-auth.spec.ts`                     | CP-WEB-AUTH-130 | M1 Auth › CP-WEB-AUTH-130 cuatro logins fallidos muestran el bloqueo temporal con el tiempo de espera                                                                          | PASÓ   | 11.4 s   | 0          |
| `e2e/real/m2-catalogos.spec.ts`                | CP-WEB-CAT-101  | M2 Categorias: admin -> vista cliente › CP-WEB-CAT-101 admin crea, edita, oculta y borra una categoria y el cliente lo ve reflejado                                            | PASÓ   | 58.7 s   | 0          |
| `e2e/real/m2-catalogos.spec.ts`                | CP-WEB-CAT-102  | M2 Categorias: admin -> vista cliente › CP-WEB-CAT-102 un 400 del backend (nombre > 100 caracteres) se muestra como error del campo Nombre                                     | PASÓ   | 13.8 s   | 0          |
| `e2e/real/m2-catalogos.spec.ts`                | CP-WEB-CAT-103  | M2 Tabla admin de categorias con muchos registros › CP-WEB-CAT-103 la tabla admin de categorias pagina (no renderiza todo de una vez)                                          | PASÓ   | 21.5 s   | 0          |
| `e2e/real/m2-catalogos.spec.ts`                | CP-WEB-A11Y-009 | M2 Tabla admin de categorias con muchos registros › CP-WEB-A11Y-009 /admin/categories sin violaciones axe serious/critical en claro y oscuro                                   | PASÓ   | 30.6 s   | 0          |
| `e2e/real/marketplace.spec.ts`                 | CP-WEB-MKT-101  | M4 Marketplace › CP-WEB-MKT-101 solicitar -> aceptar -> iniciar -> completar, visto por ambos roles                                                                            | PASÓ   | 1.4 min  | 0          |
| `e2e/real/marketplace.spec.ts`                 | CP-WEB-MKT-102  | M4 Marketplace › CP-WEB-MKT-102 el cliente cancela un servicio pendiente y el profesional ya no lo ve                                                                          | PASÓ   | 43.3 s   | 0          |
| `e2e/real/marketplace.spec.ts`                 | CP-WEB-MKT-103  | M4 Marketplace › CP-WEB-MKT-103 conflicto: completar dos veces desde dos pestanas muestra el 409 explicado, sin crash                                                          | PASÓ   | 1.3 min  | 0          |
| `e2e/real/marketplace.spec.ts`                 | CP-WEB-MKT-104  | M4 Marketplace › CP-WEB-MKT-104 IDOR por UI: otro cliente no ve ni accede al servicio ajeno                                                                                    | PASÓ   | 47.3 s   | 0          |
| `e2e/real/marketplace.spec.ts`                 | CP-WEB-MKT-105  | M4 Marketplace › CP-WEB-MKT-105 pro_pendiente no puede ver ni aceptar solicitudes: mensaje claro                                                                               | PASÓ   | 1.1 min  | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-101  | M3 Onboarding profesional › CP-WEB-ONB-101 un usuario nuevo se registra y se postula como profesional                                                                          | PASÓ   | 21.1 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-102  | M3 Onboarding profesional › CP-WEB-ONB-102 mientras esta PENDING el nuevo pro ve su estado y no puede ver solicitudes                                                          | PASÓ   | 19.9 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-103  | M3 Onboarding profesional › CP-WEB-ONB-103 subir un documento sin consentimiento muestra el pedido de aceptacion; al aceptar se sube                                           | PASÓ   | 18.8 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-104  | M3 Onboarding profesional › CP-WEB-ONB-104 un cliente no ve al profesional PENDING ni en el listado ni por URL directa (404 amable)                                            | PASÓ   | 22.4 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-105  | M3 Onboarding profesional › CP-WEB-ONB-105 el admin rechaza un documento (con motivo obligatorio) y aprueba otro                                                               | PASÓ   | 34.3 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-106  | M3 Onboarding profesional › CP-WEB-ONB-106 el admin verifica al profesional y el pro ve su estado actualizado en /pro                                                          | PASÓ   | 48.8 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-107  | M3 Onboarding profesional › CP-WEB-ONB-107 ya aprobado, el cliente ve su perfil por URL directa y en el listado al quedar disponible                                           | PASÓ   | 40.2 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-108  | M3 Onboarding profesional › CP-WEB-ONB-108 portafolio: el admin lo revisa y el perfil publico muestra solo lo aprobado y visible                                               | PASÓ   | 58.6 s   | 0          |
| `e2e/real/onboarding-profesional.spec.ts`      | CP-WEB-ONB-109  | M3 Onboarding profesional › CP-WEB-ONB-109 el admin suspende y reactiva al pro con motivo; el historial lo registra y el pro opera de nuevo                                    | PASÓ   | 1.3 min  | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-101  | M6 Pagos › CP-WEB-PAY-101 el cliente paga un servicio COMPLETED y lo ve en /mis-pagos; uno no completado da 409 claro                                                          | PASÓ   | 19.1 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-102  | M6 Pagos › CP-WEB-PAY-102 doble submit de "pagar" (doble click) crea un solo pago                                                                                              | PASÓ   | 0.5 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-103  | M6 Pagos › CP-WEB-PAY-103 metodos de pago por BFF: alta, default unico, baja y no se borra el ultimo                                                                           | PASÓ   | 0.8 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-104  | M6 Pagos › CP-WEB-PAY-104 un pago PENDING solo lo edita su pagador (PUT /payments/:id)                                                                                         | PASÓ   | 0.4 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-105  | M6 Pagos › CP-WEB-PAY-105 propina PERCENTAGE y FREE desde el detalle del pago (confirmacion simulada: no hay pasarela)                                                         | PASÓ   | 30.9 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-106  | M6 Pagos › CP-WEB-PAY-106 reembolso parcial y consecutivo desde /admin/payments/[id] (confirmacion simulada: no hay pasarela)                                                  | PASÓ   | 33.6 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-107  | M6 Pagos › CP-WEB-PAY-107 disputa por BFF: abrir, segunda activa 409, retirar y volver a abrir (confirmacion simulada: no hay pasarela)                                        | PASÓ   | 0.9 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-108  | M6 Pagos › CP-WEB-PAY-108 IDOR: cliente_b no abre por URL el pago de cliente_a ni opera sobre el                                                                               | PASÓ   | 13.6 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-109  | M6 Pagos › CP-WEB-PAY-109 los montos se ven con formato PYG (miles con punto, sin decimales) en tablas y detalle                                                               | PASÓ   | 50.0 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-112  | M6 Comision de plataforma › CP-WEB-PAY-112 la comision de plataforma no puede superar el monto ni dejar neto negativo                                                          | PASÓ   | 1.6 s    | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-110  | M6 Promos › CP-WEB-PAY-110 el admin crea, edita y desactiva una promo en /admin/promotions                                                                                     | PASÓ   | 31.3 s   | 0          |
| `e2e/real/pagos-promos.spec.ts`                | CP-WEB-PAY-111  | M6 Promos › CP-WEB-PAY-111 el cliente aplica una promo valida y una vencida ve el error (BFF: la Web no tiene cupon del lado cliente)                                          | PASÓ   | 18.1 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-BUD-101  | M5 Presupuesto › CP-WEB-BUD-101 el pro arma un presupuesto multi-opcion y el cliente compara y elige                                                                           | PASÓ   | 15.9 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-BUD-102  | M5 Presupuesto › CP-WEB-BUD-102 elegir de nuevo una oferta que ya no esta PENDING responde 409 claro                                                                           | PASÓ   | 15.5 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-BUD-103  | M5 Presupuesto › CP-WEB-BUD-103 aislamiento: otro cliente no ve ni elige el presupuesto ajeno; el pro no elige                                                                 | PASÓ   | 15.5 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-CTR-101  | M5 Contrato › CP-WEB-CTR-101 el contrato nace pendiente del cliente y la firma es secuencial cliente -> pro                                                                    | PASÓ   | 17.5 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-CTR-102  | M5 Contrato › CP-WEB-CTR-102 el PDF antes de firmar es 403; firmado se descarga (application/pdf, %PDF)                                                                        | PASÓ   | 35.0 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-CTR-103  | M5 Contrato › CP-WEB-CTR-103 un tercero no ve, firma ni descarga el contrato ajeno                                                                                             | PASÓ   | 22.5 s   | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-CTR-104  | M5 Contrato › CP-WEB-CTR-104 admin ve el contrato en /admin/contracts y puede filtrar por estado                                                                               | FALLÓ  | 2.1 min  | 0          |
| `e2e/real/presupuesto-contrato.spec.ts`        | CP-WEB-CTR-105  | M5 Contrato › CP-WEB-CTR-105 un cliente comun no accede a /admin/contracts ni a la cola de admin                                                                               | PASÓ   | 15.6 s   | 0          |
| `e2e/real/s1-bff-limites.spec.ts`              | CP-WEB-SEC-334  | CP-WEB-SEC-334 el proxy responde 400 a un segmento con separador codificado                                                                                                    | PASÓ   | 0.0 s    | 0          |
| `e2e/real/s1-bff-limites.spec.ts`              | CP-WEB-SEC-335  | CP-WEB-SEC-335 la CSP no abre el iframe ni el form POST a cualquier https                                                                                                      | PASÓ   | 0.0 s    | 0          |
| `e2e/real/s2-links-correo.spec.ts`             | CP-WEB-AUTH-145 | CP-WEB-AUTH-145 el link de verificación activa la cuenta, limpia la URL y no sirve dos veces                                                                                   | PASÓ   | 2.7 s    | 0          |
| `e2e/real/s2-links-correo.spec.ts`             | CP-WEB-AUTH-146 | CP-WEB-AUTH-146 el link de recuperación cambia la contraseña una sola vez                                                                                                      | PASÓ   | 5.2 s    | 0          |
| `e2e/real/s2-links-correo.spec.ts`             | CP-WEB-AUTH-147 | CP-WEB-AUTH-147 un token inválido al crear la contraseña ofrece pedir otro link                                                                                                | PASÓ   | 1.0 s    | 0          |
| `e2e/real/s2-olvide-contrasena.spec.ts`        | CP-WEB-AUTH-151 | CP-WEB-AUTH-151 pide el link desde el login, con la misma confirmación para un correo desconocido                                                                              | PASÓ   | 3.6 s    | 0          |
| `e2e/real/s2-olvide-contrasena.spec.ts`        | CP-WEB-AUTH-152 | CP-WEB-AUTH-152 una cuenta sin contraseña recibe desde el login el link para crearla                                                                                           | PASÓ   | 10.9 s   | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts`   | CP-WEB-BUD-201  | W3b-1 Builder de presupuesto › CP-WEB-BUD-201 el pro crea la oferta y arma un presupuesto de 2 opciones con catalogo; el cliente ve los totales                                | PASÓ   | 33.1 s   | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts`   | CP-WEB-BUD-202  | W3b-1 Builder de presupuesto › CP-WEB-BUD-202 ofertar dos veces sobre el mismo servicio muestra un mensaje claro; el limite de opciones deshabilita el boton                   | PASÓ   | 30.2 s   | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts`   | CP-WEB-BUD-203  | W3b-1 Builder de presupuesto › CP-WEB-BUD-203 otro cliente no ve el builder ajeno: el PUT de un tercero se rechaza                                                             | PASÓ   | 0.4 s    | 0          |
| `e2e/real/w3b-1-presupuesto-builder.spec.ts`   | CP-WEB-BUD-204  | W3b-1 Defectos de backend corregidos › CP-WEB-BUD-204 DEF-BE-053: el profesional puede listar su propia oferta de un servicio                                                  | PASÓ   | 0.6 s    | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`            | CP-WEB-BUD-211  | W3b-2 Comparador de presupuestos › CP-WEB-BUD-211 el cliente compara las opciones lado a lado y elige Premium                                                                  | PASÓ   | 39.0 s   | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`            | CP-WEB-BUD-212  | W3b-2 Comparador de presupuestos › CP-WEB-BUD-212 si otra pestana ya eligio, la UI muestra el motivo del 409 y se refresca                                                     | PASÓ   | 23.3 s   | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`            | CP-WEB-BUD-213  | W3b-2 Comparador de presupuestos › CP-WEB-BUD-213 estados vacio y error: servicio sin ofertas y servicio ajeno                                                                 | PASÓ   | 39.3 s   | 0          |
| `e2e/real/w3b-2-comparador.spec.ts`            | CP-WEB-BUD-214  | W3b-2 Defectos de backend corregidos › CP-WEB-BUD-214 DEF-BE-054: la oferta incluye el nombre del profesional para que el cliente sepa quien oferta                            | PASÓ   | 0.3 s    | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`              | CP-WEB-CTR-211  | W3b-3 Contrato › CP-WEB-CTR-211 cliente firma primero, el profesional despues, y ambos descargan el PDF                                                                        | PASÓ   | 1.1 min  | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`              | CP-WEB-CTR-212  | W3b-3 Contrato › CP-WEB-CTR-212 el profesional fuera de turno no ve el formulario; un tercero no accede al contrato                                                            | PASÓ   | 39.6 s   | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`              | CP-WEB-CTR-213  | W3b-3 Contrato › CP-WEB-CTR-213 un usuario sin contratos ve el estado vacio                                                                                                    | PASÓ   | 12.8 s   | 0          |
| `e2e/real/w3b-3-contrato.spec.ts`              | CP-WEB-CTR-214  | W3b-3 Defectos de backend corregidos › CP-WEB-CTR-214 DEF-BE-056: el resumen de contratos incluye el servicio al que pertenece                                                 | PASÓ   | 0.9 s    | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-101   | W3b-4 Checkout embebido › CP-WEB-GW-101 el cliente paga con el iframe: Aprobar -> Procesando -> confirmado por polling                                                         | PASÓ   | 44.4 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-102   | W3b-4 Checkout embebido › CP-WEB-GW-102 Rechazar emite payment.failed: la UI informa el rechazo y permite intentar de nuevo                                                    | PASÓ   | 23.7 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-103   | W3b-4 Checkout embebido › CP-WEB-GW-103 un servicio no completado queda bloqueado con un mensaje claro; forzar el POST da 409                                                  | PASÓ   | 27.2 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-104   | W3b-4 Checkout embebido › CP-WEB-GW-104 un pago PENDING se retoma sin duplicar y cada checkout-session es nueva                                                                | PASÓ   | 25.0 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-105   | W3b-4 Checkout embebido › CP-WEB-GW-105 un postMessage de otro origen se ignora: el pago no se da por confirmado                                                               | PASÓ   | 20.4 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-106   | W3b-4 Checkout embebido › CP-WEB-GW-106 otro cliente no puede abrir el pago de un servicio ajeno                                                                               | PASÓ   | 18.9 s   | 0          |
| `e2e/real/w3b-4-checkout.spec.ts`              | CP-WEB-GW-107   | W3b-4 Defectos de backend corregidos › CP-WEB-GW-107 DEF-BE-055: tras un pago rechazado el cliente puede reintentar el pago del servicio                                       | PASÓ   | 7.3 s    | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`          | CP-WEB-PAY-211  | W3b-5 Metodos de pago › CP-WEB-PAY-211 alta, predeterminado unico, baja y proteccion del ultimo metodo por la UI                                                               | PASÓ   | 51.2 s   | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`          | CP-WEB-PAY-212  | W3b-5 Metodos de pago › CP-WEB-PAY-212 el efectivo se guarda sin datos de tarjeta                                                                                              | PASÓ   | 7.9 s    | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`          | CP-WEB-PAY-213  | W3b-5 Metodos de pago › CP-WEB-PAY-213 estado de error: si la lista falla se muestra el error con reintento                                                                    | PASÓ   | 12.3 s   | 0          |
| `e2e/real/w3b-5-metodos-pago.spec.ts`          | CP-WEB-PAY-214  | W3b-5 Defectos de backend corregidos › CP-WEB-PAY-214 DEF-BE-057: el backend rechaza detalles de tarjeta invalidos al crear un metodo                                          | PASÓ   | 1.0 s    | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-221  | W3b-6 Cupon › CP-WEB-PAY-221 el cliente valida, aplica un cupon y paga con el descuento                                                                                        | PASÓ   | 24.8 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-222  | W3b-6 Cupon › CP-WEB-PAY-222 un cupon vencido o inexistente muestra el motivo y no se puede aplicar                                                                            | PASÓ   | 18.9 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-223  | W3b-6 Cupon › CP-WEB-PAY-223 las reglas por categoria, por servicio y por monto minimo usan el serviceId                                                                       | PASÓ   | 21.1 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-224  | W3b-6 Cupon › CP-WEB-PAY-224 con un pago PENDING previo no se ofrece cupon: el monto del pago es inmutable                                                                     | PASÓ   | 23.1 s   | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-225  | W3b-6 Cupon › CP-WEB-PAY-225 un cliente comun no puede crear ni editar cupones (solo usarlos)                                                                                  | PASÓ   | 0.0 s    | 0          |
| `e2e/real/w3b-6-cupon.spec.ts`                 | CP-WEB-PAY-226  | W3b-6 Defectos de backend corregidos › CP-WEB-PAY-226 DEF-BE-058: el backend rechaza un pago por menos del monto acordado del servicio                                         | PASÓ   | 0.6 s    | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-231  | W3b-7 Disputas › CP-WEB-PAY-231 el cliente abre una disputa, la sigue y la retira; despues puede abrir otra                                                                    | PASÓ   | 39.3 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-232  | W3b-7 Disputas › CP-WEB-PAY-232 staff toma y resuelve con reembolso parcial; el cliente ve el seguimiento y staff confirma el reembolso manual con nota                        | PASÓ   | 1.2 min  | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-233  | W3b-7 Disputas › CP-WEB-PAY-233 aislamiento: otro cliente no abre disputas ajenas ni entra a la cola de staff                                                                  | PASÓ   | 21.9 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-234  | W3b-7 Disputas › CP-WEB-PAY-234 un reembolso parcial desde el detalle admin queda como manual y se informa                                                                     | PASÓ   | 22.4 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-235  | W3b-7 Disputas › CP-WEB-PAY-235 estados vacio y error de la cola de disputas y de reembolsos manuales                                                                          | PASÓ   | 27.1 s   | 0          |
| `e2e/real/w3b-7-disputas.spec.ts`              | CP-WEB-PAY-236  | W3b-7 Defectos de backend corregidos › CP-WEB-PAY-236 DEF-BE-060: el swagger documenta el schema de la respuesta de reembolsos manuales pendientes                             | PASÓ   | 0.1 s    | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`        | CP-WEB-PAY-241  | W3b-8 Propina y recibo › CP-WEB-PAY-241 propina PERCENTAGE desde el hub del servicio, con el monto calculado                                                                   | PASÓ   | 28.1 s   | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`        | CP-WEB-PAY-242  | W3b-8 Propina y recibo › CP-WEB-PAY-242 propina FREE y recibo imprimible con el desglose en PYG                                                                                | PASÓ   | 34.7 s   | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`        | CP-WEB-PAY-243  | W3b-8 Propina y recibo › CP-WEB-PAY-243 un pago pendiente no tiene recibo ni propina; otro cliente no ve el recibo ajeno                                                       | PASÓ   | 36.7 s   | 0          |
| `e2e/real/w3b-8-propina-recibo.spec.ts`        | CP-WEB-PAY-244  | W3b-8 Propina y recibo › CP-WEB-PAY-244 la propina que llega por el hub tambien aparece en el detalle del pago                                                                 | PASÓ   | 15.2 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-301  | W4-1 Calificaciones › CP-WEB-RAT-301 el cliente califica desde la UI, el profesional ve la resena con el nombre, la UI pasa a editar y la duplicada da 409 con mensaje         | PASÓ   | 54.6 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-302  | W4-1 Calificaciones › CP-WEB-RAT-302 calificacion anonima: la UI la envia anonima y no expone la identidad en pantalla ni en las respuestas que consume                        | PASÓ   | 38.4 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-303  | W4-1 Calificaciones › CP-WEB-RAT-303 editar: solo el autor edita (403 al resto), PATCH con comment da 200 y la edicion se ve al profesional                                    | PASÓ   | 14.1 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-304  | W4-1 Calificaciones › CP-WEB-RAT-304 IDOR y reglas: ajeno no edita/borra; quien no participo no califica; una borrada por su autor deja de verse; /admin/ratings exige permiso | PASÓ   | 33.5 s   | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-305  | W4-1 Calificaciones › CP-WEB-RAT-305 matriz de errores del dialogo de calificar: 401, 403, 404, 409, 422 y 500 se informan sin romper la pantalla                              | PASÓ   | 1.0 min  | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-306  | W4-1 Calificaciones › CP-WEB-RAT-306 el profesional califica al cliente: anonima no expone autoria y la duplicada da 409                                                       | PASÓ   | 1.3 s    | 0          |
| `e2e/real/w4-1-ratings.spec.ts`                | CP-WEB-RAT-307  | W4-1 Calificaciones › CP-WEB-RAT-307 DEF-BE-081: las reseñas no anónimas no exponen el email ni el teléfono del autor                                                          | PASÓ   | 0.7 s    | 0          |
| `e2e/real/w4-2-propinas-disputas-idor.spec.ts` | CP-WEB-PAY-251  | W4-2 Propinas y disputas › CP-WEB-PAY-251 propina: validaciones, segunda en 400 y otro usuario no la crea ni la ve                                                             | PASÓ   | 22.3 s   | 0          |
| `e2e/real/w4-2-propinas-disputas-idor.spec.ts` | CP-WEB-PAY-252  | W4-2 Propinas y disputas › CP-WEB-PAY-252 disputas: IDOR, una sola activa y retirar solo OPEN                                                                                  | PASÓ   | 2.1 s    | 0          |
| `e2e/real/w4-2-propinas-disputas-idor.spec.ts` | CP-WEB-PAY-253  | W4-2 Propinas y disputas › CP-WEB-PAY-253 staff transiciona y cierra una disputa sin reembolso; no se reabre ni se retira despues                                              | PASÓ   | 32.3 s   | 0          |
| `e2e/real/w4-2-propinas-disputas-idor.spec.ts` | CP-WEB-PAY-254  | W4-2 Propinas y disputas › CP-WEB-PAY-254 matriz de errores de la cola de disputas: 401, 403, 404, 409, 422 y 500 no rompen la pantalla                                        | PASÓ   | 43.8 s   | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-311  | W4-3 Seguimiento › CP-WEB-TRK-311 el WebSocket rechaza sin JWT, con JWT invalido y con un token que no es de acceso                                                            | PASÓ   | 1.4 s    | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-312  | W4-3 Seguimiento › CP-WEB-TRK-312 locations por REST: anonimo 401; otro usuario 403; cliente con servicio activo y admin 200; el modulo tracking no existe                     | PASÓ   | 0.5 s    | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-313  | W4-3 Seguimiento › CP-WEB-TRK-313 canales WS: la aproximada es global, la exacta solo en la sala autorizada y se corta al completarse el servicio                              | PASÓ   | 4.2 s    | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-314  | W4-3 Seguimiento › CP-WEB-TRK-314 UI cliente: la tarjeta de seguimiento sigue al profesional en vivo y se cierra al completarse el servicio                                    | PASÓ   | 21.8 s   | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-315  | W4-3 Seguimiento › CP-WEB-TRK-315 UI: otro cliente no ve el seguimiento ajeno; sin ticket el estado es "No disponible"; staff sigue a un profesional                           | PASÓ   | 1.0 min  | 0          |
| `e2e/real/w4-3-tracking.spec.ts`               | CP-WEB-TRK-316  | W4-3 Seguimiento › CP-WEB-TRK-316 cliente sin servicio con ese profesional: la suscripcion exacta se deniega                                                                   | PASÓ   | 1.9 s    | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-321  | W4-4 Cumplimiento › CP-WEB-CMP-321 la foto de la bitacora y la subida de portafolio exigen el consentimiento de imagen; sin foto no                                            | PASÓ   | 39.0 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-322  | W4-4 Cumplimiento › CP-WEB-CMP-322 consentimientos: pendientes por tipo, aceptar es idempotente y revocar el de otro usuario da 404                                            | PASÓ   | 0.9 s    | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-323  | W4-4 Cumplimiento › CP-WEB-CMP-323 disclosure de IA: el dueño la declara, staff la ve en /admin/ai-disclosures y los demas no la retiran                                       | PASÓ   | 27.8 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-324  | W4-4 Cumplimiento › CP-WEB-CMP-324 baja de cuenta por la UI: pedir, la sesion sigue valida, cancelar y volver a confirmar                                                      | PASÓ   | 11.0 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-325  | W4-4 Cumplimiento › CP-WEB-CMP-325 baja de cuenta: una cuenta sin verificar se borra de inmediato y un servicio activo la bloquea, con mensaje claro                           | PASÓ   | 7.0 s    | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-326  | W4-4 Cumplimiento › CP-WEB-CMP-326 analytics y roles exigen permiso: anonimo 401, sin permiso 403 y el admin del seed sigue viendo el dashboard                                | PASÓ   | 46.4 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-327  | W4-4 Cumplimiento › CP-WEB-CMP-327 el dashboard muestra la pantalla de sin acceso (no el error generico) ante 403                                                              | PASÓ   | 12.4 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-CMP-328  | W4-4 Cumplimiento › CP-WEB-CMP-328 matriz de errores del dashboard: 404, 409, 422 y 500 muestran el error de carga; 401 lleva al login                                         | PASÓ   | 51.6 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts`           | CP-WEB-SEC-331  | W4-4 Cumplimiento › CP-WEB-SEC-331 la Web responde con los headers de seguridad estaticos (la CSP en bloqueo se prueba en CP-WEB-SEC-332)                                      | PASÓ   | 0.5 s    | 0          |
| `e2e/real/w4-5-decisiones.spec.ts`             | CP-WEB-CMP-329  | W4-5 Decisiones del backlog › CP-WEB-CMP-329 crear un servicio sin el aviso de contenido aceptado: el backend da 403 CONSENT_REQUIRED y la UI pide la aceptación y continúa    | PASÓ   | 18.1 s   | 0          |
| `e2e/real/w4-5-decisiones.spec.ts`             | CP-WEB-RAT-308  | W4-5 Decisiones del backlog › CP-WEB-RAT-308 calificar pide el aviso, el autor edita su calificación dentro de la ventana y "Calificar" desaparece                             | PASÓ   | 18.6 s   | 0          |
| `e2e/real/w4-5-decisiones.spec.ts`             | CP-WEB-RAT-309  | W4-5 Decisiones del backlog › CP-WEB-RAT-309 el admin no ve "Eliminar" en /admin/ratings (el backend solo deja borrar al autor: admin 403)                                     | PASÓ   | 19.2 s   | 0          |
| `e2e/real/w4-5-decisiones.spec.ts`             | CP-WEB-CMP-330  | W4-5 Decisiones del backlog › CP-WEB-CMP-330 baja de cuenta: DELETION_NOT_AVAILABLE muestra un mensaje específico, no el genérico                                              | PASÓ   | 5.7 s    | 0          |
| `e2e/real/w4-5-decisiones.spec.ts`             | CP-WEB-SEC-332  | W4-5 Decisiones del backlog › CP-WEB-SEC-332 la CSP responde en modo bloqueo, con el origen del backend en connect-src y sin unsafe-eval                                       | PASÓ   | 0.1 s    | 0          |

#### Casos fallidos

| Spec                                    | Caso                                                                                             | Mensaje                            |
| --------------------------------------- | ------------------------------------------------------------------------------------------------ | ---------------------------------- |
| `e2e/real/presupuesto-contrato.spec.ts` | M5 Contrato › CP-WEB-CTR-104 admin ve el contrato en /admin/contracts y puede filtrar por estado | Test timeout of 120000ms exceeded. |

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
| `/admin/payments/64dc4586-8270-42dc-8d23-da9ef282607b`              | 0                    | —                                |
| `/admin/payments/manual-refunds`                                    | 0                    | —                                |
| `/admin/professional-documents`                                     | 0                    | —                                |
| `/admin/professional-portfolio`                                     | 0                    | —                                |
| `/admin/professionals/263c1665-ca7f-4859-83ea-4543c7b0d775`         | 0                    | —                                |
| `/admin/promotions`                                                 | 0                    | —                                |
| `/admin/promotions/74cf7f95-9a00-4c12-bde4-2ca9f96b0708`            | 0                    | —                                |
| `/admin/ratings`                                                    | 0                    | —                                |
| `/admin/services/3737d358-1cfd-4c11-9cce-2bc1e1dee577`              | 0                    | —                                |
| `/auth/forgot-password`                                             | 0                    | —                                |
| `/auth/reset-password`                                              | 0                    | —                                |
| `/auth/verify-email/confirm`                                        | 0                    | —                                |
| `/login`                                                            | 0                    | —                                |
| `/mis-contratos`                                                    | 0                    | —                                |
| `/mis-contratos/0105f8e1-3029-4362-9e54-af662c996fe5`               | 0                    | —                                |
| `/mis-contratos/a4f3e494-4a58-478c-a2b7-a9115f7efc1a`               | 0                    | —                                |
| `/mis-pagos`                                                        | 0                    | —                                |
| `/mis-pagos/376f3357-6a35-4581-a998-3e8a5095d150`                   | 0                    | —                                |
| `/mis-pagos/40b8e3cf-d6e5-4ff8-a657-0f3c39c86dbe`                   | 0                    | —                                |
| `/mis-pagos/a8ed4243-699d-4cd5-85f6-9e8b11cc38b0`                   | 0                    | —                                |
| `/mis-pagos/bc0d9a0a-8f6e-4b1f-8378-3031fface925/recibo`            | 0                    | —                                |
| `/mis-pagos/e32692b6-0433-4b7d-8928-fa66ccebc79e/recibo`            | 0                    | —                                |
| `/mis-pagos/f2d2c23f-ea3d-4f97-b298-ceaf47dbbb8e`                   | 0                    | —                                |
| `/mis-pagos/metodos`                                                | 0                    | —                                |
| `/mis-servicios`                                                    | 1                    | color-contrast / serious x1      |
| `/mis-servicios/07a36b07-44a7-4fd4-99e5-53ec6b5dc383`               | 0                    | —                                |
| `/mis-servicios/07a36b07-44a7-4fd4-99e5-53ec6b5dc383/pagar`         | 0                    | —                                |
| `/mis-servicios/0843bbb0-88df-4ed8-b575-6f021d8ad663`               | 0                    | —                                |
| `/mis-servicios/107c86a3-2bcb-4168-a769-846c94e84807`               | 0                    | —                                |
| `/mis-servicios/3087fa2d-c1c4-4486-970e-d94f99e6e879`               | 0                    | —                                |
| `/mis-servicios/4f2725d7-de86-4137-ab80-5236a8a380f9/pagar`         | 0                    | —                                |
| `/mis-servicios/6057973c-4c8d-4675-b296-f31085d45867`               | 0                    | —                                |
| `/mis-servicios/6057973c-4c8d-4675-b296-f31085d45867/pagar`         | 0                    | —                                |
| `/mis-servicios/72cb4593-b82c-4f1d-907a-2c35a58514c0/pagar`         | 0                    | —                                |
| `/mis-servicios/bbc32bfd-af37-4a6e-a27e-c1220973e002/pagar`         | 0                    | —                                |
| `/mis-servicios/c1f0ca77-11c4-4d90-a868-3a61d9bf7f8d`               | 0                    | —                                |
| `/mis-servicios/c4594570-2d0b-4ce1-bb77-0ae481e5d97a`               | 0                    | —                                |
| `/mis-servicios/d1c5a76e-0223-4b92-a7e7-14b35ffa2661/pagar`         | 0                    | —                                |
| `/mis-servicios/d6ec1ca2-d1ae-4160-9c99-db751fbcc303/pagar`         | 0                    | —                                |
| `/mis-servicios/ed53d383-f995-498d-ba47-950103782a70/pagar`         | 0                    | —                                |
| `/mis-servicios/ff1604ed-6e8c-4313-8bf9-8c939cd6a2c7`               | 0                    | —                                |
| `/perfil`                                                           | 0                    | —                                |
| `/postularme-como-profesional`                                      | 0                    | —                                |
| `/pro/calificaciones`                                               | 0                    | —                                |
| `/pro/contratos`                                                    | 0                    | —                                |
| `/pro/contratos/0105f8e1-3029-4362-9e54-af662c996fe5`               | 0                    | —                                |
| `/pro/contratos/a4f3e494-4a58-478c-a2b7-a9115f7efc1a`               | 0                    | —                                |
| `/pro/mis-documentos`                                               | 0                    | —                                |
| `/pro/perfil`                                                       | 0                    | —                                |
| `/pro/portafolio`                                                   | 0                    | —                                |
| `/pro/servicios`                                                    | 0                    | —                                |
| `/pro/solicitudes`                                                  | 0                    | —                                |
| `/pro/solicitudes/00977f5f-3a3e-4b25-b471-44e6583a79b2/presupuesto` | 0                    | —                                |
| `/pro/solicitudes/e672255d-e217-43f4-b3f0-e99007040a1d/presupuesto` | 0                    | —                                |
| `/profesionales`                                                    | 0                    | —                                |
| `/profesionales/263c1665-ca7f-4859-83ea-4543c7b0d775`               | 0                    | —                                |
| `/profesionales/5692e6e3-61c7-4eb7-a73a-395ff9eb8591`               | 0                    | —                                |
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
| backend         | 445234 | 0 (FATAL 0) | 0                           | 0   | 0            | 473  | `test/qa/informes/artefactos/e2e-real/logs/backend.log`         |
| docker-mailhog  | 66744  | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-mailhog.log`  |
| docker-minio    | 0      | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-minio.log`    |
| docker-mongo    | 21661  | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-mongo.log`    |
| docker-postgres | 22     | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-postgres.log` |
| docker-redis    | 60     | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-redis.log`    |
| next            | 5003   | 0 (FATAL 0) | 0                           | 0   | 0            | 9    | `test/qa/informes/artefactos/e2e-real/logs/next.log`            |

### Explicación de señales

_Sin señales bloqueantes._

## Nota posterior: re-ejecución del fallo

CP-WEB-CTR-104 falló porque el campo Email del login no quedó editable en 120 s, mientras el disco C del host estaba al 100% (247 MB libres). Re-ejecutado aislado contra el mismo backend: **1/1 pasó (2,3 min)**. Se clasifica como inestabilidad del host, no como regresión del lote.
