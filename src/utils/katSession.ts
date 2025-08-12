/**
 * Special Session System for Kat (Code: 1208)
 * Creates persistent session with device fingerprinting and location tracking
 */

interface KatSessionData {
  userId: string;
  accessCode: string;
  deviceFingerprint: string;
  location?: {
    country?: string;
    city?: string;
    timezone: string;
  };
  firstVisit: string;
  lastVisit: string;
  visitCount: number;
  preferences: {
    favoriteColors: string[];
    interactionStyle: 'gentle' | 'playful' | 'energetic';
    gardenProgress: {
      level: number;
      experience: number;
      unlockedItems: string[];
      petHappiness: Record<string, number>;
      gardenEnergy: number;
      lastFeedTime: string;
    };
  };
  achievements: string[];
  totalTimeSpent: number;
}

class KatSessionManager {
  private static instance: KatSessionManager;
  private sessionData: KatSessionData | null = null;
  private readonly SESSION_KEY = 'kat_special_session_1208';

  static getInstance(): KatSessionManager {
    if (!KatSessionManager.instance) {
      KatSessionManager.instance = new KatSessionManager();
    }
    return KatSessionManager.instance;
  }

  private generateDeviceFingerprint(): string {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.textBaseline = 'top';
      ctx.font = '14px Arial';
      ctx.fillText('Kat\'s Special Device 💕', 2, 2);
    }
    
    const fingerprint = [
      navigator.userAgent,
      navigator.language,
      screen.width + 'x' + screen.height,
      new Date().getTimezoneOffset(),
      canvas.toDataURL(),
      navigator.hardwareConcurrency || 0,
      navigator.deviceMemory || 0
    ].join('|');
    
    return btoa(fingerprint).substring(0, 32);
  }

  private async getLocationInfo() {
    try {
      const response = await fetch('https://ipapi.co/json/');
      const data = await response.json();
      return {
        country: data.country_name,
        city: data.city,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
      };
    } catch {
      return {
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
      };
    }
  }

  async initializeKatSession(accessCode: string): Promise<boolean> {
    if (accessCode !== '1208') {
      return false;
    }

    const deviceFingerprint = this.generateDeviceFingerprint();
    const location = await this.getLocationInfo();
    const now = new Date().toISOString();

    // Check for existing session
    const existingSession = localStorage.getItem(this.SESSION_KEY);
    
    if (existingSession) {
      try {
        this.sessionData = JSON.parse(existingSession);
        if (this.sessionData) {
          // Update existing session
          this.sessionData.lastVisit = now;
          this.sessionData.visitCount += 1;
          this.sessionData.location = location;
          this.saveSession();
          return true;
        }
      } catch (error) {
        console.warn('Failed to parse existing session, creating new one');
      }
    }

    // Create new session for Kat
    this.sessionData = {
      userId: 'kat_princess_1208',
      accessCode,
      deviceFingerprint,
      location,
      firstVisit: now,
      lastVisit: now,
      visitCount: 1,
      preferences: {
        favoriteColors: ['#ec4899', '#f472b6', '#fbbf24'],
        interactionStyle: 'playful',
        gardenProgress: {
          level: 1,
          experience: 0,
          unlockedItems: ['basic_bed', 'cat1', 'cat2'],
          petHappiness: {
            cat1: 50,
            cat2: 50,
            dog1: 50
          },
          gardenEnergy: 100,
          lastFeedTime: now
        }
      },
      achievements: [],
      totalTimeSpent: 0
    };

    this.saveSession();
    return true;
  }

  private saveSession(): void {
    if (this.sessionData) {
      localStorage.setItem(this.SESSION_KEY, JSON.stringify(this.sessionData));
    }
  }

  getSessionData(): KatSessionData | null {
    return this.sessionData;
  }

  updateGardenProgress(updates: Partial<KatSessionData['preferences']['gardenProgress']>): void {
    if (this.sessionData) {
      this.sessionData.preferences.gardenProgress = {
        ...this.sessionData.preferences.gardenProgress,
        ...updates
      };
      this.saveSession();
    }
  }

  addAchievement(achievement: string): void {
    if (this.sessionData && !this.sessionData.achievements.includes(achievement)) {
      this.sessionData.achievements.push(achievement);
      this.saveSession();
    }
  }

  resetCoinBalance(): void {
    // This will be called to reset coins for fresh start
    localStorage.removeItem('lovequest-currency');
  }

  isKatSession(): boolean {
    return this.sessionData?.accessCode === '1208';
  }
}

export const katSession = KatSessionManager.getInstance();
export type { KatSessionData };