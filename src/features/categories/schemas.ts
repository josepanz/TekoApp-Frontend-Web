import { z } from 'zod';

const HEX_COLOR_REGEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

// Cubre solo los campos de CreateCategoryDto/UpdateCategoryDto (ver types.generated.ts) que
// realmente se exponen como input en el diálogo. `sortOrder`/`status`/`requiresVerification` no
// están acá a propósito: no tienen un control en el form (fuera del alcance pedido), y si se
// agregan al schema sin un `register`/`Controller` que los toque, react-hook-form no los rastrea
// de forma confiable como "campo" — el resolver los ve como `undefined` al validar y el submit
// falla en silencio. Esos tres viajan directo desde la categoría original en
// `category-form-dialog.tsx` (buildPayload), fuera de react-hook-form/zod.
export const categoryFormSchema = z.object({
  name: z.string().min(1, 'El nombre es obligatorio'),
  slug: z.string().optional(),
  description: z.string().optional(),
  icon: z.string().optional(),
  color: z
    .string()
    .optional()
    .refine((value) => !value || HEX_COLOR_REGEX.test(value), {
      message: 'El color debe ser un hexadecimal válido (ej. #2ecc71)',
    }),
  isVisible: z.boolean(),
  // referenceId (UUID) de la categoría padre elegida en el selector; vacío = sin padre.
  parentCategoryReferenceId: z.string().optional(),
  maxBudgetOptionsPerRequest: z.number().int().min(1),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;
