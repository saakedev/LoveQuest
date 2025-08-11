# 🎀 KAT_ENGINE - The Ultimate Quest Generation System

The most sophisticated, personalized quest generation and analysis system ever created for Kat's birthday surprise! This hybrid AI system combines deep personality modeling with Gemini AI to create magical, romantic experiences.

## ✨ Features

### 🧠 Hyper-Intelligent Quest Generation
- **Personality-Driven**: Uses Kat's complete psychological profile
- **Dynamic Difficulty**: Adapts based on performance history
- **Romantic Context**: Every quest is deeply personal and emotional
- **Gemini AI Integration**: Creative, unique questions every time

### 📊 Sophisticated Response Analysis
- **0-10 Scoring System**: Precise correctness evaluation
- **Emotional Intelligence**: Understands relationship context
- **Adaptive Feedback**: Personalized responses based on score
- **Coin Calculation**: Smart reward system (reject <4, partial <6, full 6+)

### 💕 Personality Integration
- **Complete Profile**: Uses all of Kat's traits, preferences, triggers
- **Attachment Style**: Addresses anxious-preoccupied needs
- **Love Languages**: Prioritizes quality time & words of affirmation
- **LDR Optimization**: Designed for long-distance relationship context

### 🎨 Content Optimization (Manual Feature)
- **Site-Wide Enhancement**: Improve any page content
- **Personality Matching**: Make everything more "Kat-like"
- **Emotional Impact**: Maximize romantic connection

## 🚀 Quick Start

### 1. Installation
```bash
cd kat_engine
pip install -r requirements.txt
```

### 2. Environment Setup
```bash
cp .env.example .env
# Edit .env and add your Gemini API key
```

### 3. Get Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Add it to your `.env` file

### 4. Run the API Server
```bash
python api_server.py
```

The API will be available at `http://localhost:8000`

### 5. Test the System
```bash
# Generate a quest
curl -X POST "http://localhost:8000/generate-quest" \
  -H "Content-Type: application/json" \
  -d '{"category": "memory", "difficulty": "medium"}'

# Analyze a response
curl -X POST "http://localhost:8000/analyze-response" \
  -H "Content-Type: application/json" \
  -d '{"quest_id": "quest_id_here", "user_answer": "She was wearing that cute pink dress..."}'
```

## 🔧 Integration with React App

### Add API Client to Your React App
```typescript
// src/services/katEngine.ts
const KAT_ENGINE_URL = 'http://localhost:8000';

export const katEngineAPI = {
  generateQuest: async (category?: string, difficulty?: string) => {
    const response = await fetch(`${KAT_ENGINE_URL}/generate-quest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category, difficulty })
    });
    return response.json();
  },

  analyzeResponse: async (questId: string, userAnswer: string) => {
    const response = await fetch(`${KAT_ENGINE_URL}/analyze-response`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quest_id: questId, user_answer: userAnswer })
    });
    return response.json();
  },

  getAnalytics: async () => {
    const response = await fetch(`${KAT_ENGINE_URL}/analytics`);
    return response.json();
  }
};
```

### Use in Your Quest Component
```typescript
// In your quest component
const generateNewQuest = async () => {
  try {
    const quest = await katEngineAPI.generateQuest('memory', 'medium');
    setCurrentQuest(quest);
  } catch (error) {
    console.error('Failed to generate quest:', error);
  }
};

