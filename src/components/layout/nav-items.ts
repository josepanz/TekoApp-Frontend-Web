import {
  Bell,
  CreditCard,
  FileCheck,
  FileSignature,
  FileText,
  FolderTree,
  Gavel,
  Hammer,
  History,
  Images,
  LayoutDashboard,
  MapPin,
  Percent,
  ScrollText,
  ShieldCheck,
  Sparkles,
  Star,
  UserCog,
  Undo2,
  Users,
  Wrench,
} from 'lucide-react';

// Clave de traducción COMPLETA (no el label literal): estos módulos son plain TS y no pueden
// llamar hooks — la traducción la resuelve AppSidebar con el translator raíz. Se tipa contra el
// catálogo real para que `pnpm check:types` falle si una clave de nav no existe en messages/es.json.
type NavMessages =
  (typeof import('../../../messages/es.json'))['layout']['nav'];

export type NavTitleKey =
  | `layout.nav.admin.${keyof NavMessages['admin'] & string}`
  | `layout.nav.client.${keyof NavMessages['client'] & string}`
  | `layout.nav.pro.${keyof NavMessages['pro'] & string}`;

export type NavGroupId =
  'operation' | 'finance' | 'catalogs' | 'review' | 'compliance' | 'system';

export interface NavItem {
  titleKey: NavTitleKey;
  href: string;
  icon: typeof LayoutDashboard;
  // Solo admin: grupo del sidebar (UI-WEB-003). Sin grupo = suelto arriba (Resumen).
  group?: NavGroupId;
}

// Orden de los grupos del sidebar admin; el título sale de `layout.navGroups.<id>`.
export const NAV_GROUP_ORDER: readonly NavGroupId[] = [
  'operation',
  'finance',
  'catalogs',
  'review',
  'compliance',
  'system',
];

// Rutas "raíz" de un área: un prefijo las dejaría activas en TODAS sus subrutas (UI-WEB-001).
const EXACT_MATCH_HREFS: ReadonlySet<string> = new Set(['/', '/admin', '/pro']);

/** Activo exacto para las raíces de área (`/`, `/admin`, `/pro`) y por prefijo para el resto. */
export function isNavItemActive(pathname: string, href: string): boolean {
  if (EXACT_MATCH_HREFS.has(href)) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

// Un item por dominio del backend (paralelo a features/<dominio>) — se van habilitando a
// medida que cada dominio se implementa (ver Fase 4 del plan). El orden importa: los más usados
// en el día a día del equipo primero.
export const NAV_ITEMS: NavItem[] = [
  {
    titleKey: 'layout.nav.admin.dashboard',
    href: '/admin',
    icon: LayoutDashboard,
  },
  {
    titleKey: 'layout.nav.admin.users',
    href: '/admin/users',
    icon: Users,
    group: 'operation',
  },
  {
    titleKey: 'layout.nav.admin.professionals',
    href: '/admin/professionals',
    icon: UserCog,
    group: 'operation',
  },
  {
    titleKey: 'layout.nav.admin.services',
    href: '/admin/services',
    icon: Wrench,
    group: 'operation',
  },
  {
    titleKey: 'layout.nav.admin.payments',
    href: '/admin/payments',
    icon: CreditCard,
    group: 'finance',
  },
  {
    titleKey: 'layout.nav.admin.refundRequests',
    href: '/admin/refund-requests',
    icon: Undo2,
    group: 'finance',
  },
  {
    titleKey: 'layout.nav.admin.disputes',
    href: '/admin/disputes',
    icon: Gavel,
    group: 'finance',
  },
  {
    titleKey: 'layout.nav.admin.promotions',
    href: '/admin/promotions',
    icon: Percent,
    group: 'finance',
  },
  {
    titleKey: 'layout.nav.admin.ratings',
    href: '/admin/ratings',
    icon: Star,
    group: 'finance',
  },
  {
    titleKey: 'layout.nav.admin.rolesPermission',
    href: '/admin/roles-permission',
    icon: ShieldCheck,
    group: 'system',
  },
  {
    titleKey: 'layout.nav.admin.categories',
    href: '/admin/categories',
    icon: FolderTree,
    group: 'catalogs',
  },
  {
    titleKey: 'layout.nav.admin.locations',
    href: '/admin/locations',
    icon: MapPin,
    group: 'operation',
  },
  {
    titleKey: 'layout.nav.admin.notifications',
    href: '/admin/notifications',
    icon: Bell,
    group: 'operation',
  },
  {
    titleKey: 'layout.nav.admin.aiDisclosures',
    href: '/admin/ai-disclosures',
    icon: Sparkles,
    group: 'compliance',
  },
  {
    titleKey: 'layout.nav.admin.professionalDocumentTypes',
    href: '/admin/professional-document-types',
    icon: FileCheck,
    group: 'catalogs',
  },
  {
    titleKey: 'layout.nav.admin.professionalDocuments',
    href: '/admin/professional-documents',
    icon: FileCheck,
    group: 'review',
  },
  {
    titleKey: 'layout.nav.admin.professionalPortfolio',
    href: '/admin/professional-portfolio',
    icon: Images,
    group: 'review',
  },
  {
    titleKey: 'layout.nav.admin.legalDocumentVersions',
    href: '/admin/legal/document-versions',
    icon: FileText,
    group: 'compliance',
  },
  {
    titleKey: 'layout.nav.admin.dataRetentionPolicies',
    href: '/admin/legal/retention-policies',
    icon: ScrollText,
    group: 'compliance',
  },
  {
    titleKey: 'layout.nav.admin.consentAudit',
    href: '/admin/legal/consent-audit',
    icon: ShieldCheck,
    group: 'compliance',
  },
  {
    titleKey: 'layout.nav.admin.materialCatalog',
    href: '/admin/material-catalog',
    icon: Hammer,
    group: 'catalogs',
  },
  {
    titleKey: 'layout.nav.admin.contracts',
    href: '/admin/contracts',
    icon: FileSignature,
    group: 'compliance',
  },
  {
    titleKey: 'layout.nav.admin.auditLog',
    href: '/admin/audit-log',
    icon: History,
    group: 'system',
  },
];
