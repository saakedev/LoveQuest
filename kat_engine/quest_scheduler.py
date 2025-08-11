#!/usr/bin/env python3
"""
QUEST SCHEDULER - Advanced Quest Management System
Handles daily/weekly/special event quests with pre-generation and refresh logic
"""

import json
import random
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any
from enum import Enum
from dataclasses import dataclass, asdict
import logging

logger = logging.getLogger(__name__)

class QuestType(Enum):
    DAILY = "daily"
    WEEKLY = "weekly"
    SPECIAL_EVENT = "special_event"
    ANNIVERSARY = "anniversary"
    BIRTHDAY = "birthday"

class QuestStatus(Enum):
    AVAILABLE = "available"
    COMPLETED = "completed"
    EXPIRED = "expired"
    LOCKED = "locked"

@dataclass
class ScheduledQuest:
    id: str
    type: QuestType
    category: str
    difficulty: str
    title: str
    description: str
    question: str
    hints: List[str]
    base_coins: int
    personality_match_score: float
    unlock_date: datetime
    expire_date: datetime
    status: QuestStatus
    refresh_count: int = 0
    max_refreshes: int = 3
    is_nsfw: bool = False
    special_event: Optional[str] = None
    created_at: datetime = None
    completed_at: Optional[datetime] = None

