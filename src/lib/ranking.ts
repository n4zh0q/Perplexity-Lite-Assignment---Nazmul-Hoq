import { SEARCH_CONFIG } from './config';

// BM25 parameters
const k1 = 1.2; // Term frequency saturation
const b = 0.75; // Document length normalization

/**
 * Tokenizes text into words, removing punctuation and converting to lowercase
 */
export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(token => token.length > 0);
}

/**
 * Creates a frequency map of tokens in a text
 */
export function getTermFrequency(tokens: string[]): Map<string, number> {
  const freqMap = new Map<string, number>();
  for (const token of tokens) {
    freqMap.set(token, (freqMap.get(token) || 0) + 1);
  }
  return freqMap;
}

/**
 * Calculates inverse document frequency for each term across all documents
 */
export function calculateIDF(passages: string[], queryTokens: string[]): Map<string, number> {
  const idfMap = new Map<string, number>();
  const N = passages.length;
  
  // Only calculate IDF for query terms to save computation
  for (const term of queryTokens) {
    let docFreq = 0;
    for (const passage of passages) {
      if (tokenize(passage).includes(term)) {
        docFreq++;
      }
    }
    // Add 1 to avoid division by zero
    const idf = Math.log(1 + (N - docFreq + 0.5) / (docFreq + 0.5));
    idfMap.set(term, idf);
  }
  
  return idfMap;
}

/**
 * Calculate BM25 score for a passage given a query
 */
export function calculateBM25Score(
  query: string,
  passage: string,
  avgDocLength: number,
  idfMap: Map<string, number>
): number {
  const queryTokens = tokenize(query);
  const passageTokens = tokenize(passage);
  const passageLength = passageTokens.length;
  const termFreq = getTermFrequency(passageTokens);
  
  let score = 0;
  
  for (const term of queryTokens) {
    const tf = termFreq.get(term) || 0;
    const idf = idfMap.get(term) || 0;
    
    // BM25 formula
    const numerator = tf * (k1 + 1);
    const denominator = tf + k1 * (1 - b + b * (passageLength / avgDocLength));
    
    score += idf * (numerator / denominator);
  }
  
  return score;
}

/**
 * Split a document into passages
 */
export function splitIntoPassages(text: string, maxPassageLength: number = 500): string[] {
  // Simple approach: split by sentences and combine into passages of roughly equal length
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const passages: string[] = [];
  let currentPassage = '';
  
  for (const sentence of sentences) {
    const trimmedSentence = sentence.trim() + '.';
    
    if (currentPassage.length + trimmedSentence.length <= maxPassageLength) {
      currentPassage += ' ' + trimmedSentence;
    } else {
      if (currentPassage) {
        passages.push(currentPassage.trim());
      }
      currentPassage = trimmedSentence;
    }
  }
  
  if (currentPassage) {
    passages.push(currentPassage.trim());
  }
  
  return passages;
}

/**
 * Calculate a combined relevance score using BM25 and quality metrics
 */
export function calculateCombinedScore(
  bm25Score: number,
  qualityScore: number = 0.5 // Default middle quality if not provided
): number {
  const { BM25_SCORE, QUALITY_SCORE } = SEARCH_CONFIG.SCORE_WEIGHTS;
  return (bm25Score * BM25_SCORE) + (qualityScore * QUALITY_SCORE);
}

/**
 * Ranks passages from documents based on BM25 score and returns top passages
 */
export function rankPassages(
  query: string, 
  docs: Array<{ 
    url: string; 
    title: string; 
    text: string; 
    qualityScore?: number;
  }>,
  passagesPerDoc: number = SEARCH_CONFIG.MAX_PASSAGES_PER_SOURCE,
  maxPassageLength: number = SEARCH_CONFIG.MAX_PASSAGE_LENGTH
): Array<{ 
  url: string; 
  title: string; 
  text: string; 
  passages: string[];
  bm25Score: number;
  qualityScore?: number;
  combinedScore: number;
  favicon?: string;
  publisher?: string;
  publishDate?: string;
  contentPreview?: string;
}> {
  // Extract all passages from all documents
  const docsWithPassages = docs.map(doc => {
    return {
      ...doc,
      passages: splitIntoPassages(doc.text, maxPassageLength)
    };
  });
  
  // Flatten all passages for IDF calculation
  const allPassages = docsWithPassages.flatMap(doc => doc.passages);
  
  // Calculate average document length
  const totalLength = allPassages.reduce((sum, passage) => sum + tokenize(passage).length, 0);
  const avgDocLength = totalLength / allPassages.length || 1;
  
  // Calculate IDF for query terms
  const queryTokens = tokenize(query);
  const idfMap = calculateIDF(allPassages, queryTokens);
  
  // Score and rank passages for each document
  return docsWithPassages.map(doc => {
    // Score each passage
    const scoredPassages = doc.passages.map(passage => ({
      passage,
      score: calculateBM25Score(query, passage, avgDocLength, idfMap)
    }));
    
    // Sort by score descending and take top passages
    const topPassages = scoredPassages
      .sort((a, b) => b.score - a.score)
      .slice(0, passagesPerDoc)
      .map(sp => sp.passage);
    
    // Calculate the average BM25 score for the document's top passages
    const avgBM25Score = scoredPassages
      .slice(0, passagesPerDoc)
      .reduce((sum, sp) => sum + sp.score, 0) / Math.min(passagesPerDoc, scoredPassages.length) || 0;
    
    // Calculate combined score using BM25 and quality metrics
    const combinedScore = calculateCombinedScore(avgBM25Score, doc.qualityScore);
    
    return {
      ...doc, // Include all original properties
      text: topPassages.join(' '), // Join top passages for this document
      passages: topPassages,
      bm25Score: avgBM25Score,
      combinedScore
    };
  });
}
