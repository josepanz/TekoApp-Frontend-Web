# Informe de ejecución — pruebas unitarias y de componente

| Campo          | Valor                                                                                                                                                                                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fecha y hora   | 2027-01-02 15:46                                                                                                                                                                                                                                              |
| Repo           | TekoApp-Frontend-Web                                                                                                                                                                                                                                          |
| Rama           | refactor/api-reference-ids                                                                                                                                                                                                                                    |
| Commit         | 4dc2451                                                                                                                                                                                                                                                       |
| Entorno        | jsdom (local), Node v22.16.0, vitest vitest/4.1.12 win32-x64 node-v22.16.0, win32                                                                                                                                                                             |
| Comando exacto | `pnpm qa:unit` → `pnpm exec vitest run --reporter=json --outputFile=test/qa/informes/artefactos/unit.json --coverage.enabled --coverage.reporter=json-summary --coverage.reporter=html --coverage.reportsDirectory=test/qa/informes/artefactos/unit-coverage` |
| Ejecutor       | ejecución local automatizada                                                                                                                                                                                                                                  |

## 1. Resumen

| Pasaron | Fallaron | Omitidos | Flaky | Total | Duración |
| ------- | -------- | -------- | ----- | ----- | -------- |
| 1016    | 0        | 0        | 0     | 1016  | 1.7 min  |

Cobertura: v8 sobre `src/**` (config de `vitest.config.ts`): líneas 87.17% (5443/6244) · sentencias 86.31% (5682/6583) · funciones 81.06% (2132/2630) · ramas 77.25% (3506/4538).

Exit code del runner: 0.

## 2. Resultados por suite

### Resumen por grupo

| Grupo                                    | Archivos | Casos | Pasaron | Fallaron | Omitidos |
| ---------------------------------------- | -------- | ----- | ------- | -------- | -------- |
| otros                                    | 25       | 194   | 194     | 0        | 0        |
| src/components/data-table                | 1        | 20    | 20      | 0        | 0        |
| src/components/layout                    | 8        | 29    | 29      | 0        | 0        |
| src/components/ui                        | 3        | 9     | 9       | 0        | 0        |
| src/core                                 | 19       | 203   | 203     | 0        | 0        |
| src/features/account-deletion            | 1        | 8     | 8       | 0        | 0        |
| src/features/ai-disclosures              | 1        | 5     | 5       | 0        | 0        |
| src/features/analytics                   | 2        | 6     | 6       | 0        | 0        |
| src/features/audit-log                   | 2        | 7     | 7       | 0        | 0        |
| src/features/auth                        | 11       | 77    | 77      | 0        | 0        |
| src/features/browse-professionals        | 2        | 4     | 4       | 0        | 0        |
| src/features/budgets                     | 6        | 20    | 20      | 0        | 0        |
| src/features/categories                  | 4        | 16    | 16      | 0        | 0        |
| src/features/consent-audit               | 3        | 9     | 9       | 0        | 0        |
| src/features/contracts                   | 3        | 12    | 12      | 0        | 0        |
| src/features/countries                   | 1        | 2     | 2       | 0        | 0        |
| src/features/data-retention-policies     | 1        | 4     | 4       | 0        | 0        |
| src/features/disputes                    | 2        | 10    | 10      | 0        | 0        |
| src/features/edit-rating                 | 1        | 4     | 4       | 0        | 0        |
| src/features/global-search               | 3        | 27    | 27      | 0        | 0        |
| src/features/legal-document-versions     | 1        | 4     | 4       | 0        | 0        |
| src/features/locations                   | 4        | 9     | 9       | 0        | 0        |
| src/features/manual-refunds              | 1        | 3     | 3       | 0        | 0        |
| src/features/material-catalog            | 1        | 4     | 4       | 0        | 0        |
| src/features/mfa                         | 1        | 9     | 9       | 0        | 0        |
| src/features/my-profile                  | 2        | 4     | 4       | 0        | 0        |
| src/features/my-ratings                  | 1        | 2     | 2       | 0        | 0        |
| src/features/my-services                 | 3        | 9     | 9       | 0        | 0        |
| src/features/notifications               | 5        | 20    | 20      | 0        | 0        |
| src/features/payment-methods             | 1        | 7     | 7       | 0        | 0        |
| src/features/payments                    | 8        | 56    | 56      | 0        | 0        |
| src/features/professional-application    | 2        | 5     | 5       | 0        | 0        |
| src/features/professional-document-types | 1        | 4     | 4       | 0        | 0        |
| src/features/professional-documents      | 4        | 19    | 19      | 0        | 0        |
| src/features/professional-portfolio      | 3        | 13    | 13      | 0        | 0        |
| src/features/professional-profile        | 3        | 8     | 8       | 0        | 0        |
| src/features/professional-ratings        | 2        | 3     | 3       | 0        | 0        |
| src/features/professional-requests       | 1        | 3     | 3       | 0        | 0        |
| src/features/professional-services       | 1        | 3     | 3       | 0        | 0        |
| src/features/professionals               | 7        | 34    | 34      | 0        | 0        |
| src/features/promotions                  | 6        | 19    | 19      | 0        | 0        |
| src/features/rate-professional           | 1        | 4     | 4       | 0        | 0        |
| src/features/ratings                     | 1        | 10    | 10      | 0        | 0        |
| src/features/refund-requests             | 4        | 16    | 16      | 0        | 0        |
| src/features/request-service             | 2        | 5     | 5       | 0        | 0        |
| src/features/roles-permission            | 5        | 12    | 12      | 0        | 0        |
| src/features/service-progress            | 1        | 4     | 4       | 0        | 0        |
| src/features/services                    | 2        | 6     | 6       | 0        | 0        |
| src/features/sessions                    | 2        | 22    | 22      | 0        | 0        |
| src/features/tracking                    | 2        | 19    | 19      | 0        | 0        |
| src/features/uploads                     | 1        | 5     | 5       | 0        | 0        |
| src/features/users                       | 4        | 9     | 9       | 0        | 0        |

