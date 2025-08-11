"""
KAT_ENGINE - Hyper-Sophisticated Quest Generation & Analysis System
A hybrid AI system combining rule-based personality modeling with Gemini AI
for dynamic quest generation, response analysis, and content optimization.

Author: Anubh (for Kat's Birthday Surprise)
Version: 1.0.0 - The Ultimate Kat Experience Engine
"""

import json
import random
import re
from datetime import datetime, timedelta
from typing import Dict, List, Tuple, Optional, Any
from dataclasses import dataclass, asdict
from enum import Enum
import google.generativeai as genai
import numpy as np
from collections import defaultdict
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class QuestDifficulty(Enum):
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"
    ROMANTIC = "romantic"
    INTIMATE = "intimate"

class QuestCategory(Enum):
    MEMORY = "memory"
    PREFERENCE = "preference"
    RELATIONSHIP = "relationship"
    FUTURE = "future"
    INTIMATE = "intimate"
    CREATIVE = "creative"
    EMOTIONAL = "emotional"

@dataclass
class QuestResponse:
    quest_id: str
    user_answer: str
    expected_answer: str
    correctness_score: float
    analysis: str
    coins_awarded: int
    feedback: str
    timestamp: datetime

@dataclass
class GeneratedQuest:
    id: str
    title: str
    description: str
    question: str
    expected_answer: str
    hints: List[str]
    category: QuestCategory
    difficulty: QuestDifficulty
    base_coins: int
    personality_match_score: float
    created_at: datetime

