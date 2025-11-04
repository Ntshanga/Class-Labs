#!/bin/bash

# Agendrix Clone - Installation Script
echo "🚀 Agendrix Clone - Installation Script"
echo "========================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v18 or higher from https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed."
    exit 1
fi

echo "✅ npm version: $(npm --version)"

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "⚠️  PostgreSQL not found. Please install PostgreSQL v14+ from https://www.postgresql.org/"
    echo "   You can continue, but you'll need to set it up manually."
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
else
    echo "✅ PostgreSQL version: $(psql --version | cut -d' ' -f3)"
fi

echo ""
echo "📦 Installing Backend Dependencies..."
echo "--------------------------------------"
cd backend

if [ ! -f ".env" ]; then
    echo "Creating .env file from template..."
    cp .env.example .env
    echo "⚠️  Please edit backend/.env with your database credentials!"
fi

npm install

echo ""
echo "📦 Installing Frontend Dependencies..."
echo "--------------------------------------"
cd ../frontend

if [ ! -f ".env" ]; then
    echo "Creating .env file from template..."
    cp .env.example .env
fi

npm install

echo ""
echo "✅ Installation Complete!"
echo "========================"
echo ""
echo "Next Steps:"
echo "1. Edit backend/.env with your PostgreSQL credentials"
echo "2. Run: cd backend && npx prisma migrate dev"
echo "3. Run: cd backend && npm run seed"
echo "4. Start backend: cd backend && npm run dev"
echo "5. Start frontend: cd frontend && npm run dev"
echo "6. Open http://localhost:3000 in your browser"
echo ""
echo "For detailed instructions, see SETUP.md"
echo ""
