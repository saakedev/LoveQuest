@echo off
echo 🎂 LAUNCHING LOVEQUEST FOR KAT'S BIRTHDAY! 🎂
echo.
echo ═══════════════════════════════════════════════════════════════
echo                    HAPPY BIRTHDAY KAT! 💕
echo ═══════════════════════════════════════════════════════════════
echo.

echo 📡 Starting Backend Server (Stable Mode)...
cd kat_engine
start /B python start_stable_server.py
timeout /t 3 /nobreak >nul
echo ✅ Backend running on http://localhost:8000

echo.
echo 🌐 Starting Frontend Server...
cd ..
start /B npm run dev
timeout /t 5 /nobreak >nul
echo ✅ Frontend starting on http://localhost:8080

echo.
echo 🔍 Running Health Check...
cd kat_engine
python health_check.py

echo.
echo 🎉 LOVEQUEST IS LIVE FOR THE BIRTHDAY SURPRISE!
echo.
echo 💕 Open http://localhost:8080 in your browser
echo 🎂 Happy Birthday Kat! This is your special gift!
echo.
echo Press any key to open the site automatically...
pause >nul

start http://localhost:8080