@echo off
setlocal EnableExtensions
rem Gravitas: double-click to play the game from this folder.
rem
rem The game is in play\game next to this file, and its finished pictures in art\final. Sync the repository with
rem GitHub Desktop, then start this file: you play the newest version with every picture that is in the folder,
rem exactly as painted. Nothing is uploaded, and nothing is installed.
rem
rem A browser only runs the game properly from a web address, not from a file. So a small server is started on
rem this computer alone (127.0.0.1). It is the program file of Gravitas Art Studio, but the Studio itself stays
rem closed: nothing is painted, recorded, or changed. If the Studio is running already, only the game is opened.
rem Leave the small window open while you play. Your runs are saved in the browser, under that address.

if not exist "%~dp0Start Gravitas Art Studio.cmd" goto noStart
call "%~dp0Start Gravitas Art Studio.cmd" --play %*
exit /b %errorlevel%

:noStart
echo The file "Start Gravitas Art Studio.cmd" was not found next to this file. It starts the program that
echo shows the game. Sync the repository with GitHub Desktop, then start this file again.
echo.
pause
exit /b 1
