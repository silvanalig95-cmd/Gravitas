@echo off
rem Double-click this file. It puts what the page Voices of the Studio needs into your ComfyUI, and tries it.
rem It asks before it changes anything, and it can be run again at any time. Windows PowerShell is part of Windows.
title Gravitas voices
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Set-Up-Voices.ps1"
echo.
pause
