'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { ChatArea } from '@/components/ChatArea';
import { ChatInput } from '@/components/ChatInput';
import { Message, DocumentInfo } from '@/types';
import {
  checkBackendHealth,
  fetchDocuments,
  deleteDocument,
  askQuestion,
  uploadPDF,
} from '@/lib/api';

export default function Home() {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoadingQuestion, setIsLoadingQuestion] = useState(false);
  
  // Documents state - initialized from API
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);

  // Upload status
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatusMessage, setUploadStatusMessage] = useState<string | null>(null);
  const [statusType, setStatusType] = useState<'success' | 'error' | 'info' | null>(null);

  // Mobile drawer state
  const [isOpenMobile, setIsOpenMobile] = useState(false);

  // Helper to format timestamps
  const getFormattedTime = () => {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Fetch document list from GET /documents
  const loadDocuments = useCallback(async () => {
    try {
      const data = await fetchDocuments();
      setDocuments(data.documents || []);
    } catch (err: unknown) {
      console.error('Failed to load documents:', err);
    }
  }, []);

  // Check backend health and load documents on page load
  const verifyHealth = useCallback(async () => {
    setIsConnected(null);
    const ok = await checkBackendHealth();
    setIsConnected(ok);
    if (ok) {
      await loadDocuments();
    }
  }, [loadDocuments]);

  useEffect(() => {
    verifyHealth();
  }, [verifyHealth]);

  // Handle returning to homepage (reset chat state)
  const handleResetHome = () => {
    setMessages([]);
  };

  // Handle PDF upload
  const handleFileUpload = async (file: File) => {
    setIsUploading(true);
    setUploadStatusMessage(`Indexing "${file.name}"...`);
    setStatusType('info');

    try {
      const response = await uploadPDF(file);

      if (response.chunks_added === 0) {
        setUploadStatusMessage(response.message || 'This PDF already exists and was not indexed again.');
        setStatusType('info');
      } else {
        setUploadStatusMessage(response.message || `Successfully indexed ${file.name}`);
        setStatusType('success');
      }

      // Refresh document list from API after upload
      await loadDocuments();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Upload failed.';
      setUploadStatusMessage(errorMessage);
      setStatusType('error');
    } finally {
      setIsUploading(false);
    }
  };

  // Handle document deletion
  const handleDeleteDocument = async (filename: string) => {
    try {
      const res = await deleteDocument(filename);
      setUploadStatusMessage(res.message || `Successfully deleted ${filename}`);
      setStatusType('success');
      // Refresh documents list
      await loadDocuments();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Deletion failed.';
      setUploadStatusMessage(errorMessage);
      setStatusType('error');
    }
  };

  // Handle sending question
  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoadingQuestion) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: getFormattedTime(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoadingQuestion(true);

    try {
      const response = await askQuestion(text);

      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.answer,
        sources: response.sources,
        timestamp: getFormattedTime(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Error connecting to backend.';
      
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `Error: ${errorMessage}`,
        isError: true,
        timestamp: getFormattedTime(),
      };

      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoadingQuestion(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-zinc-950 text-zinc-100 overflow-hidden">
      {/* Top Header */}
      <Header
        isConnected={isConnected}
        onRefreshHealth={verifyHealth}
        onToggleSidebar={() => setIsOpenMobile((prev) => !prev)}
        onResetHome={handleResetHome}
      />

      <div className="flex flex-1 overflow-hidden relative">
        {/* Left Sidebar */}
        <Sidebar
          documents={documents}
          isUploading={isUploading}
          uploadStatusMessage={uploadStatusMessage}
          statusType={statusType}
          onFileUpload={handleFileUpload}
          onDeleteDocument={handleDeleteDocument}
          isOpenMobile={isOpenMobile}
          onCloseMobile={() => setIsOpenMobile(false)}
        />

        {/* Main Content / Chat Column */}
        <main className="flex-1 flex flex-col h-full overflow-hidden bg-zinc-950/60">
          {/* Connection warning banner if offline */}
          {isConnected === false && (
            <div className="bg-rose-500/10 border-b border-rose-500/20 px-4 py-2 text-xs text-rose-300 flex items-center justify-between">
              <span>
                ⚠️ Unable to reach backend at <code className="font-mono bg-rose-950/60 px-1 rounded">http://127.0.0.1:8000</code>. Please ensure Uvicorn is running.
              </span>
              <button
                onClick={verifyHealth}
                className="underline hover:text-white font-medium ml-2"
              >
                Retry
              </button>
            </div>
          )}

          {/* Messages & Empty State container */}
          <ChatArea
            messages={messages}
            documents={documents}
            isLoading={isLoadingQuestion}
            onSelectExampleQuestion={handleSendMessage}
          />

          {/* Sticky Input */}
          <ChatInput
            onSendMessage={handleSendMessage}
            isLoading={isLoadingQuestion}
            disabled={isConnected === false}
          />
        </main>
      </div>
    </div>
  );
}
