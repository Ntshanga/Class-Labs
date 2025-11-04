@echo off
REM Agendrix Clone - Installation Script for Windows

echo ========================================
echo Agendrix Clone - Installation Script
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed. Please install Node.js v18 or higher from https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js version:
node --version

REM Check if npm is installed
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] npm is not installed.
    pause
    exit /b 1
)

echo [OK] npm version:
npm --version

REM Check if PostgreSQL is installed
where psql >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [WARNING] PostgreSQL not found. Please install PostgreSQL v14+ from https://www.postgresql.org/
    echo You can continue, but you'll need to set it up manually.
    pause
)

echo.
echo Installing Backend Dependencies...
echo --------------------------------------
cd backend

if not exist ".env" (
    echo Creating .env file from template...
    copy .env.example .env
    echo [WARNING] Please edit backend\.env with your database credentials!
)

call npm install

echo.
echo Installing Frontend Dependencies...
echo --------------------------------------
cd ..\frontend

if not exist ".env" (
    echo Creating .env file from template...
    copy .env.example .env
)

call npm install

echo.
echo ========================================
echo Installation Complete!
echo ========================================
echo.
echo Next Steps:
echo 1. Edit backend\.env with your PostgreSQL credentials
echo 2. Run: cd backend ^&^& npx prisma migrate dev
echo 3. Run: cd backend ^&^& npm run seed
echo 4. Start backend: cd backend ^&^& npm run dev
echo 5. Start frontend (new window): cd frontend ^&^& npm run dev
echo 6. Open http://localhost:3000 in your browser
echo.
echo For detailed instructions, see SETUP.md
echo.
pause
