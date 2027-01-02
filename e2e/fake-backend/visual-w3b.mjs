// Seed determinista de las pantallas de la ola W3b para la regresion visual (FAKE_SEED=visual).
// Todo con ids y fechas FIJOS y con ids propios (`*-visual-*`): no pisa los datos que usan los otros
// specs ni cambia las baselines existentes (mis-pagos, admin-payments, etc.). Solo se consulta desde
// `handleVisualW3b`, que `server.mjs` invoca ANTES de sus rutas genericas cuando FAKE_SEED=visual.
const BASE = '/tekoapp-backend/api/v1';

const PRO_USER = {
  referenceId: 'user-0002',
  firstName: 'Carlos',
  lastName: 'Gómez',
  email: 'carlos.gomez@example.com',
};
const CLIENT = {
  referenceId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  firstName: 'Ana',
  lastName: 'González',
  email: 'ana.gonzalez@example.com',
};
const PRO = {
  referenceId: 'prof-visual-1',
  averageRating: 4.6,
  user: PRO_USER,
};

const serviceBase = {
  userReferenceId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  categoryReferenceId: 'cat-ref-001',
  serviceTypeId: 4,
  latitude: -25.2637,
  longitude: -57.5759,
  images: [],
  isUrgent: false,
  users: CLIENT,
  address: 'Av. España 1234, Asunción',
  createdAt: '2026-11-10T10:00:00.000Z',
};
const SERVICES = {
  'svc-visual-offer': {
    ...serviceBase,
    referenceId: 'svc-visual-offer',
    title: 'Reparar caño del baño',
    description: 'Pérdida de agua detrás del lavatorio',
    status: 'PENDING',
  },
  'svc-visual-done': {
    ...serviceBase,
    referenceId: 'svc-visual-done',
    title: 'Cambiar cañerías de la cocina',
    description: 'Reemplazo de cañería de agua fría y caliente',
    status: 'COMPLETED',
    professionalReferenceId: 'prof-visual-1',
    professional: PRO,
    finalAmount: 270000,
    totalAmount: 270000,
    completedAt: '2026-11-12T16:00:00.000Z',
  },
};

const line = (id, itemType, description, quantity, unitPrice) => ({
  referenceId: id,
  itemType,
  description,
  quantity,
  unitPrice,
  subtotal: quantity * unitPrice,
});
const OPTIONS = [
  {
    referenceId: 'opt-visual-basic',
    label: 'Básico',
    description: 'Materiales económicos',
    totalPrice: 160000,
    estimatedHours: 2,
    isSelected: false,
    lineItems: [
      line('li-1', 'MATERIAL', 'Caño PVC', 4, 15000),
      line('li-2', 'LABOR', 'Mano de obra', 1, 100000),
    ],
  },
  {
    referenceId: 'opt-visual-premium',
    label: 'Premium',
    description: 'Termofusión con garantía',
    totalPrice: 270000,
    estimatedHours: 3,
    isSelected: false,
    lineItems: [
      line('li-3', 'MATERIAL', 'Caño termofusión', 4, 30000),
      line('li-4', 'LABOR', 'Mano de obra', 1, 150000),
    ],
  },
];

const CONTRACT_SNAPSHOT = {
  service: {
    title: 'Reparar caño del baño',
    description: 'Pérdida de agua detrás del lavatorio',
    categoryName: 'Plomería',
  },
  budgetOption: {
    label: 'Premium',
    description: 'Termofusión con garantía',
    totalPrice: 270000,
    estimatedHours: 3,
  },
  lineItems: [
    {
      itemType: 'MATERIAL',
      description: 'Caño termofusión',
      quantity: 4,
      unitPrice: 30000,
      subtotal: 120000,
    },
    {
      itemType: 'LABOR',
      description: 'Mano de obra',
      quantity: 1,
      unitPrice: 150000,
      subtotal: 150000,
    },
  ],
};
const CONTRACT = {
  referenceId: 'ctr-visual-1',
  status: 'PENDING_CLIENT_SIGNATURE',
  viewerRole: 'CLIENT',
  contentSnapshot: CONTRACT_SNAPSHOT,
  legalTermsVersion: {
    referenceId: 'legal-1',
    version: '1.0',
    contentUrl: 'https://example.com/terminos',
  },
  pdfAvailable: false,
};
const CONTRACTS = [
  {
    referenceId: 'ctr-visual-1',
    status: 'PENDING_CLIENT_SIGNATURE',
    serviceTitle: 'Reparar caño del baño',
    createdAt: '2026-11-11T09:00:00.000Z',
    pdfAvailable: false,
  },
  {
    referenceId: 'ctr-visual-2',
    status: 'SIGNED',
    serviceTitle: 'Cambiar cañerías de la cocina',
    createdAt: '2026-11-05T09:00:00.000Z',
    pdfAvailable: true,
  },
];

