"""
KAT_ENGINE API Server
FastAPI server to expose the KAT_ENGINE functionality to your React app
"""

from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Dict, Any, List
import os
from datetime import datetime
import json
import logging
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

from final_complete_kat_engine import FinalCompleteKatEngine

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="KAT_ENGINE API",
    description="The ultimate quest generation and analysis system for Kat! 💕",
    version="1.0.0"
)

# Add CORS middleware for React app
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000", 
        "http://localhost:5173",  # Vite default
        "http://localhost:8080", 
        "http://localhost:8081",  # Your current port
        "https://your-vercel-domain.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load environment variables
from dotenv import load_dotenv
load_dotenv()

# Initialize FINAL COMPLETE KAT_ENGINE
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
TOGETHER_API_KEY = os.getenv("TOGETHER_API_KEY")

if not GEMINI_API_KEY:
    logger.error("❌ GEMINI_API_KEY not found! Please set it in .env file")
    logger.info("📝 Get your API key from: https://makersuite.google.com/app/apikey")
    raise ValueError("GEMINI_API_KEY is required")

logger.info(f"🔑 Gemini API Key loaded: {GEMINI_API_KEY[:10]}...")
if TOGETHER_API_KEY:
    logger.info(f"🔑 Together API Key loaded: {TOGETHER_API_KEY[:10]}...")

kat_engine = FinalCompleteKatEngine(gemini_api_key=GEMINI_API_KEY, use_uncensored=bool(TOGETHER_API_KEY))

# Pydantic models for API
class QuestRequest(BaseModel):
    category: Optional[str] = None
    difficulty: Optional[str] = None
    context: Optional[Dict[str, Any]] = None
    use_ai: Optional[bool] = True  # Default to AI generation

class AnalyzeRequest(BaseModel):
    quest_id: str
    user_answer: str

class ContentOptimizationRequest(BaseModel):
    page_name: str
    current_content: str

class QuestResponse(BaseModel):
    id: str
    title: str
    description: str
    question: str
    hints: List[str]
    category: str
    difficulty: str
    base_coins: int
    personality_match_score: float
    created_at: str

class AnalysisResponse(BaseModel):
    quest_id: str
    correctness_score: float
    analysis: str
    coins_awarded: int
    feedback: str
    timestamp: str

# API Endpoints
@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "message": "🎀 KAT_ENGINE API is running! Ready to create magic for Kat! ✨",
        "version": "1.0.0",
        "status": "operational",
        "total_quests_generated": len(kat_engine.get_quest_history()),
        "total_responses_analyzed": len(kat_engine.get_response_history())
    }

@app.post("/generate-quest", response_model=QuestResponse)
async def generate_quest(request: QuestRequest):
    """Generate a new personalized quest for Kat"""
    try:
        # Generate the quest using the final complete engine
        quest = kat_engine.generate_quest(
            category=request.category,
            difficulty=request.difficulty,
            context=request.context or {},
            use_ai=request.use_ai
        )
        
        # Convert to response model
        return QuestResponse(
            id=quest['id'],
            title=quest['title'],
            description=quest['description'],
            question=quest['question'],
            hints=quest['hints'],
            category=quest['category'],
            difficulty=quest['difficulty'],
            base_coins=quest['base_coins'],
            personality_match_score=quest['personality_match_score'],
            created_at=quest['created_at']
        )
        
    except Exception as e:
        logger.error(f"Error generating quest: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to generate quest: {str(e)}")

@app.post("/analyze-response", response_model=AnalysisResponse)
async def analyze_response(request: AnalyzeRequest):
    """Analyze user's response to a quest"""
    try:
        # Analyze the response using the final complete engine
        analysis = kat_engine.analyze_response_api(request.quest_id, request.user_answer)
        
        return AnalysisResponse(
            quest_id=analysis['quest_id'],
            correctness_score=analysis['correctness_score'],
            analysis=analysis['analysis'],
            coins_awarded=analysis['coins_awarded'],
            feedback=analysis['feedback'],
            timestamp=analysis['timestamp']
        )
        
    except Exception as e:
        logger.error(f"Error analyzing response: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to analyze response: {str(e)}")

@app.get("/analytics")
async def get_analytics():
    """Get performance analytics"""
    try:
        analytics = kat_engine.get_analytics()
        return analytics
    except Exception as e:
        logger.error(f"Error getting analytics: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get analytics: {str(e)}")

@app.post("/optimize-content")
async def optimize_content(request: ContentOptimizationRequest):
    """Optimize content for a specific page (manual feature)"""
    try:
        optimized = kat_engine.optimize_content(
            request.page_name,
            request.current_content
        )
        return optimized
    except Exception as e:
        logger.error(f"Error optimizing content: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to optimize content: {str(e)}")

