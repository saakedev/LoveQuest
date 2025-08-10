// CONTENT PERSONALIZATION ENGINE - Dynamic Text & Media Generation
// Creates personalized content based on personality analysis and context

import { katPersonalityProfile } from '../data/katPersonalityProfile';
import { personalityEngine } from './PersonalityVectorEngine';
import { katLinguisticFingerprint } from '../data/linguisticFingerprint';

export interface ContentContext {
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
  emotionalState: 'happy' | 'sad' | 'anxious' | 'excited' | 'calm' | 'playful' | 'romantic';
  relationship: 'stable' | 'conflict' | 'honeymoon' | 'distance-stress';
  recentActivity: string[];
  userMood?: string;
  specialOccasion?: string;
}

export interface PersonalizedContent {
  text: string;
  tone: string;
  nickname: string;
  emotionalWeight: number;
  followUpSuggestions: string[];
  mediaRecommendations: string[];
}

export class ContentPersonalizationEngine {
  private profile = katPersonalityProfile;
  private vector = personalityEngine.exportVector();
  private linguistic = katLinguisticFingerprint;
  
  // GREETING GENERATION
  generatePersonalizedGreeting(context: ContentContext): PersonalizedContent {
    const nickname = this.selectContextualNickname(context);
    const greetingStyle = this.determineGreetingStyle(context);
    
    let text = '';
    let tone = '';
    let emotionalWeight = 50;
    
    switch (context.timeOfDay) {
      case 'morning':
        if (context.emotionalState === 'anxious') {
          text = `Good morning, my beautiful ${nickname}. I hope you slept peacefully. You're the first thing I think about when I wake up, and I want you to know that today is going to be amazing because you're in it. 💕`;
          tone = 'reassuring-romantic';
          emotionalWeight = 85;
        } else if (context.emotionalState === 'happy') {
          text = `Morning sunshine! My gorgeous ${nickname} is awake! ✨ I can already tell it's going to be a perfect day because I get to talk to the most beautiful girl in the world. How did you sleep, angel?`;
          tone = 'enthusiastic-loving';
          emotionalWeight = 90;
        } else {
          text = `Good morning, ${nickname}. Seeing your name on my screen just made my whole day brighter. I love you so much and I hope you're feeling as beautiful as you look. 🌅`;
          tone = 'warm-affectionate';
          emotionalWeight = 75;
        }
        break;
        
      case 'evening':
        if (context.emotionalState === 'tired') {
          text = `Hey there, my sweet ${nickname}. You sound tired, baby. Come here and let me take care of you. Want to just relax together? I'll make everything feel better. 🤗`;
          tone = 'caring-protective';
          emotionalWeight = 80;
        } else if (context.emotionalState === 'playful') {
          text = `Evening, my gorgeous ${nickname}! Ready for some fun together? I've been thinking about you all day and I have some ideas for how we can spend tonight... 😏`;
          tone = 'playful-flirty';
          emotionalWeight = 85;
        } else {
          text = `Good evening, beautiful ${nickname}. How was your day? I want to hear everything - the good, the bad, and everything in between. You're my everything. 💗`;
          tone = 'attentive-loving';
          emotionalWeight = 75;
        }
        break;
        
      case 'night':
        text = `Sweet dreams, my precious ${nickname}. I love you more than words can express, and I'll be thinking about you all night. Sleep tight and dream of us together. You're safe, you're loved, and you're perfect. 🌙💕`;
        tone = 'tender-protective';
        emotionalWeight = 90;
        break;
        
      default:
        text = `Hi ${nickname}, you look absolutely stunning today. Just wanted to remind you how much you mean to me. You're my everything. 💕`;
        tone = 'loving-affirming';
        emotionalWeight = 70;
    }
    
    return {
      text,
      tone,
      nickname,
      emotionalWeight,
      followUpSuggestions: this.generateFollowUpSuggestions(context, tone),
      mediaRecommendations: this.generateMediaRecommendations(context)
    };
  }
  
