import React, { useState } from 'react';
import { katSession } from '@/utils/katSession';
import { useCurrencyStore } from '@/store/currencyStore';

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
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      background: 'linear-gradient(to bottom right, #fdf2f8, #f3e8ff, #e0e7ff)',
      padding: '1rem'
    }}>
      <div style={{
        background: 'rgba(255, 255, 255, 0.9)',
        borderRadius: '1.5rem',
        padding: '2rem',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        maxWidth: '400px',
        width: '100%'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💕</div>
          <h1 style={{ 
            fontSize: '2rem', 
            fontWeight: 'bold', 
            color: '#1f2937',
            marginBottom: '0.5rem',
            fontFamily: 'serif'
          }}>
            Welcome to LoveQuest
          </h1>
          <p style={{ color: '#6b7280', fontSize: '1.1rem' }}>
            Enter your 4-digit access code
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ 
              display: 'block', 
              fontSize: '0.875rem', 
              fontWeight: '500', 
              color: '#374151',
              marginBottom: '0.5rem'
            }}>
              Access Code
            </label>
            <input
              type="password"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, '').slice(0, 4));
                setError('');
              }}
              placeholder="••••"
              maxLength={4}
              style={{
                width: '100%',
                padding: '0.75rem',
                textAlign: 'center',
                fontSize: '1.5rem',
                fontFamily: 'monospace',
                letterSpacing: '0.25em',
                border: '2px solid #d1d5db',
                borderRadius: '0.75rem',
                outline: 'none'
              }}
              onFocus={(e) => e.target.style.borderColor = '#f472b6'}
              onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
            />
          </div>

          {error && (
            <div style={{
              color: '#ef4444',
              fontSize: '0.875rem',
              textAlign: 'center',
              background: '#fef2f2',
              padding: '0.75rem',
              borderRadius: '0.5rem',
              marginBottom: '1.5rem'
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={code.length !== 4}
            style={{
              width: '100%',
              background: code.length === 4 
                ? 'linear-gradient(to right, #ec4899, #a855f7)' 
                : '#9ca3af',
              color: 'white',
              padding: '0.75rem 1.5rem',
              borderRadius: '0.75rem',
              border: 'none',
              fontSize: '1rem',
              fontWeight: '500',
              cursor: code.length === 4 ? 'pointer' : 'not-allowed',
              transition: 'all 0.2s'
            }}
          >
            Enter LoveQuest
          </button>
        </form>
      </div>
    </div>
  );
};

export default SimpleAuth;