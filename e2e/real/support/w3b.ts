/**
 * Helpers de la ola W3b (pantallas faltantes en Web) para los specs `e2e/real/w3b-*`. Preparan por
 * API (BFF `/api/backend/*`) el estado previo que la pantalla bajo prueba NO crea, para que cada
 * caso ejercite por la UI solo su propia pantalla. Todo contra el stack e2e LOCAL del backend.
 */
import { expect, type APIRequestContext } from '@playwright/test';
import {
  be,
  budgetBody,
  budgetPath,
  completeServiceApi,
  createServiceApi,
  json,
  myProfessionalRef,
  RUN,
} from './w3';

export { RUN };

export interface BudgetOptionApi {
  referenceId: string;
  label: string;
  totalPrice: number;
  isSelected: boolean;
}

/** El cliente publica un servicio; el pro oferta y carga el presupuesto Basico/Premium. */
export async function serviceWithBudgetApi(
  cliente: APIRequestContext,
  pro: APIRequestContext,
  label: string,
) {
  const title = `E2E W3B ${RUN} ${label}`;
  const svc = await createServiceApi(cliente, title);
  const offerRes = await pro.post(be(`services/${svc.referenceId}/requests`), {
    data: { proposedPrice: 80000, message: 'Presupuesto e2e' },
  });
  expect(offerRes.status(), 'oferta del pro').toBe(201);
  const offerRef = (await json<{ referenceId: string }>(offerRes))!.referenceId;
  const put = await pro.put(be(budgetPath(svc.referenceId, offerRef)), {
    data: budgetBody(),
  });
  expect(put.status(), 'PUT presupuesto').toBe(200);
  return { title, ref: svc.referenceId, offerRef };
}

export async function listOptionsApi(
  who: APIRequestContext,
  ref: string,
  offerRef: string,
): Promise<BudgetOptionApi[]> {
  const res = await who.get(be(budgetPath(ref, offerRef)));
  expect(res.status(), 'GET opciones').toBe(200);
  return (await json<{ data: BudgetOptionApi[] }>(res))!.data;
}

export interface ContractApi {
  referenceId: string;
  status: string;
}

/** Elige la opcion `choose` por API y genera el contrato (queda PENDING_CLIENT_SIGNATURE). */
export async function contractedServiceApi(
  cliente: APIRequestContext,
  pro: APIRequestContext,
  label: string,
  choose = 'Premium',
) {
  const s = await serviceWithBudgetApi(cliente, pro, label);
  const options = await listOptionsApi(cliente, s.ref, s.offerRef);
  const option = options.find((o) => o.label === choose)!;
  const sel = await cliente.patch(
    be(`${budgetPath(s.ref, s.offerRef)}/${option.referenceId}/select`),
  );
  expect(sel.status(), `elegir ${choose}`).toBe(200);
  const gen = await cliente.post(
    be(`budget-options/${option.referenceId}/generate-contract`),
  );
  expect(gen.status(), 'generar contrato').toBe(201);
  return { ...s, option, contract: (await json<ContractApi>(gen))! };
}

export const signApi = (
  who: APIRequestContext,
  contractRef: string,
  fullName: string,
) =>
  who.post(be(`contracts/${contractRef}/sign`), {
    data: { fullName, accepted: true },
  });

/** Servicio con presupuesto elegido, contrato firmado por ambos y trabajo COMPLETED. */
export async function completedContractedServiceApi(
  cliente: APIRequestContext,
  pro: APIRequestContext,
  label: string,
) {
  const c = await contractedServiceApi(cliente, pro, label);
  expect(
    (await signApi(cliente, c.contract.referenceId, 'Cliente A')).status(),
  ).toBe(201);
  expect(
    (await signApi(pro, c.contract.referenceId, 'Pro Aprobado')).status(),
  ).toBe(201);
  await completeServiceStepsApi(pro, c.ref);
  return c;
}

/** El servicio ya esta ACCEPTED (por el select): el pro solo lo inicia y completa. */
export async function completeServiceStepsApi(
  pro: APIRequestContext,
  ref: string,
): Promise<void> {
  for (const step of ['start', 'complete']) {
    const res = await pro.post(be(`services/${ref}/${step}`));
    expect(res.status(), `${step} ${ref}`).toBe(201);
  }
}

export { completeServiceApi, myProfessionalRef };

export interface PaidService {
  ref: string;
  title: string;
  paymentRef: string;
  amount: number;
  totalAmount: number;
}

/**
 * Servicio COMPLETED y PAGADO de punta a punta por API contra la pasarela fake: crea el pago, abre la
 * sesion de checkout y aprueba con el mismo endpoint que usa el iframe del fake. Queda COMPLETED.
 */
export async function paidServiceApi(
  cliente: APIRequestContext,
  pro: APIRequestContext,
  label: string,
): Promise<PaidService> {
  const c = await completedContractedServiceApi(cliente, pro, label);
  const proRef = await myProfessionalRef(pro);
  const amount = 270000;
  const payRes = await cliente.post(be('payments'), {
    data: {
      serviceId: c.ref,
      professionalId: proRef,
      amount,
      currencyCode: 'PYG',
      paymentMethod: 'CREDIT_CARD',
      paymentProvider: 'DINELCO',
      isRecurring: false,
    },
  });
  expect(payRes.status(), 'crear pago').toBe(201);
  const payment = (await json<{ referenceId: string; totalAmount: number }>(
    payRes,
  ))!;
  const session = (await json<{
    sessionId: string;
    integrityToken: string;
    checkoutOrigin: string;
  }>(
    await cliente.post(be(`payments/${payment.referenceId}/checkout-session`)),
  ))!;
  const decision = await cliente.post(
    `${session.checkoutOrigin}/tekoapp-backend/api/v1/payment-gateway/fake/sessions/${session.sessionId}/decision`,
    { data: { token: session.integrityToken, decision: 'APPROVED' } },
  );
  expect(decision.status(), 'aprobar en el fake').toBeLessThan(300);
  const status = (await json<{ status: string }>(
    await cliente.get(be(`payments/${payment.referenceId}/status`)),
  ))!;
  expect(status.status).toBe('COMPLETED');
  return {
    ref: c.ref,
    title: c.title,
    paymentRef: payment.referenceId,
    amount,
    totalAmount: payment.totalAmount,
  };
}
