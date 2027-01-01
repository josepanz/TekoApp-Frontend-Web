'use client';

import { type LucideIcon, UserCog, Users } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useId, useState, type KeyboardEvent } from 'react';
import { Input } from '@/components/ui/input';
import { useDataSearch, MIN_QUERY_LENGTH } from '../hooks';
import { filterEntries } from '../match';
import { addRecent, readRecent } from '../recent';
import {
  usePaletteEntries,
  type CreateDialog,
  type PaletteEntry,
} from '../use-entries';

interface Option {
  id: string;
  label: string;
  detail?: string;
  icon: LucideIcon;
  select: () => void;
}

interface Group {
  id: string;
  label: string;
  options: Option[];
  status?: string;
}

interface CommandPaletteProps {
  permissions: readonly string[];
  userKey: string;
  /** Cierra la paleta; `opensDialog` evita que el foco vuelva al disparador. */
  onClose: (opensDialog?: boolean) => void;
  onOpenDialog: (dialog: CreateDialog) => void;
}

const DATA_ICON = { users: Users, professionals: UserCog } as const;

/**
 * Combobox + listbox de la paleta. El foco queda siempre en el campo y la opción activa se
 * anuncia con `aria-activedescendant`. Se monta solo con el diálogo abierto, así que el texto
 * se reinicia solo y no consulta nada mientras está cerrada.
 */
export function CommandPalette({
  permissions,
  userKey,
  onClose,
  onOpenDialog,
}: CommandPaletteProps) {
  const t = useTranslations('globalSearch');
  const router = useRouter();
  const baseId = useId();
  const listId = `${baseId}-list`;
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState<string>();
  const [recentKeys] = useState(() => readRecent(userKey));
  const { screens, actions } = usePaletteEntries({
    permissions,
    openDialog: onOpenDialog,
  });
  const data = useDataSearch(query, permissions);
  const typed = query.trim();

  const entryOption =
    (group: string) =>
    (entry: PaletteEntry): Option => ({
      id: `${baseId}-${group}-${entry.key}`,
      label: entry.label,
      detail: entry.hint,
      icon: entry.icon,
      select: () => {
        addRecent(userKey, entry.key);
        onClose(entry.opensDialog);
        entry.run();
      },
    });

  // Solo lo que la sesión sigue viendo: un reciente sin permiso desaparece.
  const recent = typed
    ? []
    : recentKeys.flatMap((key) =>
        [...screens, ...actions].filter((entry) => entry.key === key),
      );

  const groups: Group[] = [
    {
      id: 'recent',
      label: t('groups.recent'),
      options: recent.map(entryOption('recent')),
    },
    {
      id: 'screens',
      label: t('groups.screens'),
      options: filterEntries(screens, typed).map(entryOption('screens')),
    },
    {
      id: 'actions',
      label: t('groups.actions'),
      options: filterEntries(actions, typed).map(entryOption('actions')),
    },
    ...data.map(({ type, status, results }): Group => ({
      id: type,
      label: t(`groups.${type}`),
      status:
        status === 'ready' && results.length > 0
          ? undefined
          : t(`status.${status === 'ready' ? 'empty' : status}`),
      options: results.map((result) => ({
        id: `${baseId}-${type}-${result.id}`,
        label: result.label,
        detail: result.detail,
        icon: DATA_ICON[type],
        select: () => {
          // Los datos de personas nunca se guardan como recientes.
          onClose();
          router.push(result.href);
        },
      })),
    })),
  ].filter((group) => group.options.length > 0 || group.status);

  const options = groups.flatMap((group) => group.options);
  const activeIndex = Math.max(
    options.findIndex((option) => option.id === activeId),
    0,
  );
  const active = options[activeIndex];

  function moveTo(index: number) {
    const next = options[(index + options.length) % options.length];
    if (!next) return;
    setActiveId(next.id);
    document.getElementById(next.id)?.scrollIntoView({ block: 'nearest' });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    const moves: Record<string, number> = {
      ArrowDown: activeIndex + 1,
      ArrowUp: activeIndex - 1,
      PageDown: Math.min(activeIndex + 8, options.length - 1),
      PageUp: Math.max(activeIndex - 8, 0),
    };
    if (event.key in moves) {
      event.preventDefault();
      moveTo(moves[event.key]);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      active?.select();
    }
  }

  return (
    <div className="flex min-h-0 flex-col gap-2">
      <Input
        role="combobox"
        aria-expanded="true"
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active?.id}
        autoComplete="off"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActiveId(undefined);
        }}
        onKeyDown={handleKeyDown}
        placeholder={t('placeholder')}
        aria-label={t('placeholder')}
      />

      <div
        id={listId}
        role="listbox"
        aria-label={t('listLabel')}
        className="max-h-[min(20rem,50vh)] overflow-y-auto"
      >
        {groups.map((group) => (
          <div
            key={group.id}
            role="group"
            aria-labelledby={`${baseId}-${group.id}-label`}
          >
            <div
              id={`${baseId}-${group.id}-label`}
              role="presentation"
              className="text-muted-foreground px-2 py-1.5 text-xs font-medium"
            >
              {group.label}
            </div>
            {group.options.map(({ id, label, detail, icon: Icon, select }) => (
              <div
                key={id}
                id={id}
                role="option"
                tabIndex={-1}
                aria-selected={id === active?.id}
                className="aria-selected:bg-muted flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm select-none aria-selected:shadow-[inset_2px_0_0_var(--primary)] sm:min-h-9"
                onMouseMove={() => setActiveId(id)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={select}
              >
                <Icon
                  aria-hidden="true"
                  className="text-muted-foreground size-4 shrink-0"
                />
                <span className="min-w-0 truncate">{label}</span>
                {detail && (
                  <span className="text-muted-foreground ml-auto min-w-0 truncate text-xs">
                    {detail}
                  </span>
                )}
              </div>
            ))}
            {group.status && (
              <div
                role="presentation"
                className="text-muted-foreground px-2 py-1.5 text-sm"
              >
                {group.status}
              </div>
            )}
          </div>
        ))}
      </div>

      {typed.length > 0 && typed.length < MIN_QUERY_LENGTH && (
        <p className="text-muted-foreground px-2 text-xs">{t('minLength')}</p>
      )}
      {groups.length === 0 && (
        <p className="text-muted-foreground px-2 text-sm">
          {t('empty', { query: typed })}
        </p>
      )}
      <p role="status" className="sr-only">
        {t('resultCount', { count: options.length })}
      </p>
    </div>
  );
}
