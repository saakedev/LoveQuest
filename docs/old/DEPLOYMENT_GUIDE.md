# 🚀 LoveQuest Deployment Guide

> **Last Updated:** January 2025  
> **Focus:** Complete deployment setup, hosting options, and production configuration

## 🎯 Deployment Overview

LoveQuest is optimized for modern web deployment with multiple hosting options. This guide covers everything from local development to production deployment, including performance optimization and security considerations.

## 🏗️ Pre-Deployment Checklist

### **1. Code Preparation**
- [ ] All tests passing (`npm test`)
- [ ] Build successful (`npm run build`)
- [ ] Performance metrics acceptable (>30fps, <100MB memory)
- [ ] Content reviewed and personalized
- [ ] Environment variables configured
- [ ] Security headers implemented

### **2. Content Review**
- [ ] Personal content vs. demo content decision made
- [ ] Images optimized for web
- [ ] Audio files compressed
- [ ] Sensitive information removed or secured
- [ ] Copyright compliance verified

### **3. Performance Validation**
- [ ] Bundle size under 2MB
- [ ] Lighthouse score >80
- [ ] Mobile performance tested
- [ ] Accessibility compliance verified

## 🌐 Hosting Options

### **1. Vercel (Recommended)**

#### **Why Vercel?**
- ✅ Optimized for React/Vite applications
- ✅ Automatic deployments from Git
- ✅ Built-in performance optimization
- ✅ Global CDN with edge caching
- ✅ Free tier available

#### **Setup Process**
```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy from project root
vercel

# For production deployment
vercel --prod
```

#### **Vercel Configuration**
```json
// vercel.json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-XSS-Protection",
          "value": "1; mode=block"
        }
      ]
    },
    {
      "source": "/static/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

#### **Environment Variables**
```bash
# Set environment variables in Vercel dashboard or CLI
vercel env add VITE_APP_TITLE
vercel env add VITE_DEMO_MODE
vercel env add VITE_ANALYTICS_ID
```

### **2. Netlify**

#### **Setup Process**
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# Deploy
netlify deploy

# Production deployment
netlify deploy --prod
```

#### **Netlify Configuration**
```toml
# netlify.toml
[build]
  publish = "dist"
  command = "npm run build"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[build.environment]
  NODE_VERSION = "18"

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-XSS-Protection = "1; mode=block"
    X-Content-Type-Options = "nosniff"

[[headers]]
  for = "/static/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

### **3. GitHub Pages**

#### **Setup Process**
```bash
# Install gh-pages
npm install --save-dev gh-pages

# Add to package.json scripts
"predeploy": "npm run build",
"deploy": "gh-pages -d dist"

# Deploy
npm run deploy
```

#### **GitHub Actions Workflow**
```yaml
# .github/workflows/deploy.yml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Build
      run: npm run build
    
    - name: Deploy
      uses: peaceiris/actions-gh-pages@v3
      with:
        github_token: ${{ secrets.GITHUB_TOKEN }}
        publish_dir: ./dist
```

### **4. Custom Server (Advanced)**

#### **Express Server Setup**
```typescript
// server.js
import express from 'express';
import path from 'path';
import compression from 'compression';
import helmet from 'helmet';

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https://images.unsplash.com"],
      scriptSrc: ["'self'"]
    }
  }
}));

// Compression
app.use(compression());

// Static files with caching
app.use('/static', express.static(path.join(__dirname, 'dist/static'), {
  maxAge: '1y',
  immutable: true
}));

app.use(express.static(path.join(__dirname, 'dist'), {
  maxAge: '1h'
}));

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist/index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

## ⚙️ Build Configuration

### **1. Production Build Optimization**

