import { motion } from 'motion/react';
import { Flower2, Heart, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Seal } from '@/components/ui/seal';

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
    <div className="min-h-screen bg-background p-4 pb-8 relative overflow-hidden">
      {/* Header */}
      <div className="relative z-10 text-center mb-8">
        <motion.h1 
          className="font-display text-5xl md:text-6xl text-foreground mb-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          Our Love Garden
        </motion.h1>
        <motion.p 
          className="text-primary text-lg max-w-md mx-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          A beautiful garden where our love grows stronger every day, princess ✨
        </motion.p>
      </div>

      {/* Love Garden Scene */}
      <div className="relative z-10 max-w-4xl mx-auto">
        <div className="relative bg-primary/15 rounded-3xl p-8 min-h-[500px] border border-border backdrop-blur-sm">
          
          {/* Garden Background Elements */}
          <div className="absolute inset-0 rounded-3xl overflow-hidden">
            {/* Garden path */}
            <div className="absolute left-1/2 top-3/4 transform -translate-x-1/2 w-32 h-16 bg-accent/40 rounded-full"></div>
            
            {/* Flower beds */}
            <div className="absolute top-1/4 left-1/4 w-20 h-12 bg-accent/50 rounded-full"></div>
            <div className="absolute top-1/4 right-1/4 w-20 h-12 bg-accent/50 rounded-full"></div>
            
            {/* Garden bench */}
            <div className="absolute bottom-1/4 left-1/2 transform -translate-x-1/2 w-24 h-8 bg-accent/60 rounded border border-border"></div>
            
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
              <div className="text-xs text-primary font-medium bg-card/80 px-2 py-1 rounded-full">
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
        <div className="bg-accent rounded-2xl p-6 max-w-md mx-auto shadow-lg border border-border">
          <Seal icon={Flower2} size="sm" className="mb-3" />
          <p className="text-lg font-semibold text-foreground mb-2">
            Our Love Grows Here
          </p>
          <p className="text-sm text-primary">
            In this beautiful garden, every flower represents a memory we've shared, 
            every butterfly a moment of joy, and every ray of sunshine the warmth of our love.
          </p>
          <div className="mt-4 flex items-center justify-center gap-2 text-primary">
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