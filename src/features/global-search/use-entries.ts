import {
  Banknote,
  CreditCard,
  FileText,
  KeyRound,
  Languages,
  type LucideIcon,
  LogOut,
  MonitorSmartphone,
  Moon,
  PlusIcon,
  Sun,
  Undo2,
  User,
  UserPlus,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { filterNavItems } from '@/components/layout/app-sidebar';
import { CLIENT_NAV_ITEMS } from '@/components/layout/client-nav-items';
import { useOtherModes } from '@/components/layout/mode-switcher';
import { NAV_ITEMS, type NavItem } from '@/components/layout/nav-items';
import { PRO_NAV_ITEMS } from '@/components/layout/pro-nav-items';
import {
  canAccessAdminSection,
  type AdminSectionId,
} from '@/core/auth/permissions';
import { locales } from '@/i18n/config';
import { setLocale } from '@/i18n/set-locale-action';
import { SCREEN_KEYWORDS } from './keywords';

/** Formularios de alta que la paleta abre directamente (los mismos de cada pantalla). */
export type CreateDialog =
  'category' | 'material' | 'documentType' | 'legalVersion';

const CREATE_KEYWORDS = ['nuevo', 'agregar', 'alta', 'new', 'add'] as const;

export interface PaletteEntry {
  /** Estable entre idiomas: es lo único que se guarda como reciente. */
  key: string;
  label: string;
  hint?: string;
  icon: LucideIcon;
  keywords?: readonly string[];
  /** true si la acción abre un diálogo propio (la paleta no debe devolver el foco al cerrar). */
  opensDialog?: boolean;
  run: () => void;
}

interface Options {
  permissions: readonly string[];
  openDialog: (dialog: CreateDialog) => void;
}

/** Pantallas y acciones que el usuario puede usar, con la misma regla de permisos del sidebar. */
export function usePaletteEntries({ permissions, openDialog }: Options): {
  screens: PaletteEntry[];
  actions: PaletteEntry[];
} {
  const t = useTranslations('globalSearch');
  const tRoot = useTranslations();
  const router = useRouter();
  const locale = useLocale();
  const { resolvedTheme, setTheme } = useTheme();
  const isProfessional = useOtherModes('admin').includes('pro');
  const can = (section: AdminSectionId) =>
    canAccessAdminSection(permissions, section);

  function screen(
    href: string,
    label: string,
    icon: LucideIcon,
    hint?: string,
  ): PaletteEntry {
    return {
      key: `screen:${href}`,
      label,
      hint,
      icon,
      keywords: SCREEN_KEYWORDS[href],
      run: () => router.push(href),
    };
  }

  const fromNav = (items: readonly NavItem[], hint?: string) =>
    items.map((item) =>
      screen(
        item.href,
        tRoot(item.titleKey),
        item.icon,
        hint ?? (item.group && tRoot(`layout.navGroups.${item.group}`)),
      ),
    );

  const clientHint = tRoot('layout.modeSwitcher.client');
  const proHint = tRoot('layout.modeSwitcher.pro');

  const screens: PaletteEntry[] = [
    ...fromNav(filterNavItems('admin', NAV_ITEMS, permissions)),
    ...(can('payments')
      ? [
          screen(
            '/admin/payments/manual-refunds',
            t('screens.manualRefunds'),
            Banknote,
            tRoot('layout.navGroups.finance'),
          ),
        ]
      : []),
    screen('/perfil', t('screens.profile'), User),
    screen('/perfil/seguridad', t('screens.security'), KeyRound),
    screen('/perfil/sesiones', t('screens.sessions'), MonitorSmartphone),
    screen('/privacidad', t('screens.privacy'), FileText),
    ...fromNav(CLIENT_NAV_ITEMS, clientHint),
    screen(
      '/mis-pagos/metodos',
      t('screens.paymentMethods'),
      CreditCard,
      clientHint,
    ),
    ...(isProfessional
      ? fromNav(PRO_NAV_ITEMS, proHint)
      : [
          screen(
            '/postularme-como-profesional',
            t('screens.apply'),
            UserPlus,
            clientHint,
          ),
        ]),
  ];

  function create(
    section: AdminSectionId,
    dialog: CreateDialog,
    label: string,
  ): PaletteEntry[] {
    if (!can(section)) return [];
    return [
      {
        key: `action:create-${dialog}`,
        label,
        icon: PlusIcon,
        keywords: CREATE_KEYWORDS,
        opensDialog: true,
        run: () => openDialog(dialog),
      },
    ];
  }

  // Altas cuyo diálogo vive en su pantalla: se abren con `?create=1` (ver useCreateDialog).
  function createOnScreen(
    section: AdminSectionId,
    href: string,
    id: string,
    label: string,
  ): PaletteEntry[] {
    if (!can(section)) return [];
    return [
      {
        key: `action:create-${id}`,
        label,
        icon: PlusIcon,
        keywords: CREATE_KEYWORDS,
        opensDialog: true,
        run: () => router.push(`${href}?create=1`),
      },
    ];
  }

  async function signOut() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  const isDark = resolvedTheme === 'dark';
  const actions: PaletteEntry[] = [
    ...create('categories', 'category', t('actions.createCategory')),
    ...create('materialCatalog', 'material', t('actions.createMaterial')),
    ...create(
      'professionalDocumentTypes',
      'documentType',
      t('actions.createDocumentType'),
    ),
    ...create(
      'legalDocumentVersions',
      'legalVersion',
      t('actions.createLegalVersion'),
    ),
    ...createOnScreen(
      'promotions',
      '/admin/promotions',
      'promotion',
      t('actions.createPromotion'),
    ),
    ...createOnScreen(
      'rolesPermission',
      '/admin/roles-permission',
      'role',
      t('actions.createRole'),
    ),
    ...createOnScreen(
      'notifications',
      '/admin/notifications',
      'notification',
      t('actions.createNotification'),
    ),
    ...(can('refundRequests')
      ? [
          {
            key: 'action:review-refunds',
            label: t('actions.reviewRefunds'),
            icon: Undo2,
            keywords: ['pendientes', 'devoluciones', 'pending', 'refunds'],
            run: () => router.push('/admin/refund-requests?status=PENDING'),
          },
        ]
      : []),
    {
      key: 'action:theme',
      label: t(isDark ? 'actions.themeLight' : 'actions.themeDark'),
      icon: isDark ? Sun : Moon,
      keywords: ['tema', 'modo oscuro', 'modo claro', 'theme', 'dark mode'],
      run: () => setTheme(isDark ? 'light' : 'dark'),
    },
    ...locales
      .filter((other) => other !== locale)
      .map((other) => ({
        key: `action:language-${other}`,
        label: t('actions.language', {
          language: tRoot(`common.language.${other}`),
        }),
        icon: Languages,
        keywords: ['idioma', 'language', 'english', 'espanol', 'ingles'],
        run: () => {
          void setLocale(other).then(() => router.refresh());
        },
      })),
    {
      key: 'action:sign-out',
      label: t('actions.signOut'),
      icon: LogOut,
      keywords: ['salir', 'desconectar', 'logout', 'log out'],
      run: () => void signOut(),
    },
  ];

  return { screens, actions };
}
