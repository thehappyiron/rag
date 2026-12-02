import { AskResponse, UploadResponse, GetDocumentsResponse, DeleteDocumentResponse } from '@/types';

const DIRECT_API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${DIRECT_API_URL}/`, {
      method: 'GET',
      cache: 'no-store',
    });
    if (res.ok) return true;
  } catch {
    // Fallback to internal proxy
  }

  try {
    const res = await fetch(`/api/health`, {
      method: 'GET',
      cache: 'no-store',
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchDocuments(): Promise<GetDocumentsResponse> {
  let res: Response | null = null;

  try {
    res = await fetch(`${DIRECT_API_URL}/documents`, {
      method: 'GET',
      cache: 'no-store',
    });
  } catch {
    // Fallback to proxy
    res = await fetch(`/api/documents`, {
      method: 'GET',
      cache: 'no-store',
    });
  }

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || `Failed to fetch documents (${res.status})`);
  }

  return await res.json();
}

export async function deleteDocument(filename: string): Promise<DeleteDocumentResponse> {
  let res: Response | null = null;
  const encodedFilename = encodeURIComponent(filename);

  try {
    res = await fetch(`${DIRECT_API_URL}/documents/${encodedFilename}`, {
      method: 'DELETE',
    });
  } catch {
    // Fallback to proxy
    res = await fetch(`/api/documents/${encodedFilename}`, {
      method: 'DELETE',
    });
  }

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || `Failed to delete "${filename}" (${res.status})`);
  }

  return await res.json();
}

export async function askQuestion(question: string): Promise<AskResponse> {
  let res: Response | null = null;

  try {
    res = await fetch(`${DIRECT_API_URL}/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
    });
  } catch {
    res = await fetch(`/api/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
    });
  }

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || `Server responded with status ${res.status}`);
  }

  return await res.json();
}

export async function uploadPDF(file: File): Promise<UploadResponse> {
  let res: Response | null = null;
  const formData = new FormData();
  formData.append('file', file);

  try {
    res = await fetch(`${DIRECT_API_URL}/upload`, {
      method: 'POST',
      body: formData,
    });
  } catch {
    const proxyFormData = new FormData();
    proxyFormData.append('file', file);
    res = await fetch(`/api/upload`, {
      method: 'POST',
      body: proxyFormData,
    });
  }

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || `Upload failed with status ${res.status}`);
  }

  return await res.json();
}
