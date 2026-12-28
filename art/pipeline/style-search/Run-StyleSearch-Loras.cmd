@echo off
rem Starts the style search with every LoRA variant whose LoRA file ComfyUI has (the same as: Run-StyleSearch.cmd -Loras).
rem To add the variants to a run that already holds the plain styles, name it: Run-StyleSearch-Loras.cmd -Run the-name-of-the-run
rem STYLE-SEARCH.md, section 3, lists the LoRAs and where to get them.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Run-StyleSearch.ps1" -Loras %*
set result=%errorlevel%
echo.
pause
exit /b %result%
