'use client';

import {
  type Cell,
  type Column,
  type ColumnDef,
  type RowSelectionState,
  type SortingState,
  type Updater,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  Fragment,
  useMemo,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { EmptyState, type EmptyStateProps } from '@/components/ui/empty-state';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
} from '@/components/ui/pagination';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { RowMenu, type DataTableRowMenuItem } from './row-menu';
import { useMediaQuery } from './use-media-query';

// Debajo de `md` (768 px) la tabla pasa a lista de tarjetas (UI-WEB-002).
const DESKTOP_QUERY = '(min-width: 768px)';

export interface DataTableSelection<TData> {
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
  getRowId: (row: TData) => string;
}

// Ordenamiento controlado por el caller y SIEMPRE manual (server-side). Solo las columnas con
// `enableSorting: true` explícito muestran el botón de orden — cablearlo únicamente donde el
// endpoint acepte un parámetro de orden.
export interface DataTableSorting {
  state: SortingState;
  onSortingChange: (sorting: SortingState) => void;
}

export interface DataTableLabels {
  pageOf: (page: number, totalPages: number) => string;
  previousPage: string;
  nextPage: string;
  selectAll: string;
  selectRow: string;
  loadError: string;
  retry: string;
  noResults: string;
  empty: string;
  rowActions: string;
  viewDetail: string;
}

const DEFAULT_LABELS: DataTableLabels = {
  pageOf: (page, totalPages) => `Página ${page} de ${totalPages}`,
  previousPage: 'Página anterior',
  nextPage: 'Página siguiente',
  selectAll: 'Seleccionar todas las filas de esta página',
  selectRow: 'Seleccionar fila',
  loadError: 'No se pudieron cargar los datos',
  retry: 'Reintentar',
  noResults: 'Sin resultados',
  empty: 'No hay datos para mostrar',
  rowActions: 'Acciones de la fila',
  viewDetail: 'Ver detalle',
};

type EmptyStateContent = Pick<
  EmptyStateProps,
  'title' | 'description' | 'icon' | 'action'
>;

export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  // Atajo para el título del estado vacío (también sirve de título para "sin resultados"); `emptyState` permite ícono/descripción/CTA.
  emptyMessage?: string;
  emptyState?: Partial<EmptyStateContent>;
  // Con `isFiltered` y sin filas se muestra la variante "sin resultados" en vez de "vacío".
  isFiltered?: boolean;
  noResultsState?: Partial<EmptyStateContent>;
  // Primera carga (sin datos todavía): muestra skeleton de filas.
  isLoading?: boolean;
  // Refetch con datos previos en pantalla (`placeholderData`): atenúa y marca aria-busy.
  isFetching?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  skeletonRows?: number;
  // Slot sobre la tabla: búsqueda con debounce + filtros (ver `DataTableToolbar`).
  toolbar?: ReactNode;
  pagination?: {
    page: number;
    totalPages: number;
    onPageChange: (page: number) => void;
  };
  // Selección de filas de la página actual (para acciones masivas) — controlada por el caller,
  // igual que `pagination`. No selecciona entre páginas: el server pagina, así que "seleccionar
  // todo" solo tiene sentido sobre lo que ya está en el DOM.
  selection?: DataTableSelection<TData>;
  sorting?: DataTableSorting;
  // Fila clickeable hacia su detalle (UI-WEB-004): agrega el menú `⋯` con "Ver detalle" como
  // camino por teclado. Los clicks sobre botones/links/inputs de la fila no navegan.
  getRowHref?: (row: TData) => string | undefined;
  // Acciones secundarias de la fila en el menú `⋯` (también habilita la columna de menú).
  getRowMenuItems?: (row: TData) => DataTableRowMenuItem[];
  labels?: Partial<DataTableLabels>;
  'aria-label'?: string;
  // Alto máximo del área scrolleable (el header queda sticky dentro de ella).
  maxHeightClassName?: string;
}

function buildSelectionColumn<TData, TValue>(
  selectAllLabel: string,
  selectRowLabel: string,
): ColumnDef<TData, TValue> {
  return {
    id: '__select',
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected()}
        indeterminate={
          table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()
        }
        onCheckedChange={(checked) => table.toggleAllPageRowsSelected(checked)}
        aria-label={selectAllLabel}
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(checked) => row.toggleSelected(checked)}
        aria-label={selectRowLabel}
      />
    ),
  };
}

