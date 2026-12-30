import type { Page } from '@playwright/test';

/** Catálogo de pantallas de la regresión visual (CP-VIS). `name` es el prefijo del archivo de baseline. */
export interface Screen {
  name: string;
  path: string;
  /** Sin sesión (login/register). */
  anonymous?: boolean;
  /** Texto que tiene que estar visible antes de capturar (evita capturar un skeleton). */
  ready?: string;
  /** Pasos previos a la captura (clicks que dejan la pantalla en el estado a validar). */
  action?: (page: Page) => Promise<void>;
}

export const SCREENS: Screen[] = [
  { name: 'login', path: '/login', anonymous: true },
  { name: 'register', path: '/register', anonymous: true },
  { name: 'home-cliente', path: '/' },
  {
    name: 'perfil-sesiones',
    path: '/perfil/sesiones',
    ready: 'Este dispositivo',
  },
  { name: 'solicitar', path: '/solicitar' },
  { name: 'mis-servicios', path: '/mis-servicios', ready: 'Arreglar canilla' },
  { name: 'mis-pagos', path: '/mis-pagos' },
  { name: 'pro-home', path: '/pro' },
  { name: 'pro-solicitudes', path: '/pro/solicitudes' },
  { name: 'admin-dashboard', path: '/admin', ready: 'Usuarios totales' },
  {
    name: 'admin-users',
    path: '/admin/users',
    ready: 'ana.gonzalez@example.com',
  },
  { name: 'admin-professionals', path: '/admin/professionals' },
  {
    name: 'admin-professional-detalle',
    path: '/admin/professionals/professional-seed-1',
  },
  {
    name: 'admin-categories',
    path: '/admin/categories',
    ready: 'Electricidad',
  },
  {
    name: 'admin-services',
    path: '/admin/services',
    ready: 'Arreglar canilla',
  },
  { name: 'admin-payments', path: '/admin/payments' },
  {
    name: 'admin-payment-detalle',
    path: '/admin/payments/payment-refund-1',
  },
  {
    name: 'admin-promotions',
    path: '/admin/promotions',
    ready: 'BIENVENIDA10',
  },
  {
    name: 'admin-professional-documents',
    path: '/admin/professional-documents',
    ready: 'Antecedentes penales',
  },
  { name: 'admin-contracts', path: '/admin/contracts' },
  { name: 'admin-audit-log', path: '/admin/audit-log' },
  { name: 'admin-consent-audit', path: '/admin/legal/consent-audit' },

  // --- Ola W3b: pantallas de presupuesto, contrato, pago, disputas y recibo (seed `visual-w3b.mjs`). ---
  {
    name: 'pro-presupuesto-builder',
    path: '/pro/solicitudes/svc-visual-offer/presupuesto?request=req-visual-1',
    ready: 'Opción 2',
  },
  {
    name: 'mis-servicios-detalle',
    path: '/mis-servicios/svc-visual-offer',
    ready: 'Menor precio',
  },
  {
    name: 'mis-contratos',
    path: '/mis-contratos',
    ready: 'Reparar caño del baño',
  },
  {
    name: 'mis-contratos-detalle',
    path: '/mis-contratos/ctr-visual-1',
    ready: 'Es el turno de firmar',
  },
  {
    name: 'pagar-resumen',
    path: '/mis-servicios/svc-visual-done/pagar',
    ready: 'Total a pagar',
  },
  {
    name: 'pagar-checkout',
    path: '/mis-servicios/svc-visual-done/pagar',
    ready: 'Total a pagar',
    // El iframe del checkout queda enmascarado ([data-visual-mask]): se valida el marco de la pantalla.
    action: async (page) => {
      await page.getByRole('button', { name: /Pagar Gs/ }).click();
      await page.locator('iframe[name="dinelcoCheckout"]').waitFor();
    },
  },
  {
    name: 'pagar-cupon',
    path: '/mis-servicios/svc-visual-done/pagar',
    ready: 'Total a pagar',
    action: async (page) => {
      await page.getByLabel('Cupón de descuento').fill('BIENVENIDA10');
      await page.getByRole('button', { name: 'Validar' }).click();
      await page.getByRole('button', { name: 'Aplicar cupón' }).click();
      await page.getByTestId('coupon-applied').waitFor();
    },
  },
  {
    name: 'mis-pagos-metodos',
    path: '/mis-pagos/metodos',
    ready: 'Visa personal',
  },
  {
    name: 'mis-pagos-detalle-disputas',
    path: '/mis-pagos/payment-visual-paid',
    ready: 'En revisión por Admin TekoApp',
  },
  {
    name: 'mis-pagos-recibo',
    path: '/mis-pagos/payment-visual-paid/recibo',
    ready: 'Total pagado',
  },
  { name: 'admin-disputas', path: '/admin/disputes', ready: 'Cobro de más' },
  {
    name: 'admin-reembolsos-manuales',
    path: '/admin/payments/manual-refunds',
    ready: 'Reembolso parcial por cobro de más',
  },
];

/** Estados vacío y error de una tabla (admin/users), forzados interceptando el fetch del browser. */
export const TABLE_STATES = ['vacio', 'error'] as const;
