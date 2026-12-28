@echo off
rem Starts Run-StyleSearch.ps1 with whatever is written after it, for example:
rem   Run-StyleSearch.cmd -Model flux1-dev -Style woodcut,shadow-play
rem Nothing has to be installed: Windows PowerShell is part of Windows.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Run-StyleSearch.ps1" %*
set result=%errorlevel%
echo.
pause
exit /b %result%