@app.get("/quest-history")
async def get_quest_history():
    """Get all generated quests"""
    try:
        history = kat_engine.get_quest_history()
        return {"quests": history, "total": len(history)}
    except Exception as e:
        logger.error(f"Error getting quest history: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get quest history: {str(e)}")

@app.get("/response-history")
async def get_response_history():
    """Get all response analyses"""
    try:
        history = kat_engine.get_response_history()
        return {"responses": history, "total": len(history)}
    except Exception as e:
        logger.error(f"Error getting response history: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get response history: {str(e)}")

@app.get("/kat-profile")
async def get_kat_profile():
    """Get Kat's personality profile (for debugging)"""
    return kat_engine.get_personality_profile()

@app.get("/token-usage")
async def get_token_usage():
    """Get comprehensive token usage and cost tracking"""
    try:
        return kat_engine.get_token_usage_summary()
    except Exception as e:
        logger.error(f"Failed to get token usage: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get token usage: {str(e)}")

# Background task for analytics
@app.post("/background-analytics")
async def trigger_background_analytics(background_tasks: BackgroundTasks):
    """Trigger background analytics processing"""
    def process_analytics():
        logger.info("🔄 Processing background analytics...")
        # Add any heavy analytics processing here
        logger.info("✅ Background analytics completed!")
    
    background_tasks.add_task(process_analytics)
    return {"message": "Background analytics triggered"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "api_server:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )

# Initialize Quest Scheduler
# NO ERROR HANDLING - Let it crash if it fails
from quest_scheduler import QuestScheduler
quest_scheduler = QuestScheduler(kat_engine)
logger.info("✅ Quest Scheduler initialized successfully")

@app.get("/scheduled-quests")
async def get_scheduled_quests():
    """Get all available scheduled quests"""
    if not quest_scheduler:
        raise HTTPException(status_code=503, detail="Quest Scheduler not available")
    
    # NO ERROR HANDLING - Let it crash
    available_quests = quest_scheduler.get_available_quests()
    
    return {
        "available_quests": [
            {
                "id": quest.id,
                "type": quest.type.value,
                "category": quest.category,
                "difficulty": quest.difficulty,
                "title": quest.title,
                "description": quest.description,
                "question": quest.question,
                "hints": quest.hints,
                "base_coins": quest.base_coins,
                "personality_match_score": quest.personality_match_score,
                "unlock_date": quest.unlock_date.isoformat(),
                "expire_date": quest.expire_date.isoformat(),
                "status": quest.status.value,
                "refresh_count": quest.refresh_count,
                "max_refreshes": quest.max_refreshes,
                "is_nsfw": quest.is_nsfw,
                "special_event": quest.special_event
            }
            for quest in available_quests
        ],
        "total_available": len(available_quests)
    }

@app.post("/refresh-quest/{quest_id}")
async def refresh_quest(quest_id: str):
    """Refresh a quest (regenerate with same parameters)"""
    if not quest_scheduler:
        raise HTTPException(status_code=503, detail="Quest Scheduler not available")
    
    try:
        refreshed_quest = quest_scheduler.refresh_quest(quest_id)
        
        if not refreshed_quest:
            raise HTTPException(
                status_code=400, 
                detail={
                    "error": "refresh_failed",
                    "message": "Quest not found or max refreshes reached",
                    "quest_id": quest_id
                }
            )
        
        return {
            "success": True,
            "quest": {
                "id": refreshed_quest.id,
                "title": refreshed_quest.title,
                "description": refreshed_quest.description,
                "question": refreshed_quest.question,
                "hints": refreshed_quest.hints,
                "refresh_count": refreshed_quest.refresh_count,
                "max_refreshes": refreshed_quest.max_refreshes
            }
        }
        
    except Exception as e:
        logger.error(f"Error refreshing quest: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to refresh quest: {str(e)}")

@app.post("/complete-quest/{quest_id}")
async def complete_quest(quest_id: str):
    """Mark a quest as completed"""
    if not quest_scheduler:
        raise HTTPException(status_code=503, detail="Quest Scheduler not available")
    
    try:
        success = quest_scheduler.complete_quest(quest_id)
        
        if not success:
            raise HTTPException(status_code=400, detail="Quest not found or already completed")
        
        return {
            "success": True,
            "message": "Quest completed successfully!"
        }
        
    except Exception as e:
        logger.error(f"Error completing quest: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to complete quest: {str(e)}")

@app.post("/generate-quest-schedule")
async def generate_quest_schedule(days_ahead: int = 30):
    """Generate quest schedule for the next N days"""
    if not quest_scheduler:
        raise HTTPException(status_code=503, detail="Quest Scheduler not available")
    
    try:
        quest_scheduler.generate_quest_schedule(days_ahead)
        
        return {
            "success": True,
            "message": f"Generated quest schedule for {days_ahead} days",
            "total_quests": len(quest_scheduler.scheduled_quests)
        }
        
    except Exception as e:
        logger.error(f"Error generating quest schedule: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to generate quest schedule: {str(e)}")