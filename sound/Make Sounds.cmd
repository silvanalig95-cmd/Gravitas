@echo off
rem Double-click this file. It asks what to make, with numbers to choose from, and has ComfyUI make the sounds.
rem ComfyUI must be running. Nothing has to be installed: Windows PowerShell is part of Windows.
title Gravitas sounds
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Make-Sounds.ps1" %*
echo.
pause
