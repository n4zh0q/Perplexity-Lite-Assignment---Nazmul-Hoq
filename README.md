# Perplexity‑Lite (Next.js 15 + React 19 + TypeScript)

A minimal, clean clone of Perplexity: users enter a query, the app performs a web search, scrapes the top results, and generates an AI answer with inline numeric citations and a reference list.

## ✨ Features

* **One‑box search interface**: Clean, simple query input with Enter‑to‑search functionality.
* **AI-powered answers**: Generates comprehensive answers using OpenAI's GPT models.
* **Live citation system**: Inline `[1]`, `[2]` markers with clickable references to source documents.
* **Web search integration**: Uses SerpAPI to fetch relevant search results for user queries.
* **Content extraction**: On-the-fly scraping and parsing of web pages using Mozilla's Readability.
* **BM25 ranking**: Advanced relevance scoring to identify the most useful content from sources.
* **Quality scoring**: Evaluates sources based on content length, publisher reputation, and more.
* **Conversation history**: Saves conversation history in localStorage for easy reference.
* **Shareable queries**: Support for shareable URLs via query parameters (`?q=`).
* **Responsive design**: UI built with Tailwind CSS v4.
* **Streaming responses**: Real-time streaming of AI responses for faster user experience.
* **Markdown formatting**: Rich text formatting in answers with proper Markdown syntax.
* **Source metadata**: Displays publisher, publication date, and content previews when available.
* **Efficient passage extraction**: Smartly extracts and ranks the most relevant passages from sources.
* **Follow-up questions**: Maintains conversation context for coherent multi-turn interactions.

## Technical Architecture

### Search & Knowledge Pipeline

1. **Query Processing**: User submits a question via the SearchBar component.
2. **Web Search**: Queries SerpAPI to retrieve the most relevant web results.
3. **Content Extraction**: Scrapes and processes content from top search results using Mozilla Readability.
4. **Passage Ranking**: Uses BM25 algorithm to rank and select the most relevant text passages.
5. **Source Quality Scoring**: Evaluates sources based on content, publisher reputation, and other factors.
6. **Context Building**: Constructs a prompt with selected passages and citation markers.
7. **LLM Response Generation**: Sends the prompt to OpenAI's API to generate a comprehensive answer.
8. **Citation Linking**: Automatically formats citations and links them to source documents.
9. **Streaming Display**: Progressively displays the answer as it's being generated.

### Technology Stack

- **Frontend**: Next.js 15 with React 19 and TypeScript for type safety
- **Styling**: Tailwind CSS v4 for responsive design and modern UI
- **API**: Server-side API routes for search, scraping, and LLM integration
- **Web Scraping**: JSDOM + Mozilla Readability for content extraction
- **Search**: SerpAPI for Google search results (pluggable for other providers)
- **AI**: OpenAI Chat Completions API for answer generation
- **Ranking**: Custom BM25 implementation for text relevance scoring
- **Storage**: localStorage for conversation persistence

## Dependencies

- Next.js: 15.5.3
- React/React DOM: 19.1.1
- TypeScript: 5.9.2
- OpenAI SDK: 5.21.0
- Tailwind CSS: 4.1.13
- Mozilla Readability: 0.6.0
- JSDOM: 27.0.0

## Project Structure

```
perplexity-lite/
  ├─ src/
  │  ├─ app/
  │  │  ├─ api/
  │  │  │  └─ ask/route.ts           # API endpoint for search→scrape→LLM pipeline
  │  │  ├─ globals.css
  │  │  ├─ layout.tsx
  │  │  └─ page.tsx                  # Main application UI
  │  ├─ components/
  │  │  ├─ Answer.tsx                # Displays AI-generated answer with citations
  │  │  ├─ ResultCard.tsx            # UI for displaying search results
  │  │  ├─ SearchBar.tsx             # Query input interface
  │  │  └─ SourceCard.tsx            # UI for displaying source metadata and content
  │  └─ lib/
  │     ├─ config.ts                 # Application configuration and constants
  │     ├─ conversation.ts           # Conversation history management
  │     ├─ debug.ts                  # Debugging utilities for troubleshooting
  │     ├─ llm.ts                    # LLM configuration and settings
  │     ├─ prompt.ts                 # Prompt engineering and message construction
  │     ├─ ranking.ts                # BM25 implementation for passage ranking
  │     ├─ schemas.ts                # JSON schemas for structured LLM outputs
  │     ├─ scrape.ts                 # Web scraping and content extraction
  │     ├─ search.ts                 # Web search API integration
  │     └─ types.ts                  # TypeScript type definitions
  ├─ .env.example
  ├─ next.config.js
  ├─ package.json
  ├─ postcss.config.js
  ├─ tailwind.config.ts
  └─ tsconfig.json
```

## Key Components

- **SearchBar**: Handles user input and triggers the search pipeline
- **Answer**: Renders the AI response with proper formatting and citation links
- **ResultCard**: Displays search results with metadata and preview
- **SourceCard**: Shows detailed information about each source used in the answer

## Core Libraries

- **lib/search.ts**: Interfaces with SerpAPI for web search results
- **lib/scrape.ts**: Handles content extraction from web pages with quality scoring
- **lib/ranking.ts**: Implements BM25 algorithm for passage selection and ranking
- **lib/prompt.ts**: Builds structured prompts for the LLM with proper citation guidance

## Configuration Options

The application features several configuration options in `lib/config.ts`:

- **MAX_SEARCH_RESULTS**: Number of search results to fetch (default: 10)
- **MAX_URLS_TO_SCRAPE**: Number of top URLs to scrape content from (default: 10)
- **MAX_SOURCES_IN_ANSWER**: Final number of sources to include after scoring (default: 10)
- **MAX_PASSAGES_PER_SOURCE**: Maximum passages to extract per source using BM25 (default: 5)
- **MAX_PASSAGE_LENGTH**: Maximum passage length in characters (default: 1000)
- **SCORE_WEIGHTS**: Customizable weights for BM25 relevance (0.7) and quality scores (0.3)

## Quick Start

1. **Clone & install**

```bash
pnpm i   # or npm i / yarn
```

2. **Set environment**
   Copy `.env.example` → `.env.local` and fill keys.

3. **Run**

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

4. **Build**

```bash
pnpm build && pnpm start
```

## Environment Configuration

Create `.env.local` from the example below:

```env
# OpenAI API Key - Required
OPENAI_API_KEY=sk-...
# Optional: override model
OPENAI_MODEL=gpt-5-mini
# Optional: temperature (0.0-2.0, defaults to 1)
OPENAI_TEMPERATURE=0.7

# SerpAPI (https://serpapi.com/) — or replace with your own provider in src/lib/search.ts
SERPAPI_KEY=your_serp_key
```