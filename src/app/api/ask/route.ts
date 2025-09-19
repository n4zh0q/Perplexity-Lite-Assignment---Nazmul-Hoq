import { NextRequest } from 'next/server'
import OpenAI from 'openai'
import { webSearch } from '@/lib/search'
import { buildSourceDocs } from '@/lib/scrape'
import { buildChatMessages } from '@/lib/prompt'
import { getLLMSettings } from '@/lib/llm'
import { AnswerSchemaJSON } from '@/lib/schemas'
import { SEARCH_CONFIG } from '@/lib/config'
import type { AskResponse } from '@/lib/types'

export const runtime = 'nodejs'

const { model: MODEL, temperature: DEFAULT_TEMPERATURE } = getLLMSettings()

// Helper function to encode data for SSE
function encodeSSE(event: string, data: string) {
  return `event: ${event}\ndata: ${data}\n\n`
}

export async function POST(req: NextRequest) {
  try {
    const { query, stream = true, conversationContext } = await req.json()
    if (!query || typeof query !== 'string') {
      return new Response('Missing query', { status: 400 })
    }
    
    // Validate conversation context if provided
    if (conversationContext && typeof conversationContext !== 'string') {
      return new Response('Invalid conversation context', { status: 400 })
    }

    // 1) Start search immediately so it runs in parallel with initial setup
    const searchPromise = webSearch(query, SEARCH_CONFIG.MAX_SEARCH_RESULTS)

    // Streaming response: single SSE stream for the whole lifecycle
    if (stream) {
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
      const sseStream = new ReadableStream({
        async start(controller) {
          // Signal that processing has started
          controller.enqueue(encodeSSE('processing', JSON.stringify({ status: 'searching' })))
          try {
            // Complete search
            const search = await searchPromise

            // Scrape top results and rank passages with BM25 + quality scores
            const topUrls = Array.from(new Set(search.map(r => r.url))).slice(0, SEARCH_CONFIG.MAX_URLS_TO_SCRAPE)
            const docs = await buildSourceDocs(topUrls, query)

            const sources = docs.map(d => ({ id: d.id, title: d.title, url: d.url }))

            // Send metadata once we have sources and search results
            controller.enqueue(encodeSSE('metadata', JSON.stringify({ sources, search })))

            // Build messages via prompt builder
            const messages = buildChatMessages(query, docs, conversationContext)

            // Stream completion
            const completion = await openai.chat.completions.create({
              model: MODEL,
              temperature: DEFAULT_TEMPERATURE,
              messages,
              stream: true
            })

            for await (const chunk of completion) {
              const content = chunk.choices?.[0]?.delta?.content || ''
              if (content) {
                controller.enqueue(encodeSSE('token', JSON.stringify({ content })))
              }
            }

            // After token stream ends, request structured output (non-streamed) and emit as 'parsed'
            try {
              const parsedCompletion = await openai.chat.completions.create({
                model: MODEL,
                temperature: DEFAULT_TEMPERATURE,
                messages,
                response_format: {
                  type: 'json_schema',
                  json_schema: {
                    name: 'answer',
                    schema: AnswerSchemaJSON,
                    strict: true
                  }
                }
              })
              const jsonText = parsedCompletion.choices?.[0]?.message?.content || ''
              if (jsonText) {
                controller.enqueue(encodeSSE('parsed', jsonText))
              }
            } catch (err) {
              // Swallow structured output failures to not break UX
            }

            controller.enqueue(encodeSSE('done', ''))
            controller.close()
          } catch (error) {
            controller.enqueue(encodeSSE('error', JSON.stringify({ error: 'An error occurred' })))
            controller.close()
          }
        }
      })

      return new Response(sseStream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive'
        }
      })
    }

    // Non-streaming: await end-to-end and return JSON
    const search = await searchPromise
    const topUrls = Array.from(new Set(search.map(r => r.url))).slice(0, SEARCH_CONFIG.MAX_URLS_TO_SCRAPE)
    const docs = await buildSourceDocs(topUrls, query)

    const messages = buildChatMessages(query, docs, conversationContext)

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    const completion = await openai.chat.completions.create({
      model: MODEL,
      temperature: DEFAULT_TEMPERATURE,
      messages
    })

    const answerMarkdown = completion.choices[0]?.message?.content || 'No answer.'
    const sources = docs.map(d => ({ id: d.id, title: d.title, url: d.url }))
    const payload: AskResponse = { answerMarkdown, sources, search }
    return Response.json(payload)
  } catch (e: any) {
    console.error(e)
    return new Response('Server error', { status: 500 })
  }
}
