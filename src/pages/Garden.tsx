import { motion } from 'motion/react';
import { Heart, Sparkles } from 'lucide-react';

const Garden = () => {
  const bunnies = [
    { id: 1, emoji: '🐰', name: 'Fluffy', mood: 'happy', x: 20, y: 30 },
    { id: 2, emoji: '🐇', name: 'Hopscotch', mood: 'playful', x: 60, y: 50 },
    { id: 3, emoji: '🐰', name: 'Cuddles', mood: 'sleepy', x: 40, y: 70 },
    { id: 4, emoji: '🐇', name: 'Princess', mood: 'royal', x: 80, y: 25 },
  ];

  const cats = [
    { id: 1, emoji: '🐱', name: 'Whiskers', mood: 'curious', x: 15, y: 60 },
    { id: 2, emoji: '😺', name: 'Mittens', mood: 'happy', x: 75, y: 80 },
    { id: 3, emoji: '🐈', name: 'Shadow', mood: 'mysterious', x: 35, y: 20 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 p-4 pb-24 relative overflow-hidden">
      {/* Magical Garden Background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-green-100/30 via-emerald-100/20 to-teal-100/30" />
        
        {/* Floating flowers */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-2xl opacity-20"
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
            {['🌸', '🌺', '🌻', '🌷', '🌹', '🌼', '💐', '🌿'][i]}
          </motion.div>
        ))}
      </div>

      {/* Header */}
      <div className="relative z-10 text-center mb-8">
        <motion.h1 
          className="font-playfair text-5xl md:text-6xl bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          Bunny Garden 🐰
        </motion.h1>
        <motion.p 
          className="text-green-700/70 text-lg max-w-md mx-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          A magical place where our future pets play together, just like we dreamed ✨
        </motion.p>
      </div>

      {/* Garden Scene */}
      <div className="relative z-10 max-w-4xl mx-auto">
        <div className="relative bg-gradient-to-br from-green-200/40 to-emerald-200/40 rounded-3xl p-8 min-h-[500px] border border-green-200/50 backdrop-blur-sm">
          
          {/* Bunnies */}
          {bunnies.map((bunny) => (
            <motion.div
              key={bunny.id}
              className="absolute cursor-pointer"
              style={{ left: `${bunny.x}%`, top: `${bunny.y}%` }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: bunny.id * 0.2, type: "spring", stiffness: 200 }}
              whileHover={{ scale: 1.2, y: -5 }}
              whileTap={{ scale: 0.9 }}
            >
              <div className="text-center">
                <div className="text-4xl mb-2 animate-bounce" style={{ animationDelay: `${bunny.id * 0.5}s` }}>
                  {bunny.emoji}
                </div>
                <div className="bg-white/80 backdrop-blur-sm rounded-lg px-2 py-1 text-xs font-medium text-green-700 shadow-sm">
                  {bunny.name}
                </div>
              </div>
            </motion.div>
          ))}

          {/* Cats */}
          {cats.map((cat) => (
            <motion.div
              key={cat.id}
              className="absolute cursor-pointer"
              style={{ left: `${cat.x}%`, top: `${cat.y}%` }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: (cat.id + 4) * 0.2, type: "spring", stiffness: 200 }}
              whileHover={{ scale: 1.2, y: -5 }}
              whileTap={{ scale: 0.9 }}
            >
              <div className="text-center">
                <div className="text-4xl mb-2" style={{ 
                  animation: `sway 3s ease-in-out infinite`,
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

          {/* Garden Elements */}
          <div className="absolute bottom-4 left-4 text-3xl opacity-60">🌳</div>
          <div className="absolute bottom-4 right-4 text-3xl opacity-60">🌳</div>
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 text-2xl opacity-40">☀️</div>
          
          {/* Scattered flowers */}
          <div className="absolute bottom-8 left-1/4 text-xl opacity-50">🌸</div>
          <div className="absolute bottom-12 right-1/3 text-xl opacity-50">🌺</div>
          <div className="absolute top-1/3 left-8 text-xl opacity-50">🌻</div>
          <div className="absolute top-1/2 right-8 text-xl opacity-50">🌷</div>
        </div>
      </div>

      {/* Love Message */}
      <motion.div 
        className="relative z-10 text-center mt-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.8 }}
      >
        <div className="bg-gradient-to-r from-pink-100 to-rose-100 rounded-2xl p-6 max-w-md mx-auto shadow-lg border border-pink-200/50">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Heart className="text-pink-500" size={20} />
            <Sparkles className="text-purple-500" size={20} />
            <Heart className="text-pink-500" size={20} />
          </div>
          <p className="text-lg font-semibold text-pink-800 mb-2">
            Our Future Home
          </p>
          <p className="text-sm text-pink-700">
            One day, we'll have our own little garden with bunnies hopping around and cats purring in the sunshine. 
            Until then, they live here in our digital dreams, princess. 💕
          </p>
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

export default Garden;