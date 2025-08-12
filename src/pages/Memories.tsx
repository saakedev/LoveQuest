import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { ImageWithFallback } from '@/components/ImageWithFallback';
import FloatingElements from '@/components/FloatingElements';
import { Heart, Calendar, Music } from 'lucide-react';

interface Memory {
  id: string;
  image: string;
  title: string;
  date: string;
  note: string;
  favorites: number;
  isFavorited: boolean;
  hasMusic?: boolean;
  category: 'date' | 'adventure' | 'everyday' | 'special';
}

// Personalized memories for Kat - LDR relationship focused
const memories: Memory[] = [
  {
    id: '1',
    image: 'https://images.unsplash.com/photo-1588196749597-9ff075ee6b5b?w=400&h=600&fit=crop',
    title: 'First Video Call',
    date: 'October 25, 2023',
    note: 'Your shy smile when you first turned on your camera, princess 📱',
    favorites: 25,
    isFavorited: true,
    category: 'special'
  },
  {
    id: '2',
    image: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400&h=400&fit=crop',
    title: 'Airport Arrival',
    date: 'February 14, 2024',
    note: 'The moment I finally held you in my arms, sweetheart ✈️',
    favorites: 30,
    isFavorited: true,
    hasMusic: true,
    category: 'special'
  },
  {
    id: '3',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=500&fit=crop',
    title: 'Phuket Beach Walks',
    date: 'March 20, 2024',
    note: 'You in that pink dress, looking like the princess you are 🏖️',
    favorites: 28,
    isFavorited: true,
    category: 'date'
  },
  {
    id: '4',
    image: 'https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?w=400&h=550&fit=crop',
    title: 'Building Our Minecraft Home',
    date: 'April 15, 2024',
    note: 'Making it cozy and pink, just like you make everything better, bunny 🏠',
    favorites: 22,
    isFavorited: true,
    category: 'everyday'
  },
  {
    id: '5',
    image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=450&fit=crop',
    title: 'Late Night Voice Messages',
    date: 'May 10, 2024',
    note: 'Your sleepy voice saying goodnight across timezones, kitten 🌙',
    favorites: 35,
    isFavorited: true,
    hasMusic: true,
    category: 'everyday'
  },
  {
    id: '6',
    image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=400&h=350&fit=crop',
    title: 'Your Graduation Day',
    date: 'June 22, 2024',
    note: 'So proud of my smart, beautiful girl, sunshine 🎓',
    favorites: 40,
    isFavorited: true,
    category: 'special'
  },
  {
    id: '7',
    image: 'https://images.unsplash.com/photo-1516387938699-a93567ec168e?w=400&h=600&fit=crop',
    title: 'Morning Good Morning Texts',
    date: 'July 5, 2024',
    note: 'Your sweet messages that make every morning perfect, angel 💕',
    favorites: 18,
    isFavorited: true,
    category: 'everyday'
  },
  {
    id: '8',
    image: 'https://images.unsplash.com/photo-1450778869180-41d0601e046e?w=400&h=400&fit=crop',
    title: 'Planning Our Future',
    date: 'July 30, 2024',
    note: 'Talking about our cats, dogs, and cozy home together, pretty baby 🏡',
    favorites: 32,
    isFavorited: true,
    category: 'special'
  },
  {
    id: '9',
    image: 'https://images.unsplash.com/photo-1464207687429-7505649dae38?w=400&h=400&fit=crop',
    title: 'Your Birthday Surprise',
    date: 'August 12, 2025',
    note: 'The day I surprised you with this whole digital love letter. Happy Birthday, my princess! 🎂',
    favorites: 50,
    isFavorited: true,
    hasMusic: true,
    category: 'special'
  }
];

const categoryColors = {
  date: 'from-primary to-secondary',
  adventure: 'from-muted to-secondary',
  everyday: 'from-secondary to-accent',
  special: 'from-primary to-accent'
};

interface MemoryCardProps {
  memory: Memory;
  index: number;
  onToggleFavorite: (id: string) => void;
}

