#!/bin/bash
# Quick Start Guide for SRM Full Stack Engineering Challenge API

echo "╔════════════════════════════════════════════════════════════╗"
echo "║   SRM Full Stack Engineering Challenge - Quick Start       ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Step 1: Check Node.js
echo -e "${BLUE}Step 1: Checking Node.js Installation${NC}"
if command -v node &> /dev/null; then
    echo -e "${GREEN}✓ Node.js installed:${NC} $(node --version)"
else
    echo -e "${RED}✗ Node.js not found. Please install Node.js 14+${NC}"
    exit 1
fi

# Step 2: Check npm
echo ""
echo -e "${BLUE}Step 2: Checking npm${NC}"
if command -v npm &> /dev/null; then
    echo -e "${GREEN}✓ npm installed:${NC} $(npm --version)"
else
    echo -e "${RED}✗ npm not found. Please install npm${NC}"
    exit 1
fi

# Step 3: Install dependencies
echo ""
echo -e "${BLUE}Step 3: Installing Dependencies${NC}"
echo -e "${YELLOW}Running: npm install${NC}"
npm install

if [ $? -ne 0 ]; then
    echo -e "${RED}✗ Failed to install dependencies${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Dependencies installed${NC}"

# Step 4: Check MongoDB
echo ""
echo -e "${BLUE}Step 4: MongoDB Setup${NC}"
if command -v mongod &> /dev/null; then
    echo -e "${GREEN}✓ MongoDB found locally${NC}"
    echo -e "${YELLOW}   Make sure MongoDB is running: mongod${NC}"
elif command -v mongo &> /dev/null; then
    echo -e "${GREEN}✓ MongoDB CLI found${NC}"
    echo -e "${YELLOW}   Make sure MongoDB server is running${NC}"
else
    echo -e "${YELLOW}⚠ MongoDB not found. Options:${NC}"
    echo "   1. Install MongoDB locally: https://www.mongodb.com/try/download/community"
    echo "   2. Use MongoDB Atlas: https://www.mongodb.com/cloud/atlas"
    echo "   3. Configure MONGODB_URI in .env with your connection string"
fi

# Step 5: Environment setup
echo ""
echo -e "${BLUE}Step 5: Environment Configuration${NC}"
if [ ! -f .env ]; then
    echo -e "${YELLOW}Creating .env file from .env.example${NC}"
    cp .env.example .env
    echo -e "${GREEN}✓ .env created (using defaults)${NC}"
    echo -e "${YELLOW}   Edit .env if needed (MongoDB URI, PORT, etc.)${NC}"
else
    echo -e "${GREEN}✓ .env already exists${NC}"
fi

# Step 6: Ready to start
echo ""
echo -e "${GREEN}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║   Setup Complete! Ready to Start${NC}                         ${GREEN}║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}To start the server:${NC}"
echo -e "${YELLOW}   npm start              ${NC}(Production)"
echo -e "${YELLOW}   npm run dev            ${NC}(Development with auto-reload)"
echo ""
echo -e "${BLUE}API will be available at:${NC}"
echo -e "${YELLOW}   http://localhost:5000${NC}"
echo ""
echo -e "${BLUE}Health check:${NC}"
echo -e "${YELLOW}   curl http://localhost:5000/bfhl${NC}"
echo ""
echo -e "${BLUE}Test API (see TEST_CASES.js for more):${NC}"
echo -e "${YELLOW}   curl -X POST http://localhost:5000/bfhl \\${NC}"
echo -e "${YELLOW}     -H 'Content-Type: application/json' \\${NC}"
echo -e "${YELLOW}     -d '{\"data\":[\"A->B\",\"B->C\",\"C->D\"]}'${NC}"
echo ""
echo -e "${BLUE}Documentation:${NC}"
echo -e "${YELLOW}   See README.md for complete API documentation${NC}"
echo -e "${YELLOW}   See TEST_CASES.js for test examples${NC}"
echo ""
