# Perplexity‑Lite (Next.js 15 + React 19 + TypeScript)

A minimal, clean clone of Perplexity: users enter a query, the app performs a web search, scrapes the top results, and generates an AI answer with inline numeric citations and a reference list.

## Features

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


In this project, I focused on several core features that make Perplexity-Lite a powerful AI-assisted search application:

## Core Features: Implementation Details & Rationale

### 1. Search & Knowledge Pipeline

The pipeline in `src/app/api/ask/route.ts` orchestrates multiple asynchronous processes that transform a user query into a comprehensive answer. It begins by initiating a web search via SerpAPI while simultaneously setting up the streaming infrastructure. Once search results arrive, the system extracts URLs and passes them to the content extraction module in `scrape.ts`. 

The Mozilla Readability library then parses each webpage, removing extraneous elements and extracting clean, meaningful content. This extracted content undergoes intelligent passage selection through the BM25 ranking algorithm in `ranking.ts`, which identifies the most relevant text segments. These selected passages are then formatted into a carefully engineered prompt in `prompt.ts` that instructs the LLM to generate answers with proper citations.

**Why this approach:**
I designed this pipeline to balance speed, quality, and resource efficiency. The asynchronous architecture allows for parallel processing of search and content extraction, reducing overall latency. The modular design separates concerns (search, extraction, ranking, prompting) to enable independent optimization of each component. This approach also provides flexibility to swap out components (e.g., replacing SerpAPI with another search provider) without disrupting the overall system.

### 2. BM25 Ranking System

The BM25 implementation in `ranking.ts` is a sophisticated information retrieval algorithm that evaluates text relevance based on term frequency, inverse document frequency, and document length normalization. The system first tokenizes all extracted content and calculates IDF scores for query terms across all documents. It then processes each passage to calculate its BM25 score using the formula:

```
score = Σ [IDF(term) * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + b * (docLength / avgDocLength))))]
```

Where k1=1.2 controls term frequency saturation and b=0.75 handles document length normalization. The implementation includes optimizations like selective IDF calculation for query terms only and efficient passage splitting.

**Why this approach:**
I chose BM25 over simpler algorithms like TF-IDF because it addresses term saturation and document length bias, producing more balanced relevance scores. The implementation includes careful parameter tuning (k1=1.2, b=0.75) based on information retrieval research to optimize for both precision and recall. This ranking system is crucial because the quality of LLM responses depends heavily on the relevance of the context provided. By selecting the most informative passages, we maximize the value of limited context windows and reduce the likelihood of hallucinations.

### 3. Source Quality Evaluation

The quality evaluation system in `scrape.ts` assigns a composite score to each source based on multiple weighted factors:
- Content length (40%): Longer, more comprehensive content receives higher scores, calculated as min(length/5000, 1) * 0.4
- Publisher reputation (30%): Sources from a curated list of high-quality domains (e.g., academic institutions, reputable news outlets) receive a 0.3 boost
- Publication metadata (30%): Sources with publisher information (20%) and publication dates (10%) receive additional points

These scores are then combined with BM25 relevance scores using configurable weights (default: 70% relevance, 30% quality) to determine the final ranking of sources.

**Why this approach:**
I implemented this multi-factor quality scoring to address a critical limitation of pure relevance-based ranking: not all sources are equally trustworthy or informative. By incorporating quality signals, the system can prioritize authoritative, comprehensive, and current information even when relevance scores are similar. The weighted approach allows for balancing between relevance and quality based on use case requirements. This system helps combat misinformation by elevating reputable sources while still maintaining the primacy of relevance to the user's query.

### 4. Streaming Response Architecture

The streaming implementation uses Server-Sent Events (SSE) to progressively deliver content to the client. The architecture in `route.ts` creates a `ReadableStream` that emits different event types throughout the processing lifecycle:
- "processing" events communicate the current pipeline stage
- "metadata" events deliver search results and source information before the AI response begins
- "token" events stream individual tokens from the LLM as they're generated
- "parsed" events provide structured data for enhanced client-side rendering

The frontend components consume this stream and update the UI incrementally, showing search results and sources immediately while the answer is still being generated.

**Why this approach:**
I chose SSE over alternatives like WebSockets because it's simpler, has better HTTP compatibility, and is ideal for unidirectional server-to-client streaming. This architecture dramatically improves perceived performance by showing immediate progress rather than making users wait for the entire process to complete. It also enables the application to handle longer queries efficiently, as users can begin reading the response while the rest is still generating. The typed event system provides a clean separation between different kinds of data, allowing the UI to handle each appropriately.

### 5. Citation System

The citation system spans both backend and frontend components. On the backend, the prompt engineering in `prompt.ts` instructs the LLM to insert numeric citations like `[1]`, `[2]` immediately after statements they support. The system also requests a "References" section listing each source with its title and URL.

The frontend component in `Answer.tsx` parses these citations and transforms them into interactive elements. When users click on a citation number, the UI highlights the corresponding source in the reference list and can scroll to it. Each source card displays metadata including the publisher, publication date, and content preview when available.

**Why this approach:**
I designed this citation system to address the critical issue of trust and verification in AI-generated content. By linking specific claims to their sources, users can verify information and assess its credibility. The numeric citation format is familiar from academic writing, making it intuitive for users to understand. The interactive implementation enhances user experience by making it easy to navigate between claims and their supporting evidence. This approach strikes a balance between readability (not cluttering the text with full URLs) and verifiability (providing clear source attribution).

Given more time, I would enhance the project with:

1. **Multi-provider Search**: Add support for multiple search engines beyond SerpAPI to improve coverage and reliability.

2. **Advanced Caching**: Implement intelligent caching of search results and content to reduce API costs and improve performance.

3. **Follow-up Question Optimization**: Enhance the conversation context handling to better understand complex multi-turn dialogues.

4. **Source Verification**: Add fact-checking capabilities to validate information across multiple sources.

5. **User Feedback Loop**: Create a system to collect user feedback on answer quality to continuously improve the ranking algorithm.

6. **Custom Domain Prioritization**: Allow users to specify trusted domains for particular topics.

7. **Local Knowledge Integration**: Enable integration with private knowledge bases alongside web search.

The core architecture is modular and extensible, making it straightforward to add these enhancements without major refactoring.
