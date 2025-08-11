@echo off
echo 🚀 Deploying Firebase Functions for CORS Fix
echo ============================================
echo.

echo Step 1: Checking Firebase CLI installation...
firebase --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Firebase CLI not found
    echo.
    echo Please install Firebase CLI:
    echo npm install -g firebase-tools
    echo.
    pause
    exit /b 1
)

echo ✅ Firebase CLI found
echo.

echo Step 2: Checking authentication...
firebase projects:list >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Not authenticated with Firebase
    echo.
    echo Please run: firebase login
    echo.
    pause
    exit /b 1
)

echo ✅ Authenticated with Firebase
echo.

echo Step 3: Setting project...
firebase use lovequestkat
echo.

echo Step 4: Installing function dependencies...
cd functions
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies
    cd ..
    pause
    exit /b 1
)
cd ..

echo ✅ Dependencies installed
echo.

echo Step 5: Deploying functions...
firebase deploy --only functions:uploadQuestResponse,functions:healthCheck

if %errorlevel% equ 0 (
    echo ✅ Functions deployed successfully!
    echo.
    echo 🎉 CORS fix deployment complete!
    echo Your app can now upload files using server-side functions.
    echo.
    echo Available endpoints:
    echo - uploadQuestResponse: Handles file uploads
    echo - healthCheck: Tests function availability
) else (
    echo ❌ Function deployment failed
    echo.
    echo Troubleshooting:
    echo 1. Check your Firebase project permissions
    echo 2. Verify functions/package.json is correct
    echo 3. Make sure you have billing enabled for Cloud Functions
)

echo.
pause