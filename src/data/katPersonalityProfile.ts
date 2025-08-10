// Kat's Complete Personality Profile - Production Ready
// Generated from comprehensive chat analysis

export interface PersonalityProfile {
  identity: {
    fullName: string;
    preferredName: string;
    coreNicknames: string[];
    biography: string;
    ultimateDesire: string;
  };
  sensoryProfile: {
    senseRanking: Record<string, number>;
    texturePreferences: {
      loves: string[];
      hates: string[];
    };
    scentTriggers: Record<string, string>;
    colorPalettes: string[];
    ambientVibes: string[];
  };
  temperament: {
    moodPredictability: number;
    sleepStyle: string;
    routineDisruption: string;
    energyPeak: string;
    rechargeMethod: string;
  };
  emotionalLandscape: {
    upsetSequence: string[];
    primaryTrigger: string;
    cryingPattern: string;
    hardestEmotion: string;
    apologyNeeds: string;
    forgivenessStyle: string;
  };
  loveLanguages: Record<string, number>;
  intimacyProfile: {
    smallestRomanticGesture: string;
    pursuitStyle: string;
    sexualFrequency: string;
    nonSexualAffection: string;
    publicAffection: string;
  };
  conflictStyle: {
    fightStyle: string;
    argumentGoal: string;
    instantCalm: string;
    defensiveTrigger: string;
    closureNeeds: string;
    forgivenessShow: string;
  };
  bigFiveTraits: Record<string, number>;
  attachmentStyle: string;
  humorStyle: Record<string, number>;
  quirks: string[];
  petPeeves: Record<string, number>;
}

export const katPersonalityProfile: PersonalityProfile = {
  identity: {
    fullName: "Kaitlyn Gabrielle Adrianto",
    preferredName: "Kat",
    coreNicknames: ["baby", "princess", "beauty", "bunny", "pretty baby", "my girl", "angel", "sunshine", "kitten"],
    biography: "A deeply passionate and creative girl whose world revolves around the intense, all-consuming love she has for her boyfriend, navigating the turbulent waters of youth and a long-distance relationship",
    ultimateDesire: "To be physically with you, wherever you are - you are her safe space and everything"
  },
  
  sensoryProfile: {
    senseRanking: {
      sight: 95,
      touch: 90,
      sound: 85,
      smell: 80,
      taste: 60
    },
    texturePreferences: {
      loves: ["soft", "smooth", "clean", "plushies", "blankets"],
      hates: ["dirty", "icky", "greasy", "sticky"]
    },
    scentTriggers: {
      safe: "Your perfume (Asad Lattafa)",
      aroused: "Your natural scent, sweat, intimate smells",
      nostalgic: "Your perfume - triggers memories"
    },
    colorPalettes: [
      "Baby Pink + White + Soft Gold (primary aesthetic)",
      "Cozy Warm Neutrals (cream, beige, warm lighting)",
      "Dramatic Black + Red (intense/sexual aesthetic)"
    ],
    ambientVibes: [
      "Cozy Cocoon: bed + rain + movies + plushies + complete safety",
      "Playful Chaos: gaming + laughing + teasing + high energy",
      "Intense Passion: private + dimly lit + deep connection"
    ]
  },

  temperament: {
    moodPredictability: 3,
    sleepStyle: "free-flow but dependent on you",
    routineDisruption: "gets grumpy, frustrated, overwhelmed",
    energyPeak: "nights",
    rechargeMethod: "passive rest while connected to you"
  },

  emotionalLandscape: {
    upsetSequence: ["react emotionally", "retreat/go silent", "reason later"],
    primaryTrigger: "feeling unseen, ignored, or deprioritized by you",
    cryingPattern: "immediate physical response, tears follow instantly",
    hardestEmotion: "assertive anger - manifests as sadness/frustration",
    apologyNeeds: "profound reassurance + patient explanation + unconditional love confirmation",
    forgivenessStyle: "quick surface forgiveness but holds emotional memory"
  },

  loveLanguages: {
    qualityTime: 95,
    wordsOfAffirmation: 90,
    physicalTouch: 85,
    actsOfService: 80,
    gifts: 60
  },

  intimacyProfile: {
    smallestRomanticGesture: "waking up to wall of good morning texts",
    pursuitStyle: "wants to be pursued",
    sexualFrequency: "very high and spontaneous",
    nonSexualAffection: "cuddling - ultimate comfort and safety",
    publicAffection: "turn-on but context-dependent"
  },

  conflictStyle: {
    fightStyle: "emotional then avoidant",
    argumentGoal: "to be understood over winning",
    instantCalm: "You're my baby",
    defensiveTrigger: "dismissing her feelings",
    closureNeeds: "immediate - hates sleeping angry",
    forgivenessShow: "energy and affection return completely"
  },

  bigFiveTraits: {
    openness: 85,
    conscientiousness: 45,
    extraversion: 25,
    agreeableness: 85,
    neuroticism: 95
  },

  attachmentStyle: "anxious-preoccupied",
  
  humorStyle: {
    silly: 90,
    absurd: 85,
    playfulAggressive: 80,
    sarcastic: 70,
    dark: 10,
    puns: 40
  },

  quirks: [
    "keyboard smashing for emotions",
    "emoji storms", 
    "reassurance seeking",
    "spontaneous I love yous",
    "feeling scales (1-10)",
    "iffy moods",
    "obsession with cute things",
    "sleep dependent on your online status"
  ],

  petPeeves: {
    ignored: 100,
    noUpdates: 95,
    brokenPromises: 95,
    dismissiveness: 90
  }
};

