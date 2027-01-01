/**
 * Tipos compartilhados do módulo Clone do assistant-b.
 */

export interface RetrievedChunk {
  id: string
  call_id: string
  chunk_index: number
  chunk_text: string
  similarity: number
  call_title: string
  call_date: string | null
  drive_url: string | null
}

export interface Citation {
  chunk_id: string
  call_id: string
  call_title: string
  call_date: string | null
  drive_url: string | null
  snippet: string
}

export interface AssistantBMessage {
  id: string
  conversation_id: string
  user_id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  citations: Citation[]
  prompt_tokens: number | null
  completion_tokens: number | null
  created_at: string
}

export interface AssistantBConversation {
  id: string
  user_id: string
  title: string
  message_count: number
  created_at: string
  updated_at: string
}
