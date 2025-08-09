# LoveQuest MVP Design Document

## Overview

The LoveQuest MVP transforms a basic romantic website into a personalized, gamified experience through three core systems: a currency system that rewards engagement, a quest system that drives daily interaction, and a coupon store that provides meaningful rewards. The design prioritizes emotional impact over technical complexity, ensuring delivery by the August 11 deadline.

## Architecture

### High-Level System Design

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Quest System  │───▶│ Currency System │───▶│  Coupon Store   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│ Personality     │    │   localStorage  │    │ Redemption      │
│ Profile Engine  │    │   Persistence   │    │ Tracking        │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Component Architecture

The system extends the existing React/TypeScript architecture with new components:

```
src/
├── components/
│   ├── currency/
│   │   ├── CoinBalance.tsx
│   │   ├── CoinEarned.tsx
│   │   └── TransactionHistory.tsx
│   ├── quests/
│   │   ├── QuestCard.tsx
│   │   ├── QuestCompletion.tsx
│   │   └── QuestProgress.tsx
│   ├── store/
│   │   ├── CouponCard.tsx
│   │   ├── StorePage.tsx
│   │   ├── PurchaseModal.tsx
│   │   └── RedeemedCoupons.tsx
│   └── personalization/
│       ├── PersonalizedGreeting.tsx
│       └── NicknameRotator.tsx
├── store/
│   ├── currencyStore.ts
│   ├── questStore.ts
│   ├── couponStore.ts
│   └── personalityStore.ts
└── data/
    ├── quests.ts
    ├── coupons.ts
    └── personalizedContent.ts
```

## Components and Interfaces

### Currency System

#### CurrencyStore Interface
```typescript
interface CurrencyState {
  balance: number;
  transactions: Transaction[];
  earnCoins: (amount: number, source: string) => void;
  spendCoins: (amount: number, item: string) => boolean;
  getBalance: () => number;
  getTransactionHistory: () => Transaction[];
}

interface Transaction {
  id: string;
  type: 'earn' | 'spend';
  amount: number;
  source: string;
  timestamp: number;
  description: string;
}
```

### Quest System

#### QuestStore Interface
```typescript
interface QuestState {
  availableQuests: Quest[];
  completedQuests: string[];
  questProgress: Record<string, QuestProgress>;
  completeQuest: (questId: string, data?: any) => void;
  getAvailableQuests: () => Quest[];
  getQuestsByType: (type: QuestType) => Quest[];
}

interface Quest {
  id: string;
  title: string;
  description: string;
  type: 'daily' | 'weekly' | 'special' | 'anniversary';
  difficulty: 'easy' | 'medium' | 'hard';
  coinReward: number;
  personalityMatch: number;
  completionType: 'text' | 'photo' | 'audio' | 'choice' | 'action';
  ldrFriendly: boolean;
}
```

### Coupon Store System

#### CouponStore Interface
```typescript
interface CouponState {
  availableCoupons: Coupon[];
  redeemedCoupons: RedeemedCoupon[];
  purchaseCoupon: (couponId: string) => boolean;
  getAvailableCoupons: () => Coupon[];
  getCouponsByCategory: (category: CouponCategory) => Coupon[];
  getRedeemedCoupons: () => RedeemedCoupon[];
}

interface Coupon {
  id: string;
  title: string;
  description: string;
  category: 'romantic' | 'quality-time' | 'acts-of-service' | 'intimate' | 'surprise';
  cost: number;
  personalityMatch: number;
  loveLanguageAlignment: LoveLanguageScore;
  redemptionInstructions: string;
  ldrFriendly: boolean;
}
```

## Data Models

### Quest Data Structure
```typescript
const questDatabase: Quest[] = [
  {
    id: 'daily-morning-checkin',
    title: 'Good Morning, Beautiful',
    description: 'Start your day by telling me how you slept and what you\'re looking forward to',
    type: 'daily',
    difficulty: 'easy',
    coinReward: 15,
    personalityMatch: 95,
    completionType: 'text',
    ldrFriendly: true
  }
];
```

### Coupon Data Structure
```typescript
const couponDatabase: Coupon[] = [
  {
    id: 'undivided-attention-hour',
    title: 'Undivided Attention Hour',
    description: 'One full hour of my complete, focused attention - no distractions',
    category: 'quality-time',
    cost: 120,
    personalityMatch: 98,
    loveLanguageAlignment: { qualityTime: 100, wordsOfAffirmation: 70 },
    redemptionInstructions: 'Schedule a time when I will give you my complete attention for one hour',
    ldrFriendly: true
  }
];
```

## Error Handling

### Currency System Error Handling
- Insufficient funds: Display gentle message with suggestion to complete more quests
- Transaction failures: Retry mechanism with user notification
- Data corruption: Automatic backup and recovery from localStorage

### Quest System Error Handling
- Completion failures: Save progress and allow retry
- Invalid quest data: Graceful fallback to default quests
- Progress loss: Automatic progress saving every 30 seconds

### Store System Error Handling
- Purchase failures: Rollback transaction and notify user
- Coupon unavailability: Suggest alternative coupons
- Redemption tracking errors: Manual recovery options

## Testing Strategy

### Unit Testing
- Currency calculations and transactions
- Quest completion logic and rewards
- Coupon purchase and redemption flow
- Personalization content generation

### Integration Testing
- Quest completion → coin earning → store purchase flow
- Data persistence across browser sessions
- Mobile responsiveness and touch interactions

### Performance Testing
- Maintain 48fps during animations
- Memory usage stays under 70MB
- Fast loading on mobile networks

## Implementation Phases

### Phase 1: Foundation (August 9)
1. Set up currency store with localStorage persistence
2. Create basic coin balance display and earning animation
3. Implement personalized greeting system with nickname rotation

### Phase 2: Core Features (August 10)
1. Implement 3 core quests with completion flow
2. Build quest → coin reward integration
3. Create basic store UI with 10 essential coupons

### Phase 3: Polish and Deploy (August 11)
1. Mobile optimization and responsive design testing
2. Performance optimization and error handling
3. Final content review and personalization verification

## Success Metrics

### Technical Metrics
- All core user flows function without errors
- Performance targets maintained (48fps, <70MB memory)
- Data persistence works across browser sessions

### Emotional Metrics
- Kat feels the site was "made for her"
- She completes at least one quest on first visit
- She purchases at least one coupon within first week
- She returns to use the site regularly