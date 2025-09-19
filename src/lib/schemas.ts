// JSON Schema used for structured outputs from the LLM
export const AnswerSchemaJSON = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  type: 'object',
  required: ['answer_markdown', 'references'],
  properties: {
    answer_markdown: { type: 'string' },
    references: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id', 'title', 'url'],
        properties: {
          id: { type: 'number' },
          title: { type: 'string' },
          url: { type: 'string', format: 'uri' }
        },
        additionalProperties: false
      }
    }
  },
  additionalProperties: false
} as const


