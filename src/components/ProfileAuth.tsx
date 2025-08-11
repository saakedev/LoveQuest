import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Lock, Eye, EyeOff } from 'lucide-react';

interface ProfileAuthProps {
  onAuthenticated: (profile: UserProfile) => void;
}

export interface UserProfile {
  code: string;
  mode: 'intimate' | 'clean';
  name: string;
  isAuthenticated: boolean;
  createdAt?: number;
}

const PROFILE_CODES = {
  '1016': { // October 16 - Anniversary
    mode: 'intimate' as const,
    name: 'Kat',
    description: 'Full intimate experience with personalized content'
  },
  '0812': { // August 12 - Birthday  
    mode: 'clean' as const,
    name: 'Guest',
    description: 'Family-friendly version with general romantic content'
  }
};

const ProfileAuth = ({ onAuthenticated }: ProfileAuthProps) => {
  const [code, setCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Check for existing session (but only if it's valid and recent)
  useEffect(() => {
    const savedProfile = localStorage.getItem('lovequest_profile');
    if (savedProfile) {
      try {
        const profile = JSON.parse(savedProfile);
        // Check if profile is valid and was created recently (within 24 hours)
        const profileAge = Date.now() - (profile.createdAt || 0);
        const isRecent = profileAge < 24 * 60 * 60 * 1000; // 24 hours
        
        if (profile.isAuthenticated && 
            PROFILE_CODES[profile.code as keyof typeof PROFILE_CODES] && 
            isRecent) {
          onAuthenticated(profile);
        } else {
          // Clear old or invalid profile
          localStorage.removeItem('lovequest_profile');
        }
      } catch (e) {
        localStorage.removeItem('lovequest_profile');
      }
    }
  }, [onAuthenticated]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Simulate loading for smooth UX
    await new Promise(resolve => setTimeout(resolve, 800));

    const profileConfig = PROFILE_CODES[code as keyof typeof PROFILE_CODES];
    
    if (profileConfig) {
      const profile: UserProfile = {
        code,
        mode: profileConfig.mode,
        name: profileConfig.name,
        isAuthenticated: true,
        createdAt: Date.now()
      };

      // Save to localStorage
      localStorage.setItem('lovequest_profile', JSON.stringify(profile));
      
      onAuthenticated(profile);
    } else {
      setError('Invalid access code. Please try again.');
    }
    
    setIsLoading(false);
  };

  const handleCodeChange = (value: string) => {
    // Only allow 4 digits
    const numericValue = value.replace(/\D/g, '').slice(0, 4);
    setCode(numericValue);
    setError('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 p-4">
      {/* Floating hearts background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-pink-200 text-4xl"
            initial={{ 
              x: Math.random() * window.innerWidth,
              y: window.innerHeight + 100,
              rotate: 0,
              opacity: 0.3
            }}
            animate={{
              y: -100,
              rotate: 360,
              opacity: [0.3, 0.6, 0.3]
            }}
            transition={{
              duration: 8 + Math.random() * 4,
              repeat: Infinity,
              delay: i * 2,
              ease: "linear"
            }}
          >
            💕
          </motion.div>
        ))}
      </div>

      <motion.div
        className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/50 max-w-md w-full"
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <div className="text-center mb-8">
          <motion.div
            className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full mb-4"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
          >
            <Heart className="text-white" size={28} />
          </motion.div>
          
          <h1 className="font-playfair text-3xl text-gray-800 mb-2">
            Welcome to LoveQuest
          </h1>
          <p className="font-caveat text-lg text-gray-600">
            Enter your access code to continue
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              4-Digit Access Code
            </label>
            <div className="relative">
              <input
                type={showCode ? "text" : "password"}
                value={code}
                onChange={(e) => handleCodeChange(e.target.value)}
                className="w-full px-4 py-3 text-center text-2xl font-mono tracking-widest border-2 border-gray-200 rounded-xl focus:border-pink-400 focus:ring-2 focus:ring-pink-200 transition-all duration-200"
                placeholder="••••"
                maxLength={4}
                autoComplete="off"
              />
              <button
                type="button"
                onClick={() => setShowCode(!showCode)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showCode ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                className="text-red-500 text-sm text-center bg-red-50 p-3 rounded-lg"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            type="submit"
            disabled={code.length !== 4 || isLoading}
            className="w-full bg-gradient-to-r from-pink-500 to-purple-500 text-white py-3 px-6 rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all duration-200"
            whileHover={{ scale: code.length === 4 ? 1.02 : 1 }}
            whileTap={{ scale: 0.98 }}
          >
            {isLoading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Authenticating...
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2">
                <Lock size={18} />
                Enter LoveQuest
              </div>
            )}
          </motion.button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="text-xs text-gray-500 space-y-2">
            <div className="flex items-center justify-between">
              <span>Intimate Mode:</span>
              <span className="font-mono">1016</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Family Mode:</span>
              <span className="font-mono">0812</span>
            </div>
          </div>
          
          {/* Debug: Clear localStorage button (only in development) */}
          {process.env.NODE_ENV === 'development' && (
            <button
              onClick={() => {
                localStorage.removeItem('lovequest_profile');
                window.location.reload();
              }}
              className="mt-4 w-full text-xs text-gray-400 hover:text-gray-600 underline"
            >
              Clear saved profile (dev only)
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default ProfileAuth;