/** Catálogo de pantallas de la regresión visual (CP-VIS). `name` es el prefijo del archivo de baseline. */
export interface Screen {
  name: string;
  path: string;
  /** Sin sesión (login/register). */
  anonymous?: boolean;
  /** Texto que tiene que estar visible antes de capturar (evita capturar un skeleton). */
  ready?: string;
}

export const SCREENS: Screen[] = [
  { name: 'login', path: '/login', anonymous: true },
  { name: 'register', path: '/register', anonymous: true },
  { name: 'home-cliente', path: '/' },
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
];

/** Estados vacío y error de una tabla (admin/users), forzados interceptando el fetch del browser. */
export const TABLE_STATES = ['vacio', 'error'] as const;
