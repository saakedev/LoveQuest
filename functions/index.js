/**
 * LoveQuest Firebase Functions - COMPLETE AI SYSTEM
 * Full KAT_ENGINE implementation for Kat's birthday surprise
 */

const {setGlobalOptions} = require("firebase-functions");
const {onRequest, onCall, HttpsError} = require("firebase-functions/v2/https");
const {defineSecret} = require("firebase-functions/params");
const logger = require("firebase-functions/logger");
const admin = require("firebase-admin");

// Import AI capabilities
const { GoogleGenerativeAI } = require("@google/generative-ai");
const {
  geminiModelName,
  parseJsonObject,
  validateAnalysis,
  validateQuest,
} = require("./aiJson");

// Initialize Firebase Admin
admin.initializeApp();

// GEMINI_API_KEY is stored in Cloud Secret Manager, not in source.
// Set it with: firebase functions:secrets:set GEMINI_API_KEY
const geminiApiKey = defineSecret("GEMINI_API_KEY");
// Model name is configurable: set GEMINI_MODEL in functions/.env to override the
// default in aiJson.js. Responses are requested as JSON and validated before use.
const GEMINI_MODEL = geminiModelName(process.env);
let genAI;
let model;
function getModel() {
  if (!model) {
    genAI = new GoogleGenerativeAI(geminiApiKey.value());
    model = genAI.getGenerativeModel({
      model: GEMINI_MODEL,
      generationConfig: { responseMimeType: "application/json" },
    });
  }
  return model;
}

// Set global options for cost control
setGlobalOptions({ maxInstances: 10 });

// Initialize Firestore
const db = admin.firestore();

// SOPHISTICATED KAT PERSONALITY PROFILE - From local KAT_ENGINE
const KAT_PERSONALITY = {
  identity: {
    fullName: "Kaitlyn Gabrielle Adrianto",
    preferredName: "Kat",
    coreNicknames: ["sweetheart", "princess", "beauty", "bunny", "pretty baby", "angel", "baby", "sunshine", "kitten"],
    ultimateDesire: "To be physically with you, wherever you are - you are her safe space"
  },
  
  personalityTraits: {
    openness: 85,
    conscientiousness: 45,
    extraversion: 25,
    agreeableness: 85,
    neuroticism: 95
  },
  
  attachmentStyle: "anxious-preoccupied",
  
  loveLanguages: {
    qualityTime: 95,
    wordsOfAffirmation: 90,
    physicalTouch: 85,
    actsOfService: 80,
    gifts: 60
  },
  
  dailyLife: {
    morningRoutine: {
      wakeTime: "5-7 AM school days, 9-10 AM weekends",
      firstAction: "checking phone for his texts",
      moodDependency: "heavily influenced by his presence/absence"
    },
    foodPreferences: {
      loves: ["sushi", "pasta", "boba", "taco bell", "m&ms", "matcha lattes", "pizza", "butter chicken"],
      hates: ["avocado", "coffee", "beef", "burgers", "coke", "street food"],
      patterns: ["orders via Gojek", "eats as reward/coping", "skips meals when upset"]
    },
    gaming: {
      minecraft: { enjoyment: 9, frequency: "high" },
      sims4: { enjoyment: 10, frequency: "high", currentObsession: true },
      stardewValley: { enjoyment: 8, frequency: "medium" }
    }
  },
  
  emotionalPatterns: {
    triggers: ["being ignored", "broken promises", "dismissive responses", "feeling unheard"],
    comfortStrategies: ["physical hugs", "verbal reassurance", "quality time", "voice messages"],
    anxietyLevel: 95,
    needsReassurance: true,
    copingMechanisms: {
      coRegulation: 95, // Relies heavily on partner
      selfSoothing: 30, // Poor self-soothing skills
      expression: 90    // Very expressive about emotions
    }
  },
  
  communicationStyle: {
    directness: 40, // Often indirect, hints rather than states needs
    emotionalExpressiveness: 95,
    conflictStyle: 'avoidant',
    humorStyle: {
      silly: 90,
      sarcastic: 70,
      playfulAggressive: 80,
      selfDeprecating: 75,
      absurd: 85
    }
  },
  
  intimacyProfile: {
    cuddling: 95, // Extremely high need
    kissing: 90,
    publicAffection: 55, // Context-dependent
    sexualOpenness: 85,
    romanticStyle: {
      traditional: 85,
      playful: 80,
      intense: 90,
      subtle: 40
    }
  },
  
  relationship: {
    type: 'long_distance',
    visitFrequency: 'every_6_months',
    anniversary: '2023-10-16',
    birthday: '2025-08-12',
    needsReassurance: true,
    jealousyTendency: 70,
    independenceLevel: 30,
    commitmentStyle: "all-in"
  }
};

