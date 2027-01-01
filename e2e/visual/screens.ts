import type { Page } from '@playwright/test';

const FAKE_BACKEND = `http://127.0.0.1:${process.env.VISUAL_FAKE_BACKEND_PORT ?? 4100}`;

/** Deja el MFA del fake-backend en el estado pedido y vuelve a cargar la pantalla. */
async function withMfa(page: Page, enabled: boolean) {
  await page.request.post(`${FAKE_BACKEND}/__test__/mfa`, {
    data: { enabled },
  });
  await page.reload();
  await page
    .getByText(enabled ? 'Activada' : 'Desactivada', { exact: true })
    .waitFor();
}

async function toMfaQr(page: Page) {
  await withMfa(page, false);
  await page.getByRole('button', { name: 'Activar' }).click();
  await page.getByLabel('Contraseña actual').fill('Sup3rSecreto!');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByTestId('mfa-secret').waitFor();
}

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
  {
    name: 'login-mfa',
    path: '/login',
    anonymous: true,
    action: async (page) => {
      await page.getByLabel('Email').fill('mfa@tekoapp.com.py');
      await page
        .getByLabel('Contraseña', { exact: true })
        .fill('Sup3rSecreto!');
      await page.getByRole('button', { name: 'Ingresar' }).click();
      await page.getByLabel('Código', { exact: true }).waitFor();
    },
  },
  {
    name: 'perfil-seguridad',
    path: '/perfil/seguridad',
    action: (page) => withMfa(page, false),
  },
  {
    name: 'perfil-seguridad-activada',
    path: '/perfil/seguridad',
    action: (page) => withMfa(page, true),
  },
  { name: 'perfil-seguridad-qr', path: '/perfil/seguridad', action: toMfaQr },
  {
    name: 'perfil-seguridad-codigos',
    path: '/perfil/seguridad',
    action: async (page) => {
      await toMfaQr(page);
      await page.getByLabel('Código de la app').fill('123456');
      await page.getByRole('button', { name: 'Activar verificación' }).click();
      await page
        .getByRole('list', { name: 'Códigos de recuperación' })
        .waitFor();
    },
  },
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
