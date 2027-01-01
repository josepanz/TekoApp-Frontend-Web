'use client';

import { useState } from 'react';
import { useUrlParam } from './use-url-param';

/**
 * Estado de un diálogo de alta que además se abre con `?create=1` (paleta de comandos, links).
 * Al cerrarlo se quita el parámetro. Abrirlo con su botón no toca la URL.
 */
export function useCreateDialog() {
  const [param, setParam] = useUrlParam('create');
  const requested = param === '1';
  const [open, setOpen] = useState(requested);
  const [wasRequested, setWasRequested] = useState(requested);

  // Ajuste durante el render: sigue a la URL (llega o se va `create=1` estando en la pantalla).
  if (requested !== wasRequested) {
    setWasRequested(requested);
    setOpen(requested);
  }

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (!next && requested) setParam(null);
  }

  return { open, onOpenChange };
}