#### **Vite Configuration**
```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  
  build: {
    // Output directory
    outDir: 'dist',
    
    // Generate source maps for debugging
    sourcemap: false, // Set to true for debugging
    
    // Minification
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // Remove console.log in production
        drop_debugger: true
      }
    },
    
    // Chunk splitting for better caching
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          motion: ['motion/react'],
          ui: ['@radix-ui/react-dialog', '@radix-ui/react-button'],
          router: ['react-router-dom'],
          state: ['zustand'],
          utils: ['date-fns', 'clsx']
        },
        // Asset naming for better caching
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name.split('.');
          const ext = info[info.length - 1];
          if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(ext)) {
            return `assets/images/[name]-[hash][extname]`;
          }
          if (/woff2?|eot|ttf|otf/i.test(ext)) {
            return `assets/fonts/[name]-[hash][extname]`;
          }
          return `assets/[name]-[hash][extname]`;
        },
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js'
      }
    },
    
    // Chunk size warning limit
    chunkSizeWarningLimit: 1000
  },
  
  // Path resolution
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  
  // Development server
  server: {
    port: 5173,
    open: true
  },
  
  // Preview server
  preview: {
    port: 4173,
    open: true
  }
});
```

### **2. Environment Configuration**

#### **Environment Variables**
```bash
# .env.local (for local development)
VITE_APP_TITLE="LoveQuest - Development"
VITE_DEMO_MODE=false
VITE_ANALYTICS_ID=""
VITE_API_BASE_URL="http://localhost:3000"

# .env.production (for production)
VITE_APP_TITLE="LoveQuest"
VITE_DEMO_MODE=true
VITE_ANALYTICS_ID="your-analytics-id"
VITE_API_BASE_URL="https://your-api.com"
```

#### **Environment Usage**
```typescript
// src/config/environment.ts
export const config = {
  appTitle: import.meta.env.VITE_APP_TITLE || 'LoveQuest',
  isDemoMode: import.meta.env.VITE_DEMO_MODE === 'true',
  analyticsId: import.meta.env.VITE_ANALYTICS_ID,
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL,
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD
};

// Usage in components
import { config } from '@/config/environment';

const App = () => {
  return (
    <div>
      <h1>{config.appTitle}</h1>
      {config.isDemoMode && <DemoNotice />}
    </div>
  );
};
```

## 🔒 Security Configuration

### **1. Content Security Policy**
```html
<!-- index.html -->
<meta http-equiv="Content-Security-Policy" content="
  default-src 'self';
  script-src 'self' 'unsafe-inline';
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  img-src 'self' data: https://images.unsplash.com;
  font-src 'self' https://fonts.gstatic.com;
  connect-src 'self';
  media-src 'self';
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'none';
">
```

### **2. Security Headers**
```typescript
// For custom server deployment
const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains'
};
```

### **3. Data Sanitization**
```typescript
// utils/security.ts
export const sanitizeUserInput = (input: string): string => {
  return input
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .replace(/javascript:/gi, '') // Remove javascript: URLs
    .trim()
    .slice(0, 1000); // Limit length
};

export const validateImageUrl = (url: string): boolean => {
  const allowedDomains = [
    'images.unsplash.com',
    'your-domain.com'
  ];
  
  try {
    const urlObj = new URL(url);
    return allowedDomains.includes(urlObj.hostname);
  } catch {
    return false;
  }
};
```

## 📊 Performance Optimization for Production

### **1. Asset Optimization**

#### **Image Optimization Script**
```bash
#!/bin/bash
# scripts/optimize-images.sh

# Install imagemin-cli if not already installed
npm install -g imagemin-cli imagemin-webp imagemin-mozjpeg imagemin-pngquant

# Optimize JPEG images
imagemin public/images/*.jpg --out-dir=public/images/optimized --plugin=mozjpeg

# Optimize PNG images
imagemin public/images/*.png --out-dir=public/images/optimized --plugin=pngquant

# Generate WebP versions
imagemin public/images/*.{jpg,png} --out-dir=public/images/webp --plugin=webp

echo "Image optimization complete!"
```

#### **Font Optimization**
```css
/* Preload critical fonts */
@font-face {
  font-family: 'Playfair Display';
  src: url('/fonts/playfair-display.woff2') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: swap; /* Improve loading performance */
}

@font-face {
  font-family: 'Caveat';
  src: url('/fonts/caveat.woff2') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
```