### Detalle por archivo de spec

#### otros

| Archivo                                         | CP-                                                                                                            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ----- | ------- | -------- | -------- | ------ |
| `scripts/qa/log-parser.test.mjs`                | —                                                                                                              | 10    | 10      | 0        | 0        | PASÓ   |
| `src/app/api/auth/login/mfa/route.test.ts`      | CP-WEB-MFA-002, CP-WEB-MFA-003, CP-WEB-MFA-004, CP-WEB-MFA-005                                                 | 6     | 6       | 0        | 0        | PASÓ   |
| `src/app/api/auth/login/route.test.ts`          | CP-WEB-CAP-020, CP-WEB-MFA-001                                                                                 | 4     | 4       | 0        | 0        | PASÓ   |
| `src/app/api/auth/logout/route.test.ts`         | CP-WEB-AUTH-006, CP-WEB-AUTH-007, CP-WEB-AUTH-008                                                              | 4     | 4       | 0        | 0        | PASÓ   |
| `src/app/api/auth/register/route.test.ts`       | CP-WEB-CAP-021                                                                                                 | 2     | 2       | 0        | 0        | PASÓ   |
| `src/app/api/auth/reset-password/route.test.ts` | CP-WEB-AUTH-144                                                                                                | 6     | 6       | 0        | 0        | PASÓ   |
| `src/app/api/auth/set-password/route.test.ts`   | CP-WEB-AUTH-144                                                                                                | 6     | 6       | 0        | 0        | PASÓ   |
| `src/app/api/backend/[...path]/route.test.ts`   | CP-WEB-SEC-334                                                                                                 | 8     | 8       | 0        | 0        | PASÓ   |
| `src/app/api/realtime/ticket/route.test.ts`     | CP-WEB-TRK-317                                                                                                 | 10    | 10      | 0        | 0        | PASÓ   |
| `src/app/privacidad/ejemplo/page.test.tsx`      | —                                                                                                              | 4     | 4       | 0        | 0        | PASÓ   |
| `src/app/privacidad/page.test.tsx`              | —                                                                                                              | 3     | 3       | 0        | 0        | PASÓ   |
| `src/design-system/tokens/color.test.ts`        | CP-WEB-CAP-060, CP-WEB-CAP-061, CP-WEB-CAP-062                                                                 | 10    | 10      | 0        | 0        | PASÓ   |
| `src/features/admin-routes.test.ts`             | CP-WEB-ADMIN-013                                                                                               | 23    | 23      | 0        | 0        | PASÓ   |
| `src/hooks/use-create-dialog.test.tsx`          | —                                                                                                              | 5     | 5       | 0        | 0        | PASÓ   |
| `src/hooks/use-debounced-value.test.ts`         | —                                                                                                              | 2     | 2       | 0        | 0        | PASÓ   |
| `src/instrumentation.test.ts`                   | CP-WEB-SEC-335                                                                                                 | 2     | 2       | 0        | 0        | PASÓ   |
| `src/lib/captcha-frame-origin.test.ts`          | CP-WEB-CAP-025, CP-WEB-CAP-053                                                                                 | 19    | 19      | 0        | 0        | PASÓ   |
| `src/lib/formatters.test.ts`                    | CP-WEB-SES-012                                                                                                 | 19    | 19      | 0        | 0        | PASÓ   |
| `src/lib/payment-gateway-origins.test.ts`       | CP-WEB-SEC-335                                                                                                 | 8     | 8       | 0        | 0        | PASÓ   |
| `src/lib/run-bulk-action.test.ts`               | —                                                                                                              | 4     | 4       | 0        | 0        | PASÓ   |
| `src/lib/security-headers.test.ts`              | CP-WEB-CAP-023, CP-WEB-CAP-050, CP-WEB-CAP-051, CP-WEB-CAP-052, CP-WEB-SEC-331, CP-WEB-SEC-332, CP-WEB-SEC-335 | 16    | 16      | 0        | 0        | PASÓ   |
| `src/lib/trigger-file-download.test.ts`         | —                                                                                                              | 1     | 1       | 0        | 0        | PASÓ   |
| `src/lib/utils.test.ts`                         | —                                                                                                              | 2     | 2       | 0        | 0        | PASÓ   |
| `src/lib/web-push.test.ts`                      | —                                                                                                              | 2     | 2       | 0        | 0        | PASÓ   |
| `src/proxy.test.ts`                             | CP-WEB-AUTH-310, CP-WEB-CAP-024, CP-WEB-CAP-054, CP-WEB-SEC-332                                                | 18    | 18      | 0        | 0        | PASÓ   |

#### src/components/data-table

| Archivo               | CP-                                                                                                                                                                                               | Casos | Pasaron | Fallaron | Omitidos | Estado |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------- | -------- | -------- | ------ |
| `data-table.test.tsx` | CP-WEB-UI-001, CP-WEB-UI-002, CP-WEB-UI-003, CP-WEB-UI-004, CP-WEB-UI-005, CP-WEB-UI-006, CP-WEB-UI-007, CP-WEB-UI-008, CP-WEB-UI-009, CP-WEB-UI-010, CP-WEB-UI-011, CP-WEB-UI-103, CP-WEB-UI-104 | 20    | 20      | 0        | 0        | PASÓ   |

#### src/components/layout

