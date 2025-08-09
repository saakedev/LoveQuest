# LoveQuest Implementation Plan

## Current Status
- ✅ **Personality Profile Complete** - Comprehensive psychological analysis from WhatsApp data
- ✅ **Basic Website Structure** - React/TypeScript with cinematic transitions
- ❌ **Quest System** - Not implemented (Priority 1)
- ❌ **Shop/Coupon System** - Not implemented (Priority 2)
- ❌ **Chat Feature** - Deferred to future phase

## Phase 1: Quest Generation System (Immediate)

### Core Requirements
- Generate daily/weekly/event quests based on personality profile
- LDR-compatible (all activities work remotely)
- Morning timing (6-10am her timezone)
- Gentle failure handling
- Currency rewards (5-8 coins daily, 40 coins weekly, high rewards for events)

### Implementation Approach
1. **Create Quest Types**
   ```typescript
   type Quest = {
     id: string;
     title: string;
     description: string;
     type: 'daily' | 'weekly' | 'event';
     reward: { coins: number; xp: number };
     personalityTriggers: string[];
     difficulty: 'easy' | 'medium' | 'hard';
   }
   ```

2. **Quest Templates Based on Personality**
   - **Quality Time Quests** (her #1 love language): "Send a voice message describing your day"
   - **Words of Affirmation**: "Write 3 things you love about yourself today"
   - **Soft/Cozy Theme**: "Take a photo of something soft that makes you happy"
   - **Morning Person**: All quests unlock 6-10am Indonesia time

3. **Personality-Driven Selection**
   ```typescript
   const selectQuest = (profile: PersonalityProfile) => {
     // High quality time (95/100) = prioritize connection quests
     // High tactile sensory (95/100) = include texture/comfort quests
     // Anxious attachment = include reassurance elements
     // Morning person (95/100) = morning-only timing
   }
   ```

## Phase 2: Shop & Coupon System

### Coupon Categories (Based on Her Profile)
1. **Romantic Gestures** (Quality Time + Words of Affirmation)
   - "Breakfast in bed" (120 coins)
   - "Handwritten love letter" (80 coins)
   - "Surprise video call date" (60 coins)

2. **Comfort & Care** (High Emotional Sensitivity + Tactile Preference)
   - "Cozy movie night choice" (60 coins)
   - "Soft plushie surprise" (100 coins)
   - "Spa day planning" (150 coins)

3. **Playful & Fun** (Silly Humor + Playful Tone)
   - "Silly photo challenge" (40 coins)
   - "Gaming session of your choice" (80 coins)
   - "Inside joke creation" (50 coins)

4. **Intimate & Special** (High Intimacy + DDLG Elements)
   - "Little space care package" (200 coins)
   - "Daddy's special attention" (300 coins)
   - "Princess treatment day" (250 coins)

### Implementation
```typescript
interface Coupon {
  id: string;
  title: string;
  description: string;
  cost: number;
  category: 'romantic' | 'comfort' | 'playful' | 'intimate';
  personalityMatch: number; // 0-100 based on profile
  redeemed: boolean;
}
```

## Phase 3: Personality Integration

### Key Profile Elements to Use
```json
{
  "loveLanguage": { "qualityTime": 95, "words": 90, "touch": 85 },
  "energy": { "morningness": 95, "social": 25 },
  "emotionalSensitivity": 90,
  "attachment": "anxious",
  "humor": { "silly": 90, "absurd": 85, "playfulAggressive": 80 },
  "petPeeves": { "ignored": 100, "noUpdates": 95, "brokenPromises": 95 },
  "sensory": { "tactile": 95, "olfactoryIntimate": 90 },
  "affectionTokens": ["sweetheart", "princess", "beauty", "bunny"]
}
```

### Dynamic Content Generation
- **Quest Titles**: Rotate through her favorite nicknames
- **Quest Descriptions**: Use her humor style (silly/goofy)
- **Failure Messages**: Gentle, reassuring (never dismissive)
- **Success Celebrations**: Words of affirmation focused
- **UI Colors**: Blush pink primary, deep winter accents

## Technical Implementation

### File Structure
```
src/
├── features/
│   ├── quests/
│   │   ├── QuestGenerator.ts
│   │   ├── QuestTemplates.ts
│   │   └── QuestScheduler.ts
│   ├── shop/
│   │   ├── CouponGenerator.ts
│   │   └── ShopSystem.ts
│   └── personality/
│       ├── ProfileEngine.ts
│       └── PersonalityData.ts
```

### Quest Generator Logic
```typescript
class QuestGenerator {
  constructor(private profile: PersonalityProfile) {}
  
  generateDailyQuest(): Quest {
    // Check time (morning only for her)
    // Select based on love languages (quality time priority)
    // Include personality-specific elements
    // Ensure LDR compatibility
  }
  
  generateEventQuest(event: 'birthday' | 'anniversary'): Quest {
    // High-reward, multi-step quests
    // Incorporate romantic fantasy themes
    // Include symbolic acts (not just gifts)
  }
}
```

## Next Steps (Immediate Actions)
1. **Create basic Quest interface and types**
2. **Implement simple quest templates (5-10 basic quests)**
3. **Add quest scheduling system (morning timing)**
4. **Create currency system (coins/XP tracking)**
5. **Build basic shop with 3-5 coupons**
6. **Test with her personality profile**

## Success Metrics
- Daily engagement (quest completion rate)
- Emotional response (positive feedback)
- Currency accumulation and spending
- Long-term retention through anniversary

## Risk Mitigation
- **Gentle failure handling** - never punish missed quests
- **Communication sensitivity** - always validate feelings
- **LDR considerations** - all activities work remotely
- **Cultural awareness** - respect Indonesia context