import React, { useState, useRef, useEffect } from 'react'

const ERROR_IMG_SRC =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODgiIGhlaWdodD0iODgiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBvcGFjaXR5PSIuMyIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIzLjciPjxyZWN0IHg9IjE2IiB5PSIxNiIgd2lkdGg9IjU2IiBoZWlnaHQ9IjU2IiByeD0iNiIvPjxwYXRoIGQ9Im0xNiA1OCAxNi0xOCAzMiAzMiIvPjxjaXJjbGUgY3g9IjUzIiBjeT0iMzUiIHI9IjciLz48L3N2Zz4KCg=='

interface ImageWithFallbackProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  enableIntersectionObserver?: boolean;
}

export function ImageWithFallback(props: ImageWithFallbackProps) {
  const [didError, setDidError] = useState(false)
  const [isInView, setIsInView] = useState(false)
  const [hasLoaded, setHasLoaded] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)

  const { 
    src, 
    alt, 
    style, 
    className, 
    enableIntersectionObserver = true,
    ...rest 
  } = props

  useEffect(() => {
    if (!enableIntersectionObserver || !imgRef.current) {
      setIsInView(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true)
          observer.disconnect()
        }
      },
      { 
        rootMargin: '50px' // Start loading 50px before image comes into view
      }
    )

    observer.observe(imgRef.current)

    return () => observer.disconnect()
  }, [enableIntersectionObserver])

  const handleError = () => {
    setDidError(true)
  }

  const handleLoad = () => {
    setHasLoaded(true)
  }

  if (didError) {
    return (
      <div
        ref={imgRef}
        className={`inline-block bg-gray-100 text-center align-middle ${className ?? ''}`}
        style={style}
      >
        <div className="flex items-center justify-center w-full h-full">
          <img src={ERROR_IMG_SRC} alt="Error loading image" {...rest} data-original-url={src} />
        </div>
      </div>
    )
  }

  return (
    <div className="relative">
      {/* Placeholder while loading */}
      {!hasLoaded && (
        <div 
          className={`absolute inset-0 bg-gray-100 animate-pulse ${className ?? ''}`}
          style={style}
        />
      )}
      
      <img 
        ref={imgRef}
        src={isInView ? src : undefined}
        alt={alt} 
        className={`${className ?? ''} ${hasLoaded ? 'opacity-100' : 'opacity-0'} transition-opacity duration-300`}
        style={style} 
        loading="lazy"
        decoding="async"
        {...rest} 
        onError={handleError}
        onLoad={handleLoad}
      />
    </div>
  )
}