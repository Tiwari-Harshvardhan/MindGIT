#!/bin/bash

# MindGit Development Script
# Starts all services in development mode

set -e

echo "🚀 Starting MindGit Development Servers"
echo "======================================="
echo ""

# Check if .env exists
if [ ! -f "packages/backend/.env" ]; then
    echo "⚠️ Backend .env file not found!"
    echo "Run ./scripts/setup.sh first"
    exit 1
fi

# Start services
echo "📦 Starting backend..."
cd packages/backend
pnpm dev &
BACKEND_PID=$!
cd ../..

echo "📦 Starting dashboard..."
cd packages/dashboard
pnpm dev &
DASHBOARD_PID=$!
cd ../..

echo ""
echo "✅ All services started!"
echo ""
echo "📊 Services:"
echo "  - Backend API: http://localhost:3000"
echo "  - Dashboard: http://localhost:5173"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for Ctrl+C
trap "echo '🛑 Stopping services...'; kill $BACKEND_PID $DASHBOARD_PID; exit" INT
wait