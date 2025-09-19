/**
 * Debug utilities for troubleshooting
 */

// Enable/disable debug logging
const DEBUG_ENABLED = false;

/**
 * Log debug information to console if debug mode is enabled
 */
export function debugLog(message: string, data?: any): void {
  if (DEBUG_ENABLED) {
    console.log(`[DEBUG] ${message}`, data || '');
  }
}

/**
 * Debug image loading issues
 */
export function debugImageLoading(imageUrl: string | null | undefined): void {
  if (!DEBUG_ENABLED) return;
  
  if (!imageUrl) {
    console.log('[DEBUG] Image URL is null or undefined');
    return;
  }
  
  console.log(`[DEBUG] Testing image URL: ${imageUrl}`);
  
  // Create a test image to check if URL is valid
  const img = new Image();
  
  img.onload = () => {
    console.log(`[DEBUG] √ Image loaded successfully: ${imageUrl}`);
    console.log(`[DEBUG] Image dimensions: ${img.width}x${img.height}`);
  };
  
  img.onerror = (error) => {
    console.error(`[DEBUG] X Image failed to load: ${imageUrl}`, error);
    
    // Try to determine the reason for failure
    fetch(imageUrl, { method: 'HEAD' })
      .then(response => {
        if (!response.ok) {
          console.error(`[DEBUG] Image fetch failed with status: ${response.status}`);
        } else {
          console.log(`[DEBUG] Image URL is reachable but may have CORS issues`);
        }
      })
      .catch(err => {
        console.error(`[DEBUG] Network error when fetching image: ${err.message}`);
      });
  };
  
  // Start loading the image
  img.src = imageUrl;
}

/**
 * Debug Next.js image configuration
 */
export function debugNextImageConfig(): void {
  if (!DEBUG_ENABLED) return;
  
  try {
    // @ts-ignore - Access Next.js config if available in client
    const nextConfig = window.__NEXT_DATA__?.props?.pageProps?.nextConfig;
    
    if (nextConfig) {
      console.log('[DEBUG] Next.js image configuration:', nextConfig.images);
    } else {
      console.log('[DEBUG] Next.js config not available in client');
    }
  } catch (e) {
    console.error('[DEBUG] Error accessing Next.js config:', e);
  }
}

/**
 * Debug all favicons for sources
 */
export function debugSourceFavicons(sources: Array<{ url: string; favicon?: string }>): void {
  if (!DEBUG_ENABLED) return;
  
  console.log(`[DEBUG] Testing ${sources.length} source favicons`);
  
  sources.forEach((source, index) => {
    console.log(`[DEBUG] Source #${index + 1}: ${source.url}`);
    
    try {
      const domain = new URL(source.url).hostname;
      const googleFaviconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
      console.log(`[DEBUG] Google Favicon URL: ${googleFaviconUrl}`);
      debugImageLoading(googleFaviconUrl);
    } catch (e) {
      console.error(`[DEBUG] Error creating Google favicon URL for: ${source.url}`, e);
    }
  });
}
