// Kat's personality profile and personalized content
export const PERSONALITY_PROFILE = {
  // Preferred nicknames in order of preference (Kat's favorites)
  nicknames: [
    'sweetheart',
    'princess', 
    'beauty',
    'bunny',
    'pretty baby',
    'angel',
    'sunshine',
    'kitten',
    'baby',
    'love',
    'babe',
    'darling',
    'honey'
  ],
  
  // Love language priorities (0-100)
  loveLanguages: {
    qualityTime: 95,
    wordsOfAffirmation: 90,
    physicalTouch: 85,
    actsOfService: 80,
    gifts: 60
  },
  
  // Communication style preferences
  communicationStyle: {
    tone: 'supportive and reassuring',
    humor: 'playful when appropriate',
    attachmentStyle: 'anxious-preoccupied',
    needsReassurance: true
  },
  
  // Color preferences
  colorPalette: {
    primary: 'blush pink',
    secondary: 'baby pink', 
    accent: 'deep winter colors'
  },
  
  // LDR context
  relationshipContext: {
    isLongDistance: true,
    userTimezone: 'Asia/Kolkata', // India
    partnerTimezone: 'Asia/Jakarta', // Indonesia
    visitFrequency: 'every 6 months',
    relationshipLength: '2 years',
    anniversaryDate: '2023-10-16'
  }
};

// Nickname rotation utility
export const getNickname = (index?: number): string => {
  if (index !== undefined) {
    return PERSONALITY_PROFILE.nicknames[index % PERSONALITY_PROFILE.nicknames.length];
  }
  
  // Random nickname selection
  const randomIndex = Math.floor(Math.random() * PERSONALITY_PROFILE.nicknames.length);
  return PERSONALITY_PROFILE.nicknames[randomIndex];
};

// Time-based nickname selection
export const getTimeBasedNickname = (): string => {
  const hour = new Date().getHours();
  
  if (hour >= 6 && hour < 12) {
    // Morning: gentle, loving nicknames
    return Math.random() > 0.5 ? 'sunshine' : 'sweetheart';
  } else if (hour >= 12 && hour < 18) {
    // Afternoon: playful nicknames
    return Math.random() > 0.5 ? 'princess' : 'beauty';
  } else if (hour >= 18 && hour < 22) {
    // Evening: intimate nicknames
    return Math.random() > 0.5 ? 'angel' : 'bunny';
  } else {
    // Night: cozy nicknames
    return Math.random() > 0.5 ? 'kitten' : 'pretty baby';
  }
};

// Personalized greeting templates
export const GREETING_TEMPLATES = {
  morning: [
    "Good morning, {nickname}! Ready to start another beautiful day?",
    "Rise and shine, {nickname}! Your smile is my favorite sunrise ☀️",
    "Morning, beautiful {nickname}! Hope you slept well 💕"
  ],
  afternoon: [
    "Hello there, {nickname}! How's your day treating you?",
    "Hey {nickname}, thinking of you in the middle of my day 💭",
    "Afternoon, sweet {nickname}! You're my favorite notification 📱"
  ],
  evening: [
    "Good evening, {nickname}! Ready to unwind together?",
    "Hey {nickname}, you made another day brighter just by being you ✨",
    "Evening, my {nickname}! Can't wait to hear about your day 🌙"
  ],
  night: [
    "Sweet dreams, {nickname}! Dream of us tonight 💤",
    "Goodnight, beautiful {nickname}! Sleep tight 🌙",
    "Rest well, my {nickname}! I'll be thinking of you 💕"
  ]
};

// Special birthday greeting for August 12, 2025
export const getBirthdayGreeting = (): string => {
  const nickname = getTimeBasedNickname();
  const birthdayMessages = [
    `Happy Birthday, my beautiful ${nickname}! 🎂 This whole site is my love letter to you ✨`,
    `It's your special day, ${nickname}! I built this just for you - happy birthday! 🎉💕`,
    `Happy Birthday to the most amazing ${nickname} in the world! Welcome to our digital love story 🌟`,
    `Surprise! Happy Birthday, ${nickname}! Every quest, every coin, every coupon - it's all for you 🎁💖`
  ];
  
  return birthdayMessages[Math.floor(Math.random() * birthdayMessages.length)];
};

// Check if today is birthday (August 12, 2025)
export const isBirthdayToday = (): boolean => {
  const today = new Date();
  return today.getMonth() === 7 && today.getDate() === 12 && today.getFullYear() === 2025; // August is month 7 (0-indexed)
};

// Get personalized greeting based on time
export const getPersonalizedGreeting = (): string => {
  // Special birthday greeting if it's her birthday
  if (isBirthdayToday()) {
    return getBirthdayGreeting();
  }
  
  const hour = new Date().getHours();
  const nickname = getTimeBasedNickname();
  
  let templates: string[];
  if (hour >= 6 && hour < 12) {
    templates = GREETING_TEMPLATES.morning;
  } else if (hour >= 12 && hour < 18) {
    templates = GREETING_TEMPLATES.afternoon;
  } else if (hour >= 18 && hour < 22) {
    templates = GREETING_TEMPLATES.evening;
  } else {
    templates = GREETING_TEMPLATES.night;
  }
  
  const randomTemplate = templates[Math.floor(Math.random() * templates.length)];
  return randomTemplate.replace('{nickname}', nickname);
};

// Quest completion celebration messages
export const CELEBRATION_MESSAGES = {
  encouragement: [
    "You're amazing, {nickname}! That was beautifully done 💕",
    "Perfect as always, {nickname}! You make everything look easy ✨",
    "Incredible work, {nickname}! You never cease to amaze me 🌟"
  ],
  affection: [
    "I love you so much, {nickname}! Thank you for being you 💖",
    "You're my everything, {nickname}! This made my whole day 🥰",
    "My heart is so full, {nickname}! You're absolutely perfect 💕"
  ]
};

// Get celebration message with nickname
export const getCelebrationMessage = (type: 'encouragement' | 'affection' = 'encouragement'): string => {
  const nickname = getNickname();
  const messages = CELEBRATION_MESSAGES[type];
  const randomMessage = messages[Math.floor(Math.random() * messages.length)];
  return randomMessage.replace('{nickname}', nickname);
};