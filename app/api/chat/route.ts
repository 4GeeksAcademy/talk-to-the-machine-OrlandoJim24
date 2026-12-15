const GROQ_CHAT_COMPLETIONS_URL =
  'https://api.groq.com/openai/v1/chat/completions'

export async function POST(request: Request) {
  const apiKey = process.env.GROQ_API_KEY

  if (!apiKey) {
    return Response.json(
      { error: 'GROQ_API_KEY is not configured.' },
      { status: 500 },
    )
  }

  let payload: unknown

  try {
    payload = await request.json()
  } catch {
    return Response.json({ error: 'Request body must be valid JSON.' }, { status: 400 })
  }

  if (
    typeof payload !== 'object' ||
    payload === null ||
    !('messages' in payload) ||
    !Array.isArray(payload.messages)
  ) {
    return Response.json(
      { error: 'Request body must include a messages array.' },
      { status: 400 },
    )
  }

  try {
    const groqResponse = await fetch(GROQ_CHAT_COMPLETIONS_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'qwen/qwen3.8-27b',
        max_completion_tokens: 500,
        messages: payload.messages,
      }),
    })

    if (!groqResponse.ok) {
      let errorMessage = `Groq request failed with status ${groqResponse.status}.`

      try {
        const errorPayload: unknown = await groqResponse.json()
        if (
          typeof errorPayload === 'object' &&
          errorPayload !== null &&
          'error' in errorPayload
        ) {
          const upstreamError = errorPayload.error
          if (
            typeof upstreamError === 'object' &&
            upstreamError !== null &&
            'message' in upstreamError &&
            typeof upstreamError.message === 'string'
          ) {
            errorMessage = upstreamError.message
          } else if (typeof upstreamError === 'string') {
            errorMessage = upstreamError
          }
        }
      } catch {
        // Keep the readable status-based message if Groq didn't return JSON.
      }

      return Response.json(
        { error: errorMessage },
        { status: groqResponse.status },
      )
    }

    const groqResult: unknown = await groqResponse.json()
    return Response.json(groqResult)
  } catch {
    return Response.json(
      { error: 'Unable to reach Groq API or read its response.' },
      { status: 502 },
    )
  }
}
