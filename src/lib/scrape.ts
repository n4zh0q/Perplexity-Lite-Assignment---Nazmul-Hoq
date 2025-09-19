import { JSDOM } from 'jsdom'
import { Readability } from '@mozilla/readability'
import type { SourceDoc } from './types'
import { rankPassages } from './ranking'
import { SEARCH_CONFIG } from './config'

// Quality score calculation constants
const QUALITY_FACTORS = {
  CONTENT_LENGTH: 0.4,    // Longer content often means more comprehensive
  HAS_DATE: 0.1,          // Having a date indicates currency
  HAS_PUBLISHER: 0.2,     // Known publisher adds credibility
  DOMAIN_QUALITY: 0.3     // Domain reputation
}

// List of high-quality domains for scoring
const HIGH_QUALITY_DOMAINS = [
  'wikipedia.org', 'github.com', 'arxiv.org', 'nature.com', 'science.org', 
  'acm.org', 'ieee.org', 'nih.gov', 'mit.edu', 'stanford.edu', 'harvard.edu',
  'nytimes.com', 'wsj.com', 'economist.com', 'bbc.com', 'reuters.com',
  'bloomberg.com', 'ft.com', 'wired.com', 'techcrunch.com', 'arstechnica.com'
]

export async function fetchAndExtract(url: string): Promise<{
  title: string;
  text: string;
  publisher?: string;
  publishDate?: string;
  contentPreview?: string;
  qualityScore?: number;
}> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 12000)
  try {
    const res = await fetch(url, { signal: controller.signal, headers: { 'User-Agent': 'Perplexity-Lite/1.0' } })
    const html = await res.text()
    const dom = new JSDOM(html, { url })
    const document = dom.window.document
    const reader = new Readability(document)
    const article = reader.parse()
    
    // Extract basic info
    const title = article?.title || document.title || url
    
    // Normalize whitespace and truncate to keep tokens in check
    const text = (article?.textContent || '')
      .replace(/\s+/g, ' ') // compress whitespace
      .trim()
      .slice(0, 12000)
      
    // Extract content preview (first ~150 chars)
    const contentPreview = text.slice(0, 150) + (text.length > 150 ? '...' : '')
    
    // Extract publisher
    let publisher: string | undefined
    // Try meta tags first
    const publisherMeta = document.querySelector('meta[property="og:site_name"], meta[name="publisher"]')
    if (publisherMeta && publisherMeta.getAttribute('content')) {
      publisher = publisherMeta.getAttribute('content')
    } else {
      // Fall back to domain name
      const urlObj = new URL(url)
      publisher = urlObj.hostname.replace(/^www\./, '')
    }
    
    // Extract publish date
    let publishDate: string | undefined
    // Try various date meta tags
    const dateMeta = document.querySelector(
      'meta[property="article:published_time"], meta[name="date"], meta[name="pubdate"], meta[name="publication_date"]'
    )
    if (dateMeta && dateMeta.getAttribute('content')) {
      const dateStr = dateMeta.getAttribute('content')
      if (dateStr) {
        try {
          const date = new Date(dateStr)
          publishDate = date.toISOString().split('T')[0] // YYYY-MM-DD format
        } catch (e) {
          // Invalid date format, ignore
        }
      }
    }
    
    // Calculate quality score
    const qualityScore = calculateQualityScore(url, text, !!publisher, !!publishDate)
    
    return { 
      title, 
      text,
      publisher, 
      publishDate,
      contentPreview,
      qualityScore
    }
  } catch (err) {
    return { title: url, text: '' }
  } finally {
    clearTimeout(timeout)
  }
}

/**
 * Calculate a quality score for a source based on various factors
 */
function calculateQualityScore(
  url: string, 
  content: string, 
  hasPublisher: boolean, 
  hasDate: boolean
): number {
  let score = 0;
  
  // Factor 1: Content length (0-0.4)
  const contentLengthScore = Math.min(content.length / 5000, 1) * QUALITY_FACTORS.CONTENT_LENGTH;
  score += contentLengthScore;
  
  // Factor 2: Has publication date (0 or 0.1)
  if (hasDate) {
    score += QUALITY_FACTORS.HAS_DATE;
  }
  
  // Factor 3: Has publisher (0 or 0.2)
  if (hasPublisher) {
    score += QUALITY_FACTORS.HAS_PUBLISHER;
  }
  
  // Factor 4: Domain quality (0-0.3)
  try {
    const hostname = new URL(url).hostname.toLowerCase();
    const domainScore = HIGH_QUALITY_DOMAINS.some(domain => hostname.includes(domain)) 
      ? QUALITY_FACTORS.DOMAIN_QUALITY 
      : 0;
    score += domainScore;
  } catch (e) {
    // Invalid URL, no domain score
  }
  
  return parseFloat(score.toFixed(2)); // Round to 2 decimal places
}

export async function buildSourceDocs(urls: string[], query?: string): Promise<SourceDoc[]> {
  // Fetch with controlled concurrency to reduce total latency
  const concurrency = 3
  let nextIndex = 0
  const results: Array<{
    url: string;
    title: string;
    text: string;
    favicon?: string;
    publisher?: string;
    publishDate?: string;
    contentPreview?: string;
    qualityScore?: number;
  }> = []

  async function worker() {
    while (true) {
      const current = nextIndex++
      if (current >= urls.length) break
      const url = urls[current]
      const extracted = await fetchAndExtract(url)
      if (extracted.text) {
        results.push({
          url,
          ...extracted
        })
      }
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, urls.length) }, () => worker())
  await Promise.all(workers)

  // If no results or no query, return empty array
  if (!results.length || !query) {
    return [];
  }
  
  // Use BM25 to rank passages and calculate combined scores
  const rankedResults = rankPassages(
    query, 
    results,
    SEARCH_CONFIG.MAX_PASSAGES_PER_SOURCE,
    SEARCH_CONFIG.MAX_PASSAGE_LENGTH
  );
  
  // Sort by combined score (BM25 + quality)
  const sortedResults = [...rankedResults].sort((a, b) => b.combinedScore - a.combinedScore);
  
  // Take the top N sources based on configuration
  const topResults = sortedResults.slice(0, SEARCH_CONFIG.MAX_SOURCES_IN_ANSWER);
  
  // Assign stable IDs starting at 1
  return topResults.map((r, idx) => ({ 
    id: idx + 1, 
    url: r.url, 
    title: r.title, 
    text: r.text,
    favicon: r.favicon,
    publisher: r.publisher,
    publishDate: r.publishDate,
    contentPreview: r.contentPreview,
    qualityScore: r.qualityScore
  }));
}
