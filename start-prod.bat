@echo off
echo 🚀 Starting Kafka UI (Production)...
echo.

cd backend
set NODE_ENV=production
echo ✅ Server starting on http://localhost:3001
echo.
npm start
