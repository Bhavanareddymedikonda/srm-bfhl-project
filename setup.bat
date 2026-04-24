@echo off
REM Setup script for SRM Challenge Backend (Windows)
REM Run: setup.bat

echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║   SRM Full Stack Challenge - Backend Setup                 ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

REM Step 1: Check Node.js
echo [1/5] Checking Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js not found. Please install Node.js 14+
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo OK: Node.js %NODE_VERSION%

REM Step 2: Check npm
echo.
echo [2/5] Checking npm...
npm --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: npm not found
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
echo OK: npm %NPM_VERSION%

REM Step 3: Install dependencies
echo.
echo [3/5] Installing dependencies...
call npm install
if errorlevel 1 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)
echo OK: Dependencies installed

REM Step 4: Create .env if not exists
echo.
echo [4/5] Setting up environment...
if not exist .env (
    copy .env.example .env >nul
    echo OK: .env created from .env.example
) else (
    echo OK: .env already exists
)

REM Step 5: Run verification
echo.
echo [5/5] Verifying project...
node verify-project.js

if errorlevel 0 (
    echo.
    echo ╔════════════════════════════════════════════════════════════╗
    echo ║  Setup Complete!                                            ║
    echo ╚════════════════════════════════════════════════════════════╝
    echo.
    echo Next steps:
    echo.
    echo 1. Start MongoDB (if using local):
    echo    mongod
    echo.
    echo 2. Run the server:
    echo    npm start       (Production)
    echo    npm run dev     (Development)
    echo.
    echo 3. Test the API:
    echo    See TESTING.md for curl examples
    echo.
    pause
) else (
    pause
    exit /b 1
)