### **2. Caching Strategy**

#### **Service Worker Implementation**
```typescript
// public/sw.js
const CACHE_NAME = 'lovequest-v1.0.0';
const STATIC_CACHE = 'lovequest-static-v1.0.0';
const DYNAMIC_CACHE = 'lovequest-dynamic-v1.0.0';

const staticAssets = [
  '/',
  '/index.html',
  '/manifest.json',
  '/fonts/playfair-display.woff2',
  '/fonts/caveat.woff2'
];

// Install event
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => cache.addAll(staticAssets))
      .then(() => self.skipWaiting())
  );
});

// Activate event
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch event
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        if (response) {
          return response;
        }
        
        return fetch(event.request)
          .then((response) => {
            // Don't cache non-successful responses
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }
            
            // Clone the response
            const responseToCache = response.clone();
            
            caches.open(DYNAMIC_CACHE)
              .then((cache) => {
                cache.put(event.request, responseToCache);
              });
            
            return response;
          });
      })
  );
});
```

### **3. Analytics Integration**

#### **Google Analytics 4**
```typescript
// utils/analytics.ts
import { config } from '@/config/environment';

declare global {
  interface Window {
    gtag: (...args: any[]) => void;
  }
}

export const initializeAnalytics = () => {
  if (!config.analyticsId || config.isDevelopment) return;
  
  // Load Google Analytics
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${config.analyticsId}`;
  document.head.appendChild(script);
  
  // Initialize gtag
  window.gtag = window.gtag || function() {
    (window.gtag as any).q = (window.gtag as any).q || [];
    (window.gtag as any).q.push(arguments);
  };
  
  window.gtag('js', new Date());
  window.gtag('config', config.analyticsId, {
    page_title: document.title,
    page_location: window.location.href
  });
};

export const trackEvent = (eventName: string, parameters?: Record<string, any>) => {
  if (!config.analyticsId || config.isDevelopment) return;
  
  window.gtag('event', eventName, parameters);
};

export const trackPageView = (pagePath: string, pageTitle?: string) => {
  if (!config.analyticsId || config.isDevelopment) return;
  
  window.gtag('config', config.analyticsId, {
    page_path: pagePath,
    page_title: pageTitle || document.title
  });
};
```

## 🚀 Deployment Scripts

### **1. Automated Deployment Script**
```bash
#!/bin/bash
# scripts/deploy.sh

set -e # Exit on any error

echo "🚀 Starting LoveQuest deployment..."

# Check if we're on the correct branch
CURRENT_BRANCH=$(git branch --show-current)
if [ "$CURRENT_BRANCH" != "main" ]; then
  echo "❌ Please switch to main branch before deploying"
  exit 1
fi

# Check for uncommitted changes
if [ -n "$(git status --porcelain)" ]; then
  echo "❌ Please commit all changes before deploying"
  exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm ci

# Run tests
echo "🧪 Running tests..."
npm test

# Run build
echo "🏗️ Building application..."
npm run build

# Run performance tests
echo "⚡ Running performance tests..."
npm run test:performance

# Deploy to Vercel
echo "🌐 Deploying to Vercel..."
vercel --prod

echo "✅ Deployment complete!"
echo "🎉 Your love story is now live!"
```

### **2. Pre-deployment Checklist Script**
```bash
#!/bin/bash
# scripts/pre-deploy-check.sh

echo "🔍 Running pre-deployment checks..."

# Check Node.js version
NODE_VERSION=$(node --version)
echo "Node.js version: $NODE_VERSION"

# Check npm version
NPM_VERSION=$(npm --version)
echo "npm version: $NPM_VERSION"

# Install dependencies
echo "📦 Installing dependencies..."
npm ci

# Run linting
echo "🔍 Running linter..."
npm run lint

# Run type checking
echo "📝 Running type check..."
npx tsc --noEmit

# Run tests
echo "🧪 Running tests..."
npm test