// Clic en una fila/tarjeta con detalle: dispara el `<a data-row-link>` de su menú (navegación
// client-side de next/link). Se ignoran los clicks en controles interactivos y los que vienen de
// un portal (diálogos de las celdas burbujean por el árbol de React pero no están en el DOM de la fila).
function navigateFromRow(event: MouseEvent<HTMLElement>) {
  const target = event.target as HTMLElement;
  if (!event.currentTarget.contains(target)) return;
  if (
    target.closest(
      'a, button, input, select, textarea, label, [role="checkbox"], [role="switch"], [role="menuitem"], [role="combobox"]',
    )
  ) {
    return;
  }
  event.currentTarget
    .querySelector<HTMLAnchorElement>('a[data-row-link]')
    ?.click();
}

type RowCell<TData> = Cell<TData, unknown>;

// Reparte las celdas de una fila en las zonas de la tarjeta móvil: título (primera columna), badge de
// estado, hasta 2 metadatos y la acción. `meta.mobile` en la columna fuerza la zona o la oculta.
function splitMobileCells<TData>(cells: RowCell<TData>[]) {
  const select = cells.find((c) => c.column.id === '__select');
  const actions = cells.filter((c) => c.column.id === 'actions');
  const rest = cells.filter(
    (c) => c.column.id !== '__select' && c.column.id !== 'actions',
  );
  const zone = (c: RowCell<TData>) => c.column.columnDef.meta?.mobile;
  const visible = rest.filter((c) => zone(c) !== 'hidden');
  let title = visible.filter((c) => zone(c) === 'title');
  let badge = visible.filter((c) => zone(c) === 'badge');
  let meta = visible.filter((c) => zone(c) === 'meta');
  const unassigned = visible.filter((c) => !zone(c));
  if (title.length === 0 && unassigned.length > 0) {
    title = [unassigned.shift() as RowCell<TData>];
  }
  if (badge.length === 0) {
    const index = unassigned.findIndex((c) =>
      /status|state|estado/i.test(c.column.id),
    );
    if (index >= 0) badge = unassigned.splice(index, 1);
  }
  meta = [...meta, ...unassigned.slice(0, Math.max(0, 2 - meta.length))];
  return { select, title, badge, meta, actions };
}

function ariaSortFor<TData, TValue>(
  column: Column<TData, TValue>,
  sortingEnabled: boolean,
): 'ascending' | 'descending' | 'none' | undefined {
  if (!sortingEnabled || column.columnDef.enableSorting !== true) {
    return undefined;
  }
  const sorted = column.getIsSorted();
  if (sorted === 'asc') return 'ascending';
  if (sorted === 'desc') return 'descending';
  return 'none';
}

