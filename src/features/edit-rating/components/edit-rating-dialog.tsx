'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Rating } from '../api';
import { useUpdateRatingMutation } from '../hooks';

const editRatingSchema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().optional(),
  isAnonymous: z.boolean().optional(),
});
type EditRatingFormValues = z.infer<typeof editRatingSchema>;

interface EditRatingDialogProps {
  rating: Rating;
  serviceId: string;
}

// Edición de la calificación propia (OBS-WEB-W4-02). El backend solo deja editar al autor dentro
// de las 24 h; quien renderiza este diálogo ya filtró por eso (`ServiceRatingAction`), y si la
// ventana venció justo ahora el backend responde 400 y el mensaje sale como toast.
export function EditRatingDialog({ rating, serviceId }: EditRatingDialogProps) {
  const t = useTranslations('editRating');
  const tCommon = useTranslations('common');
  const [open, setOpen] = useState(false);
  const mutation = useUpdateRatingMutation(serviceId);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<EditRatingFormValues>({
    resolver: standardSchemaResolver(editRatingSchema),
    defaultValues: {
      rating: rating.rating,
      comment: rating.review ?? '',
      isAnonymous: rating.isAnonymous,
    },
  });

  function onSubmit(values: EditRatingFormValues) {
    mutation.mutate(
      {
        id: rating.referenceId,
        dto: {
          rating: values.rating,
          comment: values.comment,
          isAnonymous: values.isAnonymous === true,
        },
      },
      {
        onSuccess: () => {
          toast.success(t('success'));
          setOpen(false);
        },
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button size="sm" variant="outline">
            {t('trigger')}
          </Button>
        }
      />
      <DialogContent>
        <form
          onSubmit={(event) => void handleSubmit(onSubmit)(event)}
          className="flex flex-col gap-4"
          noValidate
        >
          <DialogHeader>
            <DialogTitle>{t('title')}</DialogTitle>
            <DialogDescription>{t('description')}</DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-2">
            <Label htmlFor="edit-rating">{t('ratingLabel')}</Label>
            <Input
              id="edit-rating"
              type="number"
              min={1}
              max={5}
              aria-invalid={!!errors.rating}
              {...register('rating', { valueAsNumber: true })}
            />
            {errors.rating && (
              <p className="text-destructive text-sm">{t('ratingInvalid')}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="edit-comment">{t('commentLabel')}</Label>
            <Textarea id="edit-comment" {...register('comment')} />
          </div>

          <div className="flex items-center gap-2">
            <Controller
              control={control}
              name="isAnonymous"
              render={({ field }) => (
                <Checkbox
                  id="edit-anonymous"
                  checked={field.value === true}
                  onCheckedChange={(checked) =>
                    field.onChange(checked === true)
                  }
                />
              )}
            />
            <Label htmlFor="edit-anonymous">{t('anonymousLabel')}</Label>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              {tCommon('actions.cancel')}
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? t('submitting') : t('submit')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
