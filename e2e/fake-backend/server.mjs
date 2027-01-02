// Servidor HTTP mínimo que reemplaza a TekoApp-Backend durante los tests e2e de Playwright.
// No es un mock a nivel de red del browser (Playwright no puede interceptar el fetch
// server-to-server que hace el BFF de Next.js) — es un doble real y liviano del backend, con
// las mismas rutas/formas de respuesta que usa el proxy BFF. Ver documentation/architecture.md.
import { createServer } from 'node:http';
import { handleCaptcha } from './captcha.mjs';
import { handleClientAuth } from './client-auth.mjs';
import { handleMfa, MFA_EMAIL } from './mfa.mjs';
import {
  FAKE_EMBED_HTML,
  FAKE_EMBED_PATH,
  handleVisualW3b,
} from './visual-w3b.mjs';

const PORT = process.env.FAKE_BACKEND_PORT || 4000;

// La cookie `accessToken` necesita la forma real de un JWT (header.payload.signature en
// base64url) porque algunas partes del código (ej. el guard de sockets) esperan un JWT parseable
// — la firma no importa porque nunca se valida acá. `core/auth/session.ts` YA NO decodifica este
// payload: pide `GET /v1/auth/scope` (mockeado más abajo) para los permisos/roles reales, igual
// que hace contra el backend real (el JWT real es "delgado" y no lleva permissions/roles).
function buildFakeAccessToken() {
  const base64url = (obj) =>
    Buffer.from(JSON.stringify(obj)).toString('base64url');
  const header = base64url({ alg: 'none', typ: 'JWT' });
  const payload = base64url({
    id: 1,
    referenceId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    email: 'ana@tekoapp.com.py',
    firstName: 'Ana',
    lastName: 'Test',
    accessLevelId: 1,
    userStatus: 'ACTIVE',
    profileStatus: 'COMPLETE',
    permissions: ['admin:all'],
    roles: ['ADMIN'],
  });
  return `${header}.${payload}.fake-signature`;
}

const FAKE_ACCESS_TOKEN = buildFakeAccessToken();

const FAKE_DASHBOARD_STATS = {
  success: true,
  users: { total: 1500, new: 120, active: 450, growth: 12.5 },
  professionals: { total: 350, new: 25, verified: 310, growth: 5.4 },
  services: {
    total: 850,
    active: 45,
    completed: 750,
    pending: 55,
    growth: 8.2,
  },
  revenue: { total: 25000000, period: 4500000, average: 150000, growth: 15.3 },
  ratings: { average: 4.7, total: 980, period: 120, distribution: {} },
  period: {
    startDate: '2026-05-01T00:00:00.000Z',
    endDate: '2026-05-31T23:59:59.999Z',
  },
};

const FAKE_SERVICE_TYPES = [{ id: 4, name: 'Instalación' }];

// Estado mutable en memoria — el flujo e2e de Fase 6 (cliente) solicita un servicio y lo ve
// aparecer en "Mis servicios".
let nextServiceId = 1;
const clientServices = [];

// Estado mutable en memoria — a diferencia del resto (solo lectura), el flujo e2e representativo
// de Fase 4 (categorías) ejercita un CRUD real: crear, ocultar/mostrar y eliminar.
// La API solo expone `referenceId` (UUID) — el fake usa referencias legibles `cat-ref-N`.
let nextCategoryId = 2;
const categoryRef = (n) => `cat-ref-${String(n).padStart(3, '0')}`;
const categories = [
  {
    referenceId: categoryRef(1),
    name: 'Plomería',
    slug: 'plomeria',
    description: 'Servicios de reparación e instalaciones sanitarias',
    icon: 'wrench-outline',
    color: '#2ecc71',
    sortOrder: 0,
    status: 'ACTIVE',
    isVisible: true,
    requiresVerification: false,
    maxBudgetOptionsPerRequest: 3,
    parentCategoryReferenceId: null,
    createdAt: '2026-06-01T00:00:00.000Z',
    lastChangedAt: null,
  },
];

// Estado mutable en memoria — Fase de I-03 (backlog e2e): reembolso, cancelación y propina sobre
// pagos ya existentes. IDs/referenceId fijos (no incrementales) porque cada test necesita un pago
// en un estado puntual (reembolsable/cancelable/con propina pendiente), nunca cualquiera.
const payments = [
  {
    referenceId: 'payment-refund-1',
    userReferenceId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    professionalReferenceId: 'professional-seed-1',
    serviceId: 'svc-payment-1',
    amount: 150000,
    tip: null,
    currencyCode: 'PYG',
    fee: 4350,
    tax: 32262,
    totalAmount: 186612,
    status: 'PAID',
    paymentMethod: 'CREDIT_CARD',
    paymentProvider: 'STRIPE',
    transactionId: 'txn-refund-1',
    description: 'Servicio de plomería',
    platformFee: 0,
    professionalNetAmount: 150000,
    isRecurring: false,
    createdAt: '2026-09-01T10:00:00.000Z',
    paidAt: '2026-09-01T10:05:00.000Z',
  },
  {
    referenceId: 'payment-cancel-1',
    userReferenceId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    professionalReferenceId: 'professional-seed-1',
    serviceId: 'svc-payment-2',
    amount: 80000,
    tip: null,
    currencyCode: 'PYG',
    fee: 0,
    tax: 0,
    totalAmount: 80000,
    status: 'PENDING',
    paymentMethod: 'CASH',
    paymentProvider: 'CASH',
    transactionId: 'txn-cancel-1',
    description: 'Servicio de electricidad',
    platformFee: 0,
    isRecurring: false,
    createdAt: '2026-09-02T10:00:00.000Z',
  },
  {
    referenceId: 'payment-tip-1',
    userReferenceId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    professionalReferenceId: 'professional-seed-1',
    serviceId: 'svc-payment-3',
    amount: 120000,
    tip: null,
    currencyCode: 'PYG',
    fee: 3000,
    tax: 10000,
    totalAmount: 133000,
    status: 'COMPLETED',
    paymentMethod: 'QR',
    paymentProvider: 'BANCARD',
    transactionId: 'txn-tip-1',
    description: 'Servicio de jardinería',
    platformFee: 0,
    isRecurring: false,
    createdAt: '2026-09-03T10:00:00.000Z',
    paidAt: '2026-09-03T10:05:00.000Z',
  },
];

