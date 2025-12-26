#!/bin/bash

echo "🚀 Building Kafka UI for Production..."
echo ""

# Build backend
echo "📦 Building backend..."
cd backend
npm run build
if [ $? -ne 0 ]; then
    echo "❌ Backend build failed"
    exit 1
fi
echo "✅ Backend built successfully"
echo ""

# Build frontend
echo "📦 Building frontend..."
cd ../frontend
npm run build
if [ $? -ne 0 ]; then
    echo "❌ Frontend build failed"
    exit 1
fi
echo "✅ Frontend built successfully"
echo ""

cd ..
echo "✅ Production build complete!"
echo ""
echo "To start the production server:"
echo "  cd backend"
echo "  NODE_ENV=production npm start"
echo ""
echo "Or use: npm run start:prod"