const METHODS = [
  {
    referenceId: 'pm-visual-1',
    type: 'CREDIT_CARD',
    provider: 'DINELCO',
    name: 'Visa personal',
    isDefault: true,
    isActive: true,
    details: {
      cardBrand: 'visa',
      cardLast4: '4242',
      cardExpMonth: 12,
      cardExpYear: 2030,
    },
  },
  {
    referenceId: 'pm-visual-2',
    type: 'DEBIT_CARD',
    provider: 'DINELCO',
    name: 'Mastercard trabajo',
    isDefault: false,
    isActive: true,
    details: {
      cardBrand: 'mastercard',
      cardLast4: '5555',
      cardExpMonth: 6,
      cardExpYear: 2029,
    },
  },
];

const PAID_PAYMENT = {
  referenceId: 'payment-visual-paid',
  userReferenceId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  professionalReferenceId: 'prof-visual-1',
  serviceId: 'svc-visual-done',
  amount: 270000,
  tip: null,
  currencyCode: 'PYG',
  fee: 0,
  tax: 0,
  platformFee: 13500,
  totalAmount: 283500,
  status: 'COMPLETED',
  paymentMethod: 'CREDIT_CARD',
  paymentProvider: 'DINELCO',
  transactionId: 'txn-visual-0001',
  externalTransactionId: '952808997515',
  paymentDetails: { authorizationCode: '515632' },
  isRecurring: false,
  createdAt: '2026-11-12T17:00:00.000Z',
  paidAt: '2026-11-12T17:05:00.000Z',
};

const person = (id, first, last) => ({
  referenceId: id,
  firstName: first,
  lastName: last,
});
const DISPUTES = [
  {
    referenceId: 'disp-visual-1',
    paymentReferenceId: 'payment-visual-paid',
    reason: 'POOR_SERVICE_QUALITY',
    description: 'El trabajo quedó incompleto y hay filtraciones',
    evidenceKeys: [],
    status: 'UNDER_REVIEW',
    openedBy: person('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Ana', 'González'),
    adjudicatedBy: person('staff-1', 'Admin', 'TekoApp'),
    createdAt: '2026-11-13T10:00:00.000Z',
  },
  {
    referenceId: 'disp-visual-2',
    paymentReferenceId: 'payment-visual-old',
    reason: 'OVERCHARGE',
    description: 'Me cobraron de más por el trabajo',
    evidenceKeys: [],
    status: 'OPEN',
    openedBy: person('user-0003', 'Lucía', 'Fernández'),
    createdAt: '2026-11-14T10:00:00.000Z',
  },
  {
    referenceId: 'disp-visual-3',
    paymentReferenceId: 'payment-visual-older',
    reason: 'SERVICE_NOT_PROVIDED',
    description: 'El profesional no se presentó',
    evidenceKeys: [],
    status: 'RESOLVED',
    openedBy: person('user-0002', 'Carlos', 'Gómez'),
    adjudicatedBy: person('staff-1', 'Admin', 'TekoApp'),
    resolution: 'FULL_REFUND',
    resolutionNotes: 'Reembolso total acordado',
    refundAmount: 150000,
    resolvedAt: '2026-11-10T12:00:00.000Z',
    createdAt: '2026-11-08T10:00:00.000Z',
  },
];
const PENDING_MANUAL = [
  {
    transactionId: 'refund-visual-1',
    paymentId: 'payment-visual-old',
    amount: 20000,
    reason: 'DISPUTE_RESOLUTION',
    refundReason: 'Reembolso parcial por cobro de más',
    createdAt: '2026-11-15T09:00:00.000Z',
  },
  {
    transactionId: 'refund-visual-2',
    paymentId: 'payment-visual-older',
    amount: 150000,
    reason: 'DISPUTE_RESOLUTION',
    refundReason: 'Servicio no prestado',
    createdAt: '2026-11-14T09:00:00.000Z',
  },
];

