@echo off
echo Deploying CORS configuration to Firebase Storage...

REM Check if gsutil is installed
gsutil version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: gsutil is not installed or not in PATH
    echo Please install Google Cloud SDK: https://cloud.google.com/sdk/docs/install
    pause
    exit /b 1
)

REM Apply CORS configuration
echo Applying CORS configuration to lovequestkat.appspot.com...
gsutil cors set cors.json gs://lovequestkat.appspot.com

if %errorlevel% equ 0 (
    echo SUCCESS: CORS configuration deployed successfully!
    echo.
    echo Current CORS configuration:
    gsutil cors get gs://lovequestkat.appspot.com
) else (
    echo ERROR: Failed to deploy CORS configuration
    echo Make sure you're authenticated with: gcloud auth login
)

pause