// Wrapper reutilizable sobre TanStack Table — paginación y ordenamiento siempre manuales/server-side
// (el backend pagina y ordena, no la tabla). Reusar este componente para cada dominio nuevo en vez
// de armar una tabla desde cero por feature.
export function DataTable<TData, TValue = unknown>({
  columns,
  data,
  emptyMessage,
  emptyState,
  isFiltered = false,
  noResultsState,
  isLoading = false,
  isFetching = false,
  isError = false,
  errorMessage,
  onRetry,
  skeletonRows = 5,
  toolbar,
  pagination,
  selection,
  sorting,
  getRowHref,
  getRowMenuItems,
  labels: labelOverrides,
  'aria-label': ariaLabel,
  maxHeightClassName = 'max-h-[70vh]',
}: DataTableProps<TData, TValue>) {
  const labels: DataTableLabels = { ...DEFAULT_LABELS, ...labelOverrides };

  const rowSelection: RowSelectionState = useMemo(
    () =>
      Object.fromEntries(
        (selection?.selectedIds ?? []).map((id) => [id, true]),
      ),
    [selection?.selectedIds],
  );

  // Memoizado una sola vez: crear una instancia nueva en cada render (como estaba antes de la
  // selección de filas) resetea el caché interno de TanStack Table y provoca que las filas se
  // remonten en cada cambio de estado — perdiendo el foco/referencia del checkbox que se acaba de
  // clickear.
  const [coreRowModel] = useState(() => getCoreRowModel<TData>());

  // `buildSelectionColumn` no depende de `selection` (usa `table`/`row` del contexto de
  // TanStack, no el closure) — memoizarla le da al `cell`/`header` una referencia de función
  // ESTABLE entre renders. `flexRender` trata cualquier función como componente React
  // (`React.createElement`), así que una referencia nueva en cada render desmonta y remonta el
  // checkbox — perdiendo el click de la fila que se acaba de tocar en cuanto el padre vuelve a
  // renderizar. Las deps son strings (no el objeto `labels`) justamente para eso.
  const { selectAll, selectRow } = labels;
  const selectionColumn = useMemo(
    () => buildSelectionColumn<TData, TValue>(selectAll, selectRow),
    [selectAll, selectRow],
  );

  const tableColumns = useMemo<ColumnDef<TData, TValue>[]>(
    () => (selection ? [selectionColumn, ...columns] : columns),
    [selection, columns, selectionColumn],
  );

  // TanStack Table es una incompatibilidad conocida y aceptada del React Compiler (devuelve
  // funciones que no se pueden memoizar de forma segura) — no es un bug real de este componente.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns: tableColumns,
    getCoreRowModel: coreRowModel,
    getRowId: selection ? (row: TData) => selection.getRowId(row) : undefined,
    enableRowSelection: !!selection,
    manualSorting: true,
    state: {
      ...(selection ? { rowSelection } : {}),
      ...(sorting ? { sorting: sorting.state } : {}),
    },
    onRowSelectionChange: selection
      ? (updater: Updater<RowSelectionState>) => {
          const next =
            typeof updater === 'function' ? updater(rowSelection) : updater;
          selection.onSelectionChange(
            Object.keys(next).filter((id) => next[id]),
          );
        }
      : undefined,
    onSortingChange: sorting
      ? (updater: Updater<SortingState>) => {
          sorting.onSortingChange(
            typeof updater === 'function' ? updater(sorting.state) : updater,
          );
        }
      : undefined,
  });

  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const hasMenu = !!getRowHref || !!getRowMenuItems;

  const rows = table.getRowModel().rows;
  const showSkeleton = isLoading && !isError;
  const showError = isError;
  const showEmpty = !isLoading && !isError && rows.length === 0;
  const busy = isLoading || isFetching;

  function renderMenu(rowData: TData) {
    return (
      <RowMenu
        triggerLabel={labels.rowActions}
        viewLabel={labels.viewDetail}
        href={getRowHref?.(rowData)}
        items={getRowMenuItems?.(rowData)}
      />
    );
  }

  function renderStateRow(content: ReactNode) {
    return (
      <TableRow className="hover:bg-transparent">
        <TableCell
          colSpan={tableColumns.length + (hasMenu ? 1 : 0)}
          className="p-0 whitespace-normal"
        >
          {content}
        </TableCell>
      </TableRow>
    );
  }

  function renderEmpty() {
    if (isFiltered) {
      return (
        <EmptyState
          variant="no-results"
          title={emptyMessage ?? labels.noResults}
          className="py-8"
          {...noResultsState}
        />
      );
    }
    return (
      <EmptyState
        variant="empty"
        title={emptyMessage ?? labels.empty}
        className="py-8"
        {...emptyState}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {toolbar}

      {isDesktop ? (
        <div className="overflow-hidden rounded-md border">
          <Table
            aria-label={ariaLabel}
            aria-busy={busy}
            containerClassName={cn('overflow-y-auto', maxHeightClassName)}
            className={cn(isFetching && !isLoading && 'opacity-60')}
          >
            <TableHeader className="sticky top-0 z-10 bg-background shadow-[0_1px_0_var(--border)]">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    const column = header.column;
                    const sortable =
                      !!sorting &&
                      column.columnDef.enableSorting === true &&
                      column.getCanSort();
                    const sorted = column.getIsSorted();
                    return (
                      <TableHead
                        key={header.id}
                        scope="col"
                        aria-sort={ariaSortFor(column, !!sorting)}
                        className={column.columnDef.meta?.className}
                      >
                        {header.isPlaceholder ? null : sortable ? (
                          <button
                            type="button"
                            onClick={() =>
                              column.toggleSorting(sorted === 'asc')
                            }
                            className="-ml-1 inline-flex items-center gap-1 rounded px-1 py-0.5 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                          >
                            {flexRender(
                              column.columnDef.header,
                              header.getContext(),
                            )}
                            {sorted === 'asc' ? (
                              <ArrowUpIcon aria-hidden className="size-3.5" />
                            ) : sorted === 'desc' ? (
                              <ArrowDownIcon aria-hidden className="size-3.5" />
                            ) : (
                              <ArrowUpDownIcon
                                aria-hidden
                                className="size-3.5 text-muted-foreground"
                              />
                            )}
                          </button>
                        ) : (
                          flexRender(
                            column.columnDef.header,
                            header.getContext(),
                          )
                        )}
                      </TableHead>
                    );
                  })}
                  {hasMenu && (
                    <TableHead scope="col" className="w-px">
                      <span className="sr-only">{labels.rowActions}</span>
                    </TableHead>
                  )}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {showSkeleton &&
                Array.from({ length: skeletonRows }, (_, rowIndex) => (
                  <TableRow
                    key={`skeleton-${rowIndex}`}
                    data-slot="data-table-skeleton-row"
                    className="hover:bg-transparent"
                  >
                    {tableColumns.map((column, colIndex) => (
                      <TableCell key={column.id ?? colIndex}>
                        <Skeleton className="h-4 w-full max-w-40" />
                      </TableCell>
                    ))}
                    {hasMenu && (
                      <TableCell>
                        <Skeleton className="size-6" />
                      </TableCell>
                    )}
                  </TableRow>
                ))}

              {showError &&
                renderStateRow(
                  <EmptyState
                    variant="error"
                    title={errorMessage ?? labels.loadError}
                    className="py-8"
                    action={
                      onRetry
                        ? { label: labels.retry, onClick: onRetry }
                        : undefined
                    }
                  />,
                )}

              {showEmpty && renderStateRow(renderEmpty())}

              {!showSkeleton &&
                !showError &&
                rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() ? 'selected' : undefined}
                    className={
                      getRowHref?.(row.original) ? 'cursor-pointer' : undefined
                    }
                    onClick={
                      getRowHref?.(row.original) ? navigateFromRow : undefined
                    }
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className={cell.column.columnDef.meta?.className}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </TableCell>
                    ))}
                    {hasMenu && (
                      <TableCell className="w-px text-right">
                        {renderMenu(row.original)}
                      </TableCell>
                    )}
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div
          aria-busy={busy}
          className={cn(isFetching && !isLoading && 'opacity-60')}
        >
          {showSkeleton && (
            <ul className="flex flex-col gap-3">
              {Array.from({ length: skeletonRows }, (_, index) => (
                <li
                  key={index}
                  data-slot="data-table-skeleton-row"
                  className="flex flex-col gap-2 rounded-md border p-3"
                >
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-4 w-1/2" />
                </li>
              ))}
            </ul>
          )}
          {showError && (
            <div className="rounded-md border">
              <EmptyState
                variant="error"
                title={errorMessage ?? labels.loadError}
                className="py-8"
                action={
                  onRetry
                    ? { label: labels.retry, onClick: onRetry }
                    : undefined
                }
              />
            </div>
          )}
          {showEmpty && (
            <div className="rounded-md border">{renderEmpty()}</div>
          )}
          {!showSkeleton && !showError && rows.length > 0 && (
            <ul aria-label={ariaLabel} className="flex flex-col gap-3">
              {rows.map((row) => {
                const parts = splitMobileCells(row.getVisibleCells());
                const href = getRowHref?.(row.original);
                const renderCell = (cell: RowCell<TData>) => (
                  <Fragment key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </Fragment>
                );
                return (
                  <li
                    key={row.id}
                    data-slot="data-table-card"
                    data-state={row.getIsSelected() ? 'selected' : undefined}
                    onClick={href ? navigateFromRow : undefined}
                    className={cn(
                      'flex flex-col gap-2 rounded-md border p-3 data-[state=selected]:bg-muted',
                      href && 'cursor-pointer',
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-2 font-medium">
                        {parts.select && renderCell(parts.select)}
                        <div className="min-w-0 break-words">
                          {parts.title.map(renderCell)}
                        </div>
                      </div>
                      {parts.badge.length > 0 && (
                        <div className="shrink-0">
                          {parts.badge.map(renderCell)}
                        </div>
                      )}
                    </div>
                    {parts.meta.length > 0 && (
                      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                        {parts.meta.map((cell) => (
                          <div key={cell.id} className="contents">
                            <dt className="text-muted-foreground">
                              {typeof cell.column.columnDef.header === 'string'
                                ? cell.column.columnDef.header
                                : cell.column.id}
                            </dt>
                            <dd className="min-w-0 break-words">
                              {renderCell(cell)}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    )}
                    {(parts.actions.length > 0 || hasMenu) && (
                      <div className="flex items-center justify-end gap-2">
                        {parts.actions.map(renderCell)}
                        {hasMenu && renderMenu(row.original)}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <Pagination className="mx-0 justify-end">
          <PaginationContent className="gap-2">
            <PaginationItem>
              <span className="text-sm text-muted-foreground">
                {labels.pageOf(pagination.page, pagination.totalPages)}
              </span>
            </PaginationItem>
            <PaginationItem>
              <Button
                variant="outline"
                size="icon"
                disabled={pagination.page <= 1}
                onClick={() => pagination.onPageChange(pagination.page - 1)}
                aria-label={labels.previousPage}
              >
                <ChevronLeft />
              </Button>
            </PaginationItem>
            <PaginationItem>
              <Button
                variant="outline"
                size="icon"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => pagination.onPageChange(pagination.page + 1)}
                aria-label={labels.nextPage}
              >
                <ChevronRight />
              </Button>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}