| Archivo                              | CP-                            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ------------------------------------ | ------------------------------ | ----- | ------- | -------- | -------- | ------ |
| `admin-section-gate.test.tsx`        | CP-WEB-AUTH-112                | 5     | 5       | 0        | 0        | PASÓ   |
| `app-sidebar.test.tsx`               | CP-WEB-AUTH-112, CP-WEB-UI-102 | 8     | 8       | 0        | 0        | PASÓ   |
| `brand-gradient-background.test.tsx` | —                              | 1     | 1       | 0        | 0        | PASÓ   |
| `bulk-actions-bar.test.tsx`          | —                              | 4     | 4       | 0        | 0        | PASÓ   |
| `language-switcher.test.tsx`         | —                              | 1     | 1       | 0        | 0        | PASÓ   |
| `mode-switcher.test.tsx`             | —                              | 4     | 4       | 0        | 0        | PASÓ   |
| `nav-items.test.ts`                  | CP-WEB-UI-101                  | 5     | 5       | 0        | 0        | PASÓ   |
| `user-menu.test.tsx`                 | —                              | 1     | 1       | 0        | 0        | PASÓ   |

#### src/components/ui

| Archivo                | CP-                                                        | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ---------------------- | ---------------------------------------------------------- | ----- | ------- | -------- | -------- | ------ |
| `button.test.tsx`      | CP-WEB-A11Y-016                                            | 2     | 2       | 0        | 0        | PASÓ   |
| `empty-state.test.tsx` | CP-WEB-UI-012, CP-WEB-UI-013, CP-WEB-UI-014, CP-WEB-UI-015 | 4     | 4       | 0        | 0        | PASÓ   |
| `table.test.tsx`       | CP-WEB-A11Y-017                                            | 3     | 3       | 0        | 0        | PASÓ   |

#### src/core

| Archivo                             | CP-                                                                                                                            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ----- | ------- | -------- | -------- | ------ |
| `api-client/backend-paths.test.ts`  | CP-WEB-SEC-334                                                                                                                 | 46    | 46      | 0        | 0        | PASÓ   |
| `api-client/backend-proxy.test.ts`  | CP-WEB-AUTH-310, CP-WEB-CAP-022, CP-WEB-SEC-336                                                                                | 14    | 14      | 0        | 0        | PASÓ   |
| `api-client/client-ip.test.ts`      | CP-WEB-SEC-333, CP-WEB-SES-011                                                                                                 | 6     | 6       | 0        | 0        | PASÓ   |
| `api-client/client-token.test.ts`   | —                                                                                                                              | 17    | 17      | 0        | 0        | PASÓ   |
| `api-client/client.test.ts`         | —                                                                                                                              | 5     | 5       | 0        | 0        | PASÓ   |
| `api-client/form-errors.test.ts`    | CP-WEB-AUTH-009, CP-WEB-AUTH-010, CP-WEB-AUTH-011                                                                              | 3     | 3       | 0        | 0        | PASÓ   |
| `auth/landing.test.ts`              | CP-WEB-AUTH-116                                                                                                                | 7     | 7       | 0        | 0        | PASÓ   |
| `auth/mfa-password-forward.test.ts` | CP-WEB-MFA-006, CP-WEB-MFA-007                                                                                                 | 3     | 3       | 0        | 0        | PASÓ   |
| `auth/permissions.test.ts`          | CP-WEB-AUTH-112                                                                                                                | 13    | 13      | 0        | 0        | PASÓ   |
| `auth/refresh.test.ts`              | CP-WEB-AUTH-310, CP-WEB-SES-010                                                                                                | 35    | 35      | 0        | 0        | PASÓ   |
| `auth/rsa-encrypt.test.ts`          | —                                                                                                                              | 2     | 2       | 0        | 0        | PASÓ   |
| `auth/session.test.ts`              | —                                                                                                                              | 7     | 7       | 0        | 0        | PASÓ   |
| `captcha/config.test.ts`            | CP-WEB-CAP-010, CP-WEB-CAP-011, CP-WEB-CAP-012, CP-WEB-CAP-013, CP-WEB-CAP-014, CP-WEB-CAP-015, CP-WEB-CAP-016, CP-WEB-CAP-017 | 14    | 14      | 0        | 0        | PASÓ   |
| `config/env.test.ts`                | —                                                                                                                              | 4     | 4       | 0        | 0        | PASÓ   |
| `legal/privacy-policy.test.ts`      | —                                                                                                                              | 5     | 5       | 0        | 0        | PASÓ   |
| `logging/logger.test.ts`            | —                                                                                                                              | 4     | 4       | 0        | 0        | PASÓ   |
| `logging/redact.test.ts`            | —                                                                                                                              | 6     | 6       | 0        | 0        | PASÓ   |
| `logging/request-context.test.ts`   | —                                                                                                                              | 5     | 5       | 0        | 0        | PASÓ   |
| `providers/query-provider.test.tsx` | CP-WEB-AUTH-012, CP-WEB-AUTH-013                                                                                               | 7     | 7       | 0        | 0        | PASÓ   |

#### src/features/account-deletion

| Archivo                                        | CP-            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ---------------------------------------------- | -------------- | ----- | ------- | -------- | -------- | ------ |
| `components/account-deletion-section.test.tsx` | CP-WEB-CMP-330 | 8     | 8       | 0        | 0        | PASÓ   |

#### src/features/ai-disclosures

| Archivo                                    | CP- | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ------------------------------------------ | --- | ----- | ------- | -------- | -------- | ------ |
| `components/ai-disclosures-table.test.tsx` | —   | 5     | 5       | 0        | 0        | PASÓ   |

#### src/features/analytics

| Archivo                               | CP-           | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ------------------------------------- | ------------- | ----- | ------- | -------- | -------- | ------ |
| `components/overview-panels.test.tsx` | CP-WEB-UI-109 | 4     | 4       | 0        | 0        | PASÓ   |
| `components/overview.test.tsx`        | —             | 2     | 2       | 0        | 0        | PASÓ   |

#### src/features/audit-log

| Archivo                                       | CP- | Casos | Pasaron | Fallaron | Omitidos | Estado |
| --------------------------------------------- | --- | ----- | ------- | -------- | -------- | ------ |
| `components/audit-log-detail-dialog.test.tsx` | —   | 2     | 2       | 0        | 0        | PASÓ   |
| `components/audit-log-table.test.tsx`         | —   | 5     | 5       | 0        | 0        | PASÓ   |