// Estado mutable en memoria — Fase de I-03 (backlog e2e): embudo de postulación → verificación de
// profesional. Un solo usuario fake existe (Ana), así que "postularse" y "ser el profesional
// verificado por el propio admin" son la misma cuenta cambiando de modo — igual que en el resto de
// este servidor, no hay más de un usuario para simular roles distintos.
const professionals = [];
let nextProfessionalId = 1;
let myProfessionalReferenceId = null;

// Estado mutable en memoria — Fase de I-03 (backlog e2e): colas de revisión de documentos y
// portafolio. Un solo ítem PENDING por cola alcanza para ejercitar aprobar/rechazar de punta a
// punta; no hace falta un profesional real detrás (el `professional` de estos DTOs es solo un
// resumen para mostrar nombre, no una FK que el resto del fake-backend necesite resolver).
const professionalDocuments = [
  {
    referenceId: 'document-1',
    professionalDocumentType: {
      referenceId: 'doctype-1',
      code: 'BACKGROUND_CHECK',
      name: 'Antecedentes penales',
      category: 'BACKGROUND_CHECK',
      isRequired: true,
    },
    fileKey: 'document-abc123.pdf',
    status: 'PENDING',
    issuedAt: '2026-08-01T00:00:00.000Z',
    createdAt: '2026-08-05T10:00:00.000Z',
    professional: {
      referenceId: 'professional-doc-1',
      firstName: 'Carlos',
      lastName: 'Gómez',
    },
  },
];

const portfolioItems = [
  {
    referenceId: 'portfolio-e2e-1',
    fileKey: 'portfolio-e2e-abc123.jpg',
    caption: 'Instalación de aire acondicionado',
    sortOrder: 0,
    isVisible: true,
    status: 'PENDING',
    createdAt: '2026-08-10T10:00:00.000Z',
    professional: {
      referenceId: 'professional-portfolio-1',
      firstName: 'Lucía',
      lastName: 'Fernández',
    },
  },
];

const FAKE_TIP_CONFIG = {
  isEnabled: true,
  isMandatory: false,
  suggestedPercentages: [10, 15, 20],
  allowFreeAmount: true,
};

const FAKE_USERS_PAGE = {
  data: [
    {
      referenceId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
      email: 'ana.gonzalez@example.com',
      status: 'ACTIVE',
      firstName: 'Ana',
      lastName: 'González',
      phoneNumber: '+595991234567',
      isEmployee: false,
      isLdap: false,
      lastLogin: '2026-06-16T10:20:30Z',
      createdAt: '2026-06-17T14:00:00Z',
    },
  ],
  pagination: { total: 1, page: 1, pageSize: 10, totalPages: 1 },
};

// ---------------------------------------------------------------------------------------------
// Seed determinista para la regresión visual (`pnpm test:visual`, FAKE_SEED=visual). Fechas e ids
// FIJOS: las baselines de `e2e/visual/__screenshots__` dependen de que estos datos no cambien. Sin
// la variable, las colecciones quedan vacías y el resto de los specs e2e ve el mismo estado de siempre.
// ---------------------------------------------------------------------------------------------
const VISUAL_SEED = process.env.FAKE_SEED === 'visual';
const ANA_REF = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
const seedUser = (ref, first, last) => ({
  referenceId: ref,
  email:
    `${first}.${last}`
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase() + '@example.com',
  firstName: first,
  lastName: last,
  phoneNumber: '+595991000000',
});
const SEED_USERS = [
  seedUser(ANA_REF, 'Ana', 'González'),
  seedUser('user-0002', 'Carlos', 'Gómez'),
  seedUser('user-0003', 'Lucía', 'Fernández'),
];
const seedPagination = (n) => ({
  total: n,
  page: 1,
  pageSize: 10,
  totalPages: 1,
});
const pageOf = (items) => ({
  data: items,
  pagination: seedPagination(items.length),
});

const seedCategorySummary = {
  referenceId: 'cat-ref-001',
  name: 'Plomería',
  slug: 'plomeria',
  icon: 'wrench-outline',
  color: '#2ecc71',
};
const seedProfessionalSummary = {
  referenceId: 'professional-seed-1',
  user: SEED_USERS[1],
};
const seedServiceBase = {
  userReferenceId: ANA_REF,
  categoryReferenceId: 'cat-ref-001',
  serviceTypeId: 4,
  latitude: -25.2637,
  longitude: -57.5759,
  images: [],
  isUrgent: false,
  users: SEED_USERS[0],
  category: seedCategorySummary,
};
const seedServices = VISUAL_SEED
  ? [
      {
        ...seedServiceBase,
        referenceId: 'svc-seed-1',
        title: 'Arreglar canilla de la cocina',
        description: 'Pierde agua desde ayer',
        status: 'PENDING',
        address: 'Av. España 1234, Asunción',
        createdAt: '2026-10-01T10:00:00.000Z',
      },
      {
        ...seedServiceBase,
        referenceId: 'svc-seed-2',
        title: 'Instalar aire acondicionado',
        description: 'Split de 12000 BTU en el dormitorio',
        status: 'ACCEPTED',
        professionalReferenceId: 'professional-seed-1',
        professional: seedProfessionalSummary,
        address: 'Mcal. López 456, Asunción',
        hourlyRate: 80000,
        totalAmount: 240000,
        createdAt: '2026-10-02T09:30:00.000Z',
      },
      {
        ...seedServiceBase,
        referenceId: 'svc-seed-3',
        title: 'Cambiar tablero eléctrico',
        description: 'Tablero viejo con disyuntores quemados',
        status: 'COMPLETED',
        professionalReferenceId: 'professional-seed-1',
        professional: seedProfessionalSummary,
        address: 'Calle Palma 789, Asunción',
        finalAmount: 350000,
        totalAmount: 350000,
        completedAt: '2026-10-04T16:00:00.000Z',
        createdAt: '2026-10-03T08:00:00.000Z',
      },
    ]
  : [];

