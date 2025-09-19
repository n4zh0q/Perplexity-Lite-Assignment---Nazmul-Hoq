export type LLMSettings = {
  model: string
  temperature: number
}

// Read settings from env with defaults, centralized here
export function getLLMSettings(): LLMSettings {
  const model = process.env.OPENAI_MODEL || 'gpt-5-mini'
  const temperature = process.env.OPENAI_TEMPERATURE
    ? Number(process.env.OPENAI_TEMPERATURE)
    : 1
  return { model, temperature }
}


