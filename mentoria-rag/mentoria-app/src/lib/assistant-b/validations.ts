import { z } from 'zod'

/**
 * Schemas Zod do módulo Clone do assistant-b.
 * Aplicar em TODA rota /api/assistant-b-* antes de qualquer DB op (PRD-027).
 */

export const assistantBChatSchema = z.object({
  conversationId: z.string().uuid().optional(),
  message: z
    .string()
    .min(1, 'Mensagem vazia')
    .max(4000, 'Mensagem muito longa (>4000 chars)'),
})

export type AssistantBChatRequest = z.infer<typeof assistantBChatSchema>

export const createConversationSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
})


export const conversationIdParamsSchema = z.object({
  id: z.string().uuid(),
})

export const listMessagesQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(200).default(50),
  before: z.string().datetime().optional(),
})
