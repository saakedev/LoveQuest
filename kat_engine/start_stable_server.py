#!/usr/bin/env python3
"""
Stable API Server - No Auto-Restart
For production-like testing without constant restarts
"""

import uvicorn
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

if __name__ == "__main__":
    # Run without auto-reload to prevent constant restarts
    uvicorn.run(
        "api_server:app",
        host="0.0.0.0",
        port=8000,
        reload=False,  # Disable auto-reload
        log_level="info"
    )