const seedPromotions = VISUAL_SEED
  ? [
      {
        id: 'promo-seed-1',
        code: 'BIENVENIDA10',
        name: 'Bienvenida 10%',
        description: 'Descuento de bienvenida',
        type: 'PERCENTAGE',
        status: 'ACTIVE',
        discountPercentage: 10,
        maxUsage: 100,
        maxUsagePerUser: 1,
        currentUsage: 12,
        validFrom: '2026-09-01T00:00:00.000Z',
        validUntil: '2026-12-31T23:59:59.000Z',
        allowedUserTypes: ['CLIENT'],
        createdAt: '2026-08-30T10:00:00.000Z',
      },
      {
        id: 'promo-seed-2',
        code: 'VERANO50K',
        name: 'Verano 50.000 Gs',
        type: 'FIXED_AMOUNT',
        status: 'EXPIRED',
        discountAmount: 50000,
        maxUsage: 50,
        maxUsagePerUser: 1,
        currentUsage: 50,
        validFrom: '2026-01-01T00:00:00.000Z',
        validUntil: '2026-03-01T00:00:00.000Z',
        allowedUserTypes: ['CLIENT'],
        createdAt: '2025-12-20T10:00:00.000Z',
      },
    ]
  : [];

const seedContracts = VISUAL_SEED
  ? [
      {
        referenceId: 'contract-seed-1',
        status: 'SIGNED',
        serviceReferenceId: 'svc-seed-3',
        clientReferenceId: ANA_REF,
        professionalReferenceId: 'professional-seed-1',
        createdAt: '2026-10-03T09:00:00.000Z',
        clientSignedAt: '2026-10-03T10:00:00.000Z',
        professionalSignedAt: '2026-10-03T11:00:00.000Z',
        pdfAvailable: true,
      },
      {
        referenceId: 'contract-seed-2',
        status: 'PENDING_CLIENT_SIGNATURE',
        serviceReferenceId: 'svc-seed-2',
        clientReferenceId: ANA_REF,
        professionalReferenceId: 'professional-seed-1',
        createdAt: '2026-10-02T12:00:00.000Z',
        pdfAvailable: false,
      },
    ]
  : [];

const seedAuditLogs = VISUAL_SEED
  ? [
      {
        id: 'audit-seed-1',
        tableName: 'professionals',
        recordId: '1',
        operationType: 'UPDATE',
        changedAt: '2026-10-05T10:00:00.000Z',
        changedBy: 'ana@tekoapp.com.py',
        reason: 'Verificación aprobada',
      },
      {
        id: 'audit-seed-2',
        tableName: 'categories',
        recordId: '1',
        operationType: 'INSERT',
        changedAt: '2026-10-04T09:00:00.000Z',
        changedBy: 'ana@tekoapp.com.py',
      },
    ]
  : [];

const seedLegalVersion = {
  referenceId: 'legal-seed-1',
  documentType: 'TERMS_OF_SERVICE',
  countryId: 1,
  version: '1.0',
  contentUrl: 'https://example.com/terms',
  publishedAt: '2026-08-01T00:00:00.000Z',
  isActive: true,
};
const seedConsents = VISUAL_SEED
  ? [
      {
        referenceId: 'consent-seed-1',
        acceptedAt: '2026-10-01T10:00:00.000Z',
        legalDocumentVersion: seedLegalVersion,
        user: {
          referenceId: 'user-0002',
          firstName: 'Carlos',
          lastName: 'Gómez',
        },
        ipAddress: '127.0.0.1',
        userAgent: 'seed',
        acceptanceHash: 'a'.repeat(64),
      },
    ]
  : [];
const seedContentConsents = VISUAL_SEED
  ? [
      {
        referenceId: 'cc-seed-1',
        contentType: 'IMAGE',
        contentReferenceId: 'img-seed-1',
        usageScope: 'PUBLIC_PROFILE_DISPLAY',
        grantedAt: '2026-10-02T10:00:00.000Z',
        uploader: {
          referenceId: 'user-0003',
          firstName: 'Lucía',
          lastName: 'Fernández',
        },
      },
    ]
  : [];

