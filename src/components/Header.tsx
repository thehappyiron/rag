'use client';

import React from 'react';
import { SparklesIcon, MenuIcon, RefreshIcon } from './Icons';

interface HeaderProps {
  isConnected: boolean | null;
  onRefreshHealth: () => void;
  onToggleSidebar: () => void;
  onResetHome?: () => void;
}

export function Header({ isConnected, onRefreshHealth, onToggleSidebar, onResetHome }: HeaderProps) {
  return (
    <header className="h-16 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 md:hidden transition-colors"
          aria-label="Toggle sidebar"
        >
          <MenuIcon className="w-5 h-5" />
        </button>

        <button
          onClick={onResetHome}
          className="flex items-center gap-2.5 text-left group cursor-pointer focus:outline-none"
          title="Return to Home"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 p-[1px] shadow-lg shadow-indigo-500/20 flex items-center justify-center group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-zinc-950 rounded-[11px] flex items-center justify-center text-cyan-400">
              <SparklesIcon className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-semibold text-zinc-100 text-base leading-tight tracking-tight group-hover:text-indigo-300 transition-colors">
                DocuMind
              </h1>
              <span className="text-[10px] uppercase font-mono tracking-wider px-1.5 py-0.5 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700/50">
                RAG v1.0
              </span>
            </div>
            <p className="text-xs text-zinc-400 font-normal">
              AI-powered document assistant
            </p>
          </div>
        </button>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800">
          <div className="relative flex h-2.5 w-2.5 items-center justify-center">
            {isConnected === true && (
              <>
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </>
            )}
            {isConnected === false && (
              <>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
              </>
            )}
            {isConnected === null && (
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400 animate-pulse"></span>
            )}
          </div>
          <span className="text-xs font-medium text-zinc-300">
            {isConnected === true && 'Backend connected'}
            {isConnected === false && 'Backend offline'}
            {isConnected === null && 'Checking API...'}
          </span>
          {isConnected === false && (
            <button
              onClick={onRefreshHealth}
              title="Retry backend connection"
              className="ml-1 text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              <RefreshIcon className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