function MemoryCard({ memory, index, onToggleFavorite }: MemoryCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ 
        delay: index * 0.1,
        duration: 0.5,
        type: "spring",
        stiffness: 100
      }}
      className="break-inside-avoid mb-6"
    >
      <motion.div
        className="relative bg-white rounded-2xl overflow-hidden shadow-lg border border-primary/20 cursor-pointer group"
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        whileHover={{ 
          scale: 1.02, 
          y: -5,
          rotate: Math.random() > 0.5 ? 0.5 : -0.5
        }}
        transition={{ type: "spring", stiffness: 300 }}
      >
        {/* Image */}
        <div className="relative overflow-hidden">
          <ImageWithFallback
            src={memory.image}
            alt={memory.title}
            className="w-full object-cover transition-transform duration-300 group-hover:scale-110"
          />
          
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Category badge */}
          <motion.div
            className={`absolute top-3 left-3 px-2 py-1 rounded-full bg-gradient-to-r ${categoryColors[memory.category]} text-white text-xs font-caveat opacity-0 group-hover:opacity-100`}
            initial={{ x: -20, opacity: 0 }}
            animate={isHovered ? { x: 0, opacity: 1 } : { x: -20, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {memory.category}
          </motion.div>

          {/* Music indicator */}
          {memory.hasMusic && (
            <motion.div
              className="absolute top-3 right-3 w-8 h-8 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100"
              initial={{ scale: 0, rotate: -180 }}
              animate={isHovered ? { scale: 1, rotate: 0, opacity: 1 } : { scale: 0, rotate: -180, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Music size={14} className="text-primary" />
            </motion.div>
          )}

          {/* Hover overlay with note */}
          <motion.div
            className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-white opacity-0 group-hover:opacity-100"
            initial={{ y: 20 }}
            animate={isHovered ? { y: 0, opacity: 1 } : { y: 20, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <p className="font-caveat text-lg mb-1">
              {memory.note}
            </p>
            <div className="flex items-center space-x-2 text-xs">
              <Calendar size={12} />
              <span>{memory.date}</span>
            </div>
          </motion.div>
        </div>

        {/* Card content */}
        <div className="p-4">
          <h3 className="font-playfair text-lg font-medium text-primary mb-2">
            {memory.title}
          </h3>
          
          <div className="flex items-center justify-between">
            {/* Favorites */}
            <motion.button
              className="flex items-center space-x-2 group/heart"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(memory.id);
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <motion.div
                animate={memory.isFavorited ? { scale: [1, 1.2, 1] } : {}}
                transition={{ duration: 0.3 }}
              >
                <Heart 
                  size={16} 
                  className={`transition-colors duration-200 ${
                    memory.isFavorited 
                      ? 'text-primary fill-primary' 
                      : 'text-gray-400 group-hover/heart:text-primary'
                  }`}
                />
              </motion.div>
              <span className="text-sm text-gray-600 font-caveat">
                {memory.favorites}
              </span>
            </motion.button>

            {/* Date */}
            <span className="text-xs text-gray-500 font-inter">
              {memory.date}
            </span>
          </div>
        </div>

        {/* Sparkle on favorite */}
        {memory.isFavorited && (
          <motion.div
            className="absolute -top-1 -right-1 text-primary text-sm"
            animate={{ 
              scale: [1, 1.2, 1],
              rotate: [0, 180, 360]
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            ✨
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}

const Memories = () => {
  const [memoryList, setMemoryList] = useState(memories);
  const [filter, setFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Cache busting and error handling
  useEffect(() => {
    const initializeMemories = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Simulate loading and ensure fresh data
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Force cache refresh
        if ('caches' in window) {
          const cacheNames = await caches.keys();
          await Promise.all(cacheNames.map(name => caches.delete(name)));
        }
        
        setMemoryList(memories);
        setIsLoading(false);
      } catch (err) {
        setError('Failed to load memories. Please refresh the page.');
        setIsLoading(false);
      }
    };

    initializeMemories();
  }, []);

  const handleToggleFavorite = (id: string) => {
    setMemoryList(prev => prev.map(memory => 
      memory.id === id 
        ? { 
            ...memory, 
            isFavorited: !memory.isFavorited,
            favorites: memory.isFavorited ? memory.favorites - 1 : memory.favorites + 1
          }
        : memory
    ));
  };

  const filteredMemories = filter === 'all' 
    ? memoryList 
    : memoryList.filter(memory => memory.category === filter);

  const favoriteCount = memoryList.filter(m => m.isFavorited).length;

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen pt-8 pb-24 px-4 relative overflow-hidden bg-gradient-warm-blush flex items-center justify-center">
        <motion.div
          className="text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            className="text-6xl mb-4"
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          >
            💕
          </motion.div>
          <p className="font-caveat text-xl text-pink-700">Loading our beautiful memories...</p>
        </motion.div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen pt-8 pb-24 px-4 relative overflow-hidden bg-gradient-warm-blush flex items-center justify-center">
        <motion.div
          className="text-center max-w-md mx-auto"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="text-6xl mb-4">🐰</div>
          <h2 className="font-playfair text-2xl text-pink-800 mb-4">No memories yet — let's make some!</h2>
          <p className="font-caveat text-lg text-pink-700 mb-6">
            Our memory collection is waiting to be filled with beautiful moments together.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-6 py-3 rounded-xl font-medium hover:from-pink-600 hover:to-rose-600 transition-all"
          >
            Try Again
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-8 pb-24 px-4 relative overflow-hidden">
      <FloatingElements />
      
      {/* Floating decorations */}
      <motion.div
        className="absolute top-20 right-12 text-2xl opacity-40 animate-float"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.4 }}
        transition={{ delay: 1 }}
      >
        📸
      </motion.div>

      <motion.div
        className="absolute top-40 left-8 text-xl opacity-30 animate-float"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.3 }}
        transition={{ delay: 1.5 }}
        style={{ animationDelay: '2s' }}
      >
        💝
      </motion.div>

      {/* Header */}
      <motion.div
        className="text-center mb-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1 className="font-playfair text-5xl md:text-6xl text-primary mb-4">
          Our Love Story
        </h1>
        <p className="font-caveat text-2xl text-secondary max-w-md mx-auto mb-6">
          Every snapshot of our love story 📷✨
        </p>

        {/* Stats */}
        <motion.div
          className="flex justify-center space-x-6 mb-6"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.5, type: "spring" }}
        >
          <div className="text-center">
            <div className="font-playfair text-2xl text-primary">{memoryList.length}</div>
            <div className="font-caveat text-sm text-secondary">Memories</div>
          </div>
          <div className="text-center">
            <div className="font-playfair text-2xl text-secondary">{favoriteCount}</div>
            <div className="font-caveat text-sm text-secondary">Favorites</div>
          </div>
        </motion.div>

        {/* Filter buttons */}
        <motion.div
          className="flex flex-wrap justify-center gap-2 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          {['all', 'date', 'adventure', 'everyday', 'special'].map((category) => (
            <motion.button
              key={category}
              onClick={() => setFilter(category)}
              className={`px-4 py-2 rounded-full font-caveat text-sm transition-all duration-200 ${
                filter === category
                  ? 'bg-gradient-romance text-white shadow-lg'
                  : 'bg-white/60 text-gray-600 hover:bg-white/80 border border-primary/20'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </motion.button>
          ))}
        </motion.div>
      </motion.div>

      {/* Masonry Gallery */}
      <div className="max-w-6xl mx-auto">
        <div className="columns-1 md:columns-2 lg:columns-3 xl:columns-4 gap-6">
          {filteredMemories.map((memory, index) => (
            <MemoryCard
              key={memory.id}
              memory={memory}
              index={index}
              onToggleFavorite={handleToggleFavorite}
            />
          ))}
        </div>
      </div>

      {/* Empty state */}
      {filteredMemories.length === 0 && (
        <motion.div
          className="text-center mt-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <div className="text-6xl mb-4 opacity-50">📷</div>
          <p className="font-caveat text-2xl text-secondary">
            No memories in this category yet...
          </p>
        </motion.div>
      )}

      {/* Call to action */}
      <motion.div
        className="text-center mt-12"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
      >
        <div className="bg-gradient-enchanted rounded-2xl p-6 max-w-md mx-auto shadow-lg border border-muted/30">
          <p className="font-caveat text-xl text-primary mb-2">
            Keep capturing moments...
          </p>
          <p className="font-inter text-sm text-gray-700">
            Every photo tells our story. Every memory is a treasure worth keeping. 💕
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Memories;