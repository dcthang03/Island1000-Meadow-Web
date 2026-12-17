@echo off
setlocal
cd /d "%~dp0.."
if not defined BLENDER_EXE set "BLENDER_EXE=C:\Program Files\Blender Foundation\Blender 5.3\blender.exe"
if /i "%1"=="pack" goto pack
if /i "%1"=="check" goto check
"%BLENDER_EXE%" -b --factory-startup --python-exit-code 1 -P blender/scripts/modular_render.py -- %*
if errorlevel 1 exit /b 1
"%BLENDER_EXE%" -b --factory-startup --python-exit-code 1 -P blender/scripts/modular_masks.py -- %*
if errorlevel 1 exit /b 1
if /i "%1"=="nang" exit /b 0
:pack
for %%I in ("%BLENDER_EXE%") do set "BD=%%~dpI"
"%BD%5.3\python\bin\python.exe" blender/scripts/modular_pack.py
exit /b %errorlevel%
:check
"%BLENDER_EXE%" -b --factory-startup --python-exit-code 1 -P blender/scripts/modular_verify.py
