@echo off
echo 🚀 Building Kafka UI for Production...
echo.

REM Build backend
echo 📦 Building backend...
cd backend
call npm run build
if %errorlevel% neq 0 (
    echo ❌ Backend build failed
    exit /b 1
)
echo ✅ Backend built successfully
echo.

REM Build frontend
echo 📦 Building frontend...
cd ..\frontend
call npm run build
if %errorlevel% neq 0 (
    echo ❌ Frontend build failed
    exit /b 1
)
echo ✅ Frontend built successfully
echo.

cd ..
echo ✅ Production build complete!
echo.
echo To start the production server:
echo   cd backend
echo   set NODE_ENV=production
echo   npm start
echo.
echo Or use: npm run start:prod