// Utility functions for using the profile
export const getRandomNickname = (): string => {
  const nicknames = katPersonalityProfile.identity.coreNicknames;
  return nicknames[Math.floor(Math.random() * nicknames.length)];
};

export const getPersonalizedGreeting = (): string => {
  const nickname = getRandomNickname();
  const hour = new Date().getHours();
  
  // Time-aware greetings based on her schedule (morning person, 9pm bedtime)
  if (hour >= 6 && hour < 12) {
    const morningGreetings = [
      `Good morning, beautiful ${nickname}! ✨`,
      `Morning sunshine! My gorgeous ${nickname} is awake! 💕`,
      `Rise and shine, ${nickname}! Ready to start our adventure?`,
      `Good morning, my sweet ${nickname}! You're going to have an amazing day 🌅`
    ];
    return morningGreetings[Math.floor(Math.random() * morningGreetings.length)];
  } else if (hour >= 12 && hour < 17) {
    const afternoonGreetings = [
      `Good afternoon, ${nickname}! How's your day going, love?`,
      `Hey there, beautiful ${nickname}! Hope you're having a wonderful day 💗`,
      `Afternoon, my gorgeous ${nickname}! You're looking absolutely stunning 🌸`
    ];
    return afternoonGreetings[Math.floor(Math.random() * afternoonGreetings.length)];
  } else if (hour >= 17 && hour < 21) {
    const eveningGreetings = [
      `Evening, my gorgeous ${nickname}! Time for some cozy moments together 💕`,
      `Good evening, beautiful ${nickname}! Ready for some fun quests? ✨`,
      `Hey ${nickname}! Perfect time for our evening adventures 🌙`
    ];
    return eveningGreetings[Math.floor(Math.random() * eveningGreetings.length)];
  } else {
    const nightGreetings = [
      `Sweet dreams, my precious ${nickname} 🌙💕`,
      `Goodnight, beautiful ${nickname}! Dream of our adventures together ✨`,
      `Sleep tight, ${nickname}! You're my everything 💗`
    ];
    return nightGreetings[Math.floor(Math.random() * nightGreetings.length)];
  }
};

export const shouldShowComfortMode = (userMood?: string): boolean => {
  const comfortTriggers = ['sad', 'anxious', 'upset', 'crying', 'overwhelmed'];
  return userMood ? comfortTriggers.some(trigger => userMood.toLowerCase().includes(trigger)) : false;
};

export const getPersonalityMatchScore = (item: any): number => {
  // Score items based on how well they match Kat's personality
  let score = 0;
  
  // Love language matching
  if (item.category === 'qualityTime') score += katPersonalityProfile.loveLanguages.qualityTime * 0.3;
  if (item.category === 'wordsOfAffirmation') score += katPersonalityProfile.loveLanguages.wordsOfAffirmation * 0.3;
  if (item.category === 'physicalTouch') score += katPersonalityProfile.loveLanguages.physicalTouch * 0.3;
  
  // Sensory preferences
  if (item.tags?.includes('soft') || item.tags?.includes('cozy')) score += 20;
  if (item.tags?.includes('pink') || item.tags?.includes('cute')) score += 15;
  
  // Attachment style considerations
  if (item.tags?.includes('reassurance') || item.tags?.includes('comfort')) score += 25;
  
  return Math.min(score, 100);
};