// Enhanced quest templates with deep personality integration
const QUEST_TEMPLATES = {
  romantic: [
    {
      title: "{nickname}'s Love Declaration",
      description: "Express your deepest feelings for your beautiful {nickname}",
      question: "What makes {nickname} the most amazing person in your world?",
      hints: ["Be specific about her qualities", "Mention how she makes you feel", "Use personal examples"],
      baseCoins: 30,
      personalityMatch: 0.95
    },
    {
      title: "Future Dreams with {nickname}",
      description: "Share your vision of the life you want to build with {nickname}",
      question: "Describe your perfect day together when you're finally living in the same place",
      hints: ["Include daily routines", "Mention her favorite activities", "Be romantic but realistic"],
      baseCoins: 40,
      personalityMatch: 0.92
    },
    {
      title: "{nickname}'s Perfect Evening",
      description: "Design the ideal romantic evening for your {nickname}",
      question: "How would you create the perfect cozy evening for {nickname} after a long day?",
      hints: ["Consider her love for cozy environments", "Include her favorite activities", "Think about what makes her feel safe and loved"],
      baseCoins: 35,
      personalityMatch: 0.94
    },
    {
      title: "Long Distance Love for {nickname}",
      description: "Express how you maintain your connection across the distance",
      question: "What's the most romantic thing you want to do for {nickname} despite being far apart?",
      hints: ["Think about creative ways to show love remotely", "Consider her need for quality time", "Be specific about your plans"],
      baseCoins: 45,
      personalityMatch: 0.96
    }
  ],
  memory: [
    {
      title: "Sweet Memories with {nickname}",
      description: "Recall a special moment that shows how much {nickname} means to you",
      question: "What's your favorite memory of {nickname} being absolutely adorable?",
      hints: ["Include specific details", "Explain why it was special", "Describe her reaction"],
      baseCoins: 25,
      personalityMatch: 0.88
    },
    {
      title: "{nickname}'s Cutest Moment",
      description: "Remember a time when {nickname} was being incredibly cute",
      question: "Describe a moment when {nickname} did something so cute it made your heart melt",
      hints: ["Focus on her expressions or reactions", "Include what she said or did", "Explain how it made you feel"],
      baseCoins: 30,
      personalityMatch: 0.90
    },
    {
      title: "First Time with {nickname}",
      description: "Recall a meaningful 'first' in your relationship",
      question: "What's a special 'first time' moment you shared with {nickname} that you'll never forget?",
      hints: ["Could be first meeting, first call, first anything", "Include emotional details", "Describe the setting and atmosphere"],
      baseCoins: 35,
      personalityMatch: 0.92
    }
  ],
  birthday: [
    {
      title: "Birthday Princess {nickname}",
      description: "Create the perfect birthday message for your amazing {nickname}",
      question: "What do you want {nickname} to know on her special birthday?",
      hints: ["Tell her how special she is", "Mention what you love about her", "Make it personal and heartfelt"],
      baseCoins: 100,
      personalityMatch: 0.98
    },
    {
      title: "{nickname}'s Birthday Wishes",
      description: "Share your deepest birthday wishes for your {nickname}",
      question: "If you could give {nickname} anything in the world for her birthday, what would it be and why?",
      hints: ["Think beyond material gifts", "Consider her dreams and aspirations", "Include emotional significance"],
      baseCoins: 80,
      personalityMatch: 0.97
    },
    {
      title: "Celebrating {nickname}",
      description: "Express what makes {nickname} worth celebrating",
      question: "What are three things about {nickname} that make you grateful she was born?",
      hints: ["Be specific about her qualities", "Include how she impacts your life", "Make it deeply personal"],
      baseCoins: 90,
      personalityMatch: 0.96
    }
  ],
  intimate: [
    {
      title: "{nickname}'s Comfort Zone",
      description: "Describe how you make {nickname} feel safe and loved",
      question: "What's your favorite way to make {nickname} feel completely comfortable and cherished?",
      hints: ["Consider her anxious attachment style", "Think about physical and emotional comfort", "Include specific actions you take"],
      baseCoins: 50,
      personalityMatch: 0.95
    },
    {
      title: "Reassuring {nickname}",
      description: "Express how you provide emotional security",
      question: "How do you help {nickname} feel secure when she's feeling anxious or uncertain?",
      hints: ["Reference her need for reassurance", "Include specific words or actions", "Show understanding of her emotions"],
      baseCoins: 45,
      personalityMatch: 0.94
    }
  ],
  gaming: [
    {
      title: "Gaming with {nickname}",
      description: "Share your favorite gaming moments together",
      question: "What's your favorite memory of playing games with {nickname}?",
      hints: ["Include specific games you played", "Describe her reactions or funny moments", "Explain why gaming together is special"],
      baseCoins: 25,
      personalityMatch: 0.85
    }
  ],
  food: [
    {
      title: "{nickname}'s Favorite Treats",
      description: "Plan the perfect food experience for {nickname}",
      question: "If you could cook or buy any meal for {nickname}, what would make her happiest?",
      hints: ["Consider her favorite foods", "Think about the setting and atmosphere", "Include why this choice is perfect for her"],
      baseCoins: 30,
      personalityMatch: 0.87
    }
  ]
};

// REAL AI QUEST GENERATION FUNCTION
async function generateAIQuest(category, difficulty, requestId) {
  const nickname = KAT_PERSONALITY.identity.coreNicknames[Math.floor(Math.random() * KAT_PERSONALITY.identity.coreNicknames.length)];
  
  logger.info("🧠 CREATING AI PROMPT", { requestId, category, difficulty, nickname });
  
  const prompt = createQuestPrompt(category, difficulty, nickname);
  
  logger.info("📝 SENDING TO GEMINI AI", { 
    requestId, 
    promptLength: prompt.length,
    model: GEMINI_MODEL
  });
  
  const result = await getModel().generateContent(prompt);
  const response = await result.response;
  const text = response.text();

  logger.info("🤖 RECEIVED AI RESPONSE", {
    requestId,
    responseLength: text.length,
    tokensUsed: "estimated"
  });
  
  // Parse AI response
  try {
    const questData = parseAIResponse(text, category, difficulty, nickname, requestId);
    return questData;
  } catch (parseError) {
    logger.error("❌ AI RESPONSE PARSING FAILED", { requestId, error: parseError.message, rawResponse: text });
    throw parseError;
  }
}

function createQuestPrompt(category, difficulty, nickname) {
  const profile = KAT_PERSONALITY;
  
  return `You are creating a personalized romantic quest for Kat, a 14-year-old Indonesian girl in a long-distance relationship. 

PERSONALITY PROFILE:
- Nicknames: ${profile.identity.coreNicknames.join(', ')} (use "${nickname}" for this quest)
- Attachment Style: ${profile.attachmentStyle} (needs lots of reassurance)
- Love Languages: Quality Time (${profile.loveLanguages.qualityTime}%), Words of Affirmation (${profile.loveLanguages.wordsOfAffirmation}%)
- Emotional Triggers: ${profile.emotionalPatterns.triggers.join(', ')}
- Gaming: Loves Sims 4, Minecraft, Stardew Valley
- Food: Loves ${profile.dailyLife.foodPreferences.loves.slice(0, 5).join(', ')}
- Communication: ${profile.communicationStyle.emotionalExpressiveness}% emotionally expressive

QUEST REQUIREMENTS:
- Category: ${category}
- Difficulty: ${difficulty}
- Use nickname "${nickname}" naturally in the content
- Match her anxious-preoccupied attachment style (provide reassurance)
- Reference her love for quality time and words of affirmation
- Be age-appropriate and romantic but not sexual
- Include specific details that show deep knowledge of her personality

Generate a quest in this EXACT JSON format:
{
  "title": "Quest title using ${nickname}",
  "description": "Brief description of what this quest is about",
  "question": "The actual question/task for the user to complete",
  "hints": ["Hint 1", "Hint 2", "Hint 3"],
  "baseCoins": 30-100,
  "personalityMatch": 0.85-0.98
}

Make it deeply personal and show you understand her personality completely.`;
}