class QuestScheduler:
    """Advanced quest scheduling and management system"""
    
    def __init__(self, kat_engine):
        self.kat_engine = kat_engine
        self.scheduled_quests: List[ScheduledQuest] = []
        self.quest_history: List[ScheduledQuest] = []
        self.load_scheduled_quests()
        
        # Special dates
        self.special_dates = {
            "anniversary": datetime(2025, 10, 16),  # 2-year anniversary
            "kat_birthday": datetime(2025, 8, 12),  # Kat's birthday
            "christmas": datetime(2025, 12, 25),
            "valentines": datetime(2025, 2, 14),
            "new_year": datetime(2026, 1, 1)
        }
    
    def generate_quest_schedule(self, days_ahead: int = 30) -> None:
        """Generate quest schedule for the next N days"""
        logger.info(f"🗓️ Generating quest schedule for {days_ahead} days")
        
        current_date = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)
        
        for day_offset in range(days_ahead):
            target_date = current_date + timedelta(days=day_offset)
            
            # Check if quests already exist for this date
            if self._has_quests_for_date(target_date):
                continue
            
            # Generate daily quest - NO FALLBACKS
            daily_quest = self._generate_daily_quest(target_date)
            self.scheduled_quests.append(daily_quest)
            
            # Generate weekly quest (Sundays) - NO FALLBACKS
            if target_date.weekday() == 6:  # Sunday
                weekly_quest = self._generate_weekly_quest(target_date)
                self.scheduled_quests.append(weekly_quest)
            
            # Check for special events - NO FALLBACKS
            special_quest = self._generate_special_event_quest(target_date)
            if special_quest:
                self.scheduled_quests.append(special_quest)
        
        self.save_scheduled_quests()
        logger.info(f"✅ Generated {len(self.scheduled_quests)} scheduled quests")
    
    def _generate_daily_quest(self, target_date: datetime) -> Optional[ScheduledQuest]:
        """Generate a daily quest with smart randomization"""
        
        # Smart category selection with NSFW probability
        categories = ["memory", "preference", "relationship", "creative", "emotional"]
        nsfw_categories = ["romantic", "intimate"]
        
        # 30% chance for NSFW content (use Together.ai)
        use_nsfw = random.random() < 0.3
        
        if use_nsfw:
            category = random.choice(nsfw_categories)
            difficulty = random.choice(["romantic", "intimate"])
        else:
            category = random.choice(categories)
            difficulty = random.choice(["easy", "medium"])
        
        try:
            # Generate quest using KAT_ENGINE
            quest_data = self.kat_engine.generate_quest(
                category=category,
                difficulty=difficulty,
                use_ai=True
            )
            
            return ScheduledQuest(
                id=f"daily_{target_date.strftime('%Y%m%d')}_{random.randint(1000, 9999)}",
                type=QuestType.DAILY,
                category=category,
                difficulty=difficulty,
                title=quest_data['title'],
                description=quest_data['description'],
                question=quest_data['question'],
                hints=quest_data['hints'],
                base_coins=quest_data['base_coins'],
                personality_match_score=quest_data['personality_match_score'],
                unlock_date=target_date,
                expire_date=target_date + timedelta(days=1),
                status=QuestStatus.AVAILABLE if target_date <= datetime.now() else QuestStatus.LOCKED,
                is_nsfw=use_nsfw,
                created_at=datetime.now()
            )
            
        except Exception as e:
            logger.error(f"Failed to generate daily quest: {e}")
            raise Exception(f"Daily quest generation failed: {e}")
    
    def _generate_weekly_quest(self, target_date: datetime) -> Optional[ScheduledQuest]:
        """Generate a weekly quest (more challenging)"""
        
        # Weekly quests are more complex and rewarding
        categories = ["relationship", "future", "emotional", "creative"]
        nsfw_categories = ["romantic", "intimate"]
        
        # 40% chance for NSFW weekly content
        use_nsfw = random.random() < 0.4
        
        if use_nsfw:
            category = random.choice(nsfw_categories)
            difficulty = "intimate"
        else:
            category = random.choice(categories)
            difficulty = "hard"
        
        try:
            quest_data = self.kat_engine.generate_quest(
                category=category,
                difficulty=difficulty,
                use_ai=True
            )
            
            # Weekly quests have higher rewards
            base_coins = int(quest_data['base_coins'] * 2.5)
            
            return ScheduledQuest(
                id=f"weekly_{target_date.strftime('%Y%m%d')}_{random.randint(1000, 9999)}",
                type=QuestType.WEEKLY,
                category=category,
                difficulty=difficulty,
                title=f"Weekly Challenge: {quest_data['title']}",
                description=f"This week's special challenge! {quest_data['description']}",
                question=quest_data['question'],
                hints=quest_data['hints'],
                base_coins=base_coins,
                personality_match_score=quest_data['personality_match_score'],
                unlock_date=target_date,
                expire_date=target_date + timedelta(days=7),
                status=QuestStatus.AVAILABLE if target_date <= datetime.now() else QuestStatus.LOCKED,
                is_nsfw=use_nsfw,
                created_at=datetime.now()
            )
            
        except Exception as e:
            logger.error(f"Failed to generate weekly quest: {e}")
            raise Exception(f"Weekly quest generation failed: {e}")
    
    def _generate_special_event_quest(self, target_date: datetime) -> Optional[ScheduledQuest]:
        """Generate special event quests for anniversaries, birthdays, etc."""
        
        for event_name, event_date in self.special_dates.items():
            # Check if target date is the special event
            if (target_date.date() == event_date.date()):
                return self._create_special_event_quest(target_date, event_name)
        
        return None
    
    def _create_special_event_quest(self, target_date: datetime, event_name: str) -> ScheduledQuest:
        """Create a highly personalized special event quest"""
        
        # Special events are always high-quality and often intimate
        if event_name in ["anniversary", "kat_birthday"]:
            category = "romantic"
            difficulty = "intimate"
            use_nsfw = True
        else:
            category = "relationship"
            difficulty = "romantic"
            use_nsfw = True
        
        # Create special context for the event
        special_context = {
            "event_type": event_name,
            "event_date": target_date.isoformat(),
            "special_instructions": f"This is a {event_name} quest - make it extra special and memorable"
        }
        
        quest_data = self.kat_engine.generate_quest(
            category=category,
            difficulty=difficulty,
            context=special_context,
            use_ai=True
        )
        
        # Special events have premium rewards
        base_coins = int(quest_data['base_coins'] * 5)
        
        return ScheduledQuest(
            id=f"special_{event_name}_{target_date.strftime('%Y%m%d')}",
            type=QuestType.SPECIAL_EVENT,
            category=category,
            difficulty=difficulty,
            title=f"🎉 {event_name.title()} Special: {quest_data['title']}",
            description=f"A very special quest for our {event_name}! {quest_data['description']}",
            question=quest_data['question'],
            hints=quest_data['hints'],
            base_coins=base_coins,
            personality_match_score=1.0,  # Always perfect match for special events
            unlock_date=target_date,
            expire_date=target_date + timedelta(days=3),  # 3 days to complete
            status=QuestStatus.AVAILABLE if target_date <= datetime.now() else QuestStatus.LOCKED,
            is_nsfw=use_nsfw,
            special_event=event_name,
            max_refreshes=5,  # More refreshes for special events
            created_at=datetime.now()
        )
    
    def refresh_quest(self, quest_id: str) -> Optional[ScheduledQuest]:
        """Refresh a quest (regenerate with same parameters)"""
        
        quest = self.get_quest_by_id(quest_id)
        if not quest:
            return None
        
        if quest.refresh_count >= quest.max_refreshes:
            logger.warning(f"Quest {quest_id} has reached max refreshes ({quest.max_refreshes})")
            # Reset refresh count for development/testing
            if quest.max_refreshes <= 5:  # Only reset for reasonable limits
                quest.refresh_count = 0
                logger.info(f"🔄 Reset refresh count for quest {quest_id} (development mode)")
            else:
                return None
        
        try:
            # Generate new quest with same parameters
            new_quest_data = self.kat_engine.generate_quest(
                category=quest.category,
                difficulty=quest.difficulty,
                use_ai=True
            )
            
            # Update quest with new content
            quest.title = new_quest_data['title']
            quest.description = new_quest_data['description']
            quest.question = new_quest_data['question']
            quest.hints = new_quest_data['hints']
            quest.personality_match_score = new_quest_data['personality_match_score']
            quest.refresh_count += 1
            
            self.save_scheduled_quests()
            logger.info(f"🔄 Refreshed quest {quest_id} ({quest.refresh_count}/{quest.max_refreshes})")
            
            return quest
            
        except Exception as e:
            logger.error(f"Failed to refresh quest {quest_id}: {e}")
            return None
    
    def get_available_quests(self) -> List[ScheduledQuest]:
        """Get all currently available quests"""
        now = datetime.now()
        available = []
        
        for quest in self.scheduled_quests:
            if (quest.status == QuestStatus.AVAILABLE and 
                quest.unlock_date <= now and 
                quest.expire_date > now):
                available.append(quest)
        
        return available
    
    def get_quest_by_id(self, quest_id: str) -> Optional[ScheduledQuest]:
        """Get quest by ID"""
        for quest in self.scheduled_quests:
            if quest.id == quest_id:
                return quest
        return None
    
    def complete_quest(self, quest_id: str) -> bool:
        """Mark quest as completed"""
        quest = self.get_quest_by_id(quest_id)
        if quest and quest.status == QuestStatus.AVAILABLE:
            quest.status = QuestStatus.COMPLETED
            quest.completed_at = datetime.now()
            self.quest_history.append(quest)
            self.save_scheduled_quests()
            return True
        return False
    
    def _has_quests_for_date(self, target_date: datetime) -> bool:
        """Check if quests already exist for a specific date"""
        for quest in self.scheduled_quests:
            if quest.unlock_date.date() == target_date.date():
                return True
        return False
    
    def save_scheduled_quests(self):
        """Save scheduled quests to file"""
        try:
            data = {
                "scheduled_quests": [asdict(quest) for quest in self.scheduled_quests],
                "quest_history": [asdict(quest) for quest in self.quest_history],
                "last_updated": datetime.now().isoformat()
            }
            
            with open("scheduled_quests.json", "w", encoding="utf-8") as f:
                json.dump(data, f, indent=2, ensure_ascii=False, default=str)
                
        except Exception as e:
            logger.error(f"Failed to save scheduled quests: {e}")
    
    def load_scheduled_quests(self):
        """Load scheduled quests from file"""
        try:
            with open("scheduled_quests.json", "r", encoding="utf-8") as f:
                data = json.load(f)
            
            # Convert back to dataclasses
            self.scheduled_quests = []
            for quest_data in data.get("scheduled_quests", []):
                # Convert string dates back to datetime
                quest_data['unlock_date'] = datetime.fromisoformat(quest_data['unlock_date'])
                quest_data['expire_date'] = datetime.fromisoformat(quest_data['expire_date'])
                if quest_data.get('created_at'):
                    quest_data['created_at'] = datetime.fromisoformat(quest_data['created_at'])
                if quest_data.get('completed_at'):
                    quest_data['completed_at'] = datetime.fromisoformat(quest_data['completed_at'])
                
                # Convert enums (handle both string formats)
                type_str = quest_data['type']
                if 'QuestType.' in type_str:
                    type_str = type_str.split('.')[-1].lower()
                quest_data['type'] = QuestType(type_str)
                
                status_str = quest_data['status']
                if 'QuestStatus.' in status_str:
                    status_str = status_str.split('.')[-1].lower()
                quest_data['status'] = QuestStatus(status_str)
                
                self.scheduled_quests.append(ScheduledQuest(**quest_data))
            
            self.quest_history = []
            for quest_data in data.get("quest_history", []):
                # Same conversion process
                quest_data['unlock_date'] = datetime.fromisoformat(quest_data['unlock_date'])
                quest_data['expire_date'] = datetime.fromisoformat(quest_data['expire_date'])
                if quest_data.get('created_at'):
                    quest_data['created_at'] = datetime.fromisoformat(quest_data['created_at'])
                if quest_data.get('completed_at'):
                    quest_data['completed_at'] = datetime.fromisoformat(quest_data['completed_at'])
                
                # Convert enums (handle both string formats)
                type_str = quest_data['type']
                if 'QuestType.' in type_str:
                    type_str = type_str.split('.')[-1].lower()
                quest_data['type'] = QuestType(type_str)
                
                status_str = quest_data['status']
                if 'QuestStatus.' in status_str:
                    status_str = status_str.split('.')[-1].lower()
                quest_data['status'] = QuestStatus(status_str)
                
                self.quest_history.append(ScheduledQuest(**quest_data))
                
            logger.info(f"📚 Loaded {len(self.scheduled_quests)} scheduled quests")
            
        except FileNotFoundError:
            logger.info("📝 No existing quest schedule found, starting fresh")
        except Exception as e:
            logger.error(f"Failed to load scheduled quests: {e}")

if __name__ == "__main__":
    # Test the scheduler
    from final_complete_kat_engine import FinalCompleteKatEngine
    
    # Initialize KAT_ENGINE
    kat_engine = FinalCompleteKatEngine()
    
    # Initialize scheduler
    scheduler = QuestScheduler(kat_engine)
    
    # Generate quest schedule
    scheduler.generate_quest_schedule(7)  # Generate for next 7 days
    
    # Show available quests
    available = scheduler.get_available_quests()
    print(f"\n🎯 Available Quests: {len(available)}")
    for quest in available:
        print(f"- {quest.type.value}: {quest.title}")
        print(f"  Coins: {quest.base_coins}, NSFW: {quest.is_nsfw}")
        print(f"  Refreshes: {quest.refresh_count}/{quest.max_refreshes}")