if (VISUAL_SEED) {
  FAKE_USERS_PAGE.data = SEED_USERS.map((u, i) => ({
    ...u,
    status: i === 2 ? 'INACTIVE' : 'ACTIVE',
    isEmployee: false,
    isLdap: false,
    lastLogin: '2026-10-05T10:20:30.000Z',
    createdAt: '2026-09-17T14:00:00.000Z',
  }));
  FAKE_USERS_PAGE.pagination = seedPagination(3);
  categories.push(
    {
      ...categories[0],
      referenceId: categoryRef(2),
      name: 'Electricidad',
      slug: 'electricidad',
      description: 'Instalaciones y reparaciones eléctricas',
      icon: 'flash-outline',
      color: '#f1c40f',
      sortOrder: 1,
    },
    {
      ...categories[0],
      referenceId: categoryRef(3),
      name: 'Jardinería',
      slug: 'jardineria',
      description: 'Mantenimiento de jardines',
      icon: 'leaf-outline',
      color: '#27ae60',
      sortOrder: 2,
      isVisible: false,
    },
  );
  nextCategoryId = 4;
  const seedPro = (ref, user, status, verification) => ({
    referenceId: ref,
    description:
      'Plomero matriculado con experiencia en instalaciones residenciales.',
    hourlyRate: 80000,
    skills: ['Cañerías', 'Termotanques'],
    certifications: [],
    yearsOfExperience: 8,
    status,
    isAvailable: true,
    isOnline: false,
    verificationStatus: verification,
    requiredDocumentsVerified: verification === 'VERIFIED',
    totalServices: 14,
    averageRating: 4.6,
    totalRatings: 11,
    createdAt: '2026-08-15T10:00:00.000Z',
    user: {
      referenceId: user.referenceId,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber,
    },
    category: seedCategorySummary,
  });
  professionals.push(
    seedPro('professional-seed-1', SEED_USERS[1], 'APPROVED', 'VERIFIED'),
    seedPro('professional-seed-2', SEED_USERS[2], 'PENDING', 'UNVERIFIED'),
  );
  nextProfessionalId = 3;
  myProfessionalReferenceId = 'professional-seed-1';
  clientServices.push(...seedServices);
  nextServiceId = 200;
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => resolve(raw ? JSON.parse(raw) : {}));
  });
}

// Historial de transiciones de estado por referenceId de profesional (mas antiguo primero; la API lo invierte).
const statusHistory = new Map();
let nextHistoryId = 1;
function recordStatusChange(professional, action, fromStatus, reason) {
  const items = statusHistory.get(professional.referenceId) ?? [];
  items.push({
    id: String(nextHistoryId++),
    action,
    fromStatus,
    toStatus: professional.status,
    reason: reason?.trim() || null,
    changedAt: new Date().toISOString(),
    ipAddress: '127.0.0.1',
    userAgent: 'fake-backend',
    actor: {
      referenceId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
      name: 'Ana Test',
      email: 'ana@tekoapp.com.py',
    },
  });
  statusHistory.set(professional.referenceId, items);
}

// Sesiones activas (CP-SES). El login las vuelve a sembrar para que cada spec parta igual.
const seedSessions = () => {
  const ago = (minutes) =>
    new Date(Date.now() - minutes * 60_000).toISOString();
  const session = (id, userAgent, ip, minutes, current = false) => ({
    id,
    userAgent,
    ip,
    createdAt: ago(minutes + 1440),
    lastUsedAt: ago(minutes),
    expiresAt: ago(-43_200),
    current,
  });
  return [
    session(
      'ses-current',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36',
      '203.0.113.7',
      0,
      true,
    ),
    session(
      'ses-iphone',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
      '198.51.100.24',
      180,
    ),
    session(
      'ses-linux',
      'Mozilla/5.0 (X11; Linux x86_64; rv:143.0) Gecko/20100101 Firefox/143.0',
      '2001:db8::42',
      4320,
    ),
    session('ses-unknown', null, null, 20_160),
  ];
};
let userSessions = seedSessions();

function sendJson(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
  res.end(JSON.stringify(body));
}

