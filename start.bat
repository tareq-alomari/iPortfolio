@echo off
echo 🚀 Starting Alomari Portfolio...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)

REM Create .env file if it doesn't exist
if not exist .env (
    echo 📝 Creating .env file from .env.example...
    copy .env.example .env
    echo ⚠️  Please update .env file with your configuration before running the application.
)

REM Install dependencies
echo 📦 Installing dependencies...
npm install

REM Create uploads directory
echo 📁 Creating uploads directory...
if not exist uploads mkdir uploads

REM Start the application
echo 🎯 Starting the application...
echo 🌐 Application will be available at: http://localhost:3000
echo 📊 Admin panel will be available at: http://localhost:3000/admin
echo 🔧 API documentation available at: http://localhost:3000/api/health
echo.
echo Press Ctrl+C to stop the application

REM Start with nodemon in development mode
if "%1"=="dev" (
    npm run dev
) else (
    npm start
)