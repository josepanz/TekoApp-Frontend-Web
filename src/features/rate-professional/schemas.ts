import { z } from 'zod';

export const rateProfessionalSchema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().optional(),
  isAnonymous: z.boolean().optional(),
});

export type RateProfessionalFormValues = z.infer<typeof rateProfessionalSchema>;