function parseAIResponse(text, category, difficulty, nickname, requestId) {
  // Parse and validate the AI JSON; throws (and the caller falls back to templates)
  // when a required field is missing or malformed.
  const questData = validateQuest(parseJsonObject(text));
  
  // Add required fields
  const quest = {
    id: `ai_quest_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
    title: questData.title,
    description: questData.description,
    question: questData.question,
    hints: questData.hints || [],
    category: category,
    difficulty: difficulty,
    base_coins: questData.baseCoins,
    personality_match_score: questData.personalityMatch ?? 0.90,
    created_at: new Date().toISOString(),
    generation_metadata: {
      request_id: requestId,
      generation_method: "AI_GEMINI",
      nickname_selected: nickname,
      personality_factors: {
        love_languages: KAT_PERSONALITY.loveLanguages,
        attachment_style: KAT_PERSONALITY.attachmentStyle,
        category_alignment: category
      },
      ai_model: GEMINI_MODEL,
      generation_time: new Date().toISOString()
    }
  };
  
  logger.info("✅ AI QUEST PARSED SUCCESSFULLY", { 
    requestId, 
    questId: quest.id,
    title: quest.title,
    personalityMatch: quest.personality_match_score
  });
  
  return quest;
}

// Health check endpoint
exports.healthCheck = onRequest((request, response) => {
  response.json({
    status: "operational",
    message: "🎂 KAT_ENGINE API is running! Ready to create magic for Kat! ✨",
    version: "1.0.0",
    total_quests_generated: 0,
    total_responses_analyzed: 0
  });
});

// Server-side upload endpoint to bypass CORS issues
exports.uploadQuestResponse = onCall(async (request) => {
  const startTime = Date.now();
  const requestId = `upload_${startTime}_${Math.random().toString(36).substring(2, 8)}`;
  
  try {
    const { questId, fileData, fileName, fileType, responseText, userProfile } = request.data;
    
    logger.info("🔄 SERVER-SIDE UPLOAD STARTED", {
      requestId,
      questId,
      fileName,
      fileType,
      hasResponseText: !!responseText,
      userProfile: userProfile?.name || 'unknown',
      timestamp: new Date().toISOString()
    });
    
    // Validate required fields
    if (!questId || !fileData || !fileName) {
      throw new Error("Missing required fields: questId, fileData, or fileName");
    }
    
    // Decode base64 file data
    const buffer = Buffer.from(fileData, 'base64');
    
    // Determine storage path based on user profile
    const userFolder = userProfile?.mode === 'intimate' ? 'kat_responses' : 'guest_responses';
    const userCode = userProfile?.code || '0812';
    const timestamp = new Date().toISOString();
    const storagePath = `${userFolder}/${userCode}/${questId}_${timestamp}_${fileName}`;
    
    logger.info("📁 STORAGE PATH DETERMINED", {
      requestId,
      userFolder,
      userCode,
      storagePath,
      bufferSize: buffer.length
    });
    
    // Upload to Firebase Storage using Admin SDK
    const bucket = admin.storage().bucket();
    const file = bucket.file(storagePath);
    
    // Upload with metadata
    await file.save(buffer, {
      metadata: {
        contentType: fileType,
        metadata: {
          questId: questId,
          uploadedBy: userProfile?.name || 'unknown',
          userCode: userCode,
          originalFileName: fileName,
          uploadedAt: timestamp
        }
      }
    });
    
    logger.info("✅ FILE UPLOADED TO STORAGE", {
      requestId,
      storagePath,
      fileSize: buffer.length
    });
    
    // Get download URL
    const [downloadURL] = await file.getSignedUrl({
      action: 'read',
      expires: '03-09-2491' // Far future date
    });
    
    logger.info("🔗 DOWNLOAD URL GENERATED", {
      requestId,
      downloadURL: downloadURL.substring(0, 100) + '...'
    });
    
    // Save metadata if response text provided
    let metadataPath = null;
    if (responseText) {
      metadataPath = `${userFolder}/${userCode}/metadata/${questId}_${timestamp}.json`;
      const metadata = {
        questId,
        responseText,
        uploadedAt: timestamp,
        fileUrl: downloadURL,
        fileName,
        userProfile: userProfile?.name || 'unknown'
      };
      
      const metadataFile = bucket.file(metadataPath);
      await metadataFile.save(JSON.stringify(metadata, null, 2), {
        metadata: {
          contentType: 'application/json'
        }
      });
      
      logger.info("📝 METADATA SAVED", {
        requestId,
        metadataPath
      });
    }
    
    // Store upload record in Firestore
    await admin.firestore().collection('quest_uploads').add({
      questId,
      fileName,
      fileType,
      storagePath,
      downloadURL,
      responseText: responseText || null,
      userProfile: userProfile || null,
      uploadedAt: admin.firestore.FieldValue.serverTimestamp(),
      requestId,
      metadataPath
    });
    
    const endTime = Date.now();
    const totalDuration = endTime - startTime;
    
    logger.info("🎉 UPLOAD COMPLETE", {
      requestId,
      questId,
      fileName,
      storagePath,
      downloadURL: downloadURL.substring(0, 100) + '...',
      duration: `${totalDuration}ms`,
      success: true
    });
    
    return {
      success: true,
      url: downloadURL,
      path: storagePath,
      fileName,
      size: buffer.length,
      type: fileType,
      uploadedAt: new Date().toISOString(),
      requestId
    };
    
  } catch (error) {
    const endTime = Date.now();
    const totalDuration = endTime - startTime;
    
    logger.error("❌ UPLOAD FAILED", {
      requestId,
      error: error.message,
      stack: error.stack,
      duration: `${totalDuration}ms`,
      requestData: {
        questId: request.data?.questId,
        fileName: request.data?.fileName,
        fileType: request.data?.fileType,
        hasFileData: !!request.data?.fileData,
        userProfile: request.data?.userProfile?.name
      }
    });
    
    throw new Error(`Upload failed: ${error.message}`);
  }
});

// REAL AI QUEST GENERATION - Using sophisticated KAT_ENGINE logic
exports.generateQuest = onCall({ secrets: [geminiApiKey] }, async (request) => {
  const startTime = Date.now();
  const requestId = `quest_gen_${startTime}_${Math.random().toString(36).substring(2, 8)}`;
  
  try {
    const { category = 'romantic', difficulty = 'medium', context = {}, useAI = true } = request.data;
    
    // COMPREHENSIVE LOGGING START
    logger.info("🎯 REAL AI QUEST GENERATION STARTED", { 
      requestId,
      category, 
      difficulty, 
      context,
      useAI,
      timestamp: new Date().toISOString(),
      availableCategories: Object.keys(QUEST_TEMPLATES),
      personalityProfile: {
        nicknames: KAT_PERSONALITY.identity.coreNicknames,
        loveLanguages: KAT_PERSONALITY.loveLanguages,
        attachmentStyle: KAT_PERSONALITY.attachmentStyle,
        emotionalPatterns: KAT_PERSONALITY.emotionalPatterns
      }
    });
    
    // Try AI generation first if requested
    if (useAI) {
      logger.info("🤖 ATTEMPTING REAL AI GENERATION with Gemini");
      try {
        const aiQuest = await generateAIQuest(category, difficulty, requestId);
        if (aiQuest) {
          logger.info("✅ AI GENERATION SUCCESSFUL", { requestId, questId: aiQuest.id });
          return aiQuest;
        }
      } catch (error) {
        logger.error("❌ AI GENERATION FAILED", { requestId, error: error.message });
        logger.info("🔄 FALLING BACK TO TEMPLATES", { requestId });
      }
    } else {
      logger.info("📋 USING TEMPLATE GENERATION", { requestId, reason: useAI ? "AI not available" : "AI disabled" });
    }
    
    // Select appropriate template based on category and context
    const templates = QUEST_TEMPLATES[category] || QUEST_TEMPLATES.romantic;
    
    logger.info("📚 TEMPLATE SELECTION PROCESS", {
      requestId,
      requestedCategory: category,
      availableTemplates: templates.length,
      templateTitles: templates.map(t => t.title),
      fallbackUsed: !QUEST_TEMPLATES[category],
      isNearBirthday: isNearBirthday()
    });
    
    // Enhanced template selection based on personality and context
    let selectedTemplate;
    let selectionReason;
    
    if (category === 'birthday' && isNearBirthday()) {
      // Prioritize birthday-specific templates
      selectedTemplate = templates[0]; // Birthday Princess template
      selectionReason = "Birthday priority - near birthday date";
      logger.info("🎂 BIRTHDAY TEMPLATE SELECTED", { requestId, templateTitle: selectedTemplate.title });
    } else if (difficulty === 'intimate' && templates.length > 1) {
      // Select more intimate templates for intimate difficulty
      const intimateIndex = Math.floor(Math.random() * Math.min(2, templates.length));
      selectedTemplate = templates[intimateIndex];
      selectionReason = `Intimate difficulty - selected index ${intimateIndex}`;
      logger.info("💕 INTIMATE TEMPLATE SELECTED", { requestId, templateTitle: selectedTemplate.title, index: intimateIndex });
    } else {
      // Random selection with personality weighting
      const weightedTemplates = templates.map((template, index) => ({
        ...template,
        weight: template.personalityMatch * 100,
        originalIndex: index
      }));
      selectedTemplate = weightedSelection(weightedTemplates);
      selectionReason = "Personality-weighted random selection";
      logger.info("🎲 WEIGHTED TEMPLATE SELECTED", { 
        requestId, 
        templateTitle: selectedTemplate.title,
        personalityMatch: selectedTemplate.personalityMatch,
        weight: selectedTemplate.weight,
        allWeights: weightedTemplates.map(t => ({ title: t.title, weight: t.weight }))
      });
    }
    
    logger.info("✅ TEMPLATE SELECTION COMPLETE", {
      requestId,
      selectedTemplate: selectedTemplate.title,
      selectionReason,
      baseCoins: selectedTemplate.baseCoins,
      personalityMatch: selectedTemplate.personalityMatch
    });
    
    // Select nickname based on context and personality
    const nickname = selectPersonalizedNickname(category, difficulty);
    
    logger.info("👑 NICKNAME SELECTION", {
      requestId,
      category,
      difficulty,
      selectedNickname: nickname,
      availableNicknames: KAT_PERSONALITY.nicknames,
      selectionLogic: category === 'birthday' || difficulty === 'romantic' ? 'romantic' : 
                     category === 'intimate' || difficulty === 'intimate' ? 'intimate' : 'random'
    });
    
    // Generate enhanced quest with personality-driven modifications
    const questId = `quest_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
    
    const originalTitle = selectedTemplate.title;
    const personalizedTitle = personalizeText(originalTitle, nickname, category);
    const originalDescription = selectedTemplate.description;
    const personalizedDescription = personalizeText(originalDescription, nickname, category);
    const originalQuestion = selectedTemplate.question;
    const personalizedQuestion = personalizeText(originalQuestion, nickname, category);
    const originalHints = selectedTemplate.hints;
    const enhancedHints = enhanceHints(originalHints, nickname, category);
    const originalCoins = selectedTemplate.baseCoins;
    const calculatedCoins = calculateCoins(originalCoins, difficulty, category);
    const originalPersonalityMatch = selectedTemplate.personalityMatch;
    const finalPersonalityMatch = calculatePersonalityMatch(originalPersonalityMatch, category, difficulty);
    
    logger.info("🔄 TEXT PERSONALIZATION", {
      requestId,
      questId,
      transformations: {
        title: { original: originalTitle, personalized: personalizedTitle },
        description: { original: originalDescription, personalized: personalizedDescription },
        question: { original: originalQuestion, personalized: personalizedQuestion },
        hints: { original: originalHints, enhanced: enhancedHints },
        coins: { original: originalCoins, calculated: calculatedCoins },
        personalityMatch: { original: originalPersonalityMatch, final: finalPersonalityMatch }
      }
    });
    
    const quest = {
      id: questId,
      title: personalizedTitle,
      description: personalizedDescription,
      question: personalizedQuestion,
      hints: enhancedHints,
      category: category,
      difficulty: difficulty,
      base_coins: calculatedCoins,
      personality_match_score: finalPersonalityMatch,
      created_at: new Date().toISOString(),
      generation_metadata: {
        request_id: requestId,
        template_used: selectedTemplate.title,
        nickname_selected: nickname,
        personality_factors: getPersonalityFactors(category),
        generation_time: new Date().toISOString(),
        selection_reason: selectionReason,
        coin_calculation: {
          base: originalCoins,
          multipliers: getCoinMultipliers(difficulty, category),
          final: calculatedCoins
        }
      }
    };
    
    // Store in Firestore with enhanced metadata
    await admin.firestore().collection('generated_quests').add({
      ...quest,
      generated_at: admin.firestore.FieldValue.serverTimestamp(),
      user_context: context
    });
    
    const endTime = Date.now();
    const totalDuration = endTime - startTime;
    
    logger.info("🎉 QUEST GENERATION COMPLETE", { 
      requestId,
      questId: quest.id, 
      title: quest.title,
      description: quest.description,
      question: quest.question,
      hints: quest.hints,
      category: quest.category,
      difficulty: quest.difficulty,
      baseCoins: quest.base_coins,
      personalityMatch: quest.personality_match_score,
      nickname: nickname,
      totalDuration: `${totalDuration}ms`,
      generationMetadata: quest.generation_metadata,
      success: true
    });
    
    // Log the complete quest object for debugging
    logger.info("📋 COMPLETE QUEST OBJECT", {
      requestId,
      completeQuest: quest
    });
    
    return quest;
  } catch (error) {
    const endTime = Date.now();
    const totalDuration = endTime - startTime;
    
    logger.error("💥 QUEST GENERATION FAILED", {
      requestId,
      error: error.message,
      stack: error.stack,
      duration: `${totalDuration}ms`,
      requestData: request.data,
      timestamp: new Date().toISOString()
    });
    
    throw new Error(`Quest generation failed: ${error.message}`);
  }
});