#### src/features/auth

| Archivo                                    | CP-                                                                                                                            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ | ----- | ------- | -------- | -------- | ------ |
| `api.test.ts`                              | CP-WEB-AUTH-001, CP-WEB-AUTH-002, CP-WEB-AUTH-003, CP-WEB-AUTH-004                                                             | 9     | 9       | 0        | 0        | PASÓ   |
| `captcha/captcha-field.test.tsx`           | CP-WEB-CAP-055, CP-WEB-CAP-056, CP-WEB-CAP-057, CP-WEB-CAP-058, CP-WEB-CAP-063                                                 | 8     | 8       | 0        | 0        | PASÓ   |
| `captcha/captcha-forms.test.tsx`           | CP-WEB-CAP-001, CP-WEB-CAP-002, CP-WEB-CAP-003, CP-WEB-CAP-004, CP-WEB-CAP-005, CP-WEB-CAP-006, CP-WEB-CAP-007, CP-WEB-CAP-008 | 11    | 11      | 0        | 0        | PASÓ   |
| `captcha/captcha-session-actions.test.tsx` | —                                                                                                                              | 4     | 4       | 0        | 0        | PASÓ   |
| `components/forgot-password-view.test.tsx` | CP-WEB-AUTH-148                                                                                                                | 3     | 3       | 0        | 0        | PASÓ   |
| `components/link-password-view.test.tsx`   | CP-WEB-AUTH-142, CP-WEB-AUTH-143                                                                                               | 8     | 8       | 0        | 0        | PASÓ   |
| `components/login-form-mfa.test.tsx`       | CP-WEB-MFA-010, CP-WEB-MFA-011, CP-WEB-MFA-012, CP-WEB-MFA-013                                                                 | 9     | 9       | 0        | 0        | PASÓ   |
| `components/login-form.test.tsx`           | CP-WEB-AUTH-005, CP-WEB-AUTH-121, CP-WEB-AUTH-130, CP-WEB-AUTH-149, CP-WEB-AUTH-150                                            | 14    | 14      | 0        | 0        | PASÓ   |
| `components/register-form.test.tsx`        | —                                                                                                                              | 5     | 5       | 0        | 0        | PASÓ   |
| `components/verify-email-view.test.tsx`    | CP-WEB-AUTH-141                                                                                                                | 4     | 4       | 0        | 0        | PASÓ   |
| `use-link-token.test.tsx`                  | CP-WEB-AUTH-140                                                                                                                | 2     | 2       | 0        | 0        | PASÓ   |

#### src/features/browse-professionals

| Archivo                                         | CP-            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ----------------------------------------------- | -------------- | ----- | ------- | -------- | -------- | ------ |
| `components/browse-professionals-list.test.tsx` | —              | 1     | 1       | 0        | 0        | PASÓ   |
| `components/professional-detail-card.test.tsx`  | CP-WEB-ONB-004 | 3     | 3       | 0        | 0        | PASÓ   |

#### src/features/budgets

| Archivo                                                 | CP-                                                                                            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ----- | ------- | -------- | -------- | ------ |
| `components/additional-budgets-client-section.test.tsx` | CP-WEB-BUD-323, CP-WEB-BUD-324                                                                 | 2     | 2       | 0        | 0        | PASÓ   |
| `components/budget-builder.test.tsx`                    | CP-WEB-BUD-301, CP-WEB-BUD-302, CP-WEB-BUD-303, CP-WEB-BUD-304, CP-WEB-BUD-305                 | 5     | 5       | 0        | 0        | PASÓ   |
| `components/budget-comparator.test.tsx`                 | CP-WEB-BUD-311, CP-WEB-BUD-312, CP-WEB-BUD-313, CP-WEB-BUD-314, CP-WEB-BUD-315, CP-WEB-BUD-321 | 6     | 6       | 0        | 0        | PASÓ   |
| `components/pro-additional-budget-screen.test.tsx`      | CP-WEB-BUD-325                                                                                 | 2     | 2       | 0        | 0        | PASÓ   |
| `components/pro-budget-screen.test.tsx`                 | CP-WEB-BUD-319, CP-WEB-BUD-320                                                                 | 2     | 2       | 0        | 0        | PASÓ   |
| `schemas.test.ts`                                       | CP-WEB-BUD-322                                                                                 | 3     | 3       | 0        | 0        | PASÓ   |

#### src/features/categories

| Archivo                                    | CP-            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ------------------------------------------ | -------------- | ----- | ------- | -------- | -------- | ------ |
| `components/categories-table.test.tsx`     | CP-WEB-CAT-104 | 7     | 7       | 0        | 0        | PASÓ   |
| `components/category-detail-view.test.tsx` | —              | 2     | 2       | 0        | 0        | PASÓ   |
| `components/category-form-dialog.test.tsx` | —              | 4     | 4       | 0        | 0        | PASÓ   |
| `components/category-label.test.tsx`       | —              | 3     | 3       | 0        | 0        | PASÓ   |

#### src/features/consent-audit

| Archivo                                                  | CP-              | Casos | Pasaron | Fallaron | Omitidos | Estado |
| -------------------------------------------------------- | ---------------- | ----- | ------- | -------- | -------- | ------ |
| `components/consent-audit-tabs.test.tsx`                 | —                | 2     | 2       | 0        | 0        | PASÓ   |
| `components/content-consent-grants-audit-table.test.tsx` | CP-WEB-ADMIN-012 | 4     | 4       | 0        | 0        | PASÓ   |
| `components/user-consents-audit-table.test.tsx`          | CP-WEB-ADMIN-011 | 3     | 3       | 0        | 0        | PASÓ   |

#### src/features/contracts

