@echo off
rem Double-click this file. It asks what to paint, with numbers to choose from, and starts the style search with those choices.
rem ComfyUI must be running. Nothing has to be installed: Windows PowerShell is part of Windows.
title Gravitas art
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Start-Menu.ps1"
echo.
pause
