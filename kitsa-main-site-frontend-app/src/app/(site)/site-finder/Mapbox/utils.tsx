// mapUtils.ts

// Debounce function to prevent rapid-fire API calls
export function debounce<F extends (...args: any[]) => any>(
  func: F,
  waitFor: number
): (...args: Parameters<F>) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<F>): void => {
    if (timeout !== null) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(() => func(...args), waitFor);
  };
}

// Cache for vector tiles
export async function getOrFetchTileData(url: string): Promise<ArrayBuffer> {
  // Check if Cache API is available (browser environment)
  if (typeof caches === 'undefined') {
    // Fall back to regular fetch if Cache API is not available
    const response = await fetch(url);
    return await response.arrayBuffer();
  }

  try {
    // Open (or create) a cache named 'vector-tiles'
    const cache = await caches.open('vector-tiles');

    // Try to get the response from cache
    let response = await cache.match(url);

    if (!response) {
      // If not in cache, fetch it
      console.log(`Cache miss for ${url}, fetching from network`);
      response = await fetch(url);

      // Clone the response to store in cache and use
      const responseToCache = response.clone();

      // Store in cache
      await cache.put(url, responseToCache);
      console.log(`Stored ${url} in cache`);
    } else {
      console.log(`Cache hit for ${url}`);
    }

    return await response.arrayBuffer();
  } catch (error) {
    console.error('Error with cache operations:', error);
    // Fall back to regular fetch
    const response = await fetch(url);
    return await response.arrayBuffer();
  }
}

// Helper function to clear the tile cache
export async function clearTileCache(): Promise<void> {
  if (typeof caches === 'undefined') return;

  try {
    await caches.delete('vector-tiles');
    console.log('Vector tile cache cleared');
  } catch (error) {
    console.error('Error clearing tile cache:', error);
  }
}

// Function to create hash for query parameters to identify unique requests
export function createQueryHash(queryParams: Record<string, string | null>): string {
  // Filter out null values and sort keys for consistent hashing
  const entries = Object.entries(queryParams)
    .filter(([_, value]) => value !== null)
    .sort(([keyA], [keyB]) => keyA.localeCompare(keyB));

  // Join into a string for hashing
  return entries
    .map(([key, value]) => `${key}=${value}`)
    .join('&');
}