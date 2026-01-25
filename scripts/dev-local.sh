#!/bin/bash

# Local Development Startup Script
# This script starts both backend and frontend in local development mode
# with SQLite, mock auth, and mock Jira data.

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

echo "=========================================="
echo "  Team Dashboard - Local Development"
echo "=========================================="
echo ""

# Create required directories
echo "Creating required directories..."
mkdir -p "$PROJECT_ROOT/data"
mkdir -p "$PROJECT_ROOT/backend/uploads/avatars"

# Export environment variables
# Note: Don't set PORT globally - Next.js reads it too. Pass PORT=8080 directly to backend.
export LOCAL_DEV=true
export LOCAL_DEV_AUTH=true
export SQLITE_PATH="$PROJECT_ROOT/data/local.db"
export FRONTEND_URL=http://localhost:3000
export S3_ENABLED=false
export NEXT_PUBLIC_LOCAL_DEV=true
export NEXT_PUBLIC_API_URL=http://localhost:8080

# Check if database exists, if not run seed
if [ ! -f "$PROJECT_ROOT/data/local.db" ]; then
    echo ""
    echo "Database not found. Running initial seed..."
    echo ""
    cd "$PROJECT_ROOT/backend"
    go run cmd/seed-local/main.go
    echo ""
    echo "Seeding complete!"
    echo ""
fi

# Function to cleanup background processes on exit
cleanup() {
    echo ""
    echo "Shutting down..."
    if [ ! -z "$BACKEND_PID" ]; then
        kill $BACKEND_PID 2>/dev/null || true
    fi
    if [ ! -z "$FRONTEND_PID" ]; then
        kill $FRONTEND_PID 2>/dev/null || true
    fi
    exit 0
}

trap cleanup SIGINT SIGTERM

# Kill any existing processes on our ports
echo "Checking for existing processes..."
lsof -ti:8080 | xargs kill -9 2>/dev/null || true
lsof -ti:3000 | xargs kill -9 2>/dev/null || true
sleep 1

echo "Starting backend server..."
cd "$PROJECT_ROOT/backend"
PORT=8080 go run cmd/server/main.go &
BACKEND_PID=$!

# Wait for backend to be ready (poll health endpoint)
echo "Waiting for backend to be ready..."
for i in {1..30}; do
    if curl -s http://localhost:8080/health > /dev/null 2>&1; then
        echo "Backend is ready!"
        break
    fi
    if [ $i -eq 30 ]; then
        echo "Warning: Backend health check timed out, continuing anyway..."
    fi
    sleep 1
done

echo ""
echo "Starting frontend server..."
cd "$PROJECT_ROOT/frontend"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "=========================================="
echo "  Servers Starting..."
echo "=========================================="
echo ""
echo "  Backend:  http://localhost:8080"
echo "  Frontend: http://localhost:3000"
echo ""
echo "  Logged in as: Local Admin (admin@localhost.dev)"
echo ""
echo "  Press Ctrl+C to stop both servers"
echo "=========================================="
echo ""

# Wait for either process to exit
wait $BACKEND_PID $FRONTEND_PID
