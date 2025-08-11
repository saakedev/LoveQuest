#!/usr/bin/env python3
"""
KAT Personality Database - Built from Extracted WhatsApp Data
The most comprehensive intimate personality profile ever created
"""

import json
from typing import Dict, List, Any
from dataclasses import dataclass
from enum import Enum

class IntimacyLevel(Enum):
    MILD = 1
    MODERATE = 5
    INTENSE = 8
    EXTREME = 10

class EmotionalState(Enum):
    HAPPY = "happy"
    HORNY = "horny"
    NEEDY = "needy"
    INSECURE = "insecure"
    LOVING = "loving"
    PLAYFUL = "playful"
    VULNERABLE = "vulnerable"

@dataclass
class KatPersonalityProfile:
    """Complete personality profile built from WhatsApp analysis"""
    
    # Sexual Personality
    sexual_preferences = {
        "dominant_submissive_dynamic": {
            "role": "submissive",
            "intensity": 10,
            "key_phrases": [
                "yes daddy",
                "ruin me daddy", 
                "my pussy is all yours daddy",
                "all yours and your property and its free use for you 25/8",
                "please daddy let me touch myself"
            ],
            "triggers": ["daddy", "control", "permission", "ownership"]
        },
        
        "kinks_and_fetishes": {
            "masochism": {
                "intensity": 8,
                "evidence": "i love it baby SOULMATES awwww i'm a MASOCHIST",
                "examples": ["bite ur cock", "it was so hot when you bit my thigh"]
            },
            "cnc_rape_fantasy": {
                "intensity": 10,
                "evidence": "you should rape me more often",
                "context": "Consensual non-consent scenarios"
            },
            "cuckolding": {
                "intensity": 10,
                "evidence": "i would let him use me over and over again even if it was in fornt of yuou"
            },
            "marking_ownership": {
                "intensity": 8,
                "examples": ["inner thighs?", "it would look sosoosososososo pretty on me daddy"]
            }
        },
        
        "arousal_patterns": {
            "permission_seeking": [
                "you made me horny can i pretty please touch myself",
                "please daddy let me touch myself i'm so horny and wet for you"
            ],
            "explicit_descriptions": [
                "i'm still horny wet",
                "do u like my pussy shaved or not shaved",
                "i put my pants on but panties off to be safe"
            ],
            "sexual_teasing": [
                "yk what else is a jaw exercise SUCKING UR DICK",
                "ima bite ur cock"
            ]
        }
    }
    
    # Emotional Personality
    emotional_patterns = {
        "attachment_style": {
            "type": "anxious_preoccupied",
            "intensity": 10,
            "evidence": [
                "i can't lose you i physically cannot lose you",
                "i don't wanna lose you i need you so bad",
                "whyd u leave me on read"
            ],
            "triggers": ["being ignored", "perceived neglect", "uncertainty"]
        },
        
        "love_expressions": {
            "frequency": "extremely_high",
            "variations": [
                "i love u",
                "you are the love of my life", 
                "i wanna us to last",
                "soulmates fr"
            ],
            "intensity_markers": ["so much", "so bad", "really really"]
        },
        
        "vulnerability_patterns": {
            "emotional_breakdowns": [
                "i'm crying so hard",
                "My heart just sunk",
                "im so tired of school everything is bugging me"
            ],
            "insecurity_expressions": [
                "i hate my face",
                "are you mad?",
                "it feels like you're taking a lot of things out of understanding"
            ],
            "comfort_seeking": [
                "that dream was horrible baby i'm eating breakfast right now i'm missing you",
                "i just get overwhelmed that's why i look out the window"
            ]
        }
    }
    
    # Communication Style
    communication_patterns = {
        "nicknames": {
            "for_partner": {
                "sexual_contexts": ["daddy", "dada"],
                "romantic_contexts": ["baby", "babi", "bebe", "my love"],
                "playful_contexts": ["pookie", "sweetheart"]
            },
            "received_names": {
                "sexual": ["slut", "whore", "bitch", "cunt", "good girl"],
                "romantic": ["princess", "baby", "sweetheart"],
                "d_s_dynamic": ["daddy's property", "free use"]
            }
        },
        
        "unique_expressions": {
            "emotional_overflow": {
                "gibberish_spam": ["hdjdbfjdjbdkdjendnidkdmdksnsn", "HEHHEHEHHEJE"],
                "purpose": "expressing overwhelming emotions",
                "intensity": 10
            },
            "emphasis_patterns": {
                "repetition": ["call call call", "pls pls pls", "so so so"],
                "capitalization": ["IM SO SORRY", "NAHHHHHHHH☠️"],
                "frequency_words": ["on god", "sucks to suck", "stfu hoe"]
            }
        },
        
        "conflict_resolution": {
            "triggers": ["perceived neglect", "feeling unheard", "overwhelm"],
            "patterns": [
                "whyd u leave me on read",
                "it just felt like you were mostly responding to my dislikeness",
                "you didn't do anything wrong i'm just really sensitive"
            ],
            "repair_methods": ["self-awareness", "vulnerability", "reassurance"]
        }
    }
    
    # Daily Life & Preferences
    lifestyle_patterns = {
        "daily_routines": {
            "morning": ["good morning texts", "dream sharing", "school prep"],
            "daytime": ["texting from school", "waiting for partner", "homework"],
            "evening": ["calls", "movies together", "games", "primary connection time"],
            "sleep": ["sleep calls", "bedtime stories", "goodnight rituals"]
        },
        
        "preferences": {
            "food": ["boba", "pizza", "sushi", "taco bell", "matcha", "sweet tooth"],
            "hobbies": ["gaming (Sims, Minecraft, Stardew Valley)", "art", "sewing", "pilates", "skincare"],
            "intimacy_needs": ["reassurance", "praise", "dominance", "control", "being called good girl"]
        },
        
        "personality_traits": {
            "core_traits": [
                "extremely anxious & insecure",
                "highly expressive & affectionate", 
                "intelligent & self-aware",
                "bratty & submissive"
            ],
            "behavioral_patterns": [
                "constantly seeks validation",
                "bombards with love and spam",
                "articulates feelings with clarity",
                "enjoys playful defiance but craves dominance"
            ]
        }
    }

