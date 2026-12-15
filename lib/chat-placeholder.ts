export type ChatRole = 'user' | 'assistant'

export type ChatMessage = {
  id: string
  role: ChatRole
  content: string
}

export type SessionMetrics = {
  promptTokens: number
  completionTokens: number
  model: string
}

export const PLACEHOLDER_MESSAGES: ChatMessage[] = [
  {
    id: 'm1',
    role: 'user',
    content: 'Hi! Can you explain what a token is in the context of language models?',
  },
  {
    id: 'm2',
    role: 'assistant',
    content:
      'Sure. A token is a small chunk of text that the model reads and writes, often a word, part of a word, or a punctuation mark. Usage and limits are usually counted in tokens rather than characters.',
  },
  {
    id: 'm3',
    role: 'user',
    content: 'So roughly how many tokens is a typical sentence?',
  },
  {
    id: 'm4',
    role: 'assistant',
    content:
      'In English, a token averages about four characters, so a 15-word sentence is usually around 20 tokens.',
  },
]

export const PLACEHOLDER_METRICS: SessionMetrics = {
  promptTokens: 1284,
  completionTokens: 642,
  model: 'gpt-4o-mini',
}

export const PLACEHOLDER_ERROR =
  'Request failed (429): Rate limit exceeded. Please wait a moment and try again.'
