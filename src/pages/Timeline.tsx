import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Card, CardContent } from '@/components/ui/card';
import { ImageWithFallback } from '@/components/ImageWithFallback';
import FloatingElements from '@/components/FloatingElements';

interface TimelineMemory {
  id: string;
  title: string;
  date: string;
  description: string;
  image: string;
  isSpecial?: boolean;
  emotion: string;
}

// Personalized memories for Kat - based on LDR relationship and her preferences
const memories: TimelineMemory[] = [
  {
    id: '1',
    title: 'When We First Met Online',
    date: 'October 16, 2023',
    description: 'The day that changed everything. Your first message made my heart skip, and I knew you were special, princess.',
    image: 'https://images.unsplash.com/photo-1516387938699-a93567ec168e?w=400&h=300&fit=crop',
    isSpecial: true,
    emotion: '💕'
  },
  {
    id: '2',
    title: 'First Video Call',
    date: 'October 25, 2023',
    description: 'Seeing your beautiful face for the first time. You were so shy and cute, my heart melted instantly, sweetheart.',
    image: 'https://images.unsplash.com/photo-1588196749597-9ff075ee6b5b?w=400&h=300&fit=crop',
    emotion: '📱'
  },
  {
    id: '3',
    title: 'First "I Love You"',
    date: 'December 8, 2023',
    description: 'The moment you whispered those three words through the screen. Distance meant nothing when love felt this real.',
    image: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=400&h=300&fit=crop',
    isSpecial: true,
    emotion: '❤️'
  },
  {
    id: '4',
    title: 'First Visit to Indonesia',
    date: 'February 14, 2024',
    description: 'Finally holding you in my arms. Your perfume, your soft skin, your nervous giggles - everything was perfect, angel.',
    image: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400&h=300&fit=crop',
    isSpecial: true,
    emotion: '✈️'
  },
  {
    id: '5',
    title: 'Phuket Adventures',
    date: 'March 20, 2024',
    description: 'Beach walks, sunset kisses, and you in that pink dress. You said you felt like a princess, and you looked like one too.',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=300&fit=crop',
    isSpecial: true,
    emotion: '🏖️'
  },
  {
    id: '6',
    title: 'Minecraft World Building',
    date: 'April 15, 2024',
    description: 'Building our dream house together in pixels. You made it so cozy and pink, just like you make everything better, bunny.',
    image: 'https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?w=400&h=300&fit=crop',
    emotion: '🏠'
  },
  {
    id: '7',
    title: 'Late Night Voice Messages',
    date: 'May 10, 2024',
    description: 'Your sleepy voice saying goodnight across timezones. Those voice notes became my favorite lullabies, kitten.',
    image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=300&fit=crop',
    emotion: '🌙'
  },
  {
    id: '8',
    title: 'Your Graduation Day',
    date: 'June 22, 2024',
    description: 'So proud of my smart, beautiful girl. Even through the screen, your smile lit up my whole world, sunshine.',
    image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=400&h=300&fit=crop',
    isSpecial: true,
    emotion: '🎓'
  },
  {
    id: '9',
    title: 'Planning Our Future',
    date: 'July 30, 2024',
    description: 'Talking about our cats and dogs, our cozy home, growing old together. Every dream includes you, pretty baby.',
    image: 'https://images.unsplash.com/photo-1450778869180-41d0601e046e?w=400&h=300&fit=crop',
    isSpecial: true,
    emotion: '🏡'
  },
  {
    id: '10',
    title: 'Today - Your Birthday',
    date: 'August 12, 2025',
    description: 'The day I get to celebrate the most amazing girl in the world. This whole site is my love letter to you, my princess. Happy Birthday! 🎂',
    image: 'https://images.unsplash.com/photo-1464207687429-7505649dae38?w=400&h=300&fit=crop',
    isSpecial: true,
    emotion: '🎂'
  }
];

interface MemoryCardProps {
  memory: TimelineMemory;
  index: number;
  isLeft: boolean;
}

