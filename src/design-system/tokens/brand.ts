import { oklchToHex, remToPx } from './color';
import tokens from './tokens.json';

/**
 * Branding centralizado (nombre + assets) — fuente: `tokens.json#content`. A diferencia de
 * color/tipografía, esto no pasa por `pnpm tokens:build` (es texto/rutas, no CSS): se importa
 * directo. Ver `BRANDING.md` para qué más hay que tocar al rebrandear de verdad.
 */
export const BRAND_NAME = tokens.content.appName.$value;
export const BRAND_LOGO_PATH = tokens.content.logoPath.$value;
export const BRAND_BANNER_PATH = tokens.content.bannerPath.$value;

/**
 * Color y radio de marca para terceros que no leen las variables CSS. Es el shade 600 (el
 * `--primary` accesible del tema claro); se usa el mismo en ambos temas.
 */
export const BRAND_PRIMARY_HEX = oklchToHex(
  tokens.color.brand.primary[600].$value,
);
export const BRAND_RADIUS_PX = remToPx(tokens.radius.base.$value, 0, 24);