  // QUEST DESCRIPTION GENERATION
  generateQuestDescription(questType: string, context: ContentContext): PersonalizedContent {
    const nickname = this.selectContextualNickname(context);
    const descriptions = this.getQuestDescriptions(questType, nickname, context);
    
    return {
      text: descriptions.text,
      tone: descriptions.tone,
      nickname,
      emotionalWeight: descriptions.emotionalWeight,
      followUpSuggestions: descriptions.followUpSuggestions,
      mediaRecommendations: []
    };
  }
  
  private getQuestDescriptions(questType: string, nickname: string, context: ContentContext) {
    const questDescriptions: Record<string, any> = {
      'morning-affirmation': {
        text: `Time to make your ${nickname} feel absolutely beautiful! Send her a voice note telling her 3 specific things you love about her. Make it genuine, make it personal, and watch her whole day light up. She needs to hear your voice saying how perfect she is. 💕`,
        tone: 'encouraging-romantic',
        emotionalWeight: 85,
        followUpSuggestions: [
          'Focus on her personality, beauty, and something recent',
          'Use a warm, loving tone in your voice',
          'Be specific rather than generic'
        ]
      },
      
      'comfort-check': {
        text: `Your ${nickname} needs you to check in on her heart today. Ask how she's feeling and really listen to her answer. If she's happy, celebrate with her. If she's struggling, be her safe space. This is about making her feel seen and heard. 🤗`,
        tone: 'caring-attentive',
        emotionalWeight: 90,
        followUpSuggestions: [
          'Ask open-ended questions about her feelings',
          'Match her emotional energy',
          'Offer comfort or celebration as needed'
        ]
      },
      
      'creative-collaboration': {
        text: `Time to build something beautiful together! Jump into Minecraft and create something special with your ${nickname}. Maybe a cozy house, a beautiful garden, or a secret hideaway just for you two. It's not about the build - it's about the time together. 🏠`,
        tone: 'playful-collaborative',
        emotionalWeight: 75,
        followUpSuggestions: [
          'Let her choose the project',
          'Focus on having fun together',
          'Take screenshots of your creation'
        ]
      },
      
      'surprise-planning': {
        text: `Your ${nickname} deserves something special! Plan a surprise that shows how much you know her - something pink, cute, meaningful, or that matches her aesthetic. It doesn't have to be big, just thoughtful. Make her feel like the princess she is. 👑`,
        tone: 'thoughtful-romantic',
        emotionalWeight: 80,
        followUpSuggestions: [
          'Think about her favorite colors and textures',
          'Consider her current interests',
          'Make it personal to your relationship'
        ]
      }
    };
    
    return questDescriptions[questType] || {
      text: `Show your ${nickname} how much she means to you today.`,
      tone: 'loving',
      emotionalWeight: 70,
      followUpSuggestions: ['Be genuine', 'Be present', 'Be loving']
    };
  }
  
  // COUPON DESCRIPTION GENERATION
  generateCouponDescription(couponType: string, context: ContentContext): PersonalizedContent {
    const nickname = this.selectContextualNickname(context);
    const descriptions = this.getCouponDescriptions(couponType, nickname, context);
    
    return {
      text: descriptions.text,
      tone: descriptions.tone,
      nickname,
      emotionalWeight: descriptions.emotionalWeight,
      followUpSuggestions: descriptions.followUpSuggestions,
      mediaRecommendations: []
    };
  }
  
