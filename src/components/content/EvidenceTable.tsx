'use client';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Check } from 'lucide-react';

export type EvidenceRow = {
  tipo: string;
  nivel: 'Fuerte' | 'Moderada' | 'Limitada' | 'Preliminar' | 'Insuficiente';
  descripcion: string;
};

const LEVEL_COLORS: Record<string, string> = {
  Fuerte: 'bg-green-100 text-green-800 border-green-200',
  Moderada: 'bg-amber-100 text-amber-800 border-amber-200',
  Limitada: 'bg-orange-100 text-orange-800 border-orange-200',
  Preliminar: 'bg-orange-100 text-orange-800 border-orange-200',
  Insuficiente: 'bg-gray-100 text-gray-600 border-gray-200',
};

export function EvidenceTable({ rows }: { rows: EvidenceRow[] }) {
  if (rows.length === 0) {
    return (
      <div className="rounded-md border border-line bg-paper p-4 text-center">
        <p className="text-xs text-muted-foreground">
          Sin evidencia registrada aún.
        </p>
      </div>
    );
  }

  return (
    <section className="rounded-md border border-line bg-paper p-6 overflow-x-auto">
      <h2 className="text-sm font-semibold text-ink uppercase tracking-wider mb-4">
        Nivel de evidencia disponible
      </h2>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-1/3">Tipo de evidencia</TableHead>
            <TableHead className="w-1/4">Nivel</TableHead>
            <TableHead>Descripción</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.tipo}>
              <TableCell className="font-medium text-ink">{row.tipo}</TableCell>
              <TableCell>
                <span
                  className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium border ${LEVEL_COLORS[row.nivel]}`}
                >
                  {row.nivel}
                </span>
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {row.descripcion}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  );
}
