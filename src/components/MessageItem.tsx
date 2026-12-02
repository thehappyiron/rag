'use client';

import React from 'react';
import { Message } from '@/types';
import { SourcesList } from './SourcesList';
import { SparklesIcon, UserIcon, AlertCircleIcon } from './Icons';

interface MessageItemProps {
  message: Message;
}

export function MessageItem({ message }: MessageItemProps) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-3 sm:gap-4 p-4 sm:p-5 rounded-2xl transition-colors ${
      isUser 
        ? 'bg-zinc-900/40 border border-zinc-800/60 ml-auto max-w-[85%]' 
        : 'bg-zinc-950 border border-zinc-800/80 w-full'
    }`}>
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
        isUser 
          ? 'bg-zinc-800 text-zinc-300 border border-zinc-700/50' 
          : 'bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white shadow-md shadow-indigo-500/20'
      }`}>
        {isUser ? <UserIcon className="w-4 h-4" /> : <SparklesIcon className="w-4 h-4" />}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-zinc-300">
            {isUser ? 'You' : 'DocuMind AI'}
          </span>
          <span className="text-[10px] text-zinc-500 font-mono">
            {message.timestamp}
          </span>
        </div>

        {/* Text Body */}
        {message.isError ? (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs mt-2">
            <AlertCircleIcon className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">{message.content}</p>
          </div>
        ) : (
          <div className="text-sm text-zinc-200 leading-relaxed space-y-2 whitespace-pre-wrap font-sans">
            {message.content}
          </div>
        )}

        {/* Sources section if available */}
        {!isUser && message.sources && message.sources.length > 0 && (
          <SourcesList sources={message.sources} />
        )}
      </div>
    </div>
  );
}
