#!/bin/bash
echo "💳 Starting SmartExpense Tracker..."

echo "▶ Starting Flask backend on port 5000..."
cd backend
pip install -r requirements.txt -q
python app.py &
BACKEND_PID=$!
cd ..

sleep 2

echo "▶ Starting React frontend on port 3000..."
cd frontend
npm install --silent
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ Both servers are running!"
echo "   App      → http://localhost:3000"
echo "   API      → http://localhost:5000"
echo ""
echo "Press Ctrl+C to stop both servers."

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Servers stopped.'" EXIT
wait
