/**
 * Application-wide configuration settings
 */

export const SEARCH_CONFIG = {
  // Number of search results to fetch from search API
  MAX_SEARCH_RESULTS: 10,
  
  // Number of top URLs to scrape content from
  MAX_URLS_TO_SCRAPE: 10,
  
  // Final number of sources to include in the answer after scoring
  MAX_SOURCES_IN_ANSWER: 10,
  
  // Maximum passages per source to extract using BM25
  MAX_PASSAGES_PER_SOURCE: 5,
  
  // Maximum passage length in characters
  MAX_PASSAGE_LENGTH: 1000,
  
  // Weights for combined scoring
  SCORE_WEIGHTS: {
    BM25_SCORE: 0.7,      // Weight for BM25 relevance score
    QUALITY_SCORE: 0.3    // Weight for source quality score
  }
}