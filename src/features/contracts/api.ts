import { apiFetch } from '@/core/api-client/client';
import type { components } from '@/core/api-client/types.generated';

export type ContractAudit = components['schemas']['ContractAuditResponseDTO'];
export type ContractsAuditListResponse =
  components['schemas']['ContractsAuditListResponseDTO'];
export type ContractStatus = ContractAudit['status'];

export interface GetAdminContractsParams {
  page: number;
  pageSize: number;
  status?: ContractStatus;
}

// GET /admin/contracts — gateado por CONTRACTS.AUDIT_VIEW en el backend. Solo lectura: la
// máquina de estados de firma vive en el backend y no se opera desde acá (ver F-01 del
// WORKPLAN).
export function getAdminContractsQueue({
  page,
  pageSize,
  status,
}: GetAdminContractsParams): Promise<ContractsAuditListResponse> {
  const query = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });
  if (status) query.set('status', status);
  return apiFetch<ContractsAuditListResponse>(
    `admin/contracts?${query.toString()}`,
  );
}

export type ContractSummary =
  components['schemas']['MyContractSummaryResponseDTO'];
export type ContractDetail = components['schemas']['ContractResponseDTO'];
export type SignContractDto = components['schemas']['SignContractRequestDTO'];

// GET /contracts — contratos propios (como cliente o como profesional) con envelope `{ data }`
// propio del recurso. El resumen NO trae el referenceId del servicio (DEF-BE-056): por eso la
// lista identifica el contrato por el título del servicio.
export async function getMyContracts(): Promise<ContractSummary[]> {
  const res = await apiFetch<{ data: ContractSummary[] }>('contracts');
  return res.data;
}

// GET /contracts/:referenceId — solo las partes (403 para un tercero). `viewerRole` dice si quien
// mira es el cliente o el profesional: de ahí sale a quién le toca firmar.
export function getContract(referenceId: string): Promise<ContractDetail> {
  return apiFetch<ContractDetail>(`contracts/${referenceId}`);
}

// POST /contracts/:referenceId/sign — firma secuencial: primero el cliente, después el profesional
// (fuera de turno -> 409 con mensaje claro).
export function signContract(
  referenceId: string,
  dto: SignContractDto,
): Promise<ContractDetail> {
  return apiFetch<ContractDetail>(`contracts/${referenceId}/sign`, {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

// GET /contracts/:referenceId/pdf — URL prefirmada; 403 hasta que firmen ambas partes.
export function getContractPdfUrl(
  referenceId: string,
): Promise<{ url: string }> {
  return apiFetch<{ url: string }>(`contracts/${referenceId}/pdf`);
}
