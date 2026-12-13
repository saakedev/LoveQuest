import type { UserProfile } from '@/components/ProfileAuth';

export interface FilteredContent {
  title: string;
  description: string;
  question: string;
  hints: string[];
  isVisible: boolean;
}

export class ContentFilter {
  private profile: UserProfile;

  constructor(profile: UserProfile) {
    this.profile = profile;
  }

  // NSFW/Intimate content keywords
  private intimateKeywords = [
    'intimate', 'sexy', 'bedroom', 'kiss', 'touch', 'body', 'desire',
    'passion', 'romantic evening', 'private', 'sensual', 'cuddle',
    'physical', 'attraction', 'chemistry', 'flirt', 'tease'
  ];

  // Personal/Private keywords (for clean mode)
  private personalKeywords = [
    'bunny', 'princess', 'sweetheart', 'baby', 'kitten', 'angel',
    'our relationship', 'boyfriend', 'girlfriend', 'love you',
    'miss you', 'together', 'visit', 'distance', 'anniversary'
  ];

  /** True for the family profile, which should see no nicknames or intimate items. */
  isCleanMode(): boolean {
    return this.profile.mode === 'clean';
  }

  filterQuest(quest: any): FilteredContent {
    if (this.profile.mode === 'intimate') {
      // Intimate mode: Show everything as-is
      return {
        title: quest.title,
        description: quest.description,
        question: quest.question,
        hints: quest.hints,
        isVisible: true
      };
    }

    // Clean mode: Filter content
    return {
      title: this.cleanTitle(quest.title),
      description: this.cleanDescription(quest.description),
      question: this.cleanQuestion(quest.question),
      hints: this.cleanHints(quest.hints),
      isVisible: this.isQuestAppropriate(quest)
    };
  }

  private cleanTitle(title: string): string {
    if (this.profile.mode === 'intimate') return title;

    // Replace intimate/personal terms with generic ones
    let cleaned = title;
    
    // Replace nicknames
    cleaned = cleaned.replace(/\b(bunny|princess|sweetheart|baby|kitten|angel|sunshine)\b/gi, 'friend');
    
    // Replace intimate terms
    cleaned = cleaned.replace(/\b(intimate|sexy|romantic evening)\b/gi, 'special');
    cleaned = cleaned.replace(/\b(boyfriend|girlfriend)\b/gi, 'partner');
    
    // Remove birthday/anniversary references
    cleaned = cleaned.replace(/birthday|anniversary/gi, 'celebration');
    
    return cleaned;
  }

  private cleanDescription(description: string): string {
    if (this.profile.mode === 'intimate') return description;

    let cleaned = description;
    
    // Replace personal pronouns and relationships
    cleaned = cleaned.replace(/\b(my|our)\s+(bunny|princess|sweetheart|baby|kitten|angel|sunshine)\b/gi, 'friend');
    cleaned = cleaned.replace(/\b(boyfriend|girlfriend)\b/gi, 'partner');
    cleaned = cleaned.replace(/\bI love you\b/gi, 'you\'re appreciated');
    cleaned = cleaned.replace(/\bmiss you\b/gi, 'thinking of you');
    
    // Remove intimate content
    cleaned = cleaned.replace(/\b(intimate|sexy|romantic|passion|desire)\b/gi, 'special');
    cleaned = cleaned.replace(/\b(kiss|cuddle|touch|physical)\b/gi, 'connect');
    
    // Remove LDR references
    cleaned = cleaned.replace(/long.distance|distance|visit/gi, 'connection');
    
    // Remove specific dates/events
    cleaned = cleaned.replace(/birthday|anniversary|October 16/gi, 'special day');
    
    return cleaned;
  }

