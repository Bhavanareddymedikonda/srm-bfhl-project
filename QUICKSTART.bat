@echo off
REM Quick Start Guide for SRM Full Stack Engineering Challenge API (Windows)

echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║   SRM Full Stack Engineering Challenge - Quick Start       ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

REM Step 1: Check Node.js
echo [Step 1] Checking Node.js Installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js not found. Please install Node.js 14+
    pause
    exit /b 1
)
echo OK: Node.js installed
node --version

REM Step 2: Check npm
echo.
echo [Step 2] Checking npm...
npm --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: npm not found
    pause
    exit /b 1
)
echo OK: npm installed
npm --version

REM Step 3: Install dependencies
echo.
echo [Step 3] Installing Dependencies...
echo Running: npm install
call npm install
if errorlevel 1 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)
echo OK: Dependencies installed

REM Step 4: Environment setup
echo.
echo [Step 4] Environment Configuration...
if not exist .env (
    echo Creating .env file from .env.example...
    copy .env.example .env
    echo OK: .env created (using defaults)
    echo NOTE: Edit .env if needed
) else (
    echo OK: .env already exists
)

REM Step 5: Ready to start
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║   Setup Complete! Ready to Start                           ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

echo To start the server:
echo   npm start              (Production)
echo   npm run dev            (Development with auto-reload)
echo.

echo API will be available at:
echo   http://localhost:5000
echo.

echo Health check:
echo   curl http://localhost:5000/bfhl
echo.

echo Documentation:
echo   See README.md for complete API documentation
echo   See TEST_CASES.js for test examples
echo.

pause