  private getCouponDescriptions(couponType: string, nickname: string, context: ContentContext) {
    const couponDescriptions: Record<string, any> = {
      'cuddle-night': {
        text: `The ultimate cozy night just for you, ${nickname}. Picture this: soft blankets, your favorite movie, pancakes made with love, and endless cuddles. This is your ticket to the perfect comfort cocoon where you're completely safe and loved. 🥞💕`,
        tone: 'cozy-romantic',
        emotionalWeight: 95,
        followUpSuggestions: [
          'Choose the coziest blankets',
          'Pick a movie you both love',
          'Make it a phone-free zone for connection'
        ]
      },
      
      'morning-wall-love': {
        text: `Wake up to pure love, ${nickname}. 24 carefully crafted messages waiting for you, each one a reminder of how precious you are. No more waking up to an empty phone - instead, you'll start every day knowing you're the first thing on my mind. 🌅💗`,
        tone: 'devoted-romantic',
        emotionalWeight: 90,
        followUpSuggestions: [
          'Messages will be sent throughout the night',
          'Each one will be personal and specific',
          'Perfect for when you need extra reassurance'
        ]
      },
      
      'emergency-comfort': {
        text: `For when you need me most, ${nickname}. This is your instant access to comfort, reassurance, and love. No matter what's happening, no matter how you're feeling, this gets you immediate attention and care. You're never alone, baby. 🆘💕`,
        tone: 'protective-reassuring',
        emotionalWeight: 100,
        followUpSuggestions: [
          'Available 24/7 for crisis moments',
          'Includes voice call and comfort content',
          'No questions asked, just pure support'
        ]
      }
    };
    
    return couponDescriptions[couponType] || {
      text: `Something special just for you, ${nickname}.`,
      tone: 'loving',
      emotionalWeight: 70,
      followUpSuggestions: ['Enjoy this moment', 'You deserve this']
    };
  }
  
  // COMFORT RESPONSE GENERATION
  generateComfortResponse(trigger: string, context: ContentContext): PersonalizedContent {
    const nickname = this.selectContextualNickname(context);
    const vector = this.vector;
    
    let text = '';
    let tone = '';
    let emotionalWeight = 100;
    
    if (trigger.includes('crying') || trigger.includes('sad')) {
      text = `Oh ${nickname}, I can hear how much you're hurting right now. Come here, baby. You're my everything and I'm right here with you. Take a deep breath with me - we're going to get through this together. You're safe, you're loved, and this feeling will pass. I've got you. 💕`;
      tone = 'protective-comforting';
    } else if (trigger.includes('anxious') || trigger.includes('scared')) {
      text = `Hey ${nickname}, I can feel your anxiety and I want you to know that you're not alone. You're my brave, beautiful girl and whatever is making you feel this way, we'll handle it together. Focus on my voice, focus on my love for you. You're going to be okay. 🤗`;
      tone = 'reassuring-calming';
    } else if (trigger.includes('overwhelmed')) {
      text = `My sweet ${nickname}, you're carrying too much right now. Let me help you. You don't have to handle everything alone - I'm here to share the load. What's the most important thing right now? Let's tackle it together, one step at a time. 💪`;
      tone = 'supportive-practical';
    } else {
      text = `I'm here for you, ${nickname}. Whatever you're feeling, whatever you need, I'm right here with you. You're my everything and nothing is more important than making sure you're okay. Talk to me, baby. 💗`;
      tone = 'present-loving';
    }
    
    return {
      text,
      tone,
      nickname,
      emotionalWeight,
      followUpSuggestions: [
        'Offer immediate voice call',
        'Send comfort memory collage',
        'Check in frequently until stable',
        'Plan calming activity together'
      ],
      mediaRecommendations: [
        'Soft playlist',
        'Comfort photos',
        'Voice message',
        'Virtual hug animation'
      ]
    };
  }
  
  // CELEBRATION RESPONSE GENERATION
  generateCelebrationResponse(achievement: string, context: ContentContext): PersonalizedContent {
    const nickname = this.selectContextualNickname(context);
    
    let text = '';
    let tone = 'celebratory-proud';
    let emotionalWeight = 85;
    
    if (achievement.includes('quest')) {
      text = `YES! My amazing ${nickname} just crushed another quest! I'm so proud of you, beautiful. Look at you being absolutely incredible and making our love story even more special. You deserve all the coins and all the love! 🎉✨`;
    } else if (achievement.includes('school') || achievement.includes('work')) {
      text = `That's my brilliant ${nickname}! I knew you could do it because you're absolutely incredible at everything you put your mind to. I'm so proud to be yours, and I can't wait to celebrate this with you properly! 🎊`;
    } else {
      text = `Look at my amazing ${nickname} being absolutely perfect! I'm so proud of you, angel. Every day you show me new reasons why I'm the luckiest person in the world to love you. Let's celebrate! 🥳`;
    }
    
    return {
      text,
      tone,
      nickname,
      emotionalWeight,
      followUpSuggestions: [
        'Ask for more details about the achievement',
        'Plan a celebration together',
        'Share in her excitement',
        'Take a screenshot to remember this moment'
      ],
      mediaRecommendations: [
        'Celebration playlist',
        'Happy photos',
        'Congratulations video',
        'Achievement badge'
      ]
    };
  }
  
