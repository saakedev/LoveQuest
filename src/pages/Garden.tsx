import { motion, AnimatePresence } from 'motion/react';
import { Heart, Sparkles, Star, Gift } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { katSession, KatSessionData } from '../utils/katSession';
import { useCurrencyStore } from '../store/currencyStore';

const Garden = () => {
  // Game State
  const [gameState, setGameState] = useState({
    level: 1,
    experience: 0,
    energy: 100,
    happiness: 75,
    coins: 0,
    streak: 0,
    lastPlayTime: Date.now()
  });

  // Interactive Elements
  const [pets, setPets] = useState([
    { id: 'cat1', emoji: '🐱', x: 25, y: 45, happiness: 50, energy: 80, mood: 'sleepy', lastFed: 0 },
    { id: 'cat2', emoji: '😺', x: 70, y: 35, happiness: 60, energy: 70, mood: 'playful', lastFed: 0 },
    { id: 'dog1', emoji: '🐕', x: 50, y: 70, happiness: 70, energy: 90, mood: 'excited', lastFed: 0 }
  ]);

  // Visual Effects
  const [effects, setEffects] = useState<Array<{
    id: string;
    type: 'heart' | 'coin' | 'sparkle' | 'food' | 'level_up';
    x: number;
    y: number;
    value?: number;
  }>>([]);

  // Game Features
  const [showFeedMenu, setShowFeedMenu] = useState(false);
  const [selectedPet, setSelectedPet] = useState<string | null>(null);
  const [achievements, setAchievements] = useState<string[]>([]);
  const [showAchievement, setShowAchievement] = useState<string | null>(null);

  // Bed state
  const [bedState, setBedState] = useState({
    cleanliness: 80,
    comfort: 90,
    temperature: 'perfect',
    occupants: [] as string[]
  });

  const { earnCoins } = useCurrencyStore();

  // Game Mechanics
  const addEffect = useCallback((type: 'heart' | 'coin' | 'sparkle' | 'food' | 'level_up', x: number, y: number, value?: number) => {
    const effect = {
      id: `${type}-${Date.now()}-${Math.random()}`,
      type,
      x: x + (Math.random() - 0.5) * 10,
      y: y + (Math.random() - 0.5) * 10,
      value
    };
    
    setEffects(prev => [...prev, effect]);
    
    setTimeout(() => {
      setEffects(prev => prev.filter(e => e.id !== effect.id));
    }, 2000);
  }, []);

  const handlePetClick = useCallback((petId: string) => {
    const pet = pets.find(p => p.id === petId);
    if (!pet) return;

    // Increase happiness and give rewards
    const happinessGain = Math.floor(Math.random() * 10) + 5;
    const coinReward = Math.floor(Math.random() * 3) + 1;
    const expGain = Math.floor(Math.random() * 5) + 2;

    setPets(prev => prev.map(p => 
      p.id === petId 
        ? { ...p, happiness: Math.min(100, p.happiness + happinessGain), mood: 'happy' }
        : p
    ));

    setGameState(prev => ({
      ...prev,
      experience: prev.experience + expGain,
      coins: prev.coins + coinReward,
      streak: prev.streak + 1
    }));

    // Visual effects
    addEffect('heart', pet.x, pet.y);
    addEffect('coin', pet.x + 10, pet.y - 10, coinReward);
    
    // Earn actual coins
    earnCoins(coinReward, 'Pet Interaction', `Played with cute pet and earned ${coinReward} Love Coins! 💕`);

    // Check for achievements
    checkAchievements();
  }, [pets, addEffect, earnCoins]);

  const feedPet = useCallback((petId: string, foodType: 'treat' | 'meal' | 'special') => {
    const costs = { treat: 2, meal: 5, special: 10 };
    const cost = costs[foodType];
    
    if (gameState.coins < cost) {
      addEffect('sparkle', 50, 20); // Not enough coins effect
      return;
    }

    const pet = pets.find(p => p.id === petId);
    if (!pet) return;

    const happinessGain = { treat: 15, meal: 25, special: 40 }[foodType];
    const energyGain = { treat: 10, meal: 20, special: 35 }[foodType];

    setPets(prev => prev.map(p => 
      p.id === petId 
        ? { 
            ...p, 
            happiness: Math.min(100, p.happiness + happinessGain),
            energy: Math.min(100, p.energy + energyGain),
            lastFed: Date.now(),
            mood: 'content'
          }
        : p
    ));

    setGameState(prev => ({
      ...prev,
      coins: prev.coins - cost,
      experience: prev.experience + happinessGain / 2
    }));

    addEffect('food', pet.x, pet.y);
    addEffect('heart', pet.x + 15, pet.y - 15);
    
    setShowFeedMenu(false);
    setSelectedPet(null);
  }, [gameState.coins, pets, addEffect]);

  const checkAchievements = useCallback(() => {
    const newAchievements = [];
    
    if (gameState.streak >= 10 && !achievements.includes('pet_lover')) {
      newAchievements.push('pet_lover');
    }
    
    if (pets.every(p => p.happiness > 80) && !achievements.includes('happiness_master')) {
      newAchievements.push('happiness_master');
    }
    
    if (gameState.experience >= 100 && !achievements.includes('experienced_caretaker')) {
      newAchievements.push('experienced_caretaker');
    }

    newAchievements.forEach(achievement => {
      setAchievements(prev => [...prev, achievement]);
      setShowAchievement(achievement);
      setTimeout(() => setShowAchievement(null), 3000);
    });
  }, [gameState, pets, achievements]);

  const handleBedClick = useCallback(() => {
    // Bed interaction - rest and restore energy
    if (gameState.energy < 100) {
      setGameState(prev => ({
        ...prev,
        energy: Math.min(100, prev.energy + 20),
        happiness: Math.min(100, prev.happiness + 10)
      }));
      
      addEffect('sparkle', 50, 50);
      addEffect('heart', 45, 45);
      
      // Chance for bonus coins
      if (Math.random() > 0.7) {
        const bonus = Math.floor(Math.random() * 5) + 3;
        earnCoins(bonus, 'Cozy Rest', `Rested in the cozy bed and found ${bonus} Love Coins! 💕`);
        addEffect('coin', 55, 55, bonus);
      }
    }
  }, [gameState.energy, addEffect, earnCoins]);

  // Auto-save progress
  useEffect(() => {
    const interval = setInterval(() => {
      katSession.updateGardenProgress({
        level: gameState.level,
        experience: gameState.experience,
        petHappiness: pets.reduce((acc, pet) => ({ ...acc, [pet.id]: pet.happiness }), {}),
        gardenEnergy: gameState.energy
      });
    }, 10000); // Save every 10 seconds

    return () => clearInterval(interval);
  }, [gameState, pets]);

  // Level up system
  useEffect(() => {
    const expNeeded = gameState.level * 100;
    if (gameState.experience >= expNeeded) {
      setGameState(prev => ({
        ...prev,
        level: prev.level + 1,
        experience: prev.experience - expNeeded
      }));
      
      addEffect('level_up', 50, 20);
      earnCoins(gameState.level * 10, 'Level Up!', `Reached level ${gameState.level + 1}! Bonus coins! 🎉`);
    }
  }, [gameState.experience, gameState.level, addEffect, earnCoins]);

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

      {/* Game Header */}
      <div className="relative z-10 text-center mb-6">
        <motion.h1 
          className="font-playfair text-4xl md:text-5xl text-pink-800 mb-2"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          Cozy Garden 🌸
        </motion.h1>
        <motion.p 
          className="text-pink-700 text-sm max-w-md mx-auto mb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          Take care of our future pets in this magical space, sweetheart ✨
        </motion.p>

        {/* Game Stats */}
        <motion.div 
          className="flex justify-center gap-4 mb-4"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
        >
          <div className="bg-white/80 backdrop-blur-sm rounded-xl px-3 py-2 border border-pink-200/50">
            <div className="text-xs text-pink-600">Level</div>
            <div className="text-lg font-bold text-pink-800">{gameState.level}</div>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-xl px-3 py-2 border border-pink-200/50">
            <div className="text-xs text-pink-600">Energy</div>
            <div className="text-lg font-bold text-pink-800">{gameState.energy}%</div>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-xl px-3 py-2 border border-pink-200/50">
            <div className="text-xs text-pink-600">Happiness</div>
            <div className="text-lg font-bold text-pink-800">{Math.round(pets.reduce((sum, pet) => sum + pet.happiness, 0) / pets.length)}%</div>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-xl px-3 py-2 border border-pink-200/50">
            <div className="text-xs text-pink-600">Streak</div>
            <div className="text-lg font-bold text-pink-800">{gameState.streak}</div>
          </div>
        </motion.div>

        {/* Experience Bar */}
        <div className="max-w-xs mx-auto bg-white/60 rounded-full h-2 overflow-hidden">
          <motion.div 
            className="h-full bg-gradient-to-r from-pink-400 to-rose-400"
            initial={{ width: 0 }}
            animate={{ width: `${(gameState.experience / (gameState.level * 100)) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <div className="text-xs text-pink-600 mt-1">
          {gameState.experience}/{gameState.level * 100} XP to next level
        </div>
      </div>

      {/* Interactive Garden Game */}
      <div className="relative z-10 max-w-4xl mx-auto">
        <div className="relative bg-gradient-to-br from-pink-200/30 to-rose-200/30 rounded-3xl p-6 min-h-[400px] border border-pink-200/50 backdrop-blur-sm">
          
          {/* Cozy Pink Bed - Small and Cute */}
          <motion.div
            className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 cursor-pointer"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleBedClick}
          >
            <div className="relative">
              {/* Bed base */}
              <div className="w-24 h-16 bg-gradient-to-br from-pink-200 to-pink-300 rounded-2xl border-2 border-pink-300/50 shadow-lg"></div>
              {/* Pillows */}
              <div className="absolute -top-2 left-2 w-6 h-4 bg-pink-100 rounded-full border border-pink-200"></div>
              <div className="absolute -top-2 right-2 w-6 h-4 bg-pink-100 rounded-full border border-pink-200"></div>
              {/* Blanket */}
              <div className="absolute top-2 left-1 right-1 bottom-1 bg-gradient-to-br from-pink-100 to-rose-100 rounded-xl opacity-80"></div>
              
              {/* Bed occupants */}
              {bedState.occupants.length > 0 && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 text-xs">
                  {bedState.occupants.map(occupant => (
                    <span key={occupant} className="text-lg">😴</span>
                  ))}
                </div>
              )}
            </div>
            
            <div className="text-center mt-2">
              <div className="bg-white/80 backdrop-blur-sm rounded-lg px-2 py-1 text-xs font-medium text-pink-700 shadow-sm">
                Cozy Bed {gameState.energy < 100 ? '(Click to rest!)' : ''}
              </div>
            </div>
          </motion.div>

          {/* Interactive Pets */}
          {pets.map((pet, index) => (
            <motion.div
              key={pet.id}
              className="absolute cursor-pointer group"
              style={{ left: `${pet.x}%`, top: `${pet.y}%` }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: index * 0.2, type: "spring", stiffness: 200 }}
              whileHover={{ scale: 1.3, y: -5 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => handlePetClick(pet.id)}
              onContextMenu={(e) => {
                e.preventDefault();
                setSelectedPet(pet.id);
                setShowFeedMenu(true);
              }}
            >
              <div className="text-center relative">
                {/* Pet with mood-based animation */}
                <motion.div 
                  className="text-4xl mb-2 relative"
                  animate={{
                    y: pet.mood === 'excited' ? [-2, 2, -2] : pet.mood === 'playful' ? [-1, 1, -1] : [0],
                    rotate: pet.mood === 'playful' ? [-5, 5, -5] : [0]
                  }}
                  transition={{
                    duration: pet.mood === 'excited' ? 1 : pet.mood === 'playful' ? 2 : 4,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                >
                  {pet.emoji}
                  
                  {/* Mood indicator */}
                  <div className="absolute -top-2 -right-2 text-xs">
                    {pet.mood === 'happy' && '😊'}
                    {pet.mood === 'excited' && '🤩'}
                    {pet.mood === 'sleepy' && '😴'}
                    {pet.mood === 'playful' && '😸'}
                    {pet.mood === 'content' && '😌'}
                  </div>
                </motion.div>

                {/* Pet stats */}
                <div className="bg-white/90 backdrop-blur-sm rounded-lg px-2 py-1 text-xs font-medium text-pink-700 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="flex gap-2 text-xs">
                    <span>💖 {pet.happiness}%</span>
                    <span>⚡ {pet.energy}%</span>
                  </div>
                </div>

                {/* Happiness indicator */}
                <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2">
                  <div className="w-8 h-1 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-pink-400 to-rose-400 transition-all duration-500"
                      style={{ width: `${pet.happiness}%` }}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}

          {/* Garden Decorations */}
          <div className="absolute bottom-4 left-4 text-2xl opacity-40">🌸</div>
          <div className="absolute bottom-4 right-4 text-2xl opacity-40">🌺</div>
          <div className="absolute top-4 left-8 text-xl opacity-30">🦋</div>
          <div className="absolute top-4 right-8 text-xl opacity-30">✨</div>
          
          {/* Interactive Effects */}
          <AnimatePresence>
            {effects.map((effect) => (
              <motion.div
                key={effect.id}
                className="absolute pointer-events-none z-30"
                style={{ left: `${effect.x}%`, top: `${effect.y}%` }}
                initial={{ scale: 0, opacity: 1, y: 0 }}
                animate={{ 
                  scale: effect.type === 'level_up' ? [0, 1.5, 1] : [0, 1.2, 0.8],
                  opacity: [1, 1, 0],
                  y: effect.type === 'level_up' ? [0, -20, -40] : [-10, -30, -50]
                }}
                exit={{ opacity: 0 }}
                transition={{ 
                  duration: effect.type === 'level_up' ? 3 : 2,
                  ease: "easeOut"
                }}
              >
                {effect.type === 'heart' && <span className="text-pink-500 text-xl">💕</span>}
                {effect.type === 'coin' && (
                  <div className="flex items-center gap-1 text-yellow-500 font-bold">
                    <span>💕</span>
                    <span className="text-sm">+{effect.value}</span>
                  </div>
                )}
                {effect.type === 'sparkle' && <span className="text-purple-400 text-lg">✨</span>}
                {effect.type === 'food' && <span className="text-orange-400 text-lg">🍖</span>}
                {effect.type === 'level_up' && (
                  <div className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
                    LEVEL UP! 🎉
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Feed Menu */}
      <AnimatePresence>
        {showFeedMenu && selectedPet && (
          <motion.div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowFeedMenu(false)}
          >
            <motion.div
              className="bg-white rounded-2xl p-6 max-w-sm mx-4 shadow-2xl"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="font-playfair text-xl text-pink-800 mb-4 text-center">
                Feed Your Pet 🍖
              </h3>
              
              <div className="space-y-3">
                <button
                  onClick={() => feedPet(selectedPet, 'treat')}
                  disabled={gameState.coins < 2}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-pink-50 hover:bg-pink-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🦴</span>
                    <div>
                      <div className="font-medium text-pink-800">Small Treat</div>
                      <div className="text-xs text-pink-600">+15 happiness, +10 energy</div>
                    </div>
                  </div>
                  <div className="text-pink-700 font-bold">💕 2</div>
                </button>

                <button
                  onClick={() => feedPet(selectedPet, 'meal')}
                  disabled={gameState.coins < 5}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-pink-50 hover:bg-pink-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🍖</span>
                    <div>
                      <div className="font-medium text-pink-800">Full Meal</div>
                      <div className="text-xs text-pink-600">+25 happiness, +20 energy</div>
                    </div>
                  </div>
                  <div className="text-pink-700 font-bold">💕 5</div>
                </button>

                <button
                  onClick={() => feedPet(selectedPet, 'special')}
                  disabled={gameState.coins < 10}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-pink-100 to-rose-100 hover:from-pink-200 hover:to-rose-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🥩</span>
                    <div>
                      <div className="font-medium text-pink-800">Special Feast</div>
                      <div className="text-xs text-pink-600">+40 happiness, +35 energy</div>
                    </div>
                  </div>
                  <div className="text-pink-700 font-bold">💕 10</div>
                </button>
              </div>

              <div className="mt-4 text-center">
                <div className="text-sm text-pink-600">
                  Your Love Coins: 💕 {gameState.coins}
                </div>
                <div className="text-xs text-pink-500 mt-1">
                  Right-click pets to feed them!
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Achievement Notification */}
      <AnimatePresence>
        {showAchievement && (
          <motion.div
            className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50"
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
          >
            <div className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3">
              <Star className="w-6 h-6" />
              <div>
                <div className="font-bold">Achievement Unlocked!</div>
                <div className="text-sm opacity-90">
                  {showAchievement === 'pet_lover' && 'Pet Lover - 10 interactions!'}
                  {showAchievement === 'happiness_master' && 'Happiness Master - All pets happy!'}
                  {showAchievement === 'experienced_caretaker' && 'Experienced Caretaker - 100 XP!'}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Game Instructions */}
      <motion.div 
        className="relative z-10 text-center mt-8"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 1 }}
      >
        <div className="max-w-md mx-auto bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-pink-200/50">
          <h3 className="font-playfair text-lg text-pink-800 mb-3">How to Play 🎮</h3>
          <div className="text-sm text-pink-700 space-y-2 text-left">
            <div>• <strong>Click pets</strong> to play and earn Love Coins 💕</div>
            <div>• <strong>Right-click pets</strong> to open feeding menu 🍖</div>
            <div>• <strong>Click the bed</strong> to rest and restore energy 🛏️</div>
            <div>• <strong>Keep pets happy</strong> to unlock achievements 🏆</div>
            <div>• <strong>Level up</strong> by gaining experience points ⭐</div>
          </div>
          
          <div className="mt-4 pt-4 border-t border-pink-200/50">
            <p className="text-pink-600 text-sm italic">
              Take care of our future family, sweetheart 💕
            </p>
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

export default Garden;