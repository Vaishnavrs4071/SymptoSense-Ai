@echo off
title SymptoSense AI Server
echo ==========================================================
echo Starting SymptoSense AI Local Server...
echo ==========================================================
echo Server running at: http://localhost:8000
echo Close this window to stop the server.
echo ==========================================================

:: Open default browser to localhost:8000
start "" "http://localhost:8000"

:: Start python built-in server
python -m http.server 8000
