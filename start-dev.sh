#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}Starting Shopping List App - Multi-instance development${NC}"
echo ""
echo -e "${GREEN}Instance 1:${NC} http://localhost:3000"
echo -e "${GREEN}Instance 2:${NC} http://localhost:3001"
echo -e "${GREEN}Instance 3:${NC} http://localhost:3002"
echo ""
echo -e "${YELLOW}Tip: Use different Chrome/Firefox profiles for each instance to avoid cookie conflicts${NC}"
echo ""

# Start first instance on port 3000
PORT=3000 npm run dev &
PID1=$!

# Wait a second before starting second instance
sleep 2

# Start second instance on port 3001
PORT=3001 npm run dev &
PID2=$!

# Wait a second before starting third instance
sleep 2

# Start third instance on port 3002
PORT=3002 npm run dev &
PID3=$!

echo ""
echo -e "${GREEN}All three instances running!${NC}"
echo -e "${YELLOW}Press Ctrl+C to stop all${NC}"
echo ""

# Handle Ctrl+C to kill both processes
trap "kill $PID1 $PID2 $PID3 2>/dev/null; echo -e '\n${GREEN}All instances stopped${NC}'; exit 0" INT

# Wait for both processes
wait $PID1 $PID2 $PID3
