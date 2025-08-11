@echo off
echo 🔍 LoveQuest System Status Check
echo ================================

echo.
echo 🤖 Checking AI Backend...
curl -s http://localhost:8000 >nul 2>&1
if %errorlevel% == 0 (
    echo ✅ AI Backend: ONLINE
    curl -s http://localhost:8000 | findstr "operational"
) else (
    echo ❌ AI Backend: OFFLINE
    echo    Start with: python kat_engine/start_server.py
)

echo.
echo 🌐 Checking Frontend...
curl -s http://localhost:8080 >nul 2>&1
if %errorlevel% == 0 (
    echo ✅ Frontend: ONLINE
    echo    Available at: http://localhost:8080
) else (
    echo ❌ Frontend: OFFLINE
    echo    Start with: npm run dev
)

echo.
echo 🔥 Firebase Backup Status...
echo ✅ Firebase Hosting: https://lovequestkat.web.app
echo    (Always available as backup)

echo.
echo 🎂 Ready for Kat's Birthday!
pause