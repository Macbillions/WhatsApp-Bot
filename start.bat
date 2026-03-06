@echo off
echo.
echo ================================
echo   WhatsApp Bot Launcher
echo ================================
echo.
echo Starting bot...
echo.

cd /d "%~dp0"

if not exist ".env" (
    echo [ERROR] .env file not found!
    echo.
    echo Please create .env file from .env.example
    echo.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [SETUP] Installing dependencies...
    call npm install
    echo.
)

echo [INFO] Starting bot...
echo.
node index.js

pause
