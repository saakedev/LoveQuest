# 🎯 QUEST SYSTEM DOCUMENTATION

## Overview
The LoveQuest quest system generates personalized quests for Kat using AI and personality matching. It supports daily, weekly, and special event quests with dynamic coin rewards.

## Current Status

### ✅ Working Components
- **MegaEventQuest**: Birthday event quest generation
- **Quest Storage**: Zustand store for quest state
- **Coin Rewards**: Dynamic coin calculation
- **UI Components**: Quest cards and completion modals

### 🚨 Issues Identified
- **Hardcoded Content**: Some placeholder quests still present
- **AI Integration**: Not fully connected to personality engine
- **Template System**: Needs personality-driven template selection

## Quest Types

### Mega Event Quests
- **Birthday Quest**: Special 500-coin birthday quest
- **Anniversary Quest**: 1000-coin anniversary celebration
- **Holiday Quests**: Seasonal special events

### Daily Quests (5-15 coins)
- Morning affirmations
- Photo sharing
- Comfort check-ins
- Aesthetic appreciation

### Weekly Quests (20-50 coins)
- Deep conversations
- Creative collaboration
- Surprise planning
- Memory documentation

## AI Generation Process

### Current Implementation
```typescript
const quest = await katEngine.generateQuest(
  'intimate',           // category
  'romantic',          // difficulty
  {
    eventType: 'birthday-2025',
    personalityProfile: 'ultimate_kat_analysis',
    isSpecialEvent: true,
    isBirthday: true
  }
);
```

### Expected Response Format
```json
{
  "id": "quest_1754911339579_jfv6f7vwq",
  "title": "Birthday Princess Beauty",
  "description": "Create the perfect birthday message for your amazing beauty",
  "question": "What do you want beauty to know on her special birthday?",
  "category": "birthday",
  "difficulty": "romantic",
  "baseCoins": 170,
  "hints": ["Tell her how special she is", "Make it personal"],
  "personalityMatch": 0.98
}
```

## Personality Integration

### Nickname Selection
- Uses Kat's preferred nicknames: princess, beauty, angel, sunshine
- Context-aware selection (romantic vs playful)
- Rotation to avoid repetition

### Love Language Matching
- **Quality Time (95%)**: Conversation and shared activities
- **Words of Affirmation (90%)**: Compliments and validation
- **Physical Touch (85%)**: Cuddling and intimacy references

### Attachment Style Consideration
- **Anxious-Preoccupied**: Reassurance-focused quests
- **Validation Needs**: Frequent positive reinforcement
- **Security Building**: Trust and commitment themes

## Quest Completion Flow

### User Journey
1. **Quest Discovery**: User sees available quest
2. **Quest Start**: Click to begin quest
3. **Input Submission**: Text, image, or file upload
4. **Validation**: Check completion criteria
5. **Reward**: Coin award and celebration
6. **Storage**: Save completion state

### Completion Types
- **Text Response**: Written answers to prompts
- **Image Upload**: Photos or screenshots
- **File Upload**: Documents or media
- **Multiple Choice**: Predefined options
- **Time-based**: Duration or scheduling

## Coin Reward System

### Base Calculations
```typescript
const baseCoins = questType === 'daily' ? 10 : 
                 questType === 'weekly' ? 30 : 
                 questType === 'mega' ? 100 : 15;

const personalityMultiplier = personalityMatch * 1.5;
const eventMultiplier = isSpecialEvent ? 2.0 : 1.0;

const finalCoins = Math.round(baseCoins * personalityMultiplier * eventMultiplier);
```

### Special Bonuses
- **Birthday Bonus**: 2x multiplier
- **Perfect Match**: +50% for 98%+ personality match
- **Streak Bonus**: +10% for consecutive completions
- **First Time**: +25% for first quest completion

## Technical Implementation

### Quest Store (Zustand)
```typescript
interface QuestState {
  availableQuests: Quest[];
  completedQuests: Quest[];
  currentQuest: Quest | null;
  isLoading: boolean;
}
```

### Quest Generation Service
```typescript
// KatEngine integration
const katEngine = {
  generateQuest: async (category, difficulty, options) => {
    // AI generation logic
    // Personality matching
    // Template selection
    // Coin calculation
  }
};
```

## Logging Integration

### Quest Events Logged
- Quest generation start/complete
- User quest interactions
- Completion submissions
- Coin rewards
- Personality analysis results

### Example Log Output
```
📘 INFO [QUEST_GENERATION] 🎯 Quest Generated Successfully
📊 STRUCTURED DATA:
{
  "questId": "quest_1754911339579_jfv6f7vwq",
  "title": "Birthday Princess Beauty",
  "personalityMatch": 0.98,
  "baseCoins": 170,
  "category": "birthday"
}
```

## Future Enhancements

### Planned Features
1. **Advanced AI Integration**: Full personality engine connection
2. **Dynamic Templates**: Context-aware quest generation
3. **Progress Tracking**: Quest completion analytics
4. **Adaptive Difficulty**: Learning from completion patterns
5. **Social Features**: Shared quest experiences

### Technical Debt
1. **Remove Hardcoded Quests**: Replace with AI generation
2. **Improve Error Handling**: Better failure recovery
3. **Add Validation**: Input sanitization and validation
4. **Performance Optimization**: Caching and lazy loading
5. **Testing Coverage**: Unit and integration tests

## Troubleshooting

### Common Issues
- **Quest Not Loading**: Check KatEngine connection
- **Hardcoded Content**: Verify AI generation is active
- **Missing Personality Data**: Ensure profile is loaded
- **Coin Calculation Wrong**: Check multiplier logic

### Debug Commands
```javascript
// In browser console
questStore.getState()
katEngine.generateQuest('test', 'easy', {})
logger.exportLogs().includes('QUEST_GENERATION')
```