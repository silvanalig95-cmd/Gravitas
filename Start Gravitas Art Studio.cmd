@echo off
setlocal EnableExtensions
rem Gravitas Art Studio: double-click to start the program.
rem
rem The program itself is in the folder art\studio\app next to this file. GitHub Desktop brings a new version when
rem you sync. This file copies the program to this computer's own folder for program data
rem (%LOCALAPPDATA%\GravitasArtStudio\program\<build>) and starts it from there. So the files in the repository are
rem never in use, and you can sync while the program runs. Each build is copied once; the program removes older
rem copies itself. Nothing is installed, and nothing outside that folder is changed.
rem
rem The program is told where the repository is: the folder this file is in. The finished pictures go into
rem art\final of that folder.

title Gravitas Art Studio
set "SOURCE=%~dp0art\studio\app"
if not exist "%SOURCE%\GravitasArtStudio.exe" goto noProgram
if not exist "%SOURCE%\build.txt" goto noProgram

set "BUILD="
set /p BUILD=<"%SOURCE%\build.txt"
if not defined BUILD goto noProgram
if not defined LOCALAPPDATA goto noFolder

set "TARGET=%LOCALAPPDATA%\GravitasArtStudio\program\%BUILD%"
if exist "%TARGET%\copied.txt" goto start

echo Copying Gravitas Art Studio %BUILD% to this computer. This happens once for each new version.
robocopy "%SOURCE%" "%TARGET%" /MIR /R:2 /W:1 /NFL /NDL /NJH /NJS /NP >nul
if errorlevel 8 goto copyFailed
>"%TARGET%\copied.txt" echo %BUILD%

:start
rem The dot after the folder keeps its last backslash from swallowing the closing quote.
start "Gravitas Art Studio" "%TARGET%\GravitasArtStudio.exe" --repo "%~dp0." %*
exit /b 0

:noProgram
echo The program was not found next to this file: the folder art\studio\app with GravitasArtStudio.exe and build.txt.
echo Sync the repository with GitHub Desktop, then start this file again.
goto fail

:noFolder
echo Windows did not say where this computer keeps program data (LOCALAPPDATA is not set), so the program
echo could not be copied there.
goto fail

:copyFailed
echo The program could not be copied to:
echo   "%TARGET%"
echo Check that the disk is not full, then start this file again.
goto fail

:fail
echo.
pause
exit /b 1