# Build application
echo "🏗️ Building application..."
npm run build

# Check bundle size
echo "📊 Checking bundle size..."
BUNDLE_SIZE=$(du -sh dist | cut -f1)
echo "Bundle size: $BUNDLE_SIZE"

# Run Lighthouse audit (if available)
if command -v lighthouse &> /dev/null; then
  echo "🔍 Running Lighthouse audit..."
  lighthouse http://localhost:4173 --output=json --output-path=./lighthouse-report.json --chrome-flags="--headless"
fi

echo "✅ Pre-deployment checks complete!"
```

## 🔧 Troubleshooting

### **Common Deployment Issues**

#### **1. Build Failures**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Vite cache
rm -rf node_modules/.vite
npm run build
```

#### **2. Memory Issues During Build**
```bash
# Increase Node.js memory limit
export NODE_OPTIONS="--max-old-space-size=4096"
npm run build
```

#### **3. Route Issues (404 on Refresh)**
```typescript
// Ensure proper SPA routing configuration
// For Vercel: vercel.json rewrites
// For Netlify: _redirects file
// For Apache: .htaccess file

// .htaccess for Apache
/*
Options -MultiViews
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^ index.html [QR,L]
*/
```

### **Performance Issues**

#### **1. Slow Loading**
- Check bundle size with `npm run analyze`
- Implement code splitting for large components
- Optimize images and fonts
- Enable compression on server

#### **2. Memory Leaks**
- Check for uncleaned event listeners
- Verify animation cleanup
- Monitor memory usage in production

#### **3. Poor Mobile Performance**
- Test on actual devices
- Implement adaptive quality scaling
- Optimize touch interactions

## 📱 Mobile Deployment Considerations

### **1. PWA Configuration**
```json
// public/manifest.json
{
  "name": "LoveQuest",
  "short_name": "LoveQuest",
  "description": "A romantic digital experience",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#ff69b4",
  "icons": [
    {
      "src": "/icons/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

### **2. Mobile Optimization**
```css
/* Viewport meta tag in index.html */
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">

/* Touch-friendly interactions */
.touch-target {
  min-height: 44px;
  min-width: 44px;
}

/* Prevent zoom on input focus */
input, select, textarea {
  font-size: 16px;
}
```

## 🎯 Post-Deployment

### **1. Monitoring Setup**
```typescript
// utils/monitoring.ts
export const setupErrorMonitoring = () => {
  window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    
    // Send to monitoring service
    if (config.isProduction) {
      trackEvent('error', {
        message: event.error?.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno
      });
    }
  });
  
  window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    
    if (config.isProduction) {
      trackEvent('unhandled_rejection', {
        reason: event.reason?.toString()
      });
    }
  });
};
```

### **2. Performance Monitoring**
```typescript
// Monitor Core Web Vitals
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

const sendToAnalytics = (metric: any) => {
  trackEvent('web_vital', {
    name: metric.name,
    value: metric.value,
    id: metric.id
  });
};

getCLS(sendToAnalytics);
getFID(sendToAnalytics);
getFCP(sendToAnalytics);
getLCP(sendToAnalytics);
getTTFB(sendToAnalytics);
```

### **3. User Feedback Collection**
```typescript
// Simple feedback system
export const collectFeedback = (feedback: string, rating: number) => {
  trackEvent('user_feedback', {
    feedback,
    rating,
    page: window.location.pathname,
    timestamp: Date.now()
  });
};
```

---

## 📚 Related Documentation

- **[Master Project Guide](./MASTER_PROJECT_GUIDE.md)** - Complete project overview
- **[Technical Architecture](./TECHNICAL_ARCHITECTURE.md)** - Implementation details
- **[Performance Optimization](./PERFORMANCE_OPTIMIZATION.md)** - Optimization guide
- **[Content Strategy](./CONTENT_STRATEGY.md)** - Personalization guide

---

**Deployment made simple: From code to love, delivered worldwide** 🚀💕

*Every deployment is a love letter sent to the world*