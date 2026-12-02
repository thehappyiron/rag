'use client';

import React, { useEffect, useRef } from 'react';
import { Message, DocumentInfo } from '@/types';
import { MessageItem } from './MessageItem';
import { EmptyState } from './EmptyState';
import { SparklesIcon, SpinnerIcon } from './Icons';

interface ChatAreaProps {
  messages: Message[];
  documents: DocumentInfo[];
  isLoading: boolean;
  onSelectExampleQuestion: (q: string) => void;
}

export function ChatArea({
  messages,
  documents,
  isLoading,
  onSelectExampleQuestion,
}: ChatAreaProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col overflow-y-auto">
        <EmptyState documents={documents} onSelectQuestion={onSelectExampleQuestion} />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 max-w-4xl mx-auto w-full">
      {messages.map((message) => (
        <MessageItem key={message.id} message={message} />
      ))}

      {/* Loading Skeleton state when waiting for response */}
      {isLoading && (
        <div className="flex gap-3 sm:gap-4 p-4 sm:p-5 rounded-2xl bg-zinc-950 border border-zinc-800/80 w-full animate-pulse">
          <div className="w-8 h-8 rounded-xl bg-indigo-600/30 text-indigo-400 flex items-center justify-center shrink-0">
            <SparklesIcon className="w-4 h-4 animate-spin" />
          </div>
          <div className="flex-1 space-y-2 py-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-zinc-400">DocuMind AI</span>
              <span className="text-[10px] text-indigo-400 font-mono flex items-center gap-1">
                <SpinnerIcon className="w-3 h-3" /> Searching vector database...
              </span>
            </div>
            <div className="h-4 bg-zinc-900 rounded w-3/4"></div>
            <div className="h-4 bg-zinc-900 rounded w-1/2"></div>
          </div>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  );
}