function MemoryCard({ memory, index, isLeft }: MemoryCardProps) {
  const rotationClass = isLeft ? 'rotate-1' : '-rotate-1';
  const hoverRotation = isLeft ? '-rotate-1' : 'rotate-1';

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ 
        delay: index * 0.2,
        duration: 0.6,
        type: "spring",
        stiffness: 100
      }}
      className={`relative ${isLeft ? 'mr-8 md:mr-16 lg:mr-24' : 'ml-8 md:ml-16 lg:ml-24'} mb-16`}
    >
      {/* Connection line to vine */}
      <div
        className={`absolute top-1/2 w-8 md:w-16 lg:w-24 h-0.5 bg-gradient-to-r from-muted to-primary ${
          isLeft ? '-right-8 md:-right-16 lg:-right-24' : '-left-8 md:-left-16 lg:-left-24'
        }`}
      />
      
      {/* Memory Card */}
      <motion.div
        className={`bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-primary/20 max-w-sm ${rotationClass} transition-all duration-300 hover:shadow-lg hover:${hoverRotation} hover:scale-105 cursor-pointer`}
        whileHover={{ 
          rotate: isLeft ? -1 : 1,
          scale: 1.05,
          y: -5
        }}
        whileTap={{ scale: 0.98 }}
        style={{
          background: memory.isSpecial 
            ? 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, hsl(345, 65%, 86%, 0.3) 100%)'
            : 'rgba(255,255,255,0.8)'
        }}
      >
        {/* Special badge - NO SPARKLES */}
        {memory.isSpecial && (
          <motion.div
            className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-pink-400 to-rose-400 rounded-full flex items-center justify-center text-white text-lg"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: index * 0.2 + 0.5 }}
          >
            {memory.emotion}
          </motion.div>
        )}

        {/* Image */}
        <div className="relative mb-4 rounded-xl overflow-hidden">
          <ImageWithFallback
            src={memory.image}
            alt={memory.title}
            className="w-full h-48 object-cover transition-transform duration-300 hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
          
          {/* Emotion overlay */}
          <div className="absolute top-3 left-3 text-2xl bg-white/80 backdrop-blur-sm rounded-full w-10 h-10 flex items-center justify-center">
            {memory.emotion}
          </div>
        </div>

        {/* Content */}
        <div>
          <motion.h3
            className="font-playfair text-lg font-medium text-primary mb-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: index * 0.2 + 0.3 }}
          >
            {memory.title}
          </motion.h3>
          
          <motion.p
            className="font-caveat text-xl text-secondary mb-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: index * 0.2 + 0.4 }}
          >
            {memory.date}
          </motion.p>
          
          <motion.p
            className="font-inter text-sm text-gray-700 leading-relaxed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: index * 0.2 + 0.5 }}
          >
            {memory.description}
          </motion.p>
        </div>

        {/* Corner decoration */}
        <div className="absolute bottom-4 right-4 text-primary opacity-30 text-sm">
          💕
        </div>
      </motion.div>
    </motion.div>
  );
}

