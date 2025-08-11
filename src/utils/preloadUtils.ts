/**
 * Preload utilities for critical resources
 * Helps improve perceived performance by loading resources early
 */

export const preloadImage = (src: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = src;
  });
};

export const preloadImages = async (sources: string[]): Promise<void> => {
  try {
    await Promise.all(sources.map(preloadImage));
  } catch (error) {
    console.warn('Some images failed to preload:', error);
  }
};

export const preloadRoute = (routeImport: () => Promise<any>): void => {
  // Preload route component on hover or other user intent signals
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.as = 'script';
  
  // This will trigger the dynamic import to start loading
  routeImport().catch(() => {
    // Ignore errors during preload
  });
};

export const addPreloadHints = () => {
  // Add DNS prefetch for external resources
  const dnsHints = [
    'https://images.unsplash.com',
    'https://fonts.googleapis.com',
    'https://fonts.gstatic.com'
  ];
  
  dnsHints.forEach(domain => {
    const link = document.createElement('link');
    link.rel = 'dns-prefetch';
    link.href = domain;
    document.head.appendChild(link);
  });
};

// Call this early in app initialization
export const initializePreloading = () => {
  // Add DNS prefetch hints
  addPreloadHints();
  
  // Preload critical images that appear on first load
  const criticalImages: string[] = [
    // Add actual image paths here when you have them
    // '/images/hero-romantic.jpg',
  ];
  
  if (criticalImages.length > 0) {
    preloadImages(criticalImages);
  }
};