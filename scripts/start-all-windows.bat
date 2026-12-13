@echo off
cd /d "%~dp0.."
start "BuildReady Backend" cmd /k "call scripts\start-backend-windows.bat"
start "BuildReady Frontend" cmd /k "call scripts\start-frontend-windows.bat"
echo BuildReady is starting. Wait for both terminal windows, then open http://localhost:5173
