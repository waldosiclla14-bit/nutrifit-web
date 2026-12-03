'use client';

import Link from 'next/link';
import { FileText, Link as LinkIcon } from 'lucide-react';

type Source = {
  title: string;
  institution?: string;
  url: string;
  doi?: string;
  pmid?: string;
  type?: string;
};

export function SourceList({ sources }: { sources: Source[] }) {
  if (sources.length === 0) {
    return (
      <div className="rounded-md border border-line bg-paper p-4 text-center">
        <p className="text-xs text-muted-foreground">
          Sin fuentes registradas aún.
        </p>
      </div>
    );
  }

  return (
    <section className="rounded-md border border-line bg-paper p-6">
      <h2 className="text-sm font-semibold text-ink uppercase tracking-wider mb-4">
        Fuentes y referencias
      </h2>
      <ul className="space-y-3 text-sm">
        {sources.map((source, i) => (
          <li key={i} className="flex flex-col gap-1.5">
            <div className="flex items-start gap-2">
              <Link
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-gray-900 underline-offset-2 hover:text-sport-greenText transition-colors"
              >
                {source.title}
              </Link>
              {source.doi && (
                <a
                  href={`https://doi.org/${source.doi}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] text-gray-400 hover:text-sport-greenText transition-colors"
                  title={`DOI: ${source.doi}`}
                >
                  DOI
                </a>
              )}
              {source.pmid && (
                <a
                  href={`https://pubmed.ncbi.nlm.nih.gov/${source.pmid}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] text-gray-400 hover:text-sport-greenText transition-colors ml-1"
                  title={`PMID: ${source.pmid}`}
                >
                  PMID
                </a>
              )}
            </div>
            {source.institution && (
              <p className="text-xs text-muted-foreground">
                {source.institution} · {source.type ?? 'otra'}
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
