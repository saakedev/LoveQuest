import { motion } from 'motion/react';
import { Heart, Sparkles } from 'lucide-react';
import { useState } from 'react';

const LoveGarden = () => {
  const [hearts, setHearts] = useState<Array<{id: string, x: number, y: number}>>([]);
  const [clickedUs, setClickedUs] = useState(false);

  // Us in our beautiful love garden
  const couple = { id: 'us', emoji: '💑', name: 'Us', mood: 'romantic', x: 50, y: 50 };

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
          Our Love Garden 🌹
        </motion.h1>
        <motion.p 
          className="text-pink-700 text-lg max-w-md mx-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          A beautiful garden where our love grows stronger every day, princess ✨
        </motion.p>
      </div>

      {/* Love Garden Scene */}
      <div className="relative z-10 max-w-4xl mx-auto">
        <div className="relative bg-gradient-to-br from-pink-200/30 to-rose-200/30 rounded-3xl p-8 min-h-[500px] border border-pink-200/50 backdrop-blur-sm">
          
          {/* Garden Background Elements */}
          <div className="absolute inset-0 rounded-3xl overflow-hidden">
            {/* Garden path */}
            <div className="absolute left-1/2 top-3/4 transform -translate-x-1/2 w-32 h-16 bg-pink-100/40 rounded-full"></div>
            
            {/* Flower beds */}
            <div className="absolute top-1/4 left-1/4 w-20 h-12 bg-rose-100/50 rounded-full"></div>
            <div className="absolute top-1/4 right-1/4 w-20 h-12 bg-rose-100/50 rounded-full"></div>
            
            {/* Garden bench */}
            <div className="absolute bottom-1/4 left-1/2 transform -translate-x-1/2 w-24 h-8 bg-pink-100/60 rounded border border-pink-200/40"></div>
            
            {/* Sun */}
            <div className="absolute top-4 right-8 text-3xl">☀️</div>
          </div>

          {/* Us in the garden */}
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
              <div className="text-4xl mb-2">{couple.emoji}</div>
              <div className="text-xs text-pink-700 font-medium bg-white/80 px-2 py-1 rounded-full">
                {couple.name}
              </div>
              {clickedUs && (
                <motion.div
                  className="absolute -top-8 left-1/2 transform -translate-x-1/2 text-lg"
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0 }}
                >
                  💭💕
                </motion.div>
              )}
            </div>
          </motion.div>

          {/* Floating hearts */}
          {hearts.map((heart) => (
            <motion.div
              key={heart.id}
              className="absolute text-2xl pointer-events-none"
              style={{ left: `${heart.x}%`, top: `${heart.y}%` }}
              initial={{ opacity: 0, scale: 0, y: 0 }}
              animate={{ 
                opacity: [0, 1, 1, 0], 
                scale: [0, 1.2, 1, 0.8], 
                y: [-20, -40, -60, -80] 
              }}
              transition={{ duration: 2, ease: "easeOut" }}
            >
              💕
            </motion.div>
          ))}

          {/* Garden decorations */}
          <div className="absolute top-1/4 left-1/4 text-2xl">🌹</div>
          <div className="absolute top-1/3 right-1/3 text-2xl">🌸</div>
          <div className="absolute bottom-1/3 left-1/3 text-2xl">🌺</div>
          <div className="absolute bottom-1/4 right-1/4 text-2xl">🌻</div>
          <div className="absolute top-1/2 left-1/6 text-xl">🦋</div>
          <div className="absolute top-2/3 right-1/6 text-xl">🐝</div>
        </div>
      </div>

      {/* Garden Message */}
      <div className="relative z-10 text-center mt-8">
        <div className="bg-gradient-to-r from-pink-100 to-rose-100 rounded-2xl p-6 max-w-md mx-auto shadow-lg border border-pink-200/50">
          <div className="text-2xl mb-3">🌹</div>
          <p className="text-lg font-semibold text-pink-800 mb-2">
            Our Love Grows Here
          </p>
          <p className="text-sm text-pink-700">
            In this beautiful garden, every flower represents a memory we've shared, 
            every butterfly a moment of joy, and every ray of sunshine the warmth of our love.
          </p>
          <div className="mt-4 flex items-center justify-center gap-2 text-pink-600">
            <Heart size={16} />
            <span className="text-sm font-medium">Click on us to see our love bloom</span>
            <Heart size={16} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoveGarden;