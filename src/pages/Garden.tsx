import { motion } from 'motion/react';
import { Heart, Sparkles } from 'lucide-react';
import { useState } from 'react';

const DreamHome = () => {
  const [clickedPets, setClickedPets] = useState<Set<string>>(new Set());
  const [hearts, setHearts] = useState<Array<{id: string, x: number, y: number}>>([]);
  const [clickedUs, setClickedUs] = useState(false);

  // Our future pets in our cozy bedroom
  const cats = [
    { id: 1, emoji: '🐱', name: 'Luna', mood: 'sleepy', x: 25, y: 45, sound: 'purr' },
    { id: 2, emoji: '😺', name: 'Mochi', mood: 'cozy', x: 70, y: 35, sound: 'purr' },
  ];

  const dog = { id: 1, emoji: '🐕', name: 'Buddy', mood: 'peaceful', x: 50, y: 70, sound: 'woof' };

  // Us sleeping peacefully
  const couple = { id: 'us', emoji: '💑', name: 'Us', mood: 'sleeping', x: 50, y: 50 };

  const handlePetClick = (petId: string, x: number, y: number, sound?: string) => {
    // Add to clicked pets
    setClickedPets(prev => new Set([...prev, petId]));
    
    // Show sound effect
    if (sound) {
      const soundText = sound === 'purr' ? '😸 purr...' : '🐕 woof!';
      // You could add sound effect display here
    }
    
    // Create floating hearts
    const newHearts = Array.from({length: 3}, (_, i) => ({
      id: `heart-${petId}-${Date.now()}-${i}`,
      x: x + (Math.random() - 0.5) * 15,
      y: y + (Math.random() - 0.5) * 15
    }));
    
    setHearts(prev => [...prev, ...newHearts]);
    
    // Remove hearts after animation
    setTimeout(() => {
      setHearts(prev => prev.filter(heart => 
        !newHearts.some(newHeart => newHeart.id === heart.id)
      ));
    }, 2000);
  };

  const handleCoupleClick = () => {
    setClickedUs(true);
    
    // Create heart thought bubble
    const thoughtBubble = {
      id: `thought-${Date.now()}`,
      x: 50,
      y: 35
    };
    
    setHearts(prev => [...prev, thoughtBubble]);
    
    setTimeout(() => {
      setClickedUs(false);
      setHearts(prev => prev.filter(heart => heart.id !== thoughtBubble.id));
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100 p-4 pb-24 relative overflow-hidden">
      {/* ELEGANT ROMANTIC BACKGROUND - MATCHES SITE PALETTE */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-pink-100/20 via-rose-100/15 to-pink-100/20" />
        
        {/* Floating flowers */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-2xl opacity-15"
            style={{
              left: `${10 + i * 12}%`,
              top: `${20 + (i % 3) * 25}%`,
            }}
            animate={{
              y: [-10, 10, -10],
              rotate: [-5, 5, -5],
              scale: [0.8, 1.2, 0.8]
            }}
            transition={{
              duration: 4 + i,
              repeat: Infinity,
              delay: i * 0.5,
              ease: "easeInOut"
            }}
          >
            {['🌸', '🌺', '🌻', '🌷', '🌹', '🌼', '💐', '🦋'][i]}
          </motion.div>
        ))}
      </div>

      {/* Header */}
      <div className="relative z-10 text-center mb-8">
        <motion.h1 
          className="font-playfair text-5xl md:text-6xl text-pink-800 mb-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          Our Dream Home 🏠
        </motion.h1>
        <motion.p 
          className="text-pink-700 text-lg max-w-md mx-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          A cozy bedroom where we sleep peacefully with our future pets, princess ✨
        </motion.p>
      </div>

      {/* Dream Bedroom Scene */}
      <div className="relative z-10 max-w-4xl mx-auto">
        <div className="relative bg-gradient-to-br from-pink-200/30 to-rose-200/30 rounded-3xl p-8 min-h-[500px] border border-pink-200/50 backdrop-blur-sm">
          
          {/* Bedroom Background Elements */}
          <div className="absolute inset-0 rounded-3xl overflow-hidden">
            {/* Bed outline */}
            <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-32 bg-pink-100/40 rounded-2xl border-2 border-pink-200/30"></div>
            
            {/* Pillows */}
            <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 -translate-y-8 w-40 h-8 bg-pink-50/60 rounded-full"></div>
            
            {/* Window */}
            <div className="absolute top-4 right-8 w-16 h-20 bg-blue-100/30 rounded-lg border border-blue-200/40">
              <div className="absolute top-2 left-2 text-lg">🌙</div>
            </div>
            
            {/* Nightstand */}
            <div className="absolute top-1/2 right-12 w-8 h-12 bg-pink-100/50 rounded border border-pink-200/40"></div>
          </div>

          {/* Us sleeping in bed */}
          <motion.div
            className="absolute cursor-pointer"
            style={{ left: `${couple.x}%`, top: `${couple.y}%` }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleCoupleClick}
          >
            <div className="text-center">
              <div className="text-5xl mb-2">
                {couple.emoji}
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-lg px-3 py-1 text-xs font-medium text-pink-700 shadow-sm">
                {clickedUs ? "Sleeping peacefully 💤" : "Us"}
              </div>
            </div>
          </motion.div>

          {/* Cats */}
          {cats.map((cat) => (
            <motion.div
              key={cat.id}
              className="absolute cursor-pointer"
              style={{ left: `${cat.x}%`, top: `${cat.y}%` }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: cat.id * 0.3, type: "spring", stiffness: 200 }}
              whileHover={{ scale: 1.2, y: -3 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => handlePetClick(`cat-${cat.id}`, cat.x, cat.y, cat.sound)}
            >
              <div className="text-center">
                <div className="text-3xl mb-2" style={{ 
                  animation: `breathe 4s ease-in-out infinite`,
                  animationDelay: `${cat.id * 0.7}s`
                }}>
                  {cat.emoji}
                </div>
                <div className="bg-white/80 backdrop-blur-sm rounded-lg px-2 py-1 text-xs font-medium text-purple-700 shadow-sm">
                  {cat.name}
                </div>
              </div>
            </motion.div>
          ))}

          {/* Dog */}
          <motion.div
            className="absolute cursor-pointer"
            style={{ left: `${dog.x}%`, top: `${dog.y}%` }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.8, type: "spring", stiffness: 200 }}
            whileHover={{ scale: 1.2, y: -3 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handlePetClick(`dog-${dog.id}`, dog.x, dog.y, dog.sound)}
          >
            <div className="text-center">
              <div className="text-3xl mb-2" style={{ 
                animation: `breathe 3s ease-in-out infinite`,
                animationDelay: `1s`
              }}>
                {dog.emoji}
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-lg px-2 py-1 text-xs font-medium text-amber-700 shadow-sm">
                {dog.name}
              </div>
            </div>
          </motion.div>
          
          {/* FLOATING HEARTS FROM CLICKS */}
          {hearts.map((heart) => (
            <motion.div
              key={heart.id}
              className="absolute text-pink-500 text-lg pointer-events-none z-20"
              style={{ left: `${heart.x}%`, top: `${heart.y}%` }}
              initial={{ scale: 0, opacity: 1, y: 0 }}
              animate={{ 
                scale: [0, 1.2, 0.8],
                opacity: [1, 1, 0],
                y: [-20, -40, -60]
              }}
              transition={{ 
                duration: 2,
                ease: "easeOut"
              }}
            >
              {heart.id.includes('thought') ? '💭💕' : '💕'}
            </motion.div>
          ))}
        </div>
      </div>

      {/* ELEGANT LOVE MESSAGE - REDESIGNED */}
      <motion.div 
        className="relative z-10 text-center mt-12"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 1 }}
      >
        <div className="max-w-2xl mx-auto">
          {/* Floating hearts decoration */}
          <div className="relative mb-6">
            <motion.div
              className="absolute -top-4 left-1/4 text-pink-400 text-lg opacity-60"
              animate={{
                y: [-5, 5, -5],
                rotate: [0, 10, -10, 0]
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              💕
            </motion.div>
            <motion.div
              className="absolute -top-2 right-1/3 text-rose-400 text-sm opacity-50"
              animate={{
                y: [3, -3, 3],
                rotate: [0, -8, 8, 0]
              }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 1
              }}
            >
              💖
            </motion.div>
          </div>

          {/* Main message card */}
          <div className="bg-white/95 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-pink-200/30 relative overflow-hidden">
            
            {/* Subtle background pattern */}
            <div className="absolute inset-0 opacity-5">
              <div className="absolute top-4 left-4 text-4xl">🐰</div>
              <div className="absolute top-8 right-6 text-3xl">🐱</div>
              <div className="absolute bottom-6 left-8 text-2xl">🌸</div>
              <div className="absolute bottom-4 right-4 text-3xl">💕</div>
            </div>
            
            <div className="relative z-10">
              {/* Elegant title */}
              <motion.h3 
                className="font-playfair text-2xl md:text-3xl text-pink-800 mb-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5, duration: 0.8 }}
              >
                Our Dream Home
              </motion.h3>
              
              {/* Beautiful divider */}
              <div className="flex items-center justify-center mb-6">
                <div className="h-px bg-gradient-to-r from-transparent via-pink-300 to-transparent w-24"></div>
                <motion.div
                  className="mx-4 text-pink-400"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  ✨
                </motion.div>
                <div className="h-px bg-gradient-to-r from-transparent via-pink-300 to-transparent w-24"></div>
              </div>
              
              {/* Romantic message */}
              <motion.p 
                className="font-caveat text-xl md:text-2xl text-pink-700 leading-relaxed mb-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.8, duration: 0.8 }}
              >
                Someday, we'll wake up in our cozy home, watching bunnies hop through our garden 
                while our cats nap in the morning sun.
              </motion.p>
              
              <motion.p 
                className="text-pink-600 text-lg italic"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2.1, duration: 0.8 }}
              >
                Every night, we'll fall asleep surrounded by love and warmth, my beautiful princess. 💕
              </motion.p>
              
              {/* Elegant signature */}
              <motion.div
                className="mt-6 pt-4 border-t border-pink-200/50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2.4, duration: 0.8 }}
              >
                <p className="text-pink-500 text-sm font-medium">
                  Forever yours, with all my love
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.div>

      <style jsx>{`
        @keyframes sway {
          0%, 100% { transform: rotate(-2deg); }
          50% { transform: rotate(2deg); }
        }
      `}</style>
    </div>
  );
};

export default DreamHome;