  private cleanQuestion(question: string): string {
    if (this.profile.mode === 'intimate') return question;

    let cleaned = question;
    
    // Apply same cleaning as description
    cleaned = cleaned.replace(/\b(my|our)\s+(bunny|princess|sweetheart|baby|kitten|angel|sunshine)\b/gi, 'friend');
    cleaned = cleaned.replace(/\b(boyfriend|girlfriend)\b/gi, 'partner');
    cleaned = cleaned.replace(/\bI love you\b/gi, 'you\'re appreciated');
    cleaned = cleaned.replace(/\b(intimate|sexy|romantic)\b/gi, 'special');
    
    return cleaned;
  }

  private cleanHints(hints: string[]): string[] {
    if (this.profile.mode === 'intimate') return hints;

    return hints.map(hint => {
      let cleaned = hint;
      cleaned = cleaned.replace(/\b(intimate|sexy|romantic)\b/gi, 'special');
      cleaned = cleaned.replace(/\b(boyfriend|girlfriend)\b/gi, 'partner');
      cleaned = cleaned.replace(/\b(kiss|cuddle|touch)\b/gi, 'connect');
      return cleaned;
    });
  }

  private isQuestAppropriate(quest: any): boolean {
    if (this.profile.mode === 'intimate') return true;

    const content = `${quest.title} ${quest.description} ${quest.question}`.toLowerCase();
    
    // Hide quests with too much intimate content
    const intimateCount = this.intimateKeywords.filter(keyword => 
      content.includes(keyword.toLowerCase())
    ).length;
    
    // Hide if more than 2 intimate keywords
    return intimateCount <= 2;
  }

  filterCoupon(coupon: any): FilteredContent {
    if (this.profile.mode === 'intimate') {
      return {
        title: coupon.title,
        description: coupon.description,
        question: '', // Coupons don't have questions
        hints: [],
        isVisible: true
      };
    }

    // Clean mode: Filter intimate coupons. The intimate category and anything that
    // needs consent are hidden outright, since their wording doesn't always contain a
    // keyword (the bath guide only says "romantic").
    const content = `${coupon.title} ${coupon.description}`.toLowerCase();
    const hasIntimateContent =
      coupon.category === 'intimate' ||
      coupon.requiresConsent === true ||
      this.intimateKeywords.some(keyword => content.includes(keyword.toLowerCase()));

    if (hasIntimateContent) {
      return {
        title: coupon.title,
        description: coupon.description,
        question: '',
        hints: [],
        isVisible: false // Hide intimate coupons in clean mode
      };
    }

    return {
      title: this.cleanTitle(coupon.title),
      description: this.cleanDescription(coupon.description),
      question: '',
      hints: [],
      isVisible: true
    };
  }

  // Get appropriate greeting based on mode
  getGreeting(): string {
    if (this.profile.mode === 'intimate') {
      const greetings = [
        "Good morning, my beautiful princess! 💕",
        "Hey there, gorgeous sweetheart! ✨",
        "Hello, my lovely bunny! 🌸",
        "Hi beautiful angel! 💖"
      ];
      return greetings[Math.floor(Math.random() * greetings.length)];
    }

    // Clean mode greetings
    const cleanGreetings = [
      "Welcome to your adventure! 🌟",
      "Ready for some fun activities? ✨",
      "Let's explore together! 🎯",
      "Time for your next challenge! 🏆"
    ];
    return cleanGreetings[Math.floor(Math.random() * cleanGreetings.length)];
  }

  // Get mode-appropriate colors
  getThemeColors() {
    if (this.profile.mode === 'intimate') {
      return {
        primary: 'from-pink-500 to-purple-500',
        secondary: 'from-rose-400 to-pink-400',
        accent: 'pink-200',
        background: 'from-pink-50 via-purple-50 to-indigo-50'
      };
    }

    return {
      primary: 'from-blue-500 to-green-500',
      secondary: 'from-teal-400 to-blue-400',
      accent: 'blue-200',
      background: 'from-blue-50 via-teal-50 to-green-50'
    };
  }
}

// Global content filter instance
let contentFilter: ContentFilter | null = null;

export const initializeContentFilter = (profile: UserProfile) => {
  contentFilter = new ContentFilter(profile);
};

export const getContentFilter = (): ContentFilter | null => {
  return contentFilter;
};