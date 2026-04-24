#!/bin/bash

# Setup script for SRM Challenge Backend
# Run: bash setup.sh

echo "╔════════════════════════════════════════════════════════════╗"
echo "║   SRM Full Stack Challenge - Backend Setup                 ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Step 1: Check Node.js
echo -e "${BLUE}[1/5] Checking Node.js...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}✗ Node.js not found${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Node.js $(node --version)${NC}"

# Step 2: Check npm
echo -e "\n${BLUE}[2/5] Checking npm...${NC}"
if ! command -v npm &> /dev/null; then
    echo -e "${RED}✗ npm not found${NC}"
    exit 1
fi
echo -e "${GREEN}✓ npm $(npm --version)${NC}"

# Step 3: Install dependencies
echo -e "\n${BLUE}[3/5] Installing dependencies...${NC}"
npm install
if [ $? -ne 0 ]; then
    echo -e "${RED}✗ Failed to install dependencies${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Dependencies installed${NC}"

# Step 4: Create .env if not exists
echo -e "\n${BLUE}[4/5] Setting up environment...${NC}"
if [ ! -f .env ]; then
    cp .env.example .env
    echo -e "${GREEN}✓ .env created from .env.example${NC}"
else
    echo -e "${GREEN}✓ .env already exists${NC}"
fi

# Step 5: Run verification
echo -e "\n${BLUE}[5/5] Verifying project...${NC}"
node verify-project.js

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}╔════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║  Setup Complete!${NC}                                            ${GREEN}║${NC}"
    echo -e "${GREEN}╚════════════════════════════════════════════════════════════╝${NC}"
    echo ""
    echo -e "${BLUE}Next steps:${NC}"
    echo -e "${YELLOW}1. Start MongoDB:${NC}"
    echo "   mongod"
    echo ""
    echo -e "${YELLOW}2. Run the server:${NC}"
    echo "   npm start       (Production)"
    echo "   npm run dev     (Development)"
    echo ""
    echo -e "${YELLOW}3. Test the API:${NC}"
    echo "   See TESTING.md for curl examples"
    echo ""
else
    exit 1
fi
