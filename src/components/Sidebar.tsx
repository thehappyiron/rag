'use client';

import React, { useRef, useState } from 'react';
import { DocumentInfo } from '@/types';
import {
  UploadIcon,
  DocumentIcon,
  SpinnerIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  CloseIcon,
  TrashIcon,
} from './Icons';

interface SidebarProps {
  documents: DocumentInfo[];
  isUploading: boolean;
  uploadStatusMessage: string | null;
  statusType: 'success' | 'error' | 'info' | null;
  onFileUpload: (file: File) => void;
  onDeleteDocument: (filename: string) => Promise<void>;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  documents,
  isUploading,
  uploadStatusMessage,
  statusType,
  onFileUpload,
  onDeleteDocument,
  isOpenMobile,
  onCloseMobile,
}: SidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [deletingFilename, setDeletingFilename] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type !== 'application/pdf' && !selectedFile.name.endsWith('.pdf')) {
        alert('Only PDF files are supported.');
        return;
      }
      onFileUpload(selectedFile);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type !== 'application/pdf' && !droppedFile.name.endsWith('.pdf')) {
        alert('Only PDF files are supported.');
        return;
      }
      onFileUpload(droppedFile);
    }
  };

  const handleDelete = async (filename: string) => {
    const confirmed = window.confirm(`Are you sure you want to delete "${filename}"?`);
    if (!confirmed) return;

    setDeletingFilename(filename);
    try {
      await onDeleteDocument(filename);
    } finally {
      setDeletingFilename(null);
    }
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
        />
      )}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 w-80 bg-zinc-950 border-r border-zinc-800 flex flex-col transition-transform duration-300 ease-in-out ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DocumentIcon className="w-5 h-5 text-indigo-400" />
            <h2 className="font-semibold text-zinc-100 text-sm tracking-wide">
              Document Knowledge Base
            </h2>
          </div>
          <button
            onClick={onCloseMobile}
            className="md:hidden text-zinc-400 hover:text-zinc-200 p-1 rounded-md"
            aria-label="Close sidebar"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Upload Dropzone */}
        <div className="p-4 border-b border-zinc-800">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf,application/pdf"
            className="hidden"
          />

          <div
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => !isUploading && fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all duration-200 ${
              isUploading
                ? 'border-indigo-500/50 bg-indigo-500/5 cursor-wait'
                : 'border-zinc-800 hover:border-indigo-500/60 bg-zinc-900/40 hover:bg-zinc-900/80'
            }`}
          >
            {isUploading ? (
              <div className="flex flex-col items-center py-2">
                <SpinnerIcon className="w-7 h-7 text-indigo-400 mb-2" />
                <p className="text-xs font-medium text-indigo-300">
                  Processing & Indexing PDF...
                </p>
                <p className="text-[11px] text-zinc-500 mt-1">
                  Extracting text and creating vector embeddings
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center py-1">
                <div className="w-10 h-10 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-2">
                  <UploadIcon className="w-5 h-5" />
                </div>
                <p className="text-xs font-medium text-zinc-200">
                  Click or drag PDF to upload
                </p>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  PDF format (max 50MB)
                </p>
              </div>
            )}
          </div>

          {/* Status Alert Banner */}
          {uploadStatusMessage && (
            <div
              className={`mt-3 p-3 rounded-lg text-xs flex items-start gap-2 border ${
                statusType === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : statusType === 'error'
                  ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                  : 'bg-zinc-800/80 border-zinc-700 text-zinc-300'
              }`}
            >
              {statusType === 'success' && (
                <CheckCircleIcon className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              )}
              {statusType === 'error' && (
                <AlertCircleIcon className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              )}
              {statusType === 'info' && (
                <AlertCircleIcon className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              )}
              <span className="leading-relaxed">{uploadStatusMessage}</span>
            </div>
          )}
        </div>

        {/* Uploaded Documents List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <div className="flex items-center justify-between text-xs text-zinc-400 font-medium px-1">
            <span>INDEXED DOCUMENTS</span>
            <span className="text-[11px] text-zinc-500">{documents.length} File(s)</span>
          </div>

          {documents.length === 0 ? (
            <div className="text-center py-6 text-xs text-zinc-500">
              No documents indexed yet
            </div>
          ) : (
            <div className="space-y-2">
              {documents.map((doc) => (
                <div
                  key={doc.filename}
                  className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 hover:border-zinc-700 transition-colors flex items-center gap-3 group"
                >
                  <div className="w-8 h-8 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                    <DocumentIcon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-zinc-200 truncate group-hover:text-white">
                      {doc.filename}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        Indexed
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(doc.filename)}
                    disabled={deletingFilename === doc.filename}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors shrink-0 disabled:opacity-50"
                    title={`Delete ${doc.filename}`}
                    aria-label={`Delete ${doc.filename}`}
                  >
                    {deletingFilename === doc.filename ? (
                      <SpinnerIcon className="w-4 h-4 text-rose-400 animate-spin" />
                    ) : (
                      <TrashIcon className="w-4 h-4" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="p-3 border-t border-zinc-900 bg-zinc-950 text-center">
          <p className="text-[11px] text-zinc-500">
            Vector Store: ChromaDB • HuggingFace
          </p>
        </div>
      </aside>
    </>
  );
}
