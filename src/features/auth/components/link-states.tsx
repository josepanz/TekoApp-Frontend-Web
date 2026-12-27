'use client';

import { CircleAlert, CircleCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { buttonVariants } from '@/components/ui/button';
import type { AccountLinkKind } from '../api';
import { RequestLinkForm } from './request-link-form';

function LinkResult({
  icon,
  title,
  description,
  children,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 text-center">
      <div className="flex flex-col items-center gap-2">
        {icon}
        <h1 className="font-heading text-xl font-semibold">{title}</h1>
        <p className="text-muted-foreground text-sm">{description}</p>
      </div>
      {children}
    </div>
  );
}

export function LoginLink() {
  const t = useTranslations('auth.links');
  return (
    <Link href="/login" className={buttonVariants({ variant: 'link' })}>
      {t('goToLogin')}
    </Link>
  );
}

export function LinkSuccess({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <LinkResult
      icon={<CircleCheck className="text-primary size-10" aria-hidden />}
      title={title}
      description={description}
    >
      <LoginLink />
    </LinkResult>
  );
}

/** Link vencido, ya usado o inválido: ofrece pedir otro. */
export function InvalidLink({ kind }: { kind: AccountLinkKind }) {
  const t = useTranslations('auth.links.invalid');
  return (
    <LinkResult
      icon={<CircleAlert className="text-destructive size-10" aria-hidden />}
      title={t('title')}
      description={t('description')}
    >
      <RequestLinkForm kind={kind} />
      <LoginLink />
    </LinkResult>
  );
}