| Archivo                                    | CP-                                                                                            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------- | ----- | ------- | -------- | -------- | ------ |
| `components/contract-detail-view.test.tsx` | CP-WEB-CTR-301, CP-WEB-CTR-302, CP-WEB-CTR-303, CP-WEB-CTR-304, CP-WEB-CTR-305, CP-WEB-CTR-306 | 6     | 6       | 0        | 0        | PASÓ   |
| `components/contracts-table.test.tsx`      | CP-WEB-ADMIN-005                                                                               | 4     | 4       | 0        | 0        | PASÓ   |
| `components/my-contracts-table.test.tsx`   | CP-WEB-CTR-307, CP-WEB-CTR-308                                                                 | 2     | 2       | 0        | 0        | PASÓ   |

#### src/features/countries

| Archivo                                | CP-                                | Casos | Pasaron | Fallaron | Omitidos | Estado |
| -------------------------------------- | ---------------------------------- | ----- | ------- | -------- | -------- | ------ |
| `components/country-combobox.test.tsx` | CP-WEB-ADMIN-009, CP-WEB-ADMIN-010 | 2     | 2       | 0        | 0        | PASÓ   |

#### src/features/data-retention-policies

| Archivo                                        | CP-              | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ---------------------------------------------- | ---------------- | ----- | ------- | -------- | -------- | ------ |
| `components/retention-policies-table.test.tsx` | CP-WEB-ADMIN-005 | 4     | 4       | 0        | 0        | PASÓ   |

#### src/features/disputes

| Archivo                                        | CP-                                                                                            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------- | ----- | ------- | -------- | -------- | ------ |
| `components/disputes-queue-table.test.tsx`     | CP-WEB-PAY-341, CP-WEB-PAY-342, CP-WEB-PAY-343, CP-WEB-PAY-344                                 | 4     | 4       | 0        | 0        | PASÓ   |
| `components/payment-disputes-section.test.tsx` | CP-WEB-PAY-331, CP-WEB-PAY-332, CP-WEB-PAY-333, CP-WEB-PAY-334, CP-WEB-PAY-335, CP-WEB-PAY-336 | 6     | 6       | 0        | 0        | PASÓ   |

#### src/features/edit-rating

| Archivo                                     | CP-            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ------------------------------------------- | -------------- | ----- | ------- | -------- | -------- | ------ |
| `components/service-rating-action.test.tsx` | CP-WEB-RAT-308 | 4     | 4       | 0        | 0        | PASÓ   |

#### src/features/global-search

| Archivo                             | CP- | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ----------------------------------- | --- | ----- | ------- | -------- | -------- | ------ |
| `components/global-search.test.tsx` | —   | 20    | 20      | 0        | 0        | PASÓ   |
| `match.test.ts`                     | —   | 4     | 4       | 0        | 0        | PASÓ   |
| `recent.test.ts`                    | —   | 3     | 3       | 0        | 0        | PASÓ   |

#### src/features/legal-document-versions

| Archivo                                             | CP-              | Casos | Pasaron | Fallaron | Omitidos | Estado |
| --------------------------------------------------- | ---------------- | ----- | ------- | -------- | -------- | ------ |
| `components/legal-document-versions-table.test.tsx` | CP-WEB-ADMIN-005 | 4     | 4       | 0        | 0        | PASÓ   |

#### src/features/locations

| Archivo                                         | CP-                                            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ----------------------------------------------- | ---------------------------------------------- | ----- | ------- | -------- | -------- | ------ |
| `components/locations-explorer.test.tsx`        | —                                              | 1     | 1       | 0        | 0        | PASÓ   |
| `components/locations-map.test.tsx`             | CP-WEB-LOC-001, CP-WEB-LOC-002, CP-WEB-LOC-003 | 3     | 3       | 0        | 0        | PASÓ   |
| `components/nearby-search-form.test.tsx`        | CP-WEB-LOC-005                                 | 3     | 3       | 0        | 0        | PASÓ   |
| `components/online-professionals-stat.test.tsx` | —                                              | 2     | 2       | 0        | 0        | PASÓ   |

#### src/features/manual-refunds

| Archivo                                    | CP-                                            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ------------------------------------------ | ---------------------------------------------- | ----- | ------- | -------- | -------- | ------ |
| `components/manual-refunds-table.test.tsx` | CP-WEB-PAY-351, CP-WEB-PAY-352, CP-WEB-PAY-353 | 3     | 3       | 0        | 0        | PASÓ   |

#### src/features/material-catalog

| Archivo                                      | CP-              | Casos | Pasaron | Fallaron | Omitidos | Estado |
| -------------------------------------------- | ---------------- | ----- | ------- | -------- | -------- | ------ |
| `components/material-catalog-table.test.tsx` | CP-WEB-ADMIN-005 | 4     | 4       | 0        | 0        | PASÓ   |

#### src/features/mfa

| Archivo                            | CP-                                                                                            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ---------------------------------- | ---------------------------------------------------------------------------------------------- | ----- | ------- | -------- | -------- | ------ |
| `components/mfa-settings.test.tsx` | CP-WEB-MFA-014, CP-WEB-MFA-015, CP-WEB-MFA-016, CP-WEB-MFA-017, CP-WEB-MFA-018, CP-WEB-MFA-019 | 9     | 9       | 0        | 0        | PASÓ   |

#### src/features/my-profile

| Archivo                             | CP- | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ----------------------------------- | --- | ----- | ------- | -------- | -------- | ------ |
| `components/avatar-upload.test.tsx` | —   | 2     | 2       | 0        | 0        | PASÓ   |
| `components/profile-form.test.tsx`  | —   | 2     | 2       | 0        | 0        | PASÓ   |

#### src/features/my-ratings

| Archivo                                    | CP- | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ------------------------------------------ | --- | ----- | ------- | -------- | -------- | ------ |
| `components/my-rating-stats-card.test.tsx` | —   | 2     | 2       | 0        | 0        | PASÓ   |