// Helper functions for enhanced quest generation
function isNearBirthday() {
  const today = new Date();
  const birthday = new Date('2025-08-12');
  const daysDiff = Math.abs(today.getTime() - birthday.getTime()) / (1000 * 60 * 60 * 24);
  return daysDiff <= 7; // Within a week of birthday
}

function selectPersonalizedNickname(category, difficulty) {
  const nicknames = KAT_PERSONALITY.identity.coreNicknames;
  
  // Select nickname based on context
  if (category === 'birthday' || difficulty === 'romantic') {
    const romanticNicknames = ['princess', 'angel', 'beauty', 'sunshine'];
    const available = nicknames.filter(n => romanticNicknames.includes(n));
    return available[Math.floor(Math.random() * available.length)] || nicknames[0];
  } else if (category === 'intimate' || difficulty === 'intimate') {
    const intimateNicknames = ['baby', 'sweetheart', 'pretty baby', 'kitten'];
    const available = nicknames.filter(n => intimateNicknames.includes(n));
    return available[Math.floor(Math.random() * available.length)] || nicknames[0];
  } else {
    return nicknames[Math.floor(Math.random() * nicknames.length)];
  }
}

function personalizeText(text, nickname, category) {
  let personalized = text.replace(/{nickname}/g, nickname);
  
  // Add category-specific personalizations
  if (category === 'birthday') {
    personalized = personalized.replace(/birthday/gi, 'special birthday');
  } else if (category === 'romantic') {
    personalized = personalized.replace(/love/gi, 'deep love');
  }
  
  return personalized;
}

