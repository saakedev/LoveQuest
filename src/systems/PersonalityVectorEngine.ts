// PERSONALITY VECTOR ENGINE - The Brain of LoveQuest
// Converts personality data into dynamic UI, content, and behavior generation

import { katPersonalityProfile } from '../data/katPersonalityProfile';

export interface PersonalityVector {
  // Core personality dimensions (0-100 scale)
  openness: number;
  conscientiousness: number;
  extraversion: number;
  agreeableness: number;
  neuroticism: number;
  
  // Love language weights
  qualityTime: number;
  wordsOfAffirmation: number;
  physicalTouch: number;
  actsOfService: number;
  gifts: number;
  
  // Sensory preferences
  visualAesthetic: number;
  auditoryComfort: number;
  tactileNeed: number;
  olfactoryTrigger: number;
  
  // Emotional regulation patterns
  anxietyLevel: number;
  attachmentSecurity: number;
  emotionalVolatility: number;
  reassuranceNeed: number;
  
  // Communication style
  directness: number;
  playfulness: number;
  intimacyComfort: number;
  conflictAvoidance: number;
  
  // Relationship dynamics
  pursuitPreference: number; // wants to be pursued vs pursue
  publicAffectionComfort: number;
  routineImportance: number;
  surpriseTolerance: number;
}

export class PersonalityVectorEngine {
  private vector: PersonalityVector;
  
  constructor() {
    this.vector = this.generateVectorFromProfile();
  }
  
  private generateVectorFromProfile(): PersonalityVector {
    const profile = katPersonalityProfile;
    
    return {
      // Big Five from profile
      openness: profile.bigFiveTraits.openness,
      conscientiousness: profile.bigFiveTraits.conscientiousness,
      extraversion: profile.bigFiveTraits.extraversion,
      agreeableness: profile.bigFiveTraits.agreeableness,
      neuroticism: profile.bigFiveTraits.neuroticism,
      
      // Love languages
      qualityTime: profile.loveLanguages.qualityTime,
      wordsOfAffirmation: profile.loveLanguages.wordsOfAffirmation,
      physicalTouch: profile.loveLanguages.physicalTouch,
      actsOfService: profile.loveLanguages.actsOfService,
      gifts: profile.loveLanguages.gifts,
      
      // Sensory (derived from sensory profile)
      visualAesthetic: profile.sensoryProfile.senseRanking.sight,
      auditoryComfort: profile.sensoryProfile.senseRanking.sound,
      tactileNeed: profile.sensoryProfile.senseRanking.touch,
      olfactoryTrigger: profile.sensoryProfile.senseRanking.smell,
      
      // Emotional (derived from temperament and emotional landscape)
      anxietyLevel: profile.bigFiveTraits.neuroticism,
      attachmentSecurity: profile.attachmentStyle === 'anxious-preoccupied' ? 25 : 75,
      emotionalVolatility: profile.temperament.moodPredictability * 10, // Convert 1-10 to 0-100
      reassuranceNeed: profile.petPeeves.ignored, // High need for reassurance
      
      // Communication (derived from conflict style and humor)
      directness: 100 - profile.bigFiveTraits.agreeableness, // Less agreeable = more direct
      playfulness: profile.humorStyle.silly,
      intimacyComfort: 85, // High based on analysis
      conflictAvoidance: profile.bigFiveTraits.agreeableness,
      
      // Relationship dynamics (derived from intimacy profile)
      pursuitPreference: 85, // Wants to be pursued
      publicAffectionComfort: 55, // Context dependent
      routineImportance: 75, // Gets upset when routine disrupted
      surpriseTolerance: 75 // Loves surprises but wants hints
    };
  }
  
  // DYNAMIC UI GENERATION
  generateColorPalette(): { primary: string; secondary: string; accent: string; background: string } {
    const aesthetic = this.vector.visualAesthetic;
    const playfulness = this.vector.playfulness;
    
    if (aesthetic > 90) {
      // High visual aesthetic = sophisticated pink palette
      return {
        primary: '#F8BBD9', // Blush pink
        secondary: '#FFFFFF', // Pure white
        accent: '#FFD700', // Soft gold
        background: '#FFF5F8' // Very light pink
      };
    } else if (playfulness > 80) {
      // High playfulness = vibrant but soft
      return {
        primary: '#FFB6C1', // Light pink
        secondary: '#E6E6FA', // Lavender
        accent: '#FF69B4', // Hot pink accent
        background: '#FFF0F5' // Lavender blush
      };
    }
    
    // Default cozy palette
    return {
      primary: '#F5C2C7', // Soft pink
      secondary: '#F8F9FA', // Off white
      accent: '#D4A574', // Warm gold
      background: '#FEFEFE' // Almost white
    };
  }
  
  generateFontChoices(): { heading: string; body: string; accent: string } {
    const aesthetic = this.vector.visualAesthetic;
    const playfulness = this.vector.playfulness;
    
    if (aesthetic > 90 && playfulness < 60) {
      // Sophisticated aesthetic
      return {
        heading: 'Playfair Display', // Elegant serif
        body: 'Inter', // Clean sans-serif
        accent: 'Dancing Script' // Handwritten for special moments
      };
    } else if (playfulness > 80) {
      // Playful aesthetic
      return {
        heading: 'Quicksand', // Rounded, friendly
        body: 'Poppins', // Modern, approachable
        accent: 'Kalam' // Handwritten, casual
      };
    }
    
    // Balanced aesthetic
    return {
      heading: 'Montserrat', // Modern, clean
      body: 'Source Sans Pro', // Readable
      accent: 'Caveat' // Handwritten
    };
  }
  
