import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import { linkPageHeaders, securityHeaders } from './src/lib/security-headers';

// Apunta al archivo de configuración de request de next-intl (resolución de locale por request).
const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
  // Standalone output: server + deps mínimas para Docker (node:22-alpine).
  // Portable por diseño — el mismo build corre igual en Vercel (ignora esto) o en AWS/otro host Node.
  output: 'standalone',
  headers() {
    return Promise.resolve([
      {
        source: '/:path*',
        headers: securityHeaders(),
      },
      // Va después: ante la misma clave gana la última entrada.
      { source: '/auth/:path*', headers: linkPageHeaders() },
    ]);
  },
  images: {
    // Avatares/documentos servidos desde S3 vía presigned URL (ver core/api-client y api/uploads del backend).
    // Ajustar el hostname real cuando se configure el bucket de producción.
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.s3.*.amazonaws.com',
      },
    ],
  },
};

export default withNextIntl(nextConfig);