// Login completado: tokens en cookies, como el backend real.
function sendSession(res) {
  sendJson(
    res,
    200,
    { login: true, accessToken: FAKE_ACCESS_TOKEN },
    {
      'Set-Cookie': [
        `accessToken=${FAKE_ACCESS_TOKEN}; Path=/; HttpOnly`,
        'refreshToken=fake-refresh-token; Path=/; HttpOnly',
      ],
    },
  );
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  if (await handleClientAuth(req, res, url, sendJson)) return;

  // Pantallas de la ola W3b (presupuesto, contrato, checkout, disputas...): solo con FAKE_SEED=visual,
  // con ids propios para no tocar el resto de las rutas. Ver `visual-w3b.mjs`.
  if (VISUAL_SEED) {
    if (url.pathname === FAKE_EMBED_PATH) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(FAKE_EMBED_HTML);
    }
    if (await handleVisualW3b(req, res, url, readBody, sendJson)) return;
  }

  if (await handleCaptcha(req, res, url, PORT, readBody, sendJson)) return;

  if (await handleMfa(req, res, url, readBody, sendJson, sendSession)) return;

  if (
    req.method === 'GET' &&
    url.pathname === '/tekoapp-backend/api/v1/legal/documents/current'
  ) {
    return sendJson(res, 200, {
      success: true,
      data: {
        documentType: 'PRIVACY_POLICY',
        version: '1.0',
        contentUrl: 'https://example.com/privacidad-v1.pdf',
        publishedAt: '2026-01-15T00:00:00.000Z',
      },
    });
  }

  if (
    req.method === 'POST' &&
    url.pathname === '/tekoapp-backend/api/v1/auth/nonce'
  ) {
    return sendJson(res, 200, {
      success: true,
      data: { nonce: 'fake-e2e-nonce' },
    });
  }

  if (
    req.method === 'POST' &&
    url.pathname === '/tekoapp-backend/api/v1/auth/login'
  ) {
    const body = await readBody(req);
    userSessions = seedSessions();
    if (body.email === 'fail@tekoapp.com.py') {
      return sendJson(res, 401, {
        success: false,
        error: {
          code: 401,
          message: 'Credenciales inválidas',
          errorCode: 'INVALID_CREDENTIALS',
        },
      });
    }
    if (body.email === MFA_EMAIL) {
      return sendJson(res, 200, {
        success: true,
        data: { mfaRequired: true, mfaToken: 'fake-mfa-token' },
      });
    }
    return sendSession(res);
  }

  // Rutas públicas de cuenta: 202 uniforme, exista o no el correo.
  if (
    req.method === 'POST' &&
    (url.pathname === '/tekoapp-backend/api/v1/onboarding' ||
      url.pathname.startsWith('/tekoapp-backend/api/v1/auth/email/send-'))
  ) {
    return sendJson(res, 202, {
      success: true,
      data: {
        accepted: true,
        message: 'Te enviamos un correo para continuar.',
      },
    });
  }

  if (
    req.method === 'POST' &&
    url.pathname === '/tekoapp-backend/api/v1/auth/logout'
  ) {
    res.writeHead(204);
    return res.end();
  }

  const SESSIONS_PATH = '/tekoapp-backend/api/v1/auth/sessions';
  if (req.method === 'GET' && url.pathname === SESSIONS_PATH) {
    return sendJson(res, 200, { success: true, data: userSessions });
  }
  if (
    req.method === 'POST' &&
    url.pathname === `${SESSIONS_PATH}/revoke-others`
  ) {
    const before = userSessions.length;
    userSessions = userSessions.filter((s) => s.current);
    return sendJson(res, 200, {
      success: true,
      data: { revoked: before - userSessions.length },
    });
  }
  if (req.method === 'DELETE' && url.pathname.startsWith(`${SESSIONS_PATH}/`)) {
    const id = url.pathname.slice(SESSIONS_PATH.length + 1);
    if (!userSessions.some((s) => s.id === id)) {
      return sendJson(res, 404, { message: 'Sesión no encontrada' });
    }
    userSessions = userSessions.filter((s) => s.id !== id);
    res.writeHead(204);
    return res.end();
  }

  if (
    req.method === 'GET' &&
    url.pathname === '/tekoapp-backend/api/v1/auth/scope'
  ) {
    return sendJson(res, 200, {
      success: true,
      data: {
        user: {
          id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
          email: 'ana@tekoapp.com.py',
          firstName: 'Ana',
          lastName: 'Test',
          status: 'ACTIVE',
          profileStatus: 'COMPLETE',
          accessLevelId: 1,
        },
        roles: [{ name: 'ADMIN' }],
        permissions: [{ name: 'admin:all' }],
      },
      message: 'Operación exitosa',
    });
  }

  if (
    req.method === 'GET' &&
    url.pathname === '/tekoapp-backend/api/v1/admin/analytics/dashboard'
  ) {
    return sendJson(res, 200, FAKE_DASHBOARD_STATS);
  }

  if (
    req.method === 'GET' &&
    url.pathname === '/tekoapp-backend/api/v1/admin/users'
  ) {
    return sendJson(res, 200, FAKE_USERS_PAGE);
  }

  if (
    req.method === 'GET' &&
    url.pathname === '/tekoapp-backend/api/v1/admin/categories/all'
  ) {
    // Contrato paginado (DEF-BE-012): doble envuelto `{data:{data, pagination}}`, como /countries.
    const page = Math.max(Number(url.searchParams.get('page') ?? 1) || 1, 1);
    const pageSize = Math.min(
      Math.max(Number(url.searchParams.get('pageSize') ?? 10) || 10, 1),
      100,
    );
    const start = (page - 1) * pageSize;
    return sendJson(res, 200, {
      success: true,
      data: {
        data: categories.slice(start, start + pageSize),
        pagination: {
          total: categories.length,
          page,
          pageSize,
          totalPages: Math.ceil(categories.length / pageSize),
        },
      },
    });
  }

  if (
    req.method === 'GET' &&
    url.pathname === '/tekoapp-backend/api/v1/categories'
  ) {
    return sendJson(
      res,
      200,
      categories.filter((c) => c.isVisible),
    );
  }

  if (
    req.method === 'GET' &&
    url.pathname === '/tekoapp-backend/api/v1/service-types'
  ) {
    return sendJson(res, 200, FAKE_SERVICE_TYPES);
  }

  if (
    req.method === 'POST' &&
    url.pathname === '/tekoapp-backend/api/v1/services'
  ) {
    const body = await readBody(req);
    const service = {
      referenceId: `svc-${nextServiceId++}`,
      userReferenceId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
      professionalReferenceId: null,
      categoryReferenceId: body.categoryReferenceId,
      serviceTypeId: body.serviceTypeId,
      title: body.title,
      description: body.description,
      status: 'PENDING',
      latitude: body.latitude,
      longitude: body.longitude,
      address: body.address,
      images: body.images ?? [],
      isUrgent: body.isUrgent ?? false,
      createdAt: new Date().toISOString(),
      users: {
        referenceId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        email: 'ana@tekoapp.com.py',
        firstName: 'Ana',
        lastName: 'Test',
      },
    };
    clientServices.push(service);
    return sendJson(res, 201, service);
  }

  if (
    req.method === 'GET' &&
    url.pathname === '/tekoapp-backend/api/v1/services/my-services'
  ) {
    if (VISUAL_SEED && url.searchParams.get('role') === 'professional') {
      return sendJson(
        res,
        200,
        clientServices.filter((x) => x.professionalReferenceId),
      );
    }
    return sendJson(res, 200, clientServices);
  }

  if (
    req.method === 'POST' &&
    url.pathname === '/tekoapp-backend/api/v1/admin/categories'
  ) {
    const body = await readBody(req);
    const category = {
      referenceId: categoryRef(nextCategoryId++),
      name: body.name,
      slug: body.slug || body.name.toLowerCase().replace(/\s+/g, '-'),
      description: body.description ?? null,
      icon: body.icon ?? null,
      color: body.color ?? null,
      sortOrder: body.sortOrder ?? 0,
      status: body.status ?? 'ACTIVE',
      isVisible: body.isVisible ?? true,
      requiresVerification: body.requiresVerification ?? false,
      maxBudgetOptionsPerRequest: body.maxBudgetOptionsPerRequest ?? 3,
      parentCategoryReferenceId: body.parentCategoryReferenceId ?? null,
      createdAt: new Date().toISOString(),
      lastChangedAt: null,
    };
    categories.push(category);
    return sendJson(res, 201, category);
  }

  const toggleVisibilityMatch = url.pathname.match(
    /^\/tekoapp-backend\/api\/v1\/admin\/categories\/([^/]+)\/toggle-visibility$/,
  );
  if (req.method === 'PATCH' && toggleVisibilityMatch) {
    const category = categories.find(
      (c) => c.referenceId === toggleVisibilityMatch[1],
    );
    if (!category)
      return sendJson(res, 404, { message: 'Categoría no encontrada' });
    category.isVisible = !category.isVisible;
    return sendJson(res, 200, category);
  }

  // `all` es una ruta literal (listado) — no es un referenceId.
  const categoryByRefMatch = url.pathname.match(
    /^\/tekoapp-backend\/api\/v1\/admin\/categories\/(?!all$)([^/]+)$/,
  );
  if (req.method === 'PATCH' && categoryByRefMatch) {
    const body = await readBody(req);
    const category = categories.find(
      (c) => c.referenceId === categoryByRefMatch[1],
    );
    if (!category)
      return sendJson(res, 404, { message: 'Categoría no encontrada' });
    Object.assign(category, body);
    return sendJson(res, 200, category);
  }
  if (req.method === 'DELETE' && categoryByRefMatch) {
    const index = categories.findIndex(
      (c) => c.referenceId === categoryByRefMatch[1],
    );
    if (index === -1)
      return sendJson(res, 404, { message: 'Categoría no encontrada' });
    categories.splice(index, 1);
    return sendJson(res, 204, null);
  }

  // GET /categories/:referenceId y /categories/:referenceId/stats (detalle admin).
  const publicCategoryMatch = url.pathname.match(
    /^\/tekoapp-backend\/api\/v1\/categories\/([^/]+)(\/stats)?$/,
  );
  if (req.method === 'GET' && publicCategoryMatch) {
    const category = categories.find(
      (c) => c.referenceId === publicCategoryMatch[1],
    );
    if (!category)
      return sendJson(res, 404, { message: 'Categoría no encontrada' });
    return sendJson(
      res,
      200,
      publicCategoryMatch[2]
        ? {
            professionalCount: 0,
            serviceCount: 0,
            averageRating: 0,
            totalServices: 0,
          }
        : category,
    );
  }

  if (
    req.method === 'GET' &&
    url.pathname === '/tekoapp-backend/api/v1/payments/me'
  ) {
    return sendJson(res, 200, payments);
  }

  if (
    req.method === 'GET' &&
    url.pathname === '/tekoapp-backend/api/v1/admin/payments'
  ) {
    return sendJson(res, 200, payments);
  }

  if (
    req.method === 'GET' &&
    url.pathname === '/tekoapp-backend/api/v1/tips/config'
  ) {
    return sendJson(res, 200, FAKE_TIP_CONFIG);
  }

  const refundMatch = url.pathname.match(
    /^\/tekoapp-backend\/api\/v1\/admin\/payments\/([^/]+)\/refund$/,
  );
  if (req.method === 'POST' && refundMatch) {
    const body = await readBody(req);
    const payment = payments.find((p) => p.referenceId === refundMatch[1]);
    if (!payment) return sendJson(res, 404, { message: 'Pago no encontrado' });
    payment.status =
      body.amount >= payment.totalAmount ? 'REFUNDED' : 'PARTIAL_REFUNDED';
    payment.refundDetails = {
      amount: body.amount,
      reason: body.reason,
      description: body.description,
    };
    return sendJson(res, 200, payment);
  }

  const cancelMatch = url.pathname.match(
    /^\/tekoapp-backend\/api\/v1\/payments\/([^/]+)\/cancel$/,
  );
  if (req.method === 'POST' && cancelMatch) {
    const payment = payments.find((p) => p.referenceId === cancelMatch[1]);
    if (!payment) return sendJson(res, 404, { message: 'Pago no encontrado' });
    payment.status = 'CANCELLED';
    return sendJson(res, 200, payment);
  }

  const tipMatch = url.pathname.match(
    /^\/tekoapp-backend\/api\/v1\/payments\/([^/]+)\/tip$/,
  );
  if (req.method === 'POST' && tipMatch) {
    const body = await readBody(req);
    const payment = payments.find((p) => p.referenceId === tipMatch[1]);
    if (!payment) return sendJson(res, 404, { message: 'Pago no encontrado' });
    const amount =
      body.mode === 'PERCENTAGE'
        ? Math.round((payment.amount * body.percentage) / 100)
        : body.amount;
    const tip = {
      referenceId: `tip-${payment.referenceId}`,
      mode: body.mode,
      percentage: body.mode === 'PERCENTAGE' ? body.percentage : null,
      amount,
      currencyCode: payment.currencyCode,
      createdAt: new Date().toISOString(),
    };
    payment.tip = tip;
    return sendJson(res, 201, tip);
  }

  // Va DESPUÉS de /refund, /cancel y /tip: esos son más específicos que este match genérico de
  // "un id cualquiera" y tienen que ganarle en orden de evaluación.
  const paymentByIdMatch = url.pathname.match(
    /^\/tekoapp-backend\/api\/v1\/payments\/([^/]+)$/,
  );
  if (req.method === 'GET' && paymentByIdMatch) {
    const payment = payments.find((p) => p.referenceId === paymentByIdMatch[1]);
    if (!payment) return sendJson(res, 404, { message: 'Pago no encontrado' });
    return sendJson(res, 200, payment);
  }

  // GET /professionals/me (literal, va ANTES de /professionals a secas): 404 hasta que la cuenta
  // se postule, después siempre el mismo profesional. `ProfessionalApplicationForm` y el
  // `ModeSwitcher`/`ProfessionalGate` dependen de esta ruta para saber si ya existe el perfil.
  if (
    req.method === 'GET' &&
    url.pathname === '/tekoapp-backend/api/v1/professionals/me'
  ) {
    const professional = professionals.find(
      (p) => p.referenceId === myProfessionalReferenceId,
    );
    if (!professional) {
      return sendJson(res, 404, { message: 'Profesional no encontrado' });
    }
    return sendJson(res, 200, professional);
  }

  if (
    req.method === 'GET' &&
    url.pathname === '/tekoapp-backend/api/v1/professionals'
  ) {
    return sendJson(res, 200, {
      data: professionals,
      pagination: {
        total: professionals.length,
        page: 1,
        pageSize: 10,
        totalPages: 1,
      },
    });
  }

  if (
    req.method === 'POST' &&
    url.pathname === '/tekoapp-backend/api/v1/professionals'
  ) {
    const body = await readBody(req);
    const category =
      categories.find((c) => c.referenceId === body.categoryReferenceId) ??
      categories[0] ??
      null;
    const professional = {
      referenceId: `professional-${nextProfessionalId}`,
      description: body.description,
      hourlyRate: body.hourlyRate,
      fixedRate: body.fixedRate ?? undefined,
      skills: body.skills ?? [],
      certifications: [],
      yearsOfExperience: body.yearsOfExperience ?? 0,
      status: 'PENDING',
      isAvailable: true,
      isOnline: false,
      verificationStatus: 'UNVERIFIED',
      requiredDocumentsVerified: false,
      totalServices: 0,
      averageRating: 0,
      totalRatings: 0,
      createdAt: new Date().toISOString(),
      user: {
        referenceId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        email: 'ana@tekoapp.com.py',
        firstName: 'Ana',
        lastName: 'Test',
      },
      category: category
        ? {
            referenceId: category.referenceId,
            name: category.name,
            slug: category.slug,
            icon: category.icon,
            color: category.color,
          }
        : null,
    };
    nextProfessionalId += 1;
    professionals.push(professional);
    myProfessionalReferenceId = professional.referenceId;
    return sendJson(res, 201, professional);
  }

  const verifyMatch = url.pathname.match(
    /^\/tekoapp-backend\/api\/v1\/admin\/professionals\/([^/]+)\/verify$/,
  );
  if (req.method === 'POST' && verifyMatch) {
    const body = await readBody(req);
    const professional = professionals.find(
      (p) => p.referenceId === verifyMatch[1],
    );
    if (!professional) {
      return sendJson(res, 404, { message: 'Profesional no encontrado' });
    }
    // Contrato: `notes` es obligatorio (con trim) al rechazar.
    if (!body.isVerified && !String(body.notes ?? '').trim()) {
      return sendJson(res, 400, {
        message: 'notes es obligatorio al rechazar',
      });
    }
    const fromStatus = professional.status;
    professional.verificationStatus = body.isVerified ? 'VERIFIED' : 'REJECTED';
    professional.status = body.isVerified ? 'APPROVED' : 'REJECTED';
    recordStatusChange(
      professional,
      body.isVerified ? 'VERIFY' : 'REJECT',
      fromStatus,
      body.notes,
    );
    return sendJson(res, 200, professional);
  }

  // POST /admin/professionals/:referenceId/suspend (APPROVED -> SUSPENDED, `reason` obligatorio) y
  // POST /admin/professionals/:referenceId/reactivate (SUSPENDED -> APPROVED, `reason` obligatorio, sin
  // disponibilidad ni conexion). Cualquier otro estado -> 409.
  const transitionMatch = url.pathname.match(
    /^\/tekoapp-backend\/api\/v1\/admin\/professionals\/([^/]+)\/(suspend|reactivate)$/,
  );
  if (req.method === 'POST' && transitionMatch) {
    const body = await readBody(req);
    const professional = professionals.find(
      (p) => p.referenceId === transitionMatch[1],
    );
    if (!professional) {
      return sendJson(res, 404, { message: 'Profesional no encontrado' });
    }
    const reactivating = transitionMatch[2] === 'reactivate';
    if (!String(body.reason ?? '').trim()) {
      return sendJson(res, 400, { message: 'reason es obligatorio' });
    }
    const expected = reactivating ? 'SUSPENDED' : 'APPROVED';
    if (professional.status !== expected) {
      return sendJson(res, 409, {
        message: 'Estado invalido para la transicion',
      });
    }
    professional.status = reactivating ? 'APPROVED' : 'SUSPENDED';
    if (reactivating) {
      professional.isAvailable = false;
      professional.isOnline = false;
    }
    recordStatusChange(
      professional,
      reactivating ? 'REACTIVATE' : 'SUSPEND',
      expected,
      body.reason,
    );
    return sendJson(res, 200, professional);
  }

  // GET /professionals/reference/:referenceId (detalle admin).
  const professionalByRefMatch = url.pathname.match(
    /^\/tekoapp-backend\/api\/v1\/professionals\/reference\/([^/]+)$/,
  );
  if (req.method === 'GET' && professionalByRefMatch) {
    const professional = professionals.find(
      (p) => p.referenceId === professionalByRefMatch[1],
    );
    if (!professional) {
      return sendJson(res, 404, { message: 'Profesional no encontrado' });
    }
    return sendJson(res, 200, professional);
  }

  // GET /admin/professionals/:referenceId/status-history: mas reciente primero.
  const statusHistoryMatch = url.pathname.match(
    /^\/tekoapp-backend\/api\/v1\/admin\/professionals\/([^/]+)\/status-history$/,
  );
  if (req.method === 'GET' && statusHistoryMatch) {
    const all = (statusHistory.get(statusHistoryMatch[1]) ?? [])
      .slice()
      .reverse();
    const page = Number(url.searchParams.get('page') ?? '1');
    const pageSize = Number(url.searchParams.get('pageSize') ?? '10');
    return sendJson(res, 200, {
      data: all.slice((page - 1) * pageSize, page * pageSize),
      pagination: {
        total: all.length,
        page,
        pageSize,
        totalPages: Math.ceil(all.length / pageSize),
      },
    });
  }

  if (
    req.method === 'GET' &&
    url.pathname === '/tekoapp-backend/api/v1/admin/professional-documents'
  ) {
    return sendJson(res, 200, {
      data: professionalDocuments,
      pagination: {
        total: professionalDocuments.length,
        page: 1,
        pageSize: 10,
        totalPages: 1,
      },
    });
  }

  const documentReviewMatch = url.pathname.match(
    /^\/tekoapp-backend\/api\/v1\/admin\/professional-documents\/([^/]+)\/review$/,
  );
  if (req.method === 'PATCH' && documentReviewMatch) {
    const body = await readBody(req);
    const document = professionalDocuments.find(
      (d) => d.referenceId === documentReviewMatch[1],
    );
    if (!document) {
      return sendJson(res, 404, { message: 'Documento no encontrado' });
    }
    document.status = body.status;
    document.rejectionReason = body.rejectionReason;
    return sendJson(res, 200, document);
  }

  if (
    req.method === 'GET' &&
    url.pathname === '/tekoapp-backend/api/v1/admin/professional-portfolio'
  ) {
    return sendJson(res, 200, {
      data: portfolioItems,
      pagination: {
        total: portfolioItems.length,
        page: 1,
        pageSize: 10,
        totalPages: 1,
      },
    });
  }

  const portfolioReviewMatch = url.pathname.match(
    /^\/tekoapp-backend\/api\/v1\/admin\/professional-portfolio\/([^/]+)\/review$/,
  );
  if (req.method === 'PATCH' && portfolioReviewMatch) {
    const body = await readBody(req);
    const item = portfolioItems.find(
      (p) => p.referenceId === portfolioReviewMatch[1],
    );
    if (!item) return sendJson(res, 404, { message: 'Foto no encontrada' });
    item.status = body.status;
    item.rejectionReason = body.rejectionReason;
    return sendJson(res, 200, item);
  }

  if (
    req.method === 'GET' &&
    url.pathname === '/tekoapp-backend/api/v1/uploads/presigned-url'
  ) {
    return sendJson(res, 200, {
      url: 'https://example.com/fake-presigned-url',
    });
  }

  // --- Rutas agregadas para la regresión visual (listas/detalle admin). Vacías sin FAKE_SEED. ---
  const BASE = '/tekoapp-backend/api/v1';
  if (req.method === 'GET') {
    const status = url.searchParams.get('status');
    if (url.pathname === BASE + '/services') {
      const items = seedServices.filter((x) => !status || x.status === status);
      return sendJson(res, 200, pageOf(items));
    }
    const svcMatch = url.pathname.match(
      /^\/tekoapp-backend\/api\/v1\/services\/([^/]+)$/,
    );
    if (svcMatch) {
      const svc = seedServices.find((x) => x.referenceId === svcMatch[1]);
      return svc
        ? sendJson(res, 200, svc)
        : sendJson(res, 404, { message: 'Servicio no encontrado' });
    }
    if (url.pathname === BASE + '/promotions')
      return sendJson(res, 200, seedPromotions);
    if (url.pathname === BASE + '/admin/contracts') {
      return sendJson(
        res,
        200,
        pageOf(seedContracts.filter((x) => !status || x.status === status)),
      );
    }
    if (url.pathname === BASE + '/admin/audit-logs')
      return sendJson(res, 200, pageOf(seedAuditLogs));
    if (url.pathname === BASE + '/admin/legal/consents')
      return sendJson(res, 200, pageOf(seedConsents));
    if (url.pathname === BASE + '/admin/legal/content-consents')
      return sendJson(res, 200, pageOf(seedContentConsents));
    const userMatch = url.pathname.match(
      /^\/tekoapp-backend\/api\/v1\/admin\/users\/reference\/([^/]+)$/,
    );
    if (userMatch) {
      const u = FAKE_USERS_PAGE.data.find(
        (x) => x.referenceId === userMatch[1],
      );
      return u
        ? sendJson(res, 200, u)
        : sendJson(res, 404, { message: 'Usuario no encontrado' });
    }
  }

  sendJson(res, 404, {
    message: `Fake backend: ruta no implementada ${req.method} ${url.pathname}`,
  });
});

// Bind explícito a 127.0.0.1 (no "localhost"/dual-stack) — Playwright resuelve "localhost" a
// ::1 primero en este entorno y su chequeo de webServer.url no encuentra el puerto si el server
// solo escucha en IPv4 por default (mismo tipo de bug que Redis/WSL2 en esta sesión).
server.listen(PORT, '127.0.0.1', () => {
  console.log(`Fake backend escuchando en http://127.0.0.1:${PORT}`);
});
