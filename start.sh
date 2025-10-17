#!/bin/bash

# Alomari Portfolio - Quick Start Script
echo "🚀 Starting Alomari Portfolio..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if MongoDB is running
if ! command -v mongod &> /dev/null; then
    echo "⚠️  MongoDB is not installed. Please install MongoDB first."
    echo "   Or use Docker: docker run -d -p 27017:27017 --name mongodb mongo:6.0"
fi

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from .env.example..."
    cp .env.example .env
    echo "⚠️  Please update .env file with your configuration before running the application."
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Create uploads directory
echo "📁 Creating uploads directory..."
mkdir -p uploads

# Start the application
echo "🎯 Starting the application..."
echo "🌐 Application will be available at: http://localhost:3000"
echo "📊 Admin panel will be available at: http://localhost:3000/admin"
echo "🔧 API documentation available at: http://localhost:3000/api/health"
echo ""
echo "Press Ctrl+C to stop the application"

# Start with nodemon in development mode
if [ "$1" = "dev" ]; then
    npm run dev
else
    npm start
fi