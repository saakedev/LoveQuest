@echo off
echo 🎂 Starting KAT_ENGINE API Server for Kat's Birthday! ✨
echo.
echo Server will be available at: http://localhost:8000
echo API docs will be at: http://localhost:8000/docs
echo.
echo Press Ctrl+C to stop the server
echo ================================================
echo.

cd /d "%~dp0"
python api_server.py

pause