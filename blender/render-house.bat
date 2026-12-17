@echo off
if "%~1"=="" (
  echo Usage: render-house.bat 04-nha-hien-nang [--force]
  exit /b 2
)
call "%~dp0render.bat"  %*
exit /b %errorlevel%
