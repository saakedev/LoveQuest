import React, { useState } from 'react';
import { katSession } from '@/utils/katSession';
import { useCurrencyStore } from '@/store/currencyStore';
import { Seal } from '@/components/ui/seal';
import { Heart } from 'lucide-react';

export interface UserProfile {
  code: string;
  mode: 'intimate' | 'clean';
  name: string;
  isAuthenticated: boolean;
  resetCoins: boolean;
}

interface SimpleAuthProps {
  onAuthenticated: (profile: UserProfile) => void;
}

const PROFILE_CODES = {
  '1208': { mode: 'intimate' as const, name: 'Kat', resetCoins: false },
  '1610': { mode: 'clean' as const, name: 'Family', resetCoins: false }
};

const SimpleAuth: React.FC<SimpleAuthProps> = ({ onAuthenticated }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const { resetCurrency, initializeKatBalance } = useCurrencyStore();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const profileConfig = PROFILE_CODES[code as keyof typeof PROFILE_CODES];
    
    if (profileConfig) {
      const profile: UserProfile = {
        code,
        mode: profileConfig.mode,
        name: profileConfig.name,
        isAuthenticated: true,
        resetCoins: profileConfig.resetCoins
      };
      
      // Handle coin initialization based on profile
      if (profile.name === 'Kat') {
        // Kat - preserve existing coins, or initialize with welcome gift
        const existingProfile = localStorage.getItem('lovequest_profile');
        if (!existingProfile) {
          initializeKatBalance();
          console.log('💕 Kat profile: Initialized with welcome coins');
        }
      } else {
        // Family mode - preserve existing coins, start at 0 if new
        const existingProfile = localStorage.getItem('lovequest_profile');
        if (!existingProfile) {
          console.log('👨‍👩‍👧‍👦 Family profile: Starting fresh');
        }
      }
      
      localStorage.setItem('lovequest_profile', JSON.stringify(profile));
      onAuthenticated(profile);
    } else {
      setError('Invalid access code.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-[400px] rounded-2xl border border-border bg-card p-8 page-shadow">
        <div className="text-center mb-8">
          <Seal icon={Heart} size="lg" className="mb-4" />
          <h1 className="font-display text-3xl font-semibold text-foreground mb-2">
            Welcome to LoveQuest
          </h1>
          <p className="text-muted-foreground text-lg">
            Enter your 4-digit access code
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label htmlFor="access-code" className="block text-sm font-medium text-foreground mb-2">
              Access Code
            </label>
            <input
              id="access-code"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, '').slice(0, 4));
                setError('');
              }}
              placeholder="••••"
              maxLength={4}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'access-code-error' : undefined}
              className="w-full rounded-xl border-2 border-input bg-background p-3 text-center font-mono text-2xl tracking-[0.25em] text-foreground outline-none transition-colors focus:border-primary"
            />
          </div>

          {error && (
            <div
              id="access-code-error"
              role="alert"
              className="mb-6 rounded-lg bg-destructive/10 p-3 text-center text-sm text-destructive"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={code.length !== 4}
            className="w-full rounded-xl bg-primary px-6 py-3 text-base font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
          >
            Enter LoveQuest
          </button>
        </form>
      </div>
    </div>
  );
};

export default SimpleAuth;