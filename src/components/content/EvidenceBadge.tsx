'use client';

import { Info } from 'lucide-react';

type EvidenceLevel = 'strong' | 'moderate' | 'limited' | 'preliminary' | 'traditional_only' | 'insufficient';

const LABELS: Record<EvidenceLevel, string> = {
  strong: 'Evidencia sólida',
  moderate: 'Evidencia moderada',
  limited: 'Evidencia limitada',
  preliminary: 'Evidencia preliminar',
  traditional_only: 'Uso tradicional (sin confirmación clínica suficiente)',
  insufficient: 'Evidencia insuficiente / borrador',
};

const COLORS: Record<EvidenceLevel, string> = {
  strong: 'bg-green-100 text-green-800 border-green-200',
  moderate: 'bg-amber-100 text-amber-800 border-amber-200',
  limited: 'bg-orange-100 text-orange-800 border-orange-200',
  preliminary: 'bg-orange-100 text-orange-800 border-orange-200',
  traditional_only: 'bg-gray-100 text-gray-800 border-gray-200',
  insufficient: 'bg-gray-100 text-gray-600 border-gray-200',
};

export function EvidenceBadge({ level }: { level: EvidenceLevel }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium border ${COLORS[level]}`}
      title={LABELS[level]}
    >
      <Info size={12} className="mr-1.5" />
      {LABELS[level]}
    </span>
  );
}
