'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

type Breadcrumb = { label: string; href: string };

export function Breadcrumbs({ items }: { items: Breadcrumb[] }) {
  return (
    <nav
      aria-label="Migas de pan"
      className="flex items-center gap-1 text-[11px] text-muted-foreground mb-4"
    >
      {items.map((item, i) => {
        const isLast = i === items.length - 1;
        return (
          <React.Fragment key={item.label}>
            {!isLast ? (
              <Link
                href={item.href}
                className="text-sm font-medium text-gray-600 hover:text-sport-greenText transition-colors"
              >
                {item.label}
              </Link>
            ) : (
              <span className="text-sm font-medium text-gray-600">{item.label}</span>
            )}
            {!isLast && <ChevronRight size={14} className="text-gray-400" />}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
