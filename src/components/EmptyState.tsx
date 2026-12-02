'use client';

import React from 'react';
import { DocumentInfo } from '@/types';
import { SparklesIcon, DocumentIcon } from './Icons';

interface EmptyStateProps {
  documents: DocumentInfo[];
  onSelectQuestion: (question: string) => void;
}

export function EmptyState({ documents, onSelectQuestion }: EmptyStateProps) {
  const hasDocs = documents.length > 0;
  const activeDocName = hasDocs ? documents[0].filename : null;

  const exampleQuestions = [
    "Can you summarize the key points of the document?",
    "What are the main requirements or guidelines mentioned?",
    "Extract important dates, deadlines, and key terms.",
  ];

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-2xl mx-auto my-auto">
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-400 p-[1px] shadow-xl shadow-indigo-500/20 mb-6 flex items-center justify-center">
        <div className="w-full h-full bg-zinc-950 rounded-[15px] flex items-center justify-center text-cyan-400">
          <SparklesIcon className="w-7 h-7" />
        </div>
      </div>

      <h2 className="text-2xl font-bold text-zinc-100 tracking-tight sm:text-3xl">
        Ask your documents anything.
      </h2>
      <p className="text-sm text-zinc-400 mt-2 leading-relaxed max-w-md">
        {hasDocs
          ? "Answers are generated directly from your uploaded PDF documents and vector store indexed chunks."
          : "Upload a PDF in the sidebar to start asking questions about your document."}
      </p>

      {hasDocs ? (
        <div className="w-full mt-8 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-zinc-500 font-medium px-1 mb-1">
            <span>SUGGESTED QUESTIONS</span>
            <span
              className="flex items-center gap-1 text-[11px] text-indigo-400 truncate max-w-[220px]"
              title={activeDocName || undefined}
            >
              <DocumentIcon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{activeDocName}</span>
            </span>
          </div>

          {exampleQuestions.map((question, idx) => (
            <button
              key={idx}
              onClick={() => onSelectQuestion(question)}
              className="w-full p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800 hover:border-indigo-500/50 hover:bg-zinc-900 text-left text-sm text-zinc-200 hover:text-white transition-all duration-200 flex items-center justify-between group shadow-sm"
            >
              <span>{question}</span>
              <span className="text-xs text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity font-medium">
                Ask →
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="mt-8 px-4 py-3 rounded-xl bg-zinc-900/50 border border-zinc-800/80 text-xs text-zinc-500 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-zinc-600"></span>
          <span>No documents indexed yet. Upload a PDF from the sidebar to begin.</span>
        </div>
      )}
    </div>
  );
}
