@echo off
echo Starting SmartExpense Tracker...

echo Starting Flask backend on port 5000...
start "Flask Backend" cmd /k "cd backend && pip install -r requirements.txt && python app.py"

timeout /t 3 /nobreak >nul

echo Starting React frontend on port 3000...
start "React Frontend" cmd /k "cd frontend && npm install && npm run dev"

echo.
echo Both servers launched in separate windows!
echo    App:  http://localhost:3000
echo    API:  http://localhost:5000
echo.
pause
