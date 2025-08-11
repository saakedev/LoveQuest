@echo off
echo 🎂 Starting LoveQuest for Kat's Birthday! 🎂
echo.

echo 🤖 Starting AI Backend (Hidden)...
start /min python kat_engine/start_server.py

echo ⏳ Waiting for backend to initialize...
timeout /t 5 /nobreak >nul

echo 🌐 Starting Frontend...
echo.
echo 💕 LoveQuest will open at: http://localhost:8080
echo 🎁 Send this URL to Kat for her birthday surprise!
echo.
echo ⚠️  Keep this window open while Kat uses the site
echo 🔄 Press Ctrl+C to stop the servers
echo.

npm run dev