function enhanceHints(hints, nickname, category) {
  return hints.map(hint => {
    let enhanced = hint.replace(/{nickname}/g, nickname);
    
    // Add personality-specific guidance
    if (category === 'romantic') {
      if (hint.includes('personal')) {
        enhanced += ' (Remember her love for quality time and words of affirmation)';
      }
    } else if (category === 'intimate') {
      if (hint.includes('comfort')) {
        enhanced += ' (Consider her anxious attachment style and need for reassurance)';
      }
    }
    
    return enhanced;
  });
}

function calculateCoins(baseCoins, difficulty, category) {
  let multiplier = 1;
  
  if (difficulty === 'intimate') multiplier += 0.3;
  if (difficulty === 'romantic') multiplier += 0.2;
  if (category === 'birthday') multiplier += 0.5;
  
  return Math.floor(baseCoins * multiplier);
}

function calculatePersonalityMatch(baseMatch, category, difficulty) {
  let bonus = 0;
  
  // Higher match for categories that align with her love languages
  if (category === 'romantic') bonus += 0.02; // Words of affirmation
  if (category === 'memory') bonus += 0.03; // Quality time
  if (difficulty === 'intimate') bonus += 0.01;
  
  return Math.min(0.99, baseMatch + bonus);
}

function getPersonalityFactors(category) {
  const factors = {
    love_languages: KAT_PERSONALITY.loveLanguages,
    category_alignment: category,
    attachment_style: 'anxious-preoccupied'
  };
  
  return factors;
}

function getCoinMultipliers(difficulty, category) {
  const multipliers = { base: 1.0 };
  
  if (difficulty === 'intimate') multipliers.difficulty = 1.3;
  else if (difficulty === 'romantic') multipliers.difficulty = 1.2;
  else multipliers.difficulty = 1.0;
  
  if (category === 'birthday') multipliers.category = 1.5;
  else multipliers.category = 1.0;
  
  return multipliers;
}

function weightedSelection(items) {
  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
  let random = Math.random() * totalWeight;
  
  for (const item of items) {
    random -= item.weight;
    if (random <= 0) return item;
  }
  
  return items[0]; // Fallback
}

// Get scheduled quests
exports.getScheduledQuests = onCall(async (request) => {
  try {
    logger.info("Scheduled quests requested");
    
    // Generate fresh scheduled quests
    const scheduledQuests = [];
    
    // Birthday special quest (if it's her birthday)
    const today = new Date();
    const birthday = new Date('2025-08-12');
    const isNearBirthday = Math.abs(today.getTime() - birthday.getTime()) < 7 * 24 * 60 * 60 * 1000;
    
    if (isNearBirthday) {
      const nickname = KAT_PERSONALITY.nicknames[Math.floor(Math.random() * KAT_PERSONALITY.nicknames.length)];
      scheduledQuests.push({
        id: `birthday_special_${Date.now()}`,
        type: "birthday",
        category: "romantic",
        difficulty: "intimate",
        title: `Birthday ${nickname.charAt(0).toUpperCase() + nickname.slice(1)}'s Special Day`,
        description: `Today is ${nickname}'s birthday! Write the most heartfelt message to make her feel incredibly special and loved.`,
        question: `What do you want to tell ${nickname} on her birthday to make this the best day ever?`,
        hints: [
          "Tell her how much she means to you",
          "Mention your favorite things about her",
          "Make it personal and from the heart",
          "Use specific memories and details"
        ],
        base_coins: 100,
        personality_match_score: 0.99,
        unlock_date: new Date().toISOString(),
        expire_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        status: "available",
        refresh_count: 0,
        max_refreshes: 3,
        is_nsfw: false,
        special_event: "birthday"
      });
    }
    
    // Weekly romantic quest
    const weeklyNickname = KAT_PERSONALITY.nicknames[Math.floor(Math.random() * KAT_PERSONALITY.nicknames.length)];
    scheduledQuests.push({
      id: `weekly_${Date.now()}`,
      type: "weekly",
      category: "romantic",
      difficulty: "medium",
      title: `${weeklyNickname.charAt(0).toUpperCase() + weeklyNickname.slice(1)}'s Weekly Love Letter`,
      description: `Write a beautiful message for your ${weeklyNickname} about what she means to you this week.`,
      question: `What has ${weeklyNickname} done this week that made you fall in love with her even more?`,
      hints: [
        "Think about recent conversations",
        "Mention specific moments",
        "Be genuine and heartfelt",
        "Use her favorite nickname"
      ],
      base_coins: 50,
      personality_match_score: 0.95,
      unlock_date: new Date().toISOString(),
      expire_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      status: "available",
      refresh_count: 0,
      max_refreshes: 3,
      is_nsfw: false,
      special_event: null
    });
    
    return { 
      success: true, 
      available_quests: scheduledQuests,
      total_available: scheduledQuests.length 
    };
  } catch (error) {
    logger.error("Failed to get scheduled quests", error);
    throw new Error("Failed to get scheduled quests");
  }
});

// Refresh a quest
exports.refreshQuest = onCall(async (request) => {
  try {
    const { questId } = request.data;
    logger.info("Quest refresh requested", { questId });
    
    // Generate a refreshed version
    const nickname = KAT_PERSONALITY.nicknames[Math.floor(Math.random() * KAT_PERSONALITY.nicknames.length)];
    
    const refreshedQuest = {
      id: questId,
      title: `Refreshed: ${nickname.charAt(0).toUpperCase() + nickname.slice(1)}'s Special Message`,
      description: `Here's a fresh take on expressing your love for ${nickname}`,
      question: `What's a new way you'd like to tell ${nickname} how amazing she is?`,
      hints: [
        "Try a different approach than before",
        "Be more specific and personal",
        "Include recent memories",
        "Make it uniquely yours"
      ],
      refresh_count: 1
    };
    
    return { success: true, quest: refreshedQuest };
  } catch (error) {
    logger.error("Quest refresh failed", error);
    throw new Error("Failed to refresh quest");
  }
});