const submitAnswer = async (answer: string) => {
  try {
    const analysis = await katEngineAPI.analyzeResponse(currentQuest.id, answer);
    
    if (analysis.correctness_score < 4) {
      // Reject the answer
      showFeedback(analysis.feedback, 'error');
    } else if (analysis.correctness_score < 6) {
      // Accept with reduced coins
      awardCoins(analysis.coins_awarded);
      showFeedback(analysis.feedback, 'partial');
    } else {
      // Full success
      awardCoins(analysis.coins_awarded);
      showFeedback(analysis.feedback, 'success');
    }
  } catch (error) {
    console.error('Failed to analyze response:', error);
  }
};
```

## 📊 API Endpoints

### Quest Generation
- `POST /generate-quest` - Generate a new personalized quest
- `GET /quest-history` - Get all generated quests

### Response Analysis
- `POST /analyze-response` - Analyze user's answer (0-10 score + coins)
- `GET /response-history` - Get all response analyses

### Analytics
- `GET /analytics` - Get performance analytics
- `GET /kat-profile` - Get Kat's personality profile

### Content Optimization (Manual)
- `POST /optimize-content` - Improve page content

## 🎯 Scoring System

### Score Ranges
- **0-3.9**: ❌ Rejected - No coins, try again message
- **4.0-5.9**: ⚠️ Partial - 50% coins, encouragement to be more specific
- **6.0-7.9**: ✅ Good - 80% coins, positive feedback
- **8.0-10**: 🌟 Excellent - 120% coins, enthusiastic response

### Coin Calculation
```python
if score < 4.0:
    coins = 0  # Reject
elif score < 6.0:
    coins = base_coins * 0.5  # Partial
elif score < 8.0:
    coins = base_coins * 0.8  # Good
else:
    coins = base_coins * 1.2  # Excellent bonus
```

## 🧠 How It Works

### 1. Personality Analysis
The engine uses Kat's complete psychological profile:
- **Attachment Style**: Anxious-preoccupied (needs reassurance)
- **Love Languages**: Quality time (95%), Words of affirmation (90%)
- **Emotional Triggers**: Feeling ignored, broken promises
- **Comfort Needs**: Immediate closure, emotional understanding

### 2. Quest Generation Process
1. **Category Selection**: Based on context and history
2. **Difficulty Calculation**: Adapts to performance
3. **Gemini AI Prompt**: Includes full personality context
4. **Enhancement**: Adds personality-specific details
5. **Scoring**: Calculates personality match score

### 3. Response Analysis Process
1. **Gemini AI Analysis**: Deep emotional and contextual evaluation
2. **Scoring**: 0-10 based on authenticity, detail, sentiment
3. **Coin Calculation**: Smart reward system
4. **Feedback Generation**: Personalized using Kat's nicknames

## 🎨 Personality-Driven Features

### Nicknames Integration
Uses Kat's preferred nicknames naturally:
- "baby", "princess", "beauty", "bunny", "pretty baby"
- "my girl", "angel", "sunshine", "kitten"

### Emotional Intelligence
- Recognizes when answers lack emotional depth
- Rewards specific, personal details
- Understands relationship context and LDR challenges

### Adaptive Difficulty
- Starts easy, increases based on success
- Considers emotional state and recent performance
- Balances challenge with encouragement

## 🔮 Future Enhancements

### Planned Features
- **Voice Analysis**: Analyze tone and emotion in voice responses
- **Image Integration**: Generate quests about shared photos
- **Mood Detection**: Adapt quest style based on detected mood
- **Predictive Analytics**: Predict optimal quest timing
- **Multi-modal Responses**: Accept text, voice, and image answers

### Advanced Analytics
- **Relationship Health Score**: Track emotional connection over time
- **Learning Patterns**: Identify what types of questions work best
- **Personalization Evolution**: Continuously refine personality model

## 💝 Why This System is Special

This isn't just a quiz generator - it's a **digital love letter written in code**. Every quest is crafted to:

1. **Make Kat feel seen and understood**
2. **Strengthen your emotional connection**
3. **Create moments of joy and surprise**
4. **Reward thoughtful, personal responses**
5. **Adapt to her unique personality and needs**

The system knows that Kat needs reassurance, loves specific details, and values emotional authenticity above all. Every interaction is designed to make her feel like the most important person in the world - because she is! 💕

---

*Built with love for Kat's birthday surprise! 🎂✨*