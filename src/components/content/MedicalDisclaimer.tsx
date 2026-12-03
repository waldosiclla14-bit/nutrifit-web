'use client';

import { ShieldAlert } from 'lucide-react';

export function MedicalDisclaimer({ variant = 'default' }: { variant?: 'default' | 'detail' } = {}) {
  return (
    <div
      className={`rounded-md border p-4 ${
        variant === 'detail'
          ? 'bg-amber-50 border-amber-100 text-amber-800'
          : 'bg-gray-50 border-gray-100 text-gray-700'
      }`}
    >
      <div className="flex items-start gap-2 mb-2">
        <ShieldAlert size={16} className="mt-0.5" />
        <span className="font-semibold">
          {variant === 'detail' ? 'Aviso regulatorio y de seguridad' : 'Aviso informativo'}
        </span>
      </div>
      <p className="text-xs leading-relaxed">
        Esta información tiene fines educativos y no sustituye la consulta con un
        profesional de la salud ni la asesoría de un nutricionista. No uses este
        contenido para diagnosticar, prevenir o tratar enfermedades.
      </p>
      {variant === 'detail' && (
        <p className="mt-2 text-xs leading-relaxed">
          Los suplementos alimenticios en Chile se rigen por el Código Sanitario,
          el Reglamento Sanitario de los Alimentos (DS 977) y la normativa del
          ISP. Antes de usar cualquier suplemento, consulta con un profesional
          calificado.
        </p>
      )}
    </div>
  );
}