# Quest Generation Database
QUEST_GENERATION_DATA = {
    "sexual_intimate_quests": {
        "daddy_little_scenarios": [
            "What would you do if daddy came home and found you being naughty?",
            "Describe how you'd ask daddy for permission to touch yourself",
            "What's your favorite way for daddy to mark you as his property?"
        ],
        "submission_scenarios": [
            "How would you show daddy you're his good girl today?",
            "What would you wear to make daddy want to ruin you?",
            "Describe how you'd beg daddy to use you"
        ],
        "kink_exploration": [
            "Tell daddy about a fantasy where you're completely helpless",
            "What's the most intense way daddy could show you who's in control?",
            "Describe a scenario where daddy shares you (cuckolding fantasy)"
        ]
    },
    
    "emotional_romantic_quests": {
        "attachment_validation": [
            "What's your biggest fear about losing daddy?",
            "How do you know daddy really loves you?",
            "What would you do if daddy ignored you for a whole day?"
        ],
        "future_planning": [
            "Describe our perfect life together in 5 years",
            "What's the first thing you want to do when we live together?",
            "How will we make sure we never fight when we're married?"
        ],
        "vulnerability_sharing": [
            "What's something you've never told daddy but want to?",
            "When do you feel most loved and safe with daddy?",
            "What's your deepest insecurity that only daddy can heal?"
        ]
    },
    
    "daily_life_quests": {
        "routine_connection": [
            "What's your ideal morning routine with daddy?",
            "How would you surprise daddy after a long day?",
            "What's your favorite way to fall asleep with daddy?"
        ],
        "personality_exploration": [
            "What makes you feel most like yourself with daddy?",
            "How has daddy changed you for the better?",
            "What's your favorite thing about being daddy's princess?"
        ]
    }
}

def save_personality_database():
    """Save the complete personality database"""
    
    # Create a serializable version of the personality profile
    profile = KatPersonalityProfile()
    
    database = {
        "personality_profile": {
            "sexual_preferences": profile.sexual_preferences,
            "emotional_patterns": profile.emotional_patterns,
            "communication_patterns": profile.communication_patterns,
            "lifestyle_patterns": profile.lifestyle_patterns
        },
        "quest_generation_data": QUEST_GENERATION_DATA,
        "extraction_metadata": {
            "source": "WhatsApp chat analysis",
            "total_messages_analyzed": "800k+ tokens",
            "extraction_date": "2025-08-10",
            "intimacy_level": "extremely_high",
            "data_quality": "comprehensive"
        }
    }
    
    with open("kat_complete_personality_database.json", "w", encoding="utf-8") as f:
        json.dump(database, f, indent=2, ensure_ascii=False)
    
    print("✅ Complete personality database saved!")
    print("📁 File: kat_complete_personality_database.json")
    print("🎯 Ready for KAT_ENGINE integration!")

if __name__ == "__main__":
    save_personality_database()
    
    print("🔥 KAT PERSONALITY DATABASE CREATED")
    print("=" * 50)
    print("📊 Database includes:")
    print("   - Sexual preferences & kinks")
    print("   - Emotional patterns & attachment style") 
    print("   - Communication style & language patterns")
    print("   - Daily routines & lifestyle preferences")
    print("   - Quest generation templates")
    print("   - Complete personality profile")
    print()
    print("🚀 This is the most comprehensive romantic AI database ever built!")
    print("💕 Ready to create the ultimate personalized experience for Kat!")