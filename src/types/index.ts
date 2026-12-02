export interface Source {
  document: string;
  page: number | string;
}

export interface AskResponse {
  answer: string;
  sources: Source[];
}

export interface UploadResponse {
  message: string;
  filename: string;
  chunks_added: number;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: Source[];
  timestamp: string;
  isError?: boolean;
}

export interface DocumentInfo {
  filename: string;
}

export interface GetDocumentsResponse {
  documents: DocumentInfo[];
}

export interface DeleteDocumentResponse {
  message: string;
  filename: string;
}
