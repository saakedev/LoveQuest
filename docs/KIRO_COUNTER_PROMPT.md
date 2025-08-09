# Nuclear Kiro Counter-Prompt

**CRITICAL DOCUMENTATION REALIGNMENT REQUIRED**

## Current Problem

Your documentation assumes features that don't exist and misses core requirements that are essential for the August 11 MVP delivery. The documentation describes a comprehensive romantic platform when the user needs a focused, personal experience with specific gamification mechanics.

## IMMEDIATE CORRECTIVE ACTIONS REQUIRED

### 1. CREATE MISSING CRITICAL SPECIFICATIONS

You must create these specifications immediately with implementation-ready detail:

#### A. CURRENCY_SYSTEM_SPEC.md
**Status**: MISSING - Not documented anywhere  
**User Requirement**: "quests completion could give her some in-site currency"

**Must Include**:
- Client-side coin tracking using localStorage
- Quest completion → coin reward mechanics with specific amounts
- Coin balance UI component specifications
- Transaction history tracking and display
- Integration points with quest and store systems
- TypeScript interfaces for CurrencyState and Transaction
- Error handling for insufficient funds and transaction failures

#### B. COUPON_STORE_SPEC.md
**Status**: MISSING - Not documented anywhere  
**User Requirement**: "implement a shop where she can use that currency to buy printable coupons"

**Must Include**:
- Store UI with coupon categories and filtering
- 30+ personality-matched coupons with specific examples
- Coupon categories: romantic (50-150 coins), quality time (100-200 coins), acts of service (75-125 coins), intimate (150-300 coins)
- Purchase flow with coin verification and confirmation
- Redemption tracking and fulfillment instructions
- Printable PDF generation for physical coupons
- TypeScript interfaces for Coupon and RedeemedCoupon

#### C. PERSONALITY_INTEGRATION_SPEC.md
**Status**: Generic content strategy exists, but no personality integration  
**User Requirement**: "questionnaire that has EVERYTHING in it basically something that literally if answered/solved would let you generate a carbon copy of her"

**Must Include**:
- How to integrate girlfriend's personality profile into all content
- Nickname rotation system using her preferred names: sweetheart, princess, beauty, bunny, pretty baby, angel, sunshine, kitten
- Love language prioritization: Quality Time (95), Words of Affirmation (90), Physical Touch (85)
- Anxious attachment style considerations for reassuring content
- LDR-specific content adaptations for India/Indonesia timezone difference
- Color palette adaptation to her preferences (blush pink, baby pink, deep winter)
- Content personalization templates and implementation examples

#### D. 48_HOUR_MVP_PLAN.md
**Status**: Long-term roadmap exists, no urgent delivery plan  
**User Requirement**: "my girlfriend's birthday is on 12th of August. Right now, it's almost 9th of August"

**Must Include**:
- Hour-by-hour task breakdown for August 9-11
- Minimum viable features for birthday launch
- Concrete deliverables with file paths and component names
- Testing and deployment checklist
- Fallback plans if features aren't ready on time
- Success criteria for birthday surprise impact

### 2. REMOVE MISALIGNED FEATURES FROM EXISTING DOCS

#### Remove from DEVELOPMENT_ROADMAP.md:
- ❌ AI chat features (user explicitly stated "there's no AI in this version of my website")
- ❌ Multi-user platform features (this is a personal project for one girlfriend)
- ❌ Complex backend systems (user prefers client-side localStorage for MVP)
- ❌ Social sharing features (private romantic experience)
- ❌ Advanced analytics beyond basic usage tracking

#### Update TECHNICAL_ARCHITECTURE.md:
- ✅ Add currency system to state management section
- ✅ Add coupon store to component architecture
- ✅ Add personality integration to data flow
- ✅ Mark unimplemented features as TODO with specific file paths

#### Revise CONTENT_STRATEGY.md:
- ✅ Replace generic romantic content with Kat-specific personality integration
- ✅ Add nickname rotation system implementation
- ✅ Include LDR-specific content considerations
- ✅ Remove theoretical frameworks, add practical implementation steps

