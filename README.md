# Talk to the Machine

A minimal chat application that sends conversations to Groq and displays session token usage.

## Technologies

- Next.js and React
- TypeScript
- Tailwind CSS
- Groq API

## Features

- Groq-powered chat with conversation history
- Loading and error states
- Session prompt, completion, and total token metrics
- Conversation history saved in the browser

## Setup

Install dependencies:

```bash
pnpm install
```

Create a `.env.local` file in the project root and add your Groq API key:

```env
GROQ_API_KEY=your_api_key_here
```

Get an API key from [Groq Console](https://console.groq.com/keys).

Start the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production build

```bash
pnpm build
```

## Model

The application uses `qwen/qwen3.8-27b`. It replaced `qwen/qwen3.6-27b` after the original model returned a 404 error.
