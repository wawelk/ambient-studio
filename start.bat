@echo off
cd /d "%~dp0"
echo Starting Ambient Studio on http://127.0.0.1:8765 ...
py server.py --open
pause