#### src/features/my-services

| Archivo                                        | CP-                                                            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ---------------------------------------------- | -------------------------------------------------------------- | ----- | ------- | -------- | -------- | ------ |
| `components/client-home-services.test.tsx`     | CP-WEB-UI-106                                                  | 4     | 4       | 0        | 0        | PASÓ   |
| `components/client-service-view.test.tsx`      | CP-WEB-BUD-316, CP-WEB-BUD-317, CP-WEB-BUD-318, CP-WEB-BUD-326 | 4     | 4       | 0        | 0        | PASÓ   |
| `components/my-client-services-table.test.tsx` | —                                                              | 1     | 1       | 0        | 0        | PASÓ   |

#### src/features/notifications

| Archivo                                        | CP-              | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ---------------------------------------------- | ---------------- | ----- | ------- | -------- | -------- | ------ |
| `components/new-notification-button.test.tsx`  | —                | 2     | 2       | 0        | 0        | PASÓ   |
| `components/new-notification-dialog.test.tsx`  | —                | 2     | 2       | 0        | 0        | PASÓ   |
| `components/notification-bell.test.tsx`        | —                | 4     | 4       | 0        | 0        | PASÓ   |
| `components/notifications-table.test.tsx`      | CP-WEB-ADMIN-005 | 7     | 7       | 0        | 0        | PASÓ   |
| `components/push-subscription-toggle.test.tsx` | —                | 5     | 5       | 0        | 0        | PASÓ   |

#### src/features/payment-methods

| Archivo                                    | CP-                                                                                                            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------- | ----- | ------- | -------- | -------- | ------ |
| `components/payment-methods-view.test.tsx` | CP-WEB-PAY-311, CP-WEB-PAY-312, CP-WEB-PAY-313, CP-WEB-PAY-314, CP-WEB-PAY-315, CP-WEB-PAY-316, CP-WEB-PAY-317 | 7     | 7       | 0        | 0        | PASÓ   |

#### src/features/payments

| Archivo                                      | CP-                                                                                                                    | Casos | Pasaron | Fallaron | Omitidos | Estado |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----- | ------- | -------- | -------- | ------ |
| `components/checkout-frame.test.tsx`         | CP-WEB-GW-201, CP-WEB-GW-202, CP-WEB-GW-203, CP-WEB-GW-204, CP-WEB-GW-205, CP-WEB-GW-206                               | 7     | 7       | 0        | 0        | PASÓ   |
| `components/checkout-screen.test.tsx`        | CP-WEB-GW-211, CP-WEB-GW-212, CP-WEB-GW-213, CP-WEB-GW-214, CP-WEB-GW-215, CP-WEB-GW-216, CP-WEB-GW-217, CP-WEB-GW-218 | 8     | 8       | 0        | 0        | PASÓ   |
| `components/my-payment-detail-view.test.tsx` | —                                                                                                                      | 6     | 6       | 0        | 0        | PASÓ   |
| `components/my-payments-table.test.tsx`      | —                                                                                                                      | 6     | 6       | 0        | 0        | PASÓ   |
| `components/payment-detail-view.test.tsx`    | CP-WEB-PAY-205, CP-WEB-PAY-206, CP-WEB-UI-107                                                                          | 10    | 10      | 0        | 0        | PASÓ   |
| `components/payment-receipt.test.tsx`        | CP-WEB-PAY-371, CP-WEB-PAY-372, CP-WEB-PAY-373, CP-WEB-PAY-374                                                         | 4     | 4       | 0        | 0        | PASÓ   |
| `components/payments-table.test.tsx`         | CP-WEB-ADMIN-005                                                                                                       | 10    | 10      | 0        | 0        | PASÓ   |
| `components/tip-card.test.tsx`               | CP-WEB-PAY-361, CP-WEB-PAY-362, CP-WEB-PAY-363, CP-WEB-PAY-364, CP-WEB-PAY-365                                         | 5     | 5       | 0        | 0        | PASÓ   |

#### src/features/professional-application

| Archivo                                             | CP- | Casos | Pasaron | Fallaron | Omitidos | Estado |
| --------------------------------------------------- | --- | ----- | ------- | -------- | -------- | ------ |
| `components/professional-application-form.test.tsx` | —   | 3     | 3       | 0        | 0        | PASÓ   |
| `components/recruit-professional-cta.test.tsx`      | —   | 2     | 2       | 0        | 0        | PASÓ   |

#### src/features/professional-document-types

| Archivo                                                 | CP-              | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ------------------------------------------------------- | ---------------- | ----- | ------- | -------- | -------- | ------ |
| `components/professional-document-types-table.test.tsx` | CP-WEB-ADMIN-005 | 4     | 4       | 0        | 0        | PASÓ   |

#### src/features/professional-documents

| Archivo                                                  | CP-                            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| -------------------------------------------------------- | ------------------------------ | ----- | ------- | -------- | -------- | ------ |
| `components/document-review-dialog.test.tsx`             | CP-WEB-IMG-005                 | 6     | 6       | 0        | 0        | PASÓ   |
| `components/my-documents-upload.test.tsx`                | CP-WEB-ONB-001, CP-WEB-ONB-002 | 5     | 5       | 0        | 0        | PASÓ   |
| `components/professional-documents-history-tab.test.tsx` | —                              | 4     | 4       | 0        | 0        | PASÓ   |
| `components/review-queue-table.test.tsx`                 | CP-WEB-ADMIN-005               | 4     | 4       | 0        | 0        | PASÓ   |

#### src/features/professional-portfolio