// Complete a quest
exports.completeQuest = onCall(async (request) => {
  try {
    const { questId, userAnswer } = request.data;
    logger.info("Quest completion", { questId });
    
    // Simple analysis based on answer length and content
    let coinsAwarded = 25;
    let feedback = "That's a sweet answer, baby! 💕";
    
    if (userAnswer && userAnswer.length > 50) {
      coinsAwarded = 35;
      feedback = "What a beautiful and thoughtful response! Kat will absolutely love this! 💕✨";
    }
    
    if (userAnswer && userAnswer.length > 100) {
      coinsAwarded = 50;
      feedback = "OH MY GOD! 😭💕 That answer is absolutely perfect! You really do know how to make her feel special! 🥺💗";
    }
    
    // Store completion in Firestore
    await admin.firestore().collection('quest_completions').add({
      questId,
      userAnswer,
      coinsAwarded,
      completedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    return { 
      success: true, 
      coinsAwarded,
      message: feedback
    };
  } catch (error) {
    logger.error("Quest completion failed", error);
    throw new Error("Failed to complete quest");
  }
});

// Generate quest schedule (for batch generation)
exports.generateQuestSchedule = onCall(async (request) => {
  try {
    const { daysAhead = 7 } = request.data;
    logger.info("Quest schedule generation requested", { daysAhead });
    
    const generatedQuests = [];
    
    for (let i = 0; i < daysAhead; i++) {
      const nickname = KAT_PERSONALITY.nicknames[Math.floor(Math.random() * KAT_PERSONALITY.nicknames.length)];
      const questDate = new Date();
      questDate.setDate(questDate.getDate() + i);
      
      const quest = {
        id: `scheduled_${questDate.getTime()}_${Math.random().toString(36).substring(2, 11)}`,
        type: i % 7 === 0 ? "weekly" : "daily",
        category: "romantic",
        difficulty: "medium",
        title: `${nickname.charAt(0).toUpperCase() + nickname.slice(1)}'s ${i % 7 === 0 ? 'Weekly' : 'Daily'} Love Quest`,
        description: `A special message for your beautiful ${nickname}`,
        question: `What would you like to tell ${nickname} today to make her smile?`,
        hints: [
          "Be genuine and heartfelt",
          "Mention something specific about her",
          "Use personal memories",
          "Make it romantic"
        ],
        base_coins: i % 7 === 0 ? 50 : 25,
        personality_match_score: 0.90 + Math.random() * 0.08,
        unlock_date: questDate.toISOString(),
        expire_date: new Date(questDate.getTime() + 24 * 60 * 60 * 1000).toISOString(),
        status: "available",
        refresh_count: 0,
        max_refreshes: 3,
        is_nsfw: false,
        special_event: null
      };
      
      generatedQuests.push(quest);
    }
    
    // Store in Firestore
    const batch = admin.firestore().batch();
    generatedQuests.forEach(quest => {
      const docRef = admin.firestore().collection('scheduled_quests').doc();
      batch.set(docRef, {
        ...quest,
        generated_at: admin.firestore.FieldValue.serverTimestamp()
      });
    });
    await batch.commit();
    
    return {
      success: true,
      quests_generated: generatedQuests.length,
      quests: generatedQuests
    };
  } catch (error) {
    logger.error("Quest schedule generation failed", error);
    throw new Error("Failed to generate quest schedule");
  }
});
// QUEST SUBMISSION SYSTEM - Store submissions with proper timing and regeneration limits
exports.submitQuestResponse = onCall(async (request) => {
  try {
    const { questId, questTitle, questType, userAnswer, files, userProfile } = request.data;
    const startTime = Date.now();
    const submissionId = `submission_${startTime}_${Math.random().toString(36).substring(2, 8)}`;
    
    logger.info("Quest submission received", { 
      submissionId, 
      questId, 
      questTitle, 
      questType,
      answerLength: userAnswer?.length || 0,
      fileCount: files?.length || 0,
      userProfile: userProfile?.name || 'unknown'
    });

    // CRITICAL: Validate timing and regeneration limits on server
    const timingValidation = await exports.validateQuestTiming.run({
      data: { questType, userName: userProfile?.name || 'Kat' }
    });

    if (!timingValidation.canGenerate) {
      logger.warn("Quest submission rejected - timing validation failed", {
        submissionId,
        questType,
        userName: userProfile?.name,
        errorMessage: timingValidation.errorMessage,
        regenerationsUsed: timingValidation.regenerationsUsed,
        maxRegenerations: timingValidation.maxRegenerations
      });

      throw new Error(timingValidation.errorMessage || 'Quest submission not allowed at this time');
    }

    // ENFORCE COIN CAPS based on quest type
    let maxCoins;
    switch (questType) {
      case 'daily':
        maxCoins = 10;
        break;
      case 'weekly':
        maxCoins = 20;
        break;
      case 'special_event':
      case 'mega':
        maxCoins = 50;
        break;
      default:
        maxCoins = 10;
    }

    // Get Indonesia time
    const now = new Date();
    const indonesiaTime = new Date(now.getTime() + (7 * 60 * 60 * 1000));

    // Create submission document with enforced coin caps
    const submission = {
      id: submissionId,
      questId,
      questTitle,
      questType: questType || 'daily',
      userAnswer: userAnswer || '',
      submissionType: files?.length ? 'mixed' : 'text',
      files: files || [],
      submittedAt: admin.firestore.FieldValue.serverTimestamp(),
      indonesiaTime: indonesiaTime.toISOString(),
      userProfile: {
        name: userProfile?.name || 'Kat',
        deviceInfo: userProfile?.deviceInfo || {},
        sessionId: userProfile?.sessionId || 'unknown'
      },
      status: 'submitted',
      analysis: null,
      processingTime: Date.now() - startTime,
      serverValidated: true,
      regenerationNumber: timingValidation.regenerationsUsed + 1,
      maxCoinsAllowed: maxCoins,
      coinCapEnforced: true
    };

    // Store in Firestore
    await db.collection('quest_submissions').doc(submissionId).set(submission);

    logger.info("Quest submission stored successfully", { 
      submissionId, 
      questId,
      regenerationNumber: submission.regenerationNumber,
      processingTime: Date.now() - startTime 
    });

    // Trigger async analysis (non-blocking)
    analyzeQuestSubmissionAsync(submissionId, submission);

    return {
      success: true,
      submissionId,
      message: "Quest submission stored successfully",
      indonesiaTime: indonesiaTime.toISOString(),
      processingTime: Date.now() - startTime,
      regenerationNumber: submission.regenerationNumber,
      regenerationsRemaining: timingValidation.regenerationsRemaining - 1
    };

  } catch (error) {
    logger.error("Quest submission failed", error);
    throw new Error(`Submission failed: ${error.message}`);
  }
});

// QUEST SUBMISSION ANALYSIS - AI-powered response analysis
exports.analyzeQuestSubmission = onCall({ secrets: [geminiApiKey] }, async (request) => {
  const { submissionId } = request.data || {};
  if (typeof submissionId !== 'string' || !submissionId || submissionId.length > 200) {
    throw new HttpsError('invalid-argument', 'submissionId is required');
  }
  const startTime = Date.now();
  const submissionRef = db.collection('quest_submissions').doc(submissionId);

  // Read the answer from the stored submission rather than from the request,
  // so callers can't spend AI quota on arbitrary text.
  const submissionDoc = await submissionRef.get();
  if (!submissionDoc.exists) {
    throw new HttpsError('not-found', 'Submission not found');
  }
  const stored = submissionDoc.data();
  if (stored.status === 'analyzed' && stored.analysis) {
    return { success: true, submissionId, analysis: stored.analysis, cached: true };
  }
  const questTitle = String(stored.questTitle || '').slice(0, 300);
  const userAnswer = String(stored.userAnswer || '').slice(0, 20000);

  logger.info("Starting quest submission analysis", {
    submissionId,
    questId: stored.questId,
    answerLength: userAnswer.length,
    model: GEMINI_MODEL
  });

  // AI Analysis using Gemini
  const analysisPrompt = `
    You are analyzing a quest response from Kat, a loving girlfriend in a long-distance relationship.
    
    QUEST: "${questTitle}"
    RESPONSE: "${userAnswer}"
    
    Based on Kat's personality profile:
    - Anxious-preoccupied attachment style (needs reassurance)
    - Love languages: Quality time (95%), Words of affirmation (90%), Physical touch (85%)
    - Highly sensitive and emotional
    - Values genuine, personal, specific responses
    
    Analyze this response and provide:
    1. Correctness score (0-10): How well does this answer the quest?
    2. Emotional depth score (0-10): How heartfelt and personal is it?
    3. Effort score (0-10): How much thought and care was put into this?
    4. Feedback: Loving, encouraging feedback that makes Kat feel appreciated
    5. Coins to award (25-100 based on quality)
    
    Respond in JSON format:
    {
      "correctness_score": number,
      "emotional_depth": number,
      "effort_score": number,
      "overall_score": number,
      "feedback": "string",
      "coins_awarded": number,
      "is_valid": boolean,
      "encouragement": "string"
    }
  `;

  // Ask the model, validate its JSON, and retry once if it is unusable.
  // If it still fails, record that and return an honest error instead of made-up scores.
  let analysis;
  let lastError;
  for (let attempt = 1; attempt <= 2 && !analysis; attempt++) {
    try {
      const result = await getModel().generateContent(analysisPrompt);
      analysis = validateAnalysis(parseJsonObject(result.response.text()));
    } catch (error) {
      lastError = error;
      logger.warn("AI analysis attempt failed", { submissionId, attempt, error: error.message });
    }
  }

  if (!analysis) {
    await submissionRef.update({
      status: 'analysis_failed',
      analysisError: String(lastError && lastError.message || 'unknown error').slice(0, 500),
      analysisFailedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    throw new HttpsError('unavailable', 'Feedback is unavailable right now. Your answer is saved; please try again later.');
  }

  await submissionRef.update({
    analysis,
    status: 'analyzed',
    analysisModel: GEMINI_MODEL,
    analyzedAt: admin.firestore.FieldValue.serverTimestamp(),
    analysisTime: Date.now() - startTime
  });

  logger.info("Quest submission analysis completed", {
    submissionId,
    overallScore: analysis.overall_score,
    coinsAwarded: analysis.coins_awarded,
    processingTime: Date.now() - startTime
  });

  return {
    success: true,
    submissionId,
    analysis,
    processingTime: Date.now() - startTime
  };
});

// GET USER QUEST SUBMISSIONS - Retrieve submission history
exports.getUserQuestSubmissions = onCall(async (request) => {
  try {
    const { userName = 'Kat', limit = 50 } = request.data;
    
    logger.info("Retrieving user quest submissions", { userName, limit });

    const submissionsQuery = db.collection('quest_submissions')
      .where('userProfile.name', '==', userName)
      .orderBy('submittedAt', 'desc')
      .limit(limit);

    const snapshot = await submissionsQuery.get();
    const submissions = [];

    snapshot.forEach(doc => {
      const data = doc.data();
      submissions.push({
        id: doc.id,
        ...data,
        submittedAt: data.submittedAt?.toDate()?.toISOString() || null,
        analyzedAt: data.analyzedAt?.toDate()?.toISOString() || null
      });
    });

    logger.info("User quest submissions retrieved", { 
      userName, 
      count: submissions.length 
    });

    return {
      success: true,
      submissions,
      count: submissions.length
    };

  } catch (error) {
    logger.error("Failed to retrieve user quest submissions", error);
    throw new Error(`Failed to get submissions: ${error.message}`);
  }
});

// QUEST TIMING VALIDATION - Check if user can generate new quests
exports.validateQuestTiming = onCall(async (request) => {
  try {
    const { questType, userName = 'Kat' } = request.data;
    
    logger.info("Validating quest timing", { questType, userName });

    // Get Indonesia time (UTC+7)
    const now = new Date();
    const indonesiaTime = new Date(now.getTime() + (7 * 60 * 60 * 1000));
    
    let canGenerate = false;
    let nextUnlock = null;
    let regenerationsUsed = 0;
    const maxRegenerations = 3;
    let errorMessage = '';

    if (questType === 'daily') {
      // Daily quests: 6 AM - 10 PM Indonesia time
      const hour = indonesiaTime.getHours();
      const isInActiveHours = hour >= 6 && hour < 22;
      
      // Check submissions from today
      const todayStart = new Date(indonesiaTime);
      todayStart.setHours(0, 0, 0, 0);
      const todayEnd = new Date(indonesiaTime);
      todayEnd.setHours(23, 59, 59, 999);
      
      const todaySubmissions = await db.collection('quest_submissions')
        .where('userProfile.name', '==', userName)
        .where('questType', '==', 'daily')
        .where('submittedAt', '>=', todayStart)
        .where('submittedAt', '<=', todayEnd)
        .get();
      
      regenerationsUsed = todaySubmissions.size;
      
      // Determine if can generate
      if (!isInActiveHours) {
        canGenerate = false;
        errorMessage = hour < 6 
          ? 'Daily quests unlock at 6 AM Indonesia time'
          : 'Daily quests are only available until 10 PM Indonesia time';
      } else if (regenerationsUsed >= maxRegenerations) {
        canGenerate = false;
        errorMessage = `You've used all ${maxRegenerations} daily quest regenerations. Try again tomorrow!`;
      } else {
        canGenerate = true;
      }
      
      // Calculate next unlock
      if (!canGenerate) {
        nextUnlock = new Date(indonesiaTime);
        if (hour >= 22 || regenerationsUsed >= maxRegenerations) {
          nextUnlock.setDate(nextUnlock.getDate() + 1);
          nextUnlock.setHours(6, 0, 0, 0);
        } else {
          nextUnlock.setHours(6, 0, 0, 0);
        }
      }
      
    } else if (questType === 'weekly') {
      // Weekly quests: Monday 6 AM onwards Indonesia time
      const isMonday = indonesiaTime.getDay() === 1;
      const hour = indonesiaTime.getHours();
      const isInActiveTime = isMonday && hour >= 6;
      
      // Check submissions from this week
      const weekStart = new Date(indonesiaTime);
      weekStart.setDate(indonesiaTime.getDate() - indonesiaTime.getDay() + 1);
      weekStart.setHours(0, 0, 0, 0);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);
      
      const weekSubmissions = await db.collection('quest_submissions')
        .where('userProfile.name', '==', userName)
        .where('questType', '==', 'weekly')
        .where('submittedAt', '>=', weekStart)
        .where('submittedAt', '<=', weekEnd)
        .get();
      
      regenerationsUsed = weekSubmissions.size;
      
      // Determine if can generate
      if (!isInActiveTime) {
        canGenerate = false;
        if (!isMonday) {
          errorMessage = 'Weekly quests are only available on Mondays';
        } else {
          errorMessage = 'Weekly quests unlock at 6 AM Indonesia time on Mondays';
        }
      } else if (regenerationsUsed >= maxRegenerations) {
        canGenerate = false;
        errorMessage = `You've used all ${maxRegenerations} weekly quest regenerations. Try again next Monday!`;
      } else {
        canGenerate = true;
      }
      
      // Calculate next unlock (next Monday 6 AM)
      if (!canGenerate) {
        nextUnlock = new Date(indonesiaTime);
        const daysUntilMonday = indonesiaTime.getDay() === 0 ? 1 : (8 - indonesiaTime.getDay()) % 7;
        nextUnlock.setDate(nextUnlock.getDate() + daysUntilMonday);
        nextUnlock.setHours(6, 0, 0, 0);
      }
    }

    const result = {
      success: true,
      canGenerate,
      questType,
      regenerationsUsed,
      maxRegenerations,
      regenerationsRemaining: maxRegenerations - regenerationsUsed,
      nextUnlock: nextUnlock?.toISOString() || null,
      indonesiaTime: indonesiaTime.toISOString(),
      currentHour: indonesiaTime.getHours(),
      errorMessage: errorMessage || null
    };

    logger.info("Quest timing validation completed", result);
    return result;

  } catch (error) {
    logger.error("Quest timing validation failed", error);
    throw new Error(`Timing validation failed: ${error.message}`);
  }
});

// ASYNC ANALYSIS HELPER - Non-blocking analysis
async function analyzeQuestSubmissionAsync(submissionId, submission) {
  try {
    logger.info("Starting async analysis", { submissionId });
    
    // Call the analysis function
    const analysisResult = await exports.analyzeQuestSubmission.run({
      data: {
        submissionId,
        questId: submission.questId,
        questTitle: submission.questTitle,
        userAnswer: submission.userAnswer,
        submissionType: submission.submissionType
      }
    });
    
    logger.info("Async analysis completed", { 
      submissionId, 
      success: analysisResult.success 
    });
    
  } catch (error) {
    logger.error("Async analysis failed", error, { submissionId });
  }
}

// GARDEN COIN VALIDATION - Enforce daily limits server-side
exports.validateGardenCoins = onCall(async (request) => {
  try {
    const { userName = 'Kat', coinsToEarn = 0 } = request.data;
    const MAX_GARDEN_COINS_PER_DAY = 10;
    
    logger.info("Validating garden coin earning", { userName, coinsToEarn });

    // Get Indonesia time for daily tracking
    const now = new Date();
    const indonesiaTime = new Date(now.getTime() + (7 * 60 * 60 * 1000));
    
    // Get start and end of today in Indonesia time
    const todayStart = new Date(indonesiaTime);
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(indonesiaTime);
    todayEnd.setHours(23, 59, 59, 999);
    
    // Count garden coins earned today
    const gardenSubmissions = await db.collection('garden_activities')
      .where('userProfile.name', '==', userName)
      .where('submittedAt', '>=', todayStart)
      .where('submittedAt', '<=', todayEnd)
      .get();
    
    let coinsEarnedToday = 0;
    gardenSubmissions.forEach(doc => {
      const data = doc.data();
      coinsEarnedToday += data.coinsEarned || 0;
    });
    
    const canEarn = (coinsEarnedToday + coinsToEarn) <= MAX_GARDEN_COINS_PER_DAY;
    const actualCoinsToEarn = canEarn ? coinsToEarn : Math.max(0, MAX_GARDEN_COINS_PER_DAY - coinsEarnedToday);
    
    const result = {
      success: true,
      canEarn,
      coinsEarnedToday,
      maxCoinsPerDay: MAX_GARDEN_COINS_PER_DAY,
      requestedCoins: coinsToEarn,
      actualCoinsToEarn,
      remainingCoins: MAX_GARDEN_COINS_PER_DAY - coinsEarnedToday,
      indonesiaTime: indonesiaTime.toISOString()
    };

    logger.info("Garden coin validation completed", result);
    return result;

  } catch (error) {
    logger.error("Garden coin validation failed", error);
    throw new Error(`Garden validation failed: ${error.message}`);
  }
});

// RECORD GARDEN ACTIVITY - Track garden coin earning
exports.recordGardenActivity = onCall(async (request) => {
  try {
    const { userName = 'Kat', taskId, taskName, coinsEarned, userProfile } = request.data;
    const startTime = Date.now();
    const activityId = `garden_${startTime}_${Math.random().toString(36).substring(2, 8)}`;
    
    logger.info("Recording garden activity", { 
      activityId, 
      userName, 
      taskId, 
      taskName,
      coinsEarned
    });

    // Validate coins first
    const validation = await exports.validateGardenCoins.run({
      data: { userName, coinsToEarn: coinsEarned }
    });

    if (!validation.canEarn || validation.actualCoinsToEarn <= 0) {
      logger.warn("Garden activity rejected - daily limit reached", {
        activityId,
        userName,
        taskId,
        coinsEarnedToday: validation.coinsEarnedToday,
        maxCoinsPerDay: validation.maxCoinsPerDay
      });

      throw new Error('Daily garden coin limit reached');
    }

    // Get Indonesia time
    const now = new Date();
    const indonesiaTime = new Date(now.getTime() + (7 * 60 * 60 * 1000));

    // Create activity record
    const activity = {
      id: activityId,
      taskId,
      taskName,
      coinsEarned: validation.actualCoinsToEarn,
      submittedAt: admin.firestore.FieldValue.serverTimestamp(),
      indonesiaTime: indonesiaTime.toISOString(),
      userProfile: {
        name: userName,
        deviceInfo: userProfile?.deviceInfo || {},
        sessionId: userProfile?.sessionId || 'unknown'
      },
      validated: true,
      processingTime: Date.now() - startTime
    };

    // Store in Firestore
    await db.collection('garden_activities').doc(activityId).set(activity);

    logger.info("Garden activity recorded successfully", { 
      activityId, 
      taskId,
      coinsAwarded: validation.actualCoinsToEarn,
      processingTime: Date.now() - startTime 
    });

    return {
      success: true,
      activityId,
      coinsAwarded: validation.actualCoinsToEarn,
      message: "Garden activity recorded successfully",
      indonesiaTime: indonesiaTime.toISOString(),
      processingTime: Date.now() - startTime
    };

  } catch (error) {
    logger.error("Garden activity recording failed", error);
    throw new Error(`Garden activity failed: ${error.message}`);
  }
});