  // UTILITY METHODS
  private selectContextualNickname(context: ContentContext): string {
    const nicknames = this.profile.identity.coreNicknames;
    
    // Context-based nickname selection
    if (context.emotionalState === 'anxious' || context.emotionalState === 'sad') {
      return ['baby', 'sweetheart', 'my love'][Math.floor(Math.random() * 3)];
    } else if (context.emotionalState === 'playful' || context.emotionalState === 'excited') {
      return ['kitten', 'bunny', 'sunshine'][Math.floor(Math.random() * 3)];
    } else if (context.emotionalState === 'romantic') {
      return ['princess', 'beautiful', 'angel'][Math.floor(Math.random() * 3)];
    }
    
    // Default random selection
    return nicknames[Math.floor(Math.random() * nicknames.length)];
  }
  
  private determineGreetingStyle(context: ContentContext): 'casual' | 'romantic' | 'playful' | 'comforting' {
    if (context.emotionalState === 'anxious' || context.emotionalState === 'sad') return 'comforting';
    if (context.emotionalState === 'excited' || context.emotionalState === 'playful') return 'playful';
    if (context.timeOfDay === 'night' || context.emotionalState === 'romantic') return 'romantic';
    return 'casual';
  }
  
  private generateFollowUpSuggestions(context: ContentContext, tone: string): string[] {
    const suggestions = [];
    
    if (context.emotionalState === 'anxious') {
      suggestions.push('Offer reassurance', 'Ask what\'s worrying her', 'Suggest calming activity');
    } else if (context.emotionalState === 'happy') {
      suggestions.push('Ask about her day', 'Share in her excitement', 'Plan something fun');
    } else if (context.emotionalState === 'playful') {
      suggestions.push('Match her energy', 'Suggest a game', 'Be flirty and fun');
    }
    
    // Always include these
    suggestions.push('Use her favorite nickname', 'Be present and attentive', 'Show genuine interest');
    
    return suggestions;
  }
  
  private generateMediaRecommendations(context: ContentContext): string[] {
    const recommendations = [];
    
    if (context.emotionalState === 'anxious') {
      recommendations.push('Calming playlist', 'Comfort photos', 'Voice message');
    } else if (context.emotionalState === 'happy') {
      recommendations.push('Upbeat playlist', 'Happy memories', 'Celebration video');
    } else if (context.emotionalState === 'romantic') {
      recommendations.push('Love songs', 'Romantic photos', 'Sweet voice note');
    }
    
    return recommendations;
  }
  
  // EXPORT METHODS
  generateContentForContext(type: 'greeting' | 'quest' | 'coupon' | 'comfort' | 'celebration', subtype: string, context: ContentContext): PersonalizedContent {
    switch (type) {
      case 'greeting':
        return this.generatePersonalizedGreeting(context);
      case 'quest':
        return this.generateQuestDescription(subtype, context);
      case 'coupon':
        return this.generateCouponDescription(subtype, context);
      case 'comfort':
        return this.generateComfortResponse(subtype, context);
      case 'celebration':
        return this.generateCelebrationResponse(subtype, context);
      default:
        return {
          text: `Hey ${this.selectContextualNickname(context)}, you're amazing! 💕`,
          tone: 'loving',
          nickname: this.selectContextualNickname(context),
          emotionalWeight: 70,
          followUpSuggestions: [],
          mediaRecommendations: []
        };
    }
  }
}

// Singleton instance
export const contentEngine = new ContentPersonalizationEngine();