  generateAnimationStyle(): { speed: string; easing: string; intensity: 'subtle' | 'moderate' | 'high' } {
    const neuroticism = this.vector.neuroticism;
    const playfulness = this.vector.playfulness;
    
    if (neuroticism > 80) {
      // High anxiety = calmer animations
      return {
        speed: '0.6s',
        easing: 'ease-out',
        intensity: 'subtle'
      };
    } else if (playfulness > 80) {
      // High playfulness = bouncy animations
      return {
        speed: '0.4s',
        easing: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)', // Bounce
        intensity: 'high'
      };
    }
    
    return {
      speed: '0.5s',
      easing: 'ease-in-out',
      intensity: 'moderate'
    };
  }
  
  // CONTENT GENERATION
  generateGreetingStyle(): { formality: 'casual' | 'sweet' | 'intimate'; nickname: string; tone: string } {
    const intimacy = this.vector.intimacyComfort;
    const playfulness = this.vector.playfulness;
    const timeOfDay = new Date().getHours();
    
    const nicknames = katPersonalityProfile.identity.coreNicknames;
    const nickname = nicknames[Math.floor(Math.random() * nicknames.length)];
    
    if (intimacy > 80 && timeOfDay > 20) {
      return {
        formality: 'intimate',
        nickname,
        tone: 'soft and loving'
      };
    } else if (playfulness > 80) {
      return {
        formality: 'casual',
        nickname,
        tone: 'playful and energetic'
      };
    }
    
    return {
      formality: 'sweet',
      nickname,
      tone: 'warm and caring'
    };
  }
  
  generateQuestDifficulty(baseQuest: any): 'easy' | 'medium' | 'hard' {
    const conscientiousness = this.vector.conscientiousness;
    const anxiety = this.vector.anxietyLevel;
    
    // Lower conscientiousness + high anxiety = easier quests
    if (conscientiousness < 50 && anxiety > 80) return 'easy';
    if (conscientiousness > 70 && anxiety < 50) return 'hard';
    return 'medium';
  }
  
  generateCouponPriority(coupon: any): number {
    let priority = 0;
    
    // Love language matching
    if (coupon.category === 'quality-time') priority += this.vector.qualityTime * 0.4;
    if (coupon.category === 'words-affirmation') priority += this.vector.wordsOfAffirmation * 0.4;
    if (coupon.category === 'physical-touch') priority += this.vector.physicalTouch * 0.4;
    
    // Attachment style bonus
    if (coupon.tags?.includes('reassurance') && this.vector.reassuranceNeed > 80) {
      priority += 30;
    }
    
    // Sensory preferences
    if (coupon.tags?.includes('visual') && this.vector.visualAesthetic > 80) {
      priority += 20;
    }
    
    return Math.min(priority, 100);
  }
  
  // BEHAVIORAL ADAPTATION
  generateResponseTiming(emotionalState: string): number {
    const anxiety = this.vector.anxietyLevel;
    const reassuranceNeed = this.vector.reassuranceNeed;
    
    const baseTimings: Record<string, number> = {
      crisis: 30,
      anxious: 60,
      happy: 120,
      playful: 90,
      angry: 180,
      withdrawn: 300
    };
    
    let timing = baseTimings[emotionalState] || 120;
    
    // High anxiety = faster response needed
    if (anxiety > 80) timing *= 0.7;
    if (reassuranceNeed > 90) timing *= 0.5;
    
    return Math.max(timing, 15); // Minimum 15 seconds
  }
  
  generateComfortStrategy(trigger: string): {
    approach: string;
    content: string[];
    followUp: string[];
  } {
    const attachment = this.vector.attachmentSecurity;
    const reassurance = this.vector.reassuranceNeed;
    
    if (attachment < 40 && reassurance > 80) {
      // Anxious attachment = immediate reassurance
      return {
        approach: 'immediate-validation',
        content: [
          'Acknowledge feelings immediately',
          'Provide specific reassurance',
          'Use physical comfort language'
        ],
        followUp: [
          'Check in within 30 minutes',
          'Send comfort content',
          'Plan quality time'
        ]
      };
    }
    
    return {
      approach: 'gentle-support',
      content: [
        'Validate emotions',
        'Offer presence',
        'Suggest comfort activities'
      ],
      followUp: [
        'Follow up in 1 hour',
        'Maintain gentle presence'
      ]
    };
  }
  
  // LEARNING AND ADAPTATION
  updateVector(interaction: { type: string; success: boolean; context: any }): void {
    // Machine learning-like adaptation based on interaction success
    if (interaction.success) {
      // Reinforce successful patterns
      if (interaction.type === 'quest-completion') {
        // Slightly increase conscientiousness if quest was completed
        this.vector.conscientiousness = Math.min(this.vector.conscientiousness + 1, 100);
      }
      if (interaction.type === 'comfort-response' && interaction.context.emotionalState === 'anxious') {
        // Successful comfort = slightly reduce anxiety over time
        this.vector.anxietyLevel = Math.max(this.vector.anxietyLevel - 0.5, 0);
      }
    } else {
      // Learn from failures
      if (interaction.type === 'quest-failure') {
        // Failed quest = reduce difficulty preference
        this.vector.conscientiousness = Math.max(this.vector.conscientiousness - 0.5, 0);
      }
    }
  }
  
  // EXPORT CURRENT STATE
  exportVector(): PersonalityVector {
    return { ...this.vector };
  }
  
  exportUIConfig(): any {
    return {
      colors: this.generateColorPalette(),
      fonts: this.generateFontChoices(),
      animations: this.generateAnimationStyle(),
      greeting: this.generateGreetingStyle()
    };
  }
}

// Singleton instance
export const personalityEngine = new PersonalityVectorEngine();