const Timeline = () => {
  return (
    <div className="min-h-screen pt-8 pb-24 px-4 bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100">
      
      {/* ELEGANT HEADER WITH TEXT REVEAL */}
      <motion.div
        className="text-center mb-12 relative"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        {/* Floating hearts behind text */}
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute text-pink-300 text-lg opacity-20"
              style={{
                left: `${20 + i * 12}%`,
                top: `${30 + (i % 2) * 40}%`,
              }}
              animate={{
                y: [-10, 10, -10],
                x: [-5, 5, -5],
                rotate: [0, 10, -10, 0]
              }}
              transition={{
                duration: 4 + i,
                repeat: Infinity,
                delay: i * 0.5,
                ease: "easeInOut"
              }}
            >
              💕
            </motion.div>
          ))}
        </div>
        
        <motion.h1 
          className="font-playfair text-4xl md:text-5xl text-pink-800 mb-4 relative z-10"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 1, type: "spring" }}
        >
          Our Love Story
        </motion.h1>
        <motion.p 
          className="font-caveat text-xl text-pink-700 max-w-md mx-auto relative z-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
        >
          Every moment captured, every memory treasured
        </motion.p>
      </motion.div>

      {/* PROPER TIMELINE - VERTICAL WITH LINE */}
      <div className="max-w-4xl mx-auto relative">
        
        {/* TIMELINE LINE */}
        <div className="absolute left-1/2 transform -translate-x-1/2 w-1 bg-gradient-to-b from-pink-300 via-rose-300 to-pink-300 h-full opacity-30"></div>
        
        {/* TIMELINE ITEMS */}
        <div className="space-y-12">
          {memories.map((memory, index) => (
            <motion.div
              key={memory.id}
              initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ 
                delay: index * 0.2,
                duration: 0.6,
                type: "spring",
                stiffness: 100
              }}
              className={`relative flex items-center ${
                index % 2 === 0 ? 'flex-row' : 'flex-row-reverse'
              }`}
            >
              
              {/* TIMELINE DOT */}
              <div className="absolute left-1/2 transform -translate-x-1/2 w-4 h-4 bg-pink-400 rounded-full border-4 border-white shadow-lg z-10">
                {memory.isSpecial && (
                  <div className="absolute -inset-2 bg-pink-300 rounded-full animate-ping opacity-30"></div>
                )}
              </div>
              
              {/* MEMORY CARD */}
              <div className={`w-5/12 ${index % 2 === 0 ? 'pr-8' : 'pl-8'}`}>
                <div className={`bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-pink-200/50 hover:shadow-xl transition-all duration-300 hover:scale-105 ${
                  memory.isSpecial ? 'ring-2 ring-pink-300/50' : ''
                }`}>
                  
                  {/* Special badge - NO SPARKLES */}
                  {memory.isSpecial && (
                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-pink-400 to-rose-400 rounded-full flex items-center justify-center text-white text-lg">
                      {memory.emotion}
                    </div>
                  )}

                  {/* Image */}
                  <div className="relative mb-4 rounded-xl overflow-hidden">
                    <img
                      src={memory.image}
                      alt={memory.title}
                      className="w-full h-48 object-cover transition-transform duration-300 hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                    
                    {/* Emotion overlay */}
                    <div className="absolute top-3 left-3 text-2xl bg-white/80 backdrop-blur-sm rounded-full w-10 h-10 flex items-center justify-center">
                      {memory.emotion}
                    </div>
                  </div>

                  {/* Content */}
                  <div>
                    <h3 className="font-playfair text-lg font-medium text-pink-800 mb-2">
                      {memory.title}
                    </h3>
                    
                    <p className="font-caveat text-lg text-pink-600 mb-3">
                      {memory.date}
                    </p>
                    
                    <p className="text-sm text-pink-700 leading-relaxed">
                      {memory.description}
                    </p>
                  </div>

                  {/* Corner decoration */}
                  <div className="absolute bottom-4 right-4 text-pink-400 opacity-30 text-sm">
                    💕
                  </div>
                </div>
              </div>
              
            </motion.div>
          ))}
        </div>

        {/* ELEGANT ENDING */}
        <motion.div
          className="text-center mt-12 relative"
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: memories.length * 0.2 + 1 }}
        >
          {/* Final timeline dot */}
          <div className="absolute left-1/2 transform -translate-x-1/2 w-6 h-6 bg-pink-500 rounded-full border-4 border-white shadow-lg mb-8">
            <div className="absolute -inset-3 bg-pink-400 rounded-full animate-pulse opacity-40"></div>
          </div>
          
          <div className="bg-gradient-to-r from-pink-100 to-rose-100 rounded-3xl p-8 max-w-md mx-auto shadow-lg border border-pink-200/50 mt-12">
            <motion.div 
              className="font-caveat text-2xl text-pink-800 mb-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              To be continued... 💕
            </motion.div>
            <motion.div 
              className="text-4xl text-pink-600"
              animate={{ 
                scale: [1, 1.05, 1],
                opacity: [0.8, 1, 0.8]
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              ∞
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Timeline;