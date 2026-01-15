@echo off
echo Starting Pet Store Application...
echo.
echo Starting Backend on http://localhost:8080
start "Pet Store Backend" cmd /k "cd backend && mvn spring-boot:run"
timeout /t 5 /nobreak >nul
echo.
echo Starting Frontend on http://localhost:3000
start "Pet Store Frontend" cmd /k "cd frontend && npm run dev"
echo.
echo Both servers are starting...
echo Backend: http://localhost:8080
echo Frontend: http://localhost:3000
echo.
echo Press any key to exit this window (servers will continue running)
pause >nul