class KatEngine:
    """
    The ultimate Kat personality engine - knows everything about your girlfriend
    and generates the most personalized, romantic, and engaging quests possible.
    """
    
    def __init__(self, gemini_api_key: str, use_uncensored: bool = True):
        """Initialize the KAT_ENGINE with AI integration"""
        self.gemini_api_key = gemini_api_key
        genai.configure(api_key=gemini_api_key)
        self.model = genai.GenerativeModel('gemini-1.5-flash')
        
        # Initialize uncensored AI (default enabled for intimate content)
        if use_uncensored:
            try:
                from uncensored_ai_providers import UncensoredAIClient, AIProvider
                # Use Together.ai with the provided API key
                self.uncensored_client = UncensoredAIClient(AIProvider.TOGETHER)
                logger.info(f"🔥 Together.ai uncensored AI initialized with Dolphin model")
            except Exception as e:
                logger.warning(f"⚠️ Uncensored AI not available: {e}")
                self.uncensored_client = None
        else:
            self.uncensored_client = None
        
        # Load Kat's complete personality profile
        self.kat_profile = self._load_kat_personality()
        
        # Initialize quest database and analytics
        self.quest_history: List[GeneratedQuest] = []
        self.response_history: List[QuestResponse] = []
        self.performance_analytics = defaultdict(list)
        
        # Personality-driven quest templates
        self.quest_templates = self._initialize_quest_templates()
        
        logger.info("🎀 KAT_ENGINE initialized successfully! Ready to create magic for Kat! ✨")
    
    def _load_kat_personality(self) -> Dict[str, Any]:
        """Load Kat's COMPLETE comprehensive personality profile - ULTIMATE VERSION"""
        return {
            "identity": {
                "full_name": "Kaitlyn Gabrielle Adrianto",
                "preferred_name": "Kat",
                "social_handles": ["ariadolly", "sickary", "kat <3", "katslay08"],
                "core_nicknames": ["sweetheart", "princess", "beauty", "bunny", "pretty baby", "my girl", "angel", "baby", "sunshine", "kitten"],
                "biography": "A deeply passionate and creative girl whose world revolves around the intense, all-consuming love she has for her boyfriend, navigating the turbulent waters of youth and a long-distance relationship",
                "tombstone_adjectives": ["Loving", "Loyal", "Pretty"],
                "ultimate_desire": "To be physically with you, wherever you are - you are her safe space and everything"
            },
            
            "sensory_profile": {
                "sense_ranking": {"sight": 95, "touch": 90, "sound": 85, "smell": 80, "taste": 60},
                "texture_preferences": {
                    "loves": ["soft", "smooth", "clean", "plushies", "blankets"],
                    "hates": ["dirty", "icky", "greasy", "sticky"]
                },
                "scent_triggers": {
                    "safe": "Your perfume (Asad Lattafa)",
                    "aroused": "Your natural scent, sweat, intimate smells",
                    "nostalgic": "Your perfume - triggers memories"
                },
                "color_palettes": [
                    "Baby Pink + White + Soft Gold (primary aesthetic)",
                    "Cozy Warm Neutrals (cream, beige, warm lighting)",
                    "Dramatic Black + Red (intense/sexual aesthetic)"
                ],
                "ambient_vibes": [
                    "Cozy Cocoon: bed + rain + movies + plushies + complete safety",
                    "Playful Chaos: gaming + laughing + teasing + high energy",
                    "Intense Passion: private + dimly lit + deep connection"
                ]
            },

            "temperament": {
                "mood_predictability": 3,
                "sleep_style": "free-flow but dependent on you",
                "routine_disruption": "gets grumpy, frustrated, overwhelmed",
                "energy_peak": "nights",
                "recharge_method": "passive rest while connected to you"
            },

            "social_profile": {
                "stranger_warmup": "very slow - significant social anxiety",
                "ideal_group_size": 1,
                "draining_person_types": ["judgmental", "unfunny", "nosy"],
                "friend_qualities": ["trustworthy", "understanding", "non-judgmental"],
                "boundary_style": "struggles to say no, avoids conflict",
                "ultimate_boundary": "trust broken that makes her question your love"
            },

            "emotional_landscape": {
                "upset_sequence": ["react emotionally", "retreat/go silent", "reason later"],
                "primary_trigger": "feeling unseen, ignored, or deprioritized by you",
                "crying_pattern": "immediate physical response, tears follow instantly",
                "hardest_emotion": "assertive anger - manifests as sadness/frustration",
                "apology_needs": "profound reassurance + patient explanation + unconditional love confirmation",
                "forgiveness_style": "quick surface forgiveness but holds emotional memory"
            },

            "cognitive_style": {
                "thinking_mode": "sensations and images primarily",
                "project_preference": "starting things over finishing",
                "learning_style": "dive deep if passionate, struggle if not interested",
                "planning_style": "learn as you go, intuitive and emotionally driven",
                "default_daydream": "future with you - living together, married, completely safe",
                "decision_making": "gut feelings 100% over logic"
            },

            "love_languages": {
                "quality_time": 95,
                "words_of_affirmation": 90,
                "physical_touch": 85,
                "acts_of_service": 80,
                "gifts": 60
            },

            "intimacy_profile": {
                "smallest_romantic_gesture": "waking up to wall of good morning texts",
                "pursuit_style": "wants to be pursued",
                "sexual_frequency": "very high and spontaneous",
                "non_sexual_affection": "cuddling - ultimate comfort and safety",
                "public_affection": "turn-on but context-dependent"
            },

            "fantasy_profile": {
                "comfort_scenario": "being 'little' with you as 'dada' - completely cared for",
                "fictional_character": "Rapunzel-type - creative, naive, transformed by true love",
                "ideal_world": "cozy magical world like Stardew Valley/Minecraft",
                "time_orientation": "fantasizes about future over rewriting past",
                "secret_fantasies": ["DDLG/age regression depth", "complex kink feelings", "trauma coping through sexuality"],
                "surprise_preference": "surprise experiences with planned perfection foundation"
            },

            "conflict_style": {
                "fight_style": "emotional then avoidant",
                "argument_goal": "to be understood over winning",
                "instant_calm": "You're my baby",
                "defensive_trigger": "dismissing her feelings",
                "closure_needs": "immediate - hates sleeping angry",
                "forgiveness_show": "energy and affection return completely"
            },

            "core_values": [
                "Love/The Relationship - absolute center of universe",
                "Safety/Security - fundamental need",
                "Trust/Honesty - despite past struggles",
                "Beauty/Aesthetics - looking and feeling pretty",
                "Comfort - physical and emotional"
            ],

            "worldview": {
                "outlook": "mostly bad and scary with pockets of good",
                "legacy": "beautiful lifelong love story with you",
                "misunderstood": "emotional intensity as deep capacity to love vs instability",
                "intensity_vs_stability": "craves stability but natural temperament is intensity",
                "would_change": "emotional volatility/anxiety - wishes to be stronger"
            },

            "personality_traits": {
                "openness": 85,
                "conscientiousness": 45,
                "extraversion": 25,
                "agreeableness": 85,
                "neuroticism": 95
            },

            "attachment_style": "anxious-preoccupied",
            
            "humor_style": {
                "silly": 90,
                "absurd": 85,
                "playful_aggressive": 80,
                "sarcastic": 70,
                "dark": 10,
                "puns": 40
            },

            "quirks": [
                "keyboard smashing for emotions",
                "emoji storms", 
                "reassurance seeking",
                "spontaneous I love yous",
                "feeling scales (1-10)",
                "iffy moods",
                "obsession with cute things",
                "sleep dependent on your online status"
            ],

            "pet_peeves": {
                "ignored": 100,
                "no_updates": 95,
                "broken_promises": 95,
                "dismissiveness": 90
            },

            "linguistic_fingerprint": {
                "emotional_expressiveness": 95,
                "emoji_usage_per_msg": 1.8,
                "keyboard_smash_pct": 0.12,
                "caps_lock_pct": 0.08,
                "exclamation_pct": 0.35,
                "question_pct": 0.25,
                "affective_word_ratio": 0.35,
                "anxiety_word_ratio": 0.08,
                "sentiment_volatility": 0.8
            },

            "behavioral_patterns": {
                "morning_person": True,
                "bedtime": "21:00",
                "energy_peaks": ["07:00-11:00", "14:00-16:00"],
                "social_battery": 25,
                "routine_dependency": 95
            },

            "emotional_state_patterns": {
                "anxious_reassurance": ["do you still love me", "are you mad", "am i pretty"],
                "shutdown_withdrawal": ["ok", "...", "fine", "whatever", "idk"],
                "anger_frustration": ["why aren't you answering", "you read my messages", "i hate this", "ugh"],
                "keyboard_smash": ["hshhehehahahhaha", "jdnncxnndbbxbdjjsjs"],
                "playful_flirty": ["teehee", "hehe", "baby", ":3"],
                "happy_excited": ["yay", "excited", "love you so much", "!!!"]
            },

            "comfort_strategies": {
                "anxious": ["immediate reassurance", "voice messages", "quality time"],
                "shutdown": ["gentle presence", "memory sharing", "no pressure"],
                "angry": ["validation", "apology", "repair action"],
                "overwhelmed": ["calming presence", "breathing exercise", "distraction"]
            },

            "boundaries_and_safety": {
                "safewords": ["bumblebee", "blueberry"],
                "hard_boundaries": ["no cuckquean/cuckold", "consent required", "aftercare needed"],
                "triggers_to_avoid": ["being ignored", "dismissive responses", "broken promises"]
            }
        }
    
    def _initialize_quest_templates(self) -> Dict[QuestCategory, List[Dict]]:
        """Initialize personality-driven quest templates"""
        return {
            QuestCategory.MEMORY: [
                {
                    "template": "What was {nickname} wearing during our {memory_type} that made you feel {emotion}?",
                    "personality_weight": 0.9,
                    "difficulty": QuestDifficulty.MEDIUM
                },
                {
                    "template": "Describe the exact moment when {nickname} realized she was completely in love with you",
                    "personality_weight": 0.95,
                    "difficulty": QuestDifficulty.HARD
                }
            ],
            QuestCategory.PREFERENCE: [
                {
                    "template": "What's {nickname}'s favorite way to be comforted when she's having an 'iffy mood'?",
                    "personality_weight": 0.85,
                    "difficulty": QuestDifficulty.EASY
                },
                {
                    "template": "Which of {nickname}'s quirks makes you fall in love with her all over again?",
                    "personality_weight": 0.9,
                    "difficulty": QuestDifficulty.MEDIUM
                }
            ],
            QuestCategory.INTIMATE: [
                {
                    "template": "What does {nickname} do that instantly makes you want to hold her forever?",
                    "personality_weight": 0.95,
                    "difficulty": QuestDifficulty.ROMANTIC
                },
                {
                    "template": "Describe {nickname}'s most vulnerable moment with you and how you made her feel safe",
                    "personality_weight": 1.0,
                    "difficulty": QuestDifficulty.INTIMATE
                }
            ]
        }
    
    def generate_dynamic_quest(self, 
                             category: Optional[QuestCategory] = None,
                             difficulty: Optional[QuestDifficulty] = None,
                             context: Optional[Dict] = None) -> GeneratedQuest:
        """
        Generate a hyper-personalized quest using hybrid AI system
        Combines rule-based personality modeling with Gemini AI creativity
        """
        
        # Select category based on Kat's current emotional state or random
        if not category:
            category = self._select_optimal_category(context)
        
        # Select difficulty based on performance history
        if not difficulty:
            difficulty = self._calculate_optimal_difficulty()
        
        # Get random nickname for personalization
        nickname = random.choice(self.kat_profile["identity"]["core_nicknames"])
        
        # Generate quest using Gemini AI with personality context
        quest_prompt = self._build_quest_prompt(category, difficulty, nickname, context)
        
        try:
            # Use AI for creative quest generation (uncensored if available)
            if hasattr(self, 'uncensored_client') and self.uncensored_client and category in [QuestCategory.INTIMATE]:
                # Use uncensored AI for intimate content
                response_text = self.uncensored_client.generate_content(quest_prompt)
                quest_data = self._parse_ai_response(response_text)
            else:
                # Use Gemini for regular content
                response = self.model.generate_content(quest_prompt)
                quest_data = self._parse_ai_response(response.text)
            
            # Enhance with personality-specific details
            enhanced_quest = self._enhance_with_personality(quest_data, category, difficulty)
            
            # Create final quest object
            quest = GeneratedQuest(
                id=f"quest_{datetime.now().strftime('%Y%m%d_%H%M%S')}_{random.randint(1000, 9999)}",
                title=enhanced_quest["title"],
                description=enhanced_quest["description"],
                question=enhanced_quest["question"],
                expected_answer=enhanced_quest["expected_answer"],
                hints=enhanced_quest["hints"],
                category=category,
                difficulty=difficulty,
                base_coins=self._calculate_base_coins(difficulty),
                personality_match_score=self._calculate_personality_match(enhanced_quest),
                created_at=datetime.now()
            )
            
            self.quest_history.append(quest)
            logger.info(f"✨ Generated quest: {quest.title} (Match Score: {quest.personality_match_score:.2f})")
            
            return quest
            
        except Exception as e:
            logger.error(f"Error generating quest: {e}")
            return self._generate_fallback_quest(category, difficulty, nickname)
    
    def _build_quest_prompt(self, category: QuestCategory, difficulty: QuestDifficulty, 
                           nickname: str, context: Optional[Dict]) -> str:
        """Build a sophisticated prompt for Gemini AI"""
        
        base_prompt = f"""
        You are creating a deeply personalized romantic quest for Kat using her COMPLETE psychological profile.
        
        COMPREHENSIVE PERSONALITY PROFILE:
        
        IDENTITY & CORE:
        - Full Name: Kaitlyn Gabrielle Adrianto (Kat)
        - Attachment Style: {self.kat_profile['attachment_style']} (needs constant reassurance)
        - Core Nicknames: {', '.join(self.kat_profile['identity']['core_nicknames'])}
        - Current nickname to use: {nickname}
        - Ultimate Desire: {self.kat_profile['identity']['ultimate_desire']}
        
        PSYCHOLOGICAL TRAITS (Big Five):
        - Openness: {self.kat_profile['personality_traits']['openness']}/100 (very creative, fantasy-rich)
        - Conscientiousness: {self.kat_profile['personality_traits']['conscientiousness']}/100 (impulsive, struggles with discipline)
        - Extraversion: {self.kat_profile['personality_traits']['extraversion']}/100 (classic introvert)
        - Agreeableness: {self.kat_profile['personality_traits']['agreeableness']}/100 (eager to please, avoids conflict)
        - Neuroticism: {self.kat_profile['personality_traits']['neuroticism']}/100 (VERY high anxiety, emotional volatility)
        
        LOVE LANGUAGES (Ranked):
        1. Quality Time ({self.kat_profile['love_languages']['quality_time']}/100) - needs focused attention
        2. Words of Affirmation ({self.kat_profile['love_languages']['words_of_affirmation']}/100) - constant verbal reassurance
        3. Physical Touch ({self.kat_profile['love_languages']['physical_touch']}/100) - craves physical closeness
        4. Acts of Service ({self.kat_profile['love_languages']['acts_of_service']}/100) - appreciates thoughtful actions
        5. Gifts ({self.kat_profile['love_languages']['gifts']}/100) - likes gifts but feels guilty about cost
        
        SENSORY PREFERENCES:
        - Visual: {self.kat_profile['sensory_profile']['sense_ranking']['sight']}/100 - loves {', '.join(self.kat_profile['sensory_profile']['color_palettes'])}
        - Tactile: {self.kat_profile['sensory_profile']['sense_ranking']['touch']}/100 - obsessed with {', '.join(self.kat_profile['sensory_profile']['texture_preferences']['loves'])}
        - Olfactory: {self.kat_profile['sensory_profile']['sense_ranking']['smell']}/100 - triggered by {self.kat_profile['sensory_profile']['scent_triggers']['safe']}
        
        EMOTIONAL LANDSCAPE:
        - Primary Trigger: {self.kat_profile['emotional_landscape']['primary_trigger']}
        - Upset Sequence: {' → '.join(self.kat_profile['emotional_landscape']['upset_sequence'])}
        - Instant Calm Phrase: "{self.kat_profile['conflict_style']['instant_calm']}"
        - Apology Needs: {self.kat_profile['emotional_landscape']['apology_needs']}
        
        COMMUNICATION STYLE:
        - Thinking Mode: {self.kat_profile['cognitive_style']['thinking_mode']}
        - Decision Making: {self.kat_profile['cognitive_style']['decision_making']}
        - Humor Style: Silly ({self.kat_profile['humor_style']['silly']}/100), Absurd ({self.kat_profile['humor_style']['absurd']}/100)
        - Quirks: {', '.join(self.kat_profile['quirks'])}
        
        FANTASY & INTIMACY:
        - Comfort Scenario: {self.kat_profile['fantasy_profile']['comfort_scenario']}
        - Ideal World: {self.kat_profile['fantasy_profile']['ideal_world']}
        - Default Daydream: {self.kat_profile['cognitive_style']['default_daydream']}
        - Smallest Romantic Gesture: {self.kat_profile['intimacy_profile']['smallest_romantic_gesture']}
        
        RELATIONSHIP CONTEXT:
        - Long-distance relationship (India ↔ Indonesia)
        - Visit every 6 months, dating to marry, 2-year anniversary Oct 16
        - Morning person (strict 9pm bedtime), energy peaks: {', '.join(self.kat_profile['behavioral_patterns']['energy_peaks'])}
        - Social battery: {self.kat_profile['behavioral_patterns']['social_battery']}/100 (very introverted)
        - Routine dependency: {self.kat_profile['behavioral_patterns']['routine_dependency']}/100 (gets upset when disrupted)
        
        CRITICAL TRIGGERS TO AVOID:
        - {', '.join(self.kat_profile['boundaries_and_safety']['triggers_to_avoid'])}
        - Pet Peeves: Being ignored ({self.kat_profile['pet_peeves']['ignored']}/100), No updates ({self.kat_profile['pet_peeves']['no_updates']}/100)
        
        QUEST REQUIREMENTS:
        - Category: {category.value}
        - Difficulty: {difficulty.value}
        - Must address her specific psychological needs
        - Should incorporate her sensory preferences and fantasy themes
        - Use her communication patterns and humor style
        - Consider her LDR context and time zone (morning person)
        - Include elements that trigger positive emotional responses
        
        Generate a quest that feels like it was created by someone who knows her better than she knows herself:
        
        {{
            "title": "Deeply personal title using {nickname} and her specific interests/fantasies",
            "description": "Description that addresses her attachment style and emotional needs",
            "question": "Hyper-specific question that only someone who truly knows your relationship could answer",
            "expected_answer": "What the perfect, emotionally intelligent answer should contain",
            "hints": ["hint1 using her communication style", "hint2 referencing shared memories", "hint3 incorporating her sensory preferences"]
        }}
        
        Make this quest so personalized that it makes her cry happy tears because she feels so seen and understood! 💕
        """
        
        if context:
            base_prompt += f"\n\nADDITIONAL CONTEXT: {json.dumps(context, indent=2)}"
        
        return base_prompt
    
    def analyze_response(self, quest: GeneratedQuest, user_answer: str) -> QuestResponse:
        """
        Analyze user response with sophisticated scoring system
        Uses hybrid approach: rule-based + Gemini AI analysis
        """
        
        # Clean and normalize the answer
        cleaned_answer = self._clean_answer(user_answer)
        
        # Use Gemini AI for sophisticated analysis
        analysis_prompt = f"""
        Analyze this romantic quest response using Kat's COMPLETE psychological profile for maximum accuracy.
        
        QUEST: {quest.question}
        EXPECTED: {quest.expected_answer}
        USER ANSWER: {cleaned_answer}
        
        KAT'S PSYCHOLOGICAL PROFILE FOR ANALYSIS:
        
        ATTACHMENT STYLE: {self.kat_profile['attachment_style']}
        - Needs constant reassurance and validation
        - Fears abandonment and being unloved
        - Craves specific, detailed expressions of love
        
        EMOTIONAL LANDSCAPE:
        - Primary Trigger: {self.kat_profile['emotional_landscape']['primary_trigger']}
        - Neuroticism: {self.kat_profile['personality_traits']['neuroticism']}/100 (EXTREMELY high - very sensitive)
        - Apology Needs: {self.kat_profile['emotional_landscape']['apology_needs']}
        - Forgiveness Style: {self.kat_profile['emotional_landscape']['forgiveness_style']}
        
        LOVE LANGUAGES (What she values most):
        1. Quality Time ({self.kat_profile['love_languages']['quality_time']}/100) - focused attention, shared experiences
        2. Words of Affirmation ({self.kat_profile['love_languages']['words_of_affirmation']}/100) - specific compliments, reassurance
        3. Physical Touch ({self.kat_profile['love_languages']['physical_touch']}/100) - mentions of cuddling, physical closeness
        
        COGNITIVE STYLE:
        - Thinking Mode: {self.kat_profile['cognitive_style']['thinking_mode']} (not logical, very emotional)
        - Decision Making: {self.kat_profile['cognitive_style']['decision_making']} (feelings over facts)
        
        SENSORY PREFERENCES (What resonates with her):
        - Visual: {self.kat_profile['sensory_profile']['color_palettes']}
        - Tactile: {', '.join(self.kat_profile['sensory_profile']['texture_preferences']['loves'])}
        - Scent Triggers: {self.kat_profile['sensory_profile']['scent_triggers']}
        
        FANTASY THEMES (What makes her heart flutter):
        - {self.kat_profile['fantasy_profile']['comfort_scenario']}
        - {self.kat_profile['fantasy_profile']['ideal_world']}
        - Default Daydream: {self.kat_profile['cognitive_style']['default_daydream']}
        
        COMMUNICATION PATTERNS:
        - Humor Style: Silly ({self.kat_profile['humor_style']['silly']}/100), Playful-aggressive ({self.kat_profile['humor_style']['playful_aggressive']}/100)
        - Quirks: {', '.join(self.kat_profile['quirks'])}
        - Emotional Expressiveness: {self.kat_profile['linguistic_fingerprint']['emotional_expressiveness']}/100
        
        RELATIONSHIP CONTEXT:
        - LDR (India ↔ Indonesia), visits every 6 months
        - Dating to marry, completely obsessed with boyfriend
        - Ultimate Desire: {self.kat_profile['identity']['ultimate_desire']}
        
        SCORING CRITERIA (4-10, never below 4):
        - Emotional Authenticity (1-3 points): Does it show genuine feeling and vulnerability?
        - Personal Specificity (1-2 points): Includes specific details, memories, or observations?
        - Love Language Alignment (1-2 points): Addresses her quality time/words of affirmation needs?
        - Sensory/Fantasy Integration (1-2 points): References things that resonate with her profile?
        - Relationship Insight (0-1 point): Shows deep understanding of your connection?
        
        ANALYSIS GUIDELINES:
        - Kat can instantly tell if an answer is generic vs deeply personal
        - She needs to feel SEEN and UNDERSTOOD, not just loved
        - Answers that reference specific shared experiences score higher
        - Mentions of her sensory preferences (soft, pink, cozy) resonate deeply
        - She values emotional vulnerability over logical explanations
        - LDR context makes physical/sensory details more meaningful
        - Her anxious attachment means she needs reassurance woven into answers
        
        IMPORTANT: Never score below 4.0 unless clearly gibberish/accident.
        If random letters/very short/no real words, mark "needs_retry": true
        
        Provide analysis in JSON format:
        {{
            "correctness_score": 4-10,
            "detailed_analysis": "Deep psychological analysis of response quality and emotional resonance",
            "emotional_impact": "Specific prediction of how this would make Kat feel based on her profile",
            "improvement_suggestions": "Concrete suggestions using her psychological profile",
            "coins_multiplier": 0.3-1.3,
            "needs_retry": false,
            "user_answer": "{cleaned_answer}",
            "personality_alignment": "How well this answer aligns with her specific psychological needs"
        }}
        
        Remember: Kat deserves answers that make her feel like the most understood girl in the world! 💕
        """
        
        try:
            # Check for obvious accidents first
            if self._looks_like_accident(cleaned_answer):
                return self._generate_retry_response(quest, cleaned_answer)
            
            response = self.model.generate_content(analysis_prompt)
            analysis_data = json.loads(response.text.strip().replace('```json', '').replace('```', ''))
            
            correctness_score = float(analysis_data["correctness_score"])
            coins_multiplier = float(analysis_data["coins_multiplier"])
            
            # Ensure minimum score of 4.0 unless it's marked for retry
            if analysis_data.get("needs_retry", False):
                return self._generate_retry_response(quest, cleaned_answer)
            
            correctness_score = max(4.0, correctness_score)  # Never below 4.0
            
            # Calculate coins based on score
            coins_awarded = self._calculate_coins_awarded(quest.base_coins, correctness_score, coins_multiplier)
            
            # Generate personalized feedback
            feedback = self._generate_feedback(correctness_score, analysis_data)
            
            quest_response = QuestResponse(
                quest_id=quest.id,
                user_answer=cleaned_answer,
                expected_answer=quest.expected_answer,
                correctness_score=correctness_score,
                analysis=analysis_data["detailed_analysis"],
                coins_awarded=coins_awarded,
                feedback=feedback,
                timestamp=datetime.now()
            )
            
            self.response_history.append(quest_response)
            self._update_performance_analytics(quest_response)
            
            logger.info(f"📊 Response analyzed: Score {correctness_score}/10, Coins: {coins_awarded}")
            
            return quest_response
            
        except Exception as e:
            logger.error(f"Error analyzing response: {e}")
            return self._generate_fallback_analysis(quest, user_answer)
    
    def _calculate_coins_awarded(self, base_coins: int, score: float, multiplier: float) -> int:
        """Calculate coins based on sophisticated scoring system - Always give some coins!"""
        
        # Never give 0 coins - Kat should always feel rewarded for trying! 💕
        if score < 4.0:
            return int(base_coins * 0.3 * multiplier)  # Minimum coins for effort
        elif score < 6.0:
            return int(base_coins * 0.6 * multiplier)  # Partial coins
        elif score < 8.0:
            return int(base_coins * 0.9 * multiplier)  # Good coins
        else:
            return int(base_coins * 1.3 * multiplier)  # Bonus coins for excellent answers
    
    def _generate_feedback(self, score: float, analysis_data: Dict) -> str:
        """Generate personalized feedback based on score - Always encouraging!"""
        
        nickname = random.choice(self.kat_profile["identity"]["core_nicknames"])
        
        if score < 4.0:
            # Check if it looks like a typo or accident
            if self._looks_like_accident(analysis_data.get("user_answer", "")):
                return f"Oops {nickname}! � Looks liuke that might have been a typo or accident? Want to try again, my love? I know you have something beautiful to say! 💕✨"
            else:
                return f"Hmm {nickname}, I think there might be more to say about this! 💗 Take your time and share what's really in your heart. I love hearing your thoughts! 🌸"
        elif score < 6.0:
            return f"Getting warmer, {nickname}! � I can fteel the love in your answer! Maybe add a bit more detail about us? I love when you're specific! ✨"
        elif score < 8.0:
            return f"That's my {nickname}! 💕 You really do know me well. I love how you remember our special moments together! 🌸"
        else:
            return f"OH MY GOD {nickname.upper()}! 😭💕 That answer made my heart flutter so much! You know me better than I know myself! I'm so in love with you! 🥺💗✨"
    
    def generate_site_content(self, page_name: str, current_content: str) -> Dict[str, str]:
        """
        Generate improved content for any page on the site
        This is the manual content optimization feature
        """
        
        optimization_prompt = f"""
        You are optimizing content for Kat's personalized birthday website. 
        
        KAT'S PERSONALITY:
        {json.dumps(self.kat_profile, indent=2)}
        
        PAGE: {page_name}
        CURRENT CONTENT: {current_content}
        
        OPTIMIZATION GOALS:
        - Make it more personal and romantic
        - Use her preferred nicknames naturally
        - Match her emotional needs (reassurance, love, attention)
        - Incorporate her sensory preferences (pink, soft, cozy vibes)
        - Address her attachment style (anxious-preoccupied)
        - Make her feel special and prioritized
        
        Generate improved content that will make her heart melt! 💕
        
        Return in JSON format:
        {{
            "improved_content": "The enhanced content",
            "personalization_score": 0-100,
            "emotional_impact": "How this will make Kat feel",
            "key_improvements": ["improvement1", "improvement2", "improvement3"]
        }}
        """
        
        try:
            response = self.model.generate_content(optimization_prompt)
            return json.loads(response.text.strip().replace('```json', '').replace('```', ''))
        except Exception as e:
            logger.error(f"Error generating site content: {e}")
            return {"error": str(e)}
    
    def get_performance_analytics(self) -> Dict[str, Any]:
        """Get comprehensive analytics about quest performance"""
        
        if not self.response_history:
            return {"message": "No quest responses yet!"}
        
        scores = [r.correctness_score for r in self.response_history]
        coins_earned = [r.coins_awarded for r in self.response_history]
        
        return {
            "total_quests": len(self.response_history),
            "average_score": np.mean(scores),
            "total_coins_earned": sum(coins_earned),
            "score_distribution": {
                "excellent (8-10)": len([s for s in scores if s >= 8]),
                "good (6-8)": len([s for s in scores if 6 <= s < 8]),
                "partial (4-6)": len([s for s in scores if 4 <= s < 6]),
                "rejected (0-4)": len([s for s in scores if s < 4])
            },
            "recent_performance": scores[-5:] if len(scores) >= 5 else scores,
            "improvement_trend": self._calculate_improvement_trend()
        }
    
    def _calculate_improvement_trend(self) -> str:
        """Calculate if user is improving over time"""
        if len(self.response_history) < 3:
            return "Not enough data"
        
        recent_scores = [r.correctness_score for r in self.response_history[-5:]]
        older_scores = [r.correctness_score for r in self.response_history[-10:-5]] if len(self.response_history) >= 10 else []
        
        if not older_scores:
            return "Building baseline"
        
        recent_avg = np.mean(recent_scores)
        older_avg = np.mean(older_scores)
        
        if recent_avg > older_avg + 0.5:
            return "Improving! 📈"
        elif recent_avg < older_avg - 0.5:
            return "Needs focus 📉"
        else:
            return "Stable 📊"
    
    # Helper methods for internal processing
    def _select_optimal_category(self, context: Optional[Dict]) -> QuestCategory:
        """Select the best quest category based on context and history"""
        # Implementation for smart category selection
        categories = list(QuestCategory)
        return random.choice(categories)  # Simplified for now
    
    def _calculate_optimal_difficulty(self) -> QuestDifficulty:
        """Calculate optimal difficulty based on performance history"""
        if not self.response_history:
            return QuestDifficulty.EASY
        
        recent_scores = [r.correctness_score for r in self.response_history[-3:]]
        avg_score = np.mean(recent_scores)
        
        if avg_score >= 8:
            return QuestDifficulty.HARD
        elif avg_score >= 6:
            return QuestDifficulty.MEDIUM
        else:
            return QuestDifficulty.EASY
    
    def _parse_ai_response(self, response_text: str) -> Dict:
        """Parse Gemini AI response into structured data"""
        try:
            # Clean the response and extract JSON
            cleaned = response_text.strip().replace('```json', '').replace('```', '')
            return json.loads(cleaned)
        except:
            # Fallback parsing if JSON is malformed
            return self._extract_quest_data_fallback(response_text)
    
    def _enhance_with_personality(self, quest_data: Dict, category: QuestCategory, difficulty: QuestDifficulty) -> Dict:
        """Enhance quest with personality-specific details"""
        # Add personality-driven enhancements
        enhanced = quest_data.copy()
        
        # Add emotional triggers and comfort elements
        if category == QuestCategory.EMOTIONAL:
            enhanced["description"] += " Remember, this is about our deep emotional connection. 💕"
        
        return enhanced
    
    def _calculate_base_coins(self, difficulty: QuestDifficulty) -> int:
        """Calculate base coins for difficulty level"""
        coin_map = {
            QuestDifficulty.EASY: 10,
            QuestDifficulty.MEDIUM: 20,
            QuestDifficulty.HARD: 35,
            QuestDifficulty.ROMANTIC: 50,
            QuestDifficulty.INTIMATE: 75
        }
        return coin_map.get(difficulty, 10)
    
    def _calculate_personality_match(self, quest_data: Dict) -> float:
        """Calculate how well the quest matches Kat's personality"""
        # Sophisticated personality matching algorithm
        score = 0.0
        
        # Check for emotional keywords
        emotional_keywords = ["love", "heart", "feel", "emotion", "romantic", "special"]
        text = f"{quest_data['title']} {quest_data['description']} {quest_data['question']}".lower()
        
        for keyword in emotional_keywords:
            if keyword in text:
                score += 10
        
        # Check for nickname usage
        for nickname in self.kat_profile["identity"]["core_nicknames"]:
            if nickname.lower() in text:
                score += 15
                break
        
        # Check for relationship-specific terms
        relationship_terms = ["distance", "together", "miss", "visit", "call", "text"]
        for term in relationship_terms:
            if term in text:
                score += 5
        
        return min(score, 100.0)
    
    def _clean_answer(self, answer: str) -> str:
        """Clean and normalize user answer"""
        return answer.strip().lower()
    
    def _looks_like_accident(self, answer: str) -> bool:
        """Detect if answer looks like an accident/typo"""
        cleaned = answer.strip().lower()
        
        # Check for common accident patterns
        if len(cleaned) < 3:
            return True
        
        # Check for random keyboard mashing
        consonant_clusters = ['qwerty', 'asdf', 'zxcv', 'hjkl', 'fgh', 'dfg', 'cvb']
        if any(cluster in cleaned for cluster in consonant_clusters):
            return True
        
        # Check for excessive repeated characters
        if re.search(r'(.)\1{4,}', cleaned):  # 5+ repeated chars
            return True
        
        # Check if it's mostly non-alphabetic
        alpha_chars = sum(1 for c in cleaned if c.isalpha())
        if len(cleaned) > 5 and alpha_chars / len(cleaned) < 0.5:
            return True
        
        # Check for common typo patterns
        typo_patterns = ['afjsoifasof', 'asdfgh', 'qwerty', 'hjklm', 'zxcvbn']
        if any(pattern in cleaned for pattern in typo_patterns):
            return True
        
        return False
    
    def _update_performance_analytics(self, response: QuestResponse):
        """Update performance analytics with new response"""
        self.performance_analytics['scores'].append(response.correctness_score)
        self.performance_analytics['coins'].append(response.coins_awarded)
        self.performance_analytics['timestamps'].append(response.timestamp)
    
    def _generate_fallback_quest(self, category: QuestCategory, difficulty: QuestDifficulty, nickname: str) -> GeneratedQuest:
        """Generate a fallback quest if AI fails"""
        fallback_quests = {
            QuestCategory.MEMORY: f"What's your favorite memory of {nickname} being adorably silly?",
            QuestCategory.PREFERENCE: f"What's {nickname}'s favorite way to spend quality time with you?",
            QuestCategory.RELATIONSHIP: f"How does {nickname} show you she loves you most?",
        }
        
        question = fallback_quests.get(category, f"What makes {nickname} special to you?")
        
        return GeneratedQuest(
            id=f"fallback_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
            title=f"A Special Question About {nickname.title()}",
            description="A heartfelt question about your relationship",
            question=question,
            expected_answer="A thoughtful, personal response showing deep knowledge of the relationship",
            hints=["Think about specific moments", "Include personal details", "Show emotional connection"],
            category=category,
            difficulty=difficulty,
            base_coins=self._calculate_base_coins(difficulty),
            personality_match_score=75.0,
            created_at=datetime.now()
        )
    
    def _generate_retry_response(self, quest: GeneratedQuest, user_answer: str) -> QuestResponse:
        """Generate a gentle retry response for accidents/typos"""
        nickname = random.choice(self.kat_profile["identity"]["core_nicknames"])
        
        retry_messages = [
            f"Oops {nickname}! 😅 That looks like it might have been an accident. Want to try again, my love? 💕",
            f"Hey {nickname}, I think something went wrong with that message! 🥺 Can you send your answer again? I'm excited to hear what you have to say! ✨",
            f"Aww {nickname}, that doesn't look right! 💗 Maybe it was a typo? Try again, beautiful - I know you have something sweet to tell me! 🌸",
            f"Hmm {nickname}, I think your message got scrambled! 😊 Want to give it another try? I'm here waiting for your beautiful answer! 💕"
        ]
        
        return QuestResponse(
            quest_id=quest.id,
            user_answer=user_answer,
            expected_answer=quest.expected_answer,
            correctness_score=0.0,  # Special score for retry
            analysis="Detected potential accident/typo - requesting retry",
            coins_awarded=0,  # No coins for accidents, but no penalty either
            feedback=random.choice(retry_messages),
            timestamp=datetime.now()
        )
    
    def _generate_fallback_analysis(self, quest: GeneratedQuest, user_answer: str) -> QuestResponse:
        """Generate fallback analysis if AI fails"""
        # Check for accidents first
        if self._looks_like_accident(user_answer):
            return self._generate_retry_response(quest, user_answer)
        
        # Simple rule-based analysis - always give at least 4.0
        score = 5.0  # Default middle score
        
        if len(user_answer.strip()) < 10:
            score = 4.0  # Minimum score
        elif len(user_answer.strip()) > 50:
            score = 7.0
        
        return QuestResponse(
            quest_id=quest.id,
            user_answer=user_answer,
            expected_answer=quest.expected_answer,
            correctness_score=score,
            analysis="Fallback analysis - AI temporarily unavailable",
            coins_awarded=self._calculate_coins_awarded(quest.base_coins, score, 0.8),
            feedback=self._generate_feedback(score, {"user_answer": user_answer}),
            timestamp=datetime.now()
        )
    
    def _extract_quest_data_fallback(self, response_text: str) -> Dict:
        """Extract quest data when JSON parsing fails"""
        return {
            "title": "A Special Quest for You",
            "description": "A personalized question about your relationship",
            "question": response_text[:200] + "..." if len(response_text) > 200 else response_text,
            "expected_answer": "A thoughtful, personal response",
            "hints": ["Be specific", "Include emotions", "Think about details"]
        }

# Example usage and testing
if __name__ == "__main__":
    # Initialize the engine (you'll need to provide your Gemini API key)
    engine = KatEngine("your-gemini-api-key-here")
    
    # Generate a quest
    quest = engine.generate_dynamic_quest(
        category=QuestCategory.MEMORY,
        difficulty=QuestDifficulty.MEDIUM
    )
    
    print(f"Generated Quest: {quest.title}")
    print(f"Question: {quest.question}")
    
    # Analyze a response
    sample_answer = "She was wearing that cute pink dress and had the biggest smile when she saw me at the airport"
    response = engine.analyze_response(quest, sample_answer)
    
    print(f"Score: {response.correctness_score}/10")
    print(f"Coins: {response.coins_awarded}")
    print(f"Feedback: {response.feedback}")
    
    # Get analytics
    analytics = engine.get_performance_analytics()
    print(f"Analytics: {analytics}")