const NEW_PAYMENT = {
  ...PAID_PAYMENT,
  referenceId: 'payment-visual-new',
  status: 'PENDING',
  paidAt: undefined,
  transactionId: 'txn-visual-new',
};

export async function handleVisualW3b(req, res, url, readBody, sendJson) {
  const p = url.pathname;
  if (!p.startsWith(BASE)) return false;
  const path = p.slice(BASE.length);
  const ok = (body, status = 200) => {
    sendJson(res, status, body);
    return true;
  };

  if (req.method === 'GET') {
    const svc = path.match(/^\/services\/([^/]+)$/);
    if (svc && SERVICES[svc[1]]) return ok(SERVICES[svc[1]]);
    if (path === '/services/svc-visual-offer/requests') {
      return ok({
        data: [
          {
            referenceId: 'req-visual-1',
            serviceId: 'svc-visual-offer',
            professionalReferenceId: 'prof-visual-1',
            status: 'PENDING',
            proposedPrice: 150000,
            message: 'Puedo ir mañana a primera hora',
            createdAt: '2026-11-10T12:00:00.000Z',
            professional: PRO,
          },
        ],
      });
    }
    if (
      path === '/services/svc-visual-offer/requests/req-visual-1/budget-options'
    )
      return ok({ data: OPTIONS });
    if (path === '/contracts') return ok({ data: CONTRACTS });
    const ctr = path.match(/^\/contracts\/([^/]+)$/);
    if (ctr === null ? false : ctr[1] === 'ctr-visual-1') return ok(CONTRACT);
    if (path === '/payments/methods') return ok(METHODS);
    if (path === '/payments/payment-visual-paid') return ok(PAID_PAYMENT);
    if (path === '/payments/payment-visual-paid/disputes')
      return ok({
        data: [
          DISPUTES[0],
          {
            ...DISPUTES[2],
            referenceId: 'disp-visual-4',
            paymentReferenceId: 'payment-visual-paid',
          },
        ],
      });
    if (path === '/admin/disputes') {
      return ok({
        data: DISPUTES,
        pagination: { total: 3, page: 1, pageSize: 10, totalPages: 1 },
      });
    }
    if (path === '/admin/payments/refunds/pending-manual')
      return ok(PENDING_MANUAL);
  }

  if (req.method === 'POST') {
    if (path === '/promotions/validate') {
      const body = await readBody(req);
      return body.code === 'BIENVENIDA10'
        ? ok({ isValid: true, discountAmount: 27000 }, 201)
        : ok(
            {
              isValid: false,
              discountAmount: 0,
              message: 'La promoción no está activa o ha expirado',
            },
            201,
          );
    }
    if (path === '/promotions/apply') {
      return ok(
        { success: true, discountAmount: 27000, finalAmount: 243000 },
        201,
      );
    }
    if (
      path === '/payments' &&
      (await readBody(req)).serviceId === 'svc-visual-done'
    ) {
      return ok(
        {
          ...NEW_PAYMENT,
          amount: 270000,
          platformFee: 13500,
          totalAmount: 283500,
        },
        201,
      );
    }
    if (path === '/payments/payment-visual-new/checkout-session') {
      const origin = `http://127.0.0.1:${process.env.FAKE_BACKEND_PORT || 4000}`;
      return ok(
        {
          integrityToken: 'fake-visual-token',
          sessionId: 'sess-visual-1',
          expirationDate: '2026-12-31T00:00:00.000Z',
          checkoutFormAction: `${origin}${BASE}/payment-gateway/fake/embed`,
          checkoutOrigin: origin,
        },
        201,
      );
    }
  }

  return false;
}

// Pagina que sirve el "checkout" del fake dentro del iframe (siempre igual: queda enmascarado).
export const FAKE_EMBED_HTML =
  '<!doctype html><html><body style="font-family:sans-serif;padding:16px"><h3>Checkout de prueba</h3><button>Aprobar</button> <button>Rechazar</button></body></html>';
export const FAKE_EMBED_PATH = `${BASE}/payment-gateway/fake/embed`;
