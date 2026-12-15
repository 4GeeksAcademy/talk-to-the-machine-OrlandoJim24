'use client'

import { useEffect, useRef, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { ChatMessage, SessionMetrics } from '@/lib/chat-placeholder'
import { ChatInput } from './chat-input'
import { ErrorBanner } from './error-banner'
import { MessageBubble } from './message-bubble'
import { MetricsPanel } from './metrics-panel'
import { ThinkingIndicator } from './thinking-indicator'

const CONVERSATION_STORAGE_KEY = 'talk-to-the-machine:conversation'

export function ChatShell() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isConversationRestored, setIsConversationRestored] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [metrics, setMetrics] = useState<SessionMetrics>({
    promptTokens: 0,
    completionTokens: 0,
    model: 'qwen/qwen3.8-27b',
  })
  const requestInFlight = useRef(false)
  const skipNextPersistence = useRef(false)

  useEffect(() => {
    let restoredMessages: ChatMessage[] = []

    try {
      const savedConversation = window.localStorage.getItem(
        CONVERSATION_STORAGE_KEY,
      )
      if (savedConversation !== null) {
        const parsed: unknown = JSON.parse(savedConversation)
        if (isChatMessageArray(parsed)) {
          restoredMessages = parsed
        } else {
          console.warn('Saved conversation has an invalid format.')
        }
      }
    } catch {
      console.warn('Unable to access the saved conversation in localStorage.')
    }

    setMessages(restoredMessages)
    setIsConversationRestored(true)
  }, [])

  useEffect(() => {
    if (!isConversationRestored) return
    if (skipNextPersistence.current && messages.length === 0) {
      skipNextPersistence.current = false
      return
    }

    skipNextPersistence.current = false
    try {
      window.localStorage.setItem(
        CONVERSATION_STORAGE_KEY,
        JSON.stringify(messages),
      )
    } catch {
      console.warn('Unable to save the conversation in localStorage.')
    }
  }, [isConversationRestored, messages])

  async function handleSend(text: string) {
    if (requestInFlight.current) return

    requestInFlight.current = true
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
    }
    const updatedMessages = [...messages, userMessage]
    setMessages(updatedMessages)
    setError(null)
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: updatedMessages.map(({ role, content }) => ({ role, content })),
        }),
      })

      if (!response.ok) {
        let errorMessage = `Request failed with status ${response.status}.`

        try {
          const errorBody: unknown = await response.json()
          if (
            typeof errorBody === 'object' &&
            errorBody !== null &&
            'error' in errorBody &&
            typeof errorBody.error === 'string'
          ) {
            errorMessage = errorBody.error
          }
        } catch {
          // Keep the status-based message if the error response isn't JSON.
        }

        throw new Error(errorMessage)
      }

      const result: unknown = await response.json()
      const assistantContent = getAssistantContent(result)

      if (assistantContent === null) {
        throw new Error('The chat response did not include an assistant message.')
      }

      const { promptTokens, completionTokens, model } = getUsageAndModel(result)
      setMetrics((currentMetrics) => ({
        ...currentMetrics,
        promptTokens: currentMetrics.promptTokens + (promptTokens ?? 0),
        completionTokens:
          currentMetrics.completionTokens + (completionTokens ?? 0),
        model: model ?? currentMetrics.model,
      }))

      setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: assistantContent,
        },
      ])
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to connect to the chat service. Please try again.',
      )
    } finally {
      requestInFlight.current = false
      setIsLoading(false)
    }
  }

  function handleClear() {
    if (messages.length > 0) skipNextPersistence.current = true
    setMessages([])
    setIsLoading(false)
    setError(null)
    setMetrics((prev) => ({ ...prev, promptTokens: 0, completionTokens: 0 }))

    try {
      window.localStorage.removeItem(CONVERSATION_STORAGE_KEY)
    } catch {
      console.warn('Unable to remove the saved conversation from localStorage.')
    }
  }

  const isEmpty = messages.length === 0 && !isLoading

  return (
    <div className="flex h-dvh flex-col">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <h1 className="text-base font-semibold tracking-tight text-foreground">
            Talk to the Machine
          </h1>
          <Button
            variant="outline"
            size="sm"
            onClick={handleClear}
            disabled={isLoading}
            className="gap-2"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            Clear conversation
          </Button>
        </div>
      </header>

      <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-4 p-4 lg:flex-row">
        <main className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-border bg-background">
          <section
            aria-label="Conversation history"
            className="min-h-0 flex-1 overflow-y-auto p-4"
          >
            {isEmpty ? (
              <div className="flex h-full flex-col items-center justify-center gap-1 text-center">
                <p className="text-sm font-medium text-foreground">No messages yet</p>
                <p className="text-sm text-muted-foreground">
                  Send a message to start the conversation.
                </p>
              </div>
            ) : (
              <ol className="flex flex-col gap-5">
                {messages.map((message) => (
                  <MessageBubble key={message.id} message={message} />
                ))}
                {isLoading && <ThinkingIndicator />}
              </ol>
            )}
          </section>

          <div className="flex flex-col gap-3 border-t border-border bg-card p-3">
            {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}
            <ChatInput disabled={isLoading} onSend={handleSend} />
          </div>
        </main>

        <aside className="order-first lg:order-none lg:w-72 lg:shrink-0">
          <MetricsPanel metrics={metrics} />
        </aside>
      </div>
    </div>
  )
}

function getAssistantContent(result: unknown): string | null {
  if (
    typeof result !== 'object' ||
    result === null ||
    !('choices' in result) ||
    !Array.isArray(result.choices)
  ) {
    return null
  }

  const firstChoice = result.choices[0]
  if (
    typeof firstChoice !== 'object' ||
    firstChoice === null ||
    !('message' in firstChoice) ||
    typeof firstChoice.message !== 'object' ||
    firstChoice.message === null ||
    !('content' in firstChoice.message) ||
    typeof firstChoice.message.content !== 'string'
  ) {
    return null
  }

  return firstChoice.message.content
}

function getUsageAndModel(result: unknown) {
  const response = isRecord(result) ? result : {}
  const usage = isRecord(response.usage) ? response.usage : {}

  return {
    promptTokens: getNonNegativeNumber(usage.prompt_tokens),
    completionTokens: getNonNegativeNumber(usage.completion_tokens),
    model:
      typeof response.model === 'string' && response.model.length > 0
        ? response.model
        : null,
  }
}

function getNonNegativeNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? value
    : null
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isChatMessageArray(value: unknown): value is ChatMessage[] {
  return (
    Array.isArray(value) &&
    value.every(
      (message) =>
        isRecord(message) &&
        typeof message.id === 'string' &&
        (message.role === 'user' || message.role === 'assistant') &&
        typeof message.content === 'string',
    )
  )
}
