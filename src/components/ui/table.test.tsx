/**
 * Suite: contenedor desplazable del componente Table (accesibilidad por teclado).
 * Casos: CP-WEB-A11Y-017 (ver test/qa/casos/CP-A11Y.md)
 * Tipo: unitaria (componente) + a11y   Prioridad: P2
 * Precondiciones: jsdom (`pnpm test`); el escaneo real lo hace axe en CP-WEB-CTR-104.
 * Trazabilidad: DEF-WEB-017 (`scrollable-region-focusable` serious en /admin/contracts).
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Table, TableBody, TableCell, TableRow } from './table';

function renderTable(props: { 'aria-label'?: string } = {}) {
  return render(
    <Table {...props}>
      <TableBody>
        <TableRow>
          <TableCell>solo texto</TableCell>
        </TableRow>
      </TableBody>
    </Table>,
  );
}

describe('Table', () => {
  it('CP-WEB-A11Y-017 el contenedor desplazable es enfocable por teclado', () => {
    const { container } = renderTable();
    const scroller = container.querySelector('[data-slot="table-container"]');
    expect(scroller).toHaveAttribute('tabindex', '0');
    expect(scroller?.className).toContain('overflow-x-auto');
  });

  it('CP-WEB-A11Y-017 con aria-label la región desplazable queda nombrada', () => {
    renderTable({ 'aria-label': 'Contratos' });
    // La tabla y su región comparten el nombre accesible.
    expect(screen.getByRole('region', { name: 'Contratos' })).toBeVisible();
    expect(screen.getByRole('table', { name: 'Contratos' })).toBeVisible();
  });

  it('CP-WEB-A11Y-017 sin aria-label no se expone una región sin nombre', () => {
    const { container } = renderTable();
    expect(container.querySelector('[role="region"]')).toBeNull();
  });
});
