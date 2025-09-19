import type { SourceDoc } from './types'

export type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string }

export function buildSystemPrompt(): string {
  return [
    "You are a careful research assistant. Answer the user's query using ONLY the provided sources.",
    '',
    'Rules:',
    '- Insert inline numeric citations like [1], [2] immediately after the sentences they support.',
    '- If multiple sources support a claim, cite like [1][3].',
    '- Do not invent facts. If unknown, say so briefly.',
    "- End with a 'References' section that lists each source as [n] Title — URL.",
    '',
    'Markdown Formatting:',
    '- Use proper Markdown syntax for all formatting.',
    '- Use headings with ## for main sections and ### for subsections.',
    '- Use **bold** for emphasis on important points.',
    '- Format lists properly with - or 1. with a space after the marker.',
    '- Use backticks for `code` and triple backticks for code blocks with language specified.',
    '- Use > for blockquotes with proper spacing.',
    '- Ensure all Markdown is well-formed and will render correctly.',
    '- Add a blank line between paragraphs and different Markdown elements.',
    '- Use [text](URL) format for any additional links.'
  ].join('\n')
}

export function buildContextBlocks(docs: SourceDoc[]): string {
  return docs
    .map(d => `[#${d.id}] ${d.title} — ${d.url}\nEXCERPT: ${d.text}`)
    .join('\n\n')
}

export function buildUserPrompt(query: string, docs: SourceDoc[], conversationContext?: string): string {
  const contextBlocks = buildContextBlocks(docs)
  
  // If there's conversation context, include it
  const promptParts = []
  
  if (conversationContext) {
    promptParts.push(
      'Previous conversation:',
      conversationContext,
      '',
      'Current query:'
    )
  }
  
  promptParts.push(
    `Query: ${query}`,
    '',
    'Sources:',
    contextBlocks
  )
  
  return promptParts.join('\n')
}

export function buildChatMessages(query: string, docs: SourceDoc[], conversationContext?: string): ChatMessage[] {
  return [
    { role: 'system', content: buildSystemPrompt() },
    { role: 'user', content: buildUserPrompt(query, docs, conversationContext) }
  ]
}


