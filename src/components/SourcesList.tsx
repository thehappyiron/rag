'use client';

import React from 'react';
import { Source } from '@/types';
import { DocumentIcon } from './Icons';

interface SourcesListProps {
  sources: Source[];
}

export function SourcesList({ sources }: SourcesListProps) {
  if (!sources || sources.length === 0) return null;

  // Group pages by document filename
  const groupedSources = sources.reduce<{ [docName: string]: (string | number)[] }>((acc, curr) => {
    const docName = curr.document || 'Document';
    if (!acc[docName]) {
      acc[docName] = [];
    }
    if (!acc[docName].includes(curr.page)) {
      acc[docName].push(curr.page);
    }
    return acc;
  }, {});

  return (
    <div className="mt-3 pt-3 border-t border-zinc-800/80">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-2">
        <DocumentIcon className="w-3.5 h-3.5 text-indigo-400" />
        <span>Sources</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {Object.entries(groupedSources).map(([docName, pages], idx) => (
          <div
            key={idx}
            className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-300"
          >
            <span className="text-zinc-400 font-medium">📄 {docName}</span>
            <div className="flex items-center gap-1">
              {pages.map((p, pIdx) => (
                <span
                  key={pIdx}
                  className="px-1.5 py-0.5 rounded bg-zinc-800 text-indigo-300 text-[10px] font-mono border border-zinc-700/50"
                >
                  Page {p}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