| Archivo                                            | CP-              | Casos | Pasaron | Fallaron | Omitidos | Estado |
| -------------------------------------------------- | ---------------- | ----- | ------- | -------- | -------- | ------ |
| `components/my-portfolio-manager.test.tsx`         | CP-WEB-ONB-003   | 4     | 4       | 0        | 0        | PASÓ   |
| `components/portfolio-review-queue-table.test.tsx` | CP-WEB-ADMIN-005 | 7     | 7       | 0        | 0        | PASÓ   |
| `components/public-portfolio-gallery.test.tsx`     | —                | 2     | 2       | 0        | 0        | PASÓ   |

#### src/features/professional-profile

| Archivo                                          | CP-            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ------------------------------------------------ | -------------- | ----- | ------- | -------- | -------- | ------ |
| `components/professional-gate.test.tsx`          | CP-WEB-ONB-006 | 4     | 4       | 0        | 0        | PASÓ   |
| `components/professional-profile-form.test.tsx`  | —              | 1     | 1       | 0        | 0        | PASÓ   |
| `components/professional-status-banner.test.tsx` | CP-WEB-ONB-005 | 3     | 3       | 0        | 0        | PASÓ   |

#### src/features/professional-ratings

| Archivo                                              | CP- | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ---------------------------------------------------- | --- | ----- | ------- | -------- | -------- | ------ |
| `components/professional-rating-stats-card.test.tsx` | —   | 2     | 2       | 0        | 0        | PASÓ   |
| `components/rate-client-dialog.test.tsx`             | —   | 1     | 1       | 0        | 0        | PASÓ   |

#### src/features/professional-requests

| Archivo                                      | CP-            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| -------------------------------------------- | -------------- | ----- | ------- | -------- | -------- | ------ |
| `components/pending-services-table.test.tsx` | CP-WEB-MKT-001 | 3     | 3       | 0        | 0        | PASÓ   |

#### src/features/professional-services

| Archivo                                 | CP-                            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| --------------------------------------- | ------------------------------ | ----- | ------- | -------- | -------- | ------ |
| `components/my-services-table.test.tsx` | CP-WEB-BUD-326, CP-WEB-MKT-002 | 3     | 3       | 0        | 0        | PASÓ   |

#### src/features/professionals

| Archivo                                              | CP-                                           | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ---------------------------------------------------- | --------------------------------------------- | ----- | ------- | -------- | -------- | ------ |
| `components/professional-detail-view.test.tsx`       | CP-WEB-ONB-007, CP-WEB-ONB-009, CP-WEB-UI-108 | 6     | 6       | 0        | 0        | PASÓ   |
| `components/professional-status-history.test.tsx`    | CP-WEB-ONB-010                                | 4     | 4       | 0        | 0        | PASÓ   |
| `components/professionals-table.test.tsx`            | CP-WEB-ADMIN-003, CP-WEB-ADMIN-004            | 10    | 10      | 0        | 0        | PASÓ   |
| `components/reactivate-professional-dialog.test.tsx` | CP-WEB-ONB-009                                | 4     | 4       | 0        | 0        | PASÓ   |
| `components/suspend-professional-dialog.test.tsx`    | CP-WEB-ONB-008                                | 3     | 3       | 0        | 0        | PASÓ   |
| `components/verify-professional-dialog.test.tsx`     | CP-WEB-ONB-008                                | 4     | 4       | 0        | 0        | PASÓ   |
| `rules.test.ts`                                      | CP-WEB-ONB-007, CP-WEB-ONB-009                | 3     | 3       | 0        | 0        | PASÓ   |

#### src/features/promotions

| Archivo                                     | CP-                                                            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ------------------------------------------- | -------------------------------------------------------------- | ----- | ------- | -------- | -------- | ------ |
| `components/coupon-box.test.tsx`            | CP-WEB-PAY-321, CP-WEB-PAY-322, CP-WEB-PAY-323, CP-WEB-PAY-324 | 4     | 4       | 0        | 0        | PASÓ   |
| `components/new-promotion-button.test.tsx`  | —                                                              | 2     | 2       | 0        | 0        | PASÓ   |
| `components/promotion-detail-view.test.tsx` | —                                                              | 2     | 2       | 0        | 0        | PASÓ   |
| `components/promotion-form-dialog.test.tsx` | CP-WEB-ADMIN-006, CP-WEB-ADMIN-007, CP-WEB-ADMIN-008           | 3     | 3       | 0        | 0        | PASÓ   |
| `components/promotions-table.test.tsx`      | CP-WEB-ADMIN-002                                               | 4     | 4       | 0        | 0        | PASÓ   |
| `hooks.test.tsx`                            | CP-WEB-PAY-201, CP-WEB-PAY-202, CP-WEB-PAY-203, CP-WEB-PAY-204 | 4     | 4       | 0        | 0        | PASÓ   |

#### src/features/rate-professional

| Archivo                                        | CP-            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ---------------------------------------------- | -------------- | ----- | ------- | -------- | -------- | ------ |
| `components/rate-professional-dialog.test.tsx` | CP-WEB-CMP-329 | 4     | 4       | 0        | 0        | PASÓ   |

#### src/features/ratings

| Archivo                             | CP-                              | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ----------------------------------- | -------------------------------- | ----- | ------- | -------- | -------- | ------ |
| `components/ratings-table.test.tsx` | CP-WEB-ADMIN-005, CP-WEB-RAT-309 | 10    | 10      | 0        | 0        | PASÓ   |

#### src/features/refund-requests

| Archivo                                               | CP-            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ----------------------------------------------------- | -------------- | ----- | ------- | -------- | -------- | ------ |
| `components/admin-refund-requests-table.test.tsx`     | CP-WEB-PAY-502 | 5     | 5       | 0        | 0        | PASÓ   |
| `components/payment-refund-requests-section.test.tsx` | CP-WEB-PAY-507 | 4     | 4       | 0        | 0        | PASÓ   |
| `components/refund-request-detail-view.test.tsx`      | CP-WEB-PAY-504 | 5     | 5       | 0        | 0        | PASÓ   |
| `schemas.test.ts`                                     | CP-WEB-PAY-500 | 2     | 2       | 0        | 0        | PASÓ   |

#### src/features/request-service

| Archivo                                    | CP-             | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ------------------------------------------ | --------------- | ----- | ------- | -------- | -------- | ------ |
| `components/location-picker-map.test.tsx`  | CP-WEB-A11Y-013 | 1     | 1       | 0        | 0        | PASÓ   |
| `components/request-service-form.test.tsx` | CP-WEB-UI-105   | 4     | 4       | 0        | 0        | PASÓ   |

#### src/features/roles-permission

| Archivo                                  | CP-              | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ---------------------------------------- | ---------------- | ----- | ------- | -------- | -------- | ------ |
| `components/new-role-button.test.tsx`    | —                | 2     | 2       | 0        | 0        | PASÓ   |
| `components/permissions-picker.test.tsx` | —                | 3     | 3       | 0        | 0        | PASÓ   |
| `components/role-detail-view.test.tsx`   | —                | 2     | 2       | 0        | 0        | PASÓ   |
| `components/role-form-dialog.test.tsx`   | —                | 2     | 2       | 0        | 0        | PASÓ   |
| `components/roles-table.test.tsx`        | CP-WEB-ADMIN-005 | 3     | 3       | 0        | 0        | PASÓ   |

#### src/features/service-progress

| Archivo                                        | CP- | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ---------------------------------------------- | --- | ----- | ------- | -------- | -------- | ------ |
| `components/service-progress-section.test.tsx` | —   | 4     | 4       | 0        | 0        | PASÓ   |

#### src/features/services

| Archivo                                   | CP-              | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ----------------------------------------- | ---------------- | ----- | ------- | -------- | -------- | ------ |
| `components/service-detail-view.test.tsx` | —                | 2     | 2       | 0        | 0        | PASÓ   |
| `components/services-table.test.tsx`      | CP-WEB-ADMIN-005 | 4     | 4       | 0        | 0        | PASÓ   |

#### src/features/sessions

| Archivo                             | CP-                                                                                                                            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ----- | ------- | -------- | -------- | ------ |
| `components/sessions-list.test.tsx` | CP-WEB-SES-002, CP-WEB-SES-003, CP-WEB-SES-004, CP-WEB-SES-005, CP-WEB-SES-006, CP-WEB-SES-007, CP-WEB-SES-008, CP-WEB-SES-009 | 8     | 8       | 0        | 0        | PASÓ   |
| `user-agent.test.ts`                | CP-WEB-SES-001                                                                                                                 | 14    | 14      | 0        | 0        | PASÓ   |

#### src/features/tracking

| Archivo                                          | CP-            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ------------------------------------------------ | -------------- | ----- | ------- | -------- | -------- | ------ |
| `components/professional-tracking-card.test.tsx` | —              | 11    | 11      | 0        | 0        | PASÓ   |
| `use-professional-tracking.test.tsx`             | CP-WEB-TRK-320 | 8     | 8       | 0        | 0        | PASÓ   |

#### src/features/uploads

| Archivo                               | CP-                                                            | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ------------------------------------- | -------------------------------------------------------------- | ----- | ------- | -------- | -------- | ------ |
| `components/presigned-image.test.tsx` | CP-WEB-IMG-001, CP-WEB-IMG-002, CP-WEB-IMG-003, CP-WEB-IMG-004 | 5     | 5       | 0        | 0        | PASÓ   |

#### src/features/users

| Archivo                                  | CP-              | Casos | Pasaron | Fallaron | Omitidos | Estado |
| ---------------------------------------- | ---------------- | ----- | ------- | -------- | -------- | ------ |
| `components/user-combobox.test.tsx`      | CP-WEB-AUTH-128  | 1     | 1       | 0        | 0        | PASÓ   |
| `components/user-detail-dialog.test.tsx` | —                | 2     | 2       | 0        | 0        | PASÓ   |
| `components/user-detail-view.test.tsx`   | —                | 2     | 2       | 0        | 0        | PASÓ   |
| `components/users-table.test.tsx`        | CP-WEB-ADMIN-001 | 4     | 4       | 0        | 0        | PASÓ   |

## 3. Defectos encontrados

Ninguno.

## 4. Desvíos y observaciones

- Contexto: migración al contrato del backend que expone solo `referenceId` (UUID). Tipos regenerados con
  `pnpm generate:api-types` contra el backend local (`http://localhost:3100/tekoapp-backend/api`).
- Tests adaptados (sin casos nuevos de negocio): handlers y fixtures de MSW sin `id` numérico, rutas con
  `:referenceId`, aserciones de la referencia abreviada (`#a1b2c3d4`) en pagos y calificaciones, y detalle de
  categorías/roles/servicios por referenceId. Casos nuevos: `formatShortReference` en `src/lib/formatters.test.ts`
  (referencia abreviada y guion sin referencia).
- `global-search.test.tsx` («abre el formulario de alta de categoría»): la aserción de "paleta cerrada" buscaba
  cualquier `combobox`; el diálogo de categoría ahora tiene su propio selector (categoría padre), así que se
  verifica que desaparezca el input de la paleta.
- `pnpm lint` y `pnpm check:types` en 0 errores y 0 warnings. Sin flakies ni omitidos.
- Salida del runner: aviso de Vite sobre `configLoader: 'native'` (sintaxis ESM en `vitest.config.ts`), previo a
  este cambio y ajeno a él.

## 5. Evidencia

- JSON crudo de vitest: `test/qa/informes/artefactos/unit.json` (ignorado por git, regenerable).
- Cobertura HTML: `test/qa/informes/artefactos/unit-coverage/index.html` (ignorado por git).

## 6. Veredicto

**APROBADO.** 1016 de 1016 casos en verde, sin señales bloqueantes.

## 7. Logs de servicios

No aplica: las pruebas unitarias corren en jsdom y no levantan servicios.

### Explicación de señales

_Sin señales bloqueantes._
