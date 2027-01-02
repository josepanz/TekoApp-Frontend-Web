import { apiFetch } from '@/core/api-client/client';
import type { components } from '@/core/api-client/types.generated';

export type BudgetOption = components['schemas']['BudgetOptionResponseDTO'];
export type BudgetLineItem = components['schemas']['BudgetLineItemResponseDTO'];
export type BudgetLineItemType = BudgetLineItem['itemType'];
export type BudgetLineItemSelectionType = BudgetLineItem['selectionType'];
export type BudgetOptionInput = components['schemas']['BudgetOptionInputDTO'];
export type SelectBudgetItemsDto =
  components['schemas']['SelectBudgetItemsRequestDTO'];
export type ReplaceBudgetOptionsDto =
  components['schemas']['ReplaceBudgetOptionsRequestDTO'];
export type ServiceOffer =
  components['schemas']['ServiceRequestDetailResponseDTO'];
export type CreateServiceOfferDto =
  components['schemas']['CreateServiceRequestRequestDTO'];
export type Contract = components['schemas']['ContractResponseDTO'];

// Todos estos paths cuelgan de `/services/:id/...` donde `:id` es `Services.referenceId`, y la
// opción de presupuesto cuelga de la oferta (`requestId` = referenceId de la ServiceRequest).
const budgetPath = (serviceId: string, requestId: string) =>
  `services/${serviceId}/requests/${requestId}/budget-options`;

// GET devuelve `{ data: BudgetOption[] }` (envelope del backend + wrapper propio del recurso).
export async function getBudgetOptions(
  serviceId: string,
  requestId: string,
): Promise<BudgetOption[]> {
  const res = await apiFetch<{ data: BudgetOption[] }>(
    budgetPath(serviceId, requestId),
  );
  return res.data;
}

export async function replaceBudgetOptions(
  serviceId: string,
  requestId: string,
  dto: ReplaceBudgetOptionsDto,
): Promise<BudgetOption[]> {
  const res = await apiFetch<{ data: BudgetOption[] }>(
    budgetPath(serviceId, requestId),
    { method: 'PUT', body: JSON.stringify(dto) },
  );
  return res.data;
}

// H-06: el cliente manda los opcionales y la alternativa de cada grupo que eligió; el total lo
// calcula el backend y vuelve en la opción (nunca se manda un monto).
export function selectBudgetOption(
  serviceId: string,
  requestId: string,
  optionId: string,
  dto: SelectBudgetItemsDto = {},
): Promise<BudgetOption> {
  return apiFetch<BudgetOption>(
    `${budgetPath(serviceId, requestId)}/${optionId}/select`,
    { method: 'PATCH', body: JSON.stringify(dto) },
  );
}

// ─── Presupuestos adicionales (H-06): trabajo real encontrado después de aceptar ───────────────
const additionalPath = (serviceId: string) =>
  `services/${serviceId}/additional-budgets`;

export async function getAdditionalBudgets(
  serviceId: string,
): Promise<BudgetOption[]> {
  const res = await apiFetch<{ data: BudgetOption[] }>(
    additionalPath(serviceId),
  );
  return res.data;
}

export function createAdditionalBudget(
  serviceId: string,
  dto: BudgetOptionInput,
): Promise<BudgetOption> {
  return apiFetch<BudgetOption>(additionalPath(serviceId), {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

export function acceptAdditionalBudget(
  serviceId: string,
  budgetId: string,
  dto: SelectBudgetItemsDto,
): Promise<BudgetOption> {
  return apiFetch<BudgetOption>(
    `${additionalPath(serviceId)}/${budgetId}/accept`,
    { method: 'POST', body: JSON.stringify(dto) },
  );
}

export function rejectAdditionalBudget(
  serviceId: string,
  budgetId: string,
): Promise<BudgetOption> {
  return apiFetch<BudgetOption>(
    `${additionalPath(serviceId)}/${budgetId}/reject`,
    { method: 'POST' },
  );
}

// POST /services/:id/requests — el profesional ofrece sobre un servicio PENDING. Un segundo POST
// del mismo profesional responde 409 y el backend no deja listar las ofertas propias (DEF-BE-053),
// por eso el `referenceId` de la oferta viaja en la URL del builder.
export function createServiceOffer(
  serviceId: string,
  dto: CreateServiceOfferDto,
): Promise<ServiceOffer> {
  return apiFetch<ServiceOffer>(`services/${serviceId}/requests`, {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

// `professional.user` (nombre y apellido) ya viene tipado desde DEF-BE-054; description y
// averageRating siguen llegando de la fila completa del profesional aunque el Swagger no los declare.
export type ServiceOfferWithProfessional = Omit<
  ServiceOffer,
  'professional'
> & {
  professional?: NonNullable<ServiceOffer['professional']> & {
    description?: string | null;
    averageRating?: number;
  };
};

// GET /services/:id/requests — el cliente dueño (o staff) ve todas las ofertas; un profesional solo las suyas (DEF-BE-053).
export async function getServiceOffers(
  serviceId: string,
): Promise<ServiceOfferWithProfessional[]> {
  const res = await apiFetch<{ data: ServiceOfferWithProfessional[] }>(
    `services/${serviceId}/requests`,
  );
  return res.data;
}

// POST /budget-options/:referenceId/generate-contract — cliente dueño, sobre la opción ya elegida.
export function generateContract(optionId: string): Promise<Contract> {
  return apiFetch<Contract>(`budget-options/${optionId}/generate-contract`, {
    method: 'POST',
  });
}
