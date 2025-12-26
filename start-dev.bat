@echo off
echo ============================================
echo   Kafka UI - Development Server Launcher
echo ============================================
echo.

REM Check if node is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo [INFO] Node.js found: 
node --version
echo.

REM Check if npm packages are installed
if not exist "backend\node_modules" (
    echo [INFO] Installing backend dependencies...
    cd backend
    call npm install
    cd ..
)

if not exist "frontend\node_modules" (
    echo [INFO] Installing frontend dependencies...
    cd frontend
    call npm install
    cd ..
)

echo.
echo [INFO] Starting development servers...
echo.
echo [Backend]  http://localhost:3001/api
echo [Frontend] http://localhost:5173
echo [WebSocket] ws://localhost:3002
echo.
echo Press Ctrl+C to stop both servers
echo.

REM Start backend in new window
start "Kafka UI - Backend" cmd /k "cd backend && npm run dev"

REM Wait 2 seconds for backend to start
timeout /t 2 /nobreak >nul

REM Start frontend in new window
start "Kafka UI - Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo [SUCCESS] Servers starting in separate windows!
echo.
echo Open your browser to http://localhost:5173
echo.
pause
