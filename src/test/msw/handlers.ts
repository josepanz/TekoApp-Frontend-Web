import { aiDisclosuresHandlers } from './handlers/ai-disclosures';
import { analyticsHandlers } from './handlers/analytics';
import { authHandlers } from './handlers/auth';
import { categoriesHandlers } from './handlers/categories';
import { countriesHandlers } from './handlers/countries';
import { legalConsentsHandlers } from './handlers/legal-consents';
import { locationsHandlers } from './handlers/locations';
import { mfaHandlers } from './handlers/mfa';
import { myProfileHandlers } from './handlers/my-profile';
import { notificationsHandlers } from './handlers/notifications';
import { paymentsHandlers } from './handlers/payments';
import { professionalsHandlers } from './handlers/professionals';
import { promotionsHandlers } from './handlers/promotions';
import { ratingsHandlers } from './handlers/ratings';
import { refundRequestsHandlers } from './handlers/refund-requests';
import { rolesHandlers } from './handlers/roles';
import { serviceProgressHandlers } from './handlers/service-progress';
import { servicesHandlers } from './handlers/services';
import { usersHandlers } from './handlers/users';

// Agrega acá los handlers de cada dominio a medida que se implementan
// (ver src/test/msw/handlers/*.ts) — nunca handlers inline duplicados por archivo de test.
export const handlers = [
  ...authHandlers,
  ...analyticsHandlers,
  ...usersHandlers,
  ...locationsHandlers,
  ...mfaHandlers,
  ...professionalsHandlers,
  ...servicesHandlers,
  ...paymentsHandlers,
  ...refundRequestsHandlers,
  ...promotionsHandlers,
  ...ratingsHandlers,
  ...rolesHandlers,
  ...categoriesHandlers,
  ...countriesHandlers,
  ...notificationsHandlers,
  ...myProfileHandlers,
  ...aiDisclosuresHandlers,
  ...serviceProgressHandlers,
  ...legalConsentsHandlers,
];
