import { memo, useState, useEffect } from 'react'
import type { SourceInfo } from '@/lib/types'
import Image from 'next/image'

export const SourceCard = memo(function SourceCard({ source }: { source: SourceInfo }) {
  // Generate favicon URL directly from Google's favicon service
  const [faviconUrl, setFaviconUrl] = useState<string | null>(null);
  const [faviconError, setFaviconError] = useState(false);
  
  // Get favicon URL from Google's service based on domain
  useEffect(() => {
    try {
      const domain = new URL(source.url).hostname;
      // Always use Google's favicon service which is more reliable
      const googleFaviconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
      setFaviconUrl(googleFaviconUrl);
      console.log(`Using Google favicon for ${source.url}: ${googleFaviconUrl}`);
    } catch (e) {
      console.error(`Error creating favicon URL for ${source.url}:`, e);
      setFaviconError(true);
    }
  }, [source.url]);
  
  // pretty format date if available
  const formattedDate = source.publishDate 
    ? new Date(source.publishDate).toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      })
    : null

  // Calculate quality indicator (0-5 stars)
  const qualityScore = source.qualityScore || 0
  const qualityStars = Math.round(qualityScore * 5) // Convert 0-1 score to 0-5 stars
  
  // quality tooltip
  const getQualityDescription = (score: number): string => {
    if (score >= 0.8) return "Excellent - High-quality, authoritative source";
    if (score >= 0.6) return "Good - Reliable source with substantial content";
    if (score >= 0.4) return "Average - Acceptable source quality";
    if (score >= 0.2) return "Fair - Basic information source";
    return "Limited - Minimal content or unknown reliability";
  }
  
  const qualityTooltip = `Quality score: ${qualityScore.toFixed(2)} - ${getQualityDescription(qualityScore)}`
  
  return (
    <div className="card p-4 space-y-3 hover:bg-slate-800 transition-colors">
      <div className="flex items-center space-x-2">
        {/* Favicon with fallback */}
        <div className="w-5 h-5 relative flex-shrink-0 overflow-hidden rounded-sm bg-gray-700 flex items-center justify-center">
          {!faviconError && faviconUrl ? (
            <img 
              src={faviconUrl} 
              alt={source.publisher || "Website"} 
              width={20} 
              height={20}
              className="object-contain w-5 h-5"
              onError={() => {
                console.error(`Favicon failed to load: ${faviconUrl}`);
                setFaviconError(true);
              }}
            />
          ) : (
            // Text fallback if no image works
            <span className="text-xs font-bold text-white">
              {(() => {
                try {
                  return (source.publisher || new URL(source.url).hostname).charAt(0).toUpperCase();
                } catch (e) {
                  return 'S'; // Generic fallback
                }
              })()}
            </span>
          )}
        </div>
        
        {/* Badge with source ID */}
        <div className="badge">[{source.id}]</div>
        
        {/* Publisher name */}
        {source.publisher && (
          <span className="text-sm font-medium text-white/80">{source.publisher}</span>
        )}
        
        {/* Publish date */}
        {formattedDate && (
          <span className="text-xs text-white/60">{formattedDate}</span>
        )}
        
        {/* Quality indicator with detailed tooltip */}
        <div 
          className="ml-auto text-amber-400 text-xs cursor-help relative group"
          title={qualityTooltip}
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <span key={i} className={i < qualityStars ? "opacity-100" : "opacity-30"}>★</span>
          ))}
          <div className="absolute hidden group-hover:block right-0 top-full mt-2 p-2 bg-gray-800 border border-gray-700 rounded-md shadow-lg text-white text-xs w-64 z-10">
            <div className="font-semibold mb-1">Source Quality Rating</div>
            <div>{qualityTooltip}</div>
            <div className="mt-1 text-white/70 text-[10px]">Based on content quality, publisher reputation, and other factors</div>
          </div>
        </div>
      </div>
      
      {/* Title with link */}
      <a 
        href={source.url} 
        target="_blank" 
        rel="noreferrer" 
        className="block font-medium text-blue-400 hover:underline"
      >
        {source.title}
      </a>
      
      {/* Content preview */}
      {source.contentPreview && (
        <p className="text-sm text-white/70 line-clamp-2">{source.contentPreview}</p>
      )}
      
      {/* URL */}
      <div className="text-xs text-white/50 truncate">{source.url}</div>
    </div>
  )
})