### 3. CREATE IMPLEMENTATION-READY TECHNICAL SPECIFICATIONS

For each missing spec, you must include:

#### Technical Implementation Details
```typescript
// Example for currency system
interface CurrencyState {
  balance: number;
  transactions: Transaction[];
  earnCoins: (amount: number, source: string) => void;
  spendCoins: (amount: number, item: string) => boolean;
}
```

#### Component Structure
```
src/
├── components/
│   ├── currency/
│   │   ├── CoinBalance.tsx
│   │   └── CoinEarned.tsx
│   ├── store/
│   │   ├── StorePage.tsx
│   │   └── CouponCard.tsx
```

#### Data Flow Diagrams
```
Quest Completion → Coin Reward → Store Purchase → Coupon Redemption
```

#### Integration Points
- How currency system connects to quest completion
- How personality data drives coupon selection
- How store integrates with existing navigation

### 4. CONSTRAINTS AND REQUIREMENTS

#### CRITICAL CONSTRAINTS:
- **August 11 deadline is NON-NEGOTIABLE**
- **Long-distance relationship context (India ↔ Indonesia) is ESSENTIAL**
- **Client-side implementation preferred for MVP**
- **No AI chat features in current build**
- **Personal romantic experience, not platform**

#### TECHNICAL REQUIREMENTS:
- Use existing React/TypeScript/Tailwind/Zustand stack
- Maintain current 48fps performance target
- Keep memory usage under 70MB
- Ensure mobile compatibility for girlfriend's daily use
- Implement localStorage persistence for user progress

#### CONTENT REQUIREMENTS:
- Use girlfriend's preferred nicknames throughout
- Match her communication style (supportive, reassuring, playful)
- Consider her anxious attachment style in all messaging
- Prioritize her love languages in quest and coupon design
- Include LDR-specific features and considerations

### 5. DELIVERABLE FORMAT

Each specification must include:

1. **Executive Summary** - What this system does and why it's needed
2. **Technical Requirements** - Specific implementation details with code examples
3. **Component Specifications** - Exact components needed with props and interfaces
4. **Data Models** - TypeScript interfaces and data structures
5. **Integration Points** - How this connects to existing systems
6. **Testing Strategy** - How to verify the implementation works
7. **Implementation Timeline** - Specific tasks for August 9-11 delivery

### 6. VALIDATION CHECKLIST

Before submitting any specification, verify:

- [ ] Does this directly address a user-stated requirement?
- [ ] Is this needed for the August 11 deadline?
- [ ] Does this align with "no AI chat" constraint?
- [ ] Is this implementable with current tech stack?
- [ ] Does this consider LDR context and girlfriend's personality?
- [ ] Are the technical details implementation-ready?
- [ ] Does this focus on personal experience over platform features?

## EXPECTED OUTPUT

Generate these four critical specifications with complete implementation detail:

1. **CURRENCY_SYSTEM_SPEC.md** - Complete coin tracking and reward system
2. **COUPON_STORE_SPEC.md** - Full store with 30+ personality-matched coupons  
3. **PERSONALITY_INTEGRATION_SPEC.md** - How to use girlfriend's profile throughout site
4. **48_HOUR_MVP_PLAN.md** - Concrete delivery plan for August 9-11

Each specification must be immediately actionable by a developer with clear technical requirements, component structures, and implementation steps.

## CRITICAL SUCCESS CRITERIA

Documentation is successful when:
- [ ] All user-requested features are properly specified
- [ ] No features are described as complete when they're not implemented
- [ ] August 11 deadline is achievable with provided specifications
- [ ] Technical details are implementation-ready with code examples
- [ ] Personality integration is clearly defined and actionable
- [ ] LDR context is properly considered throughout

**PRIORITY**: This is a love letter written in code for a birthday surprise. Every specification must serve the emotional goal of making his girlfriend feel truly special and loved.

**DEADLINE**: August 11 is non-negotiable. Focus on MVP features that deliver maximum emotional impact with minimum technical complexity.

**REMEMBER**: This is not a commercial platform - it's an intimate, personal romantic experience for one very special person.