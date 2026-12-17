@echo off
if "%~1"=="" (
  echo Usage: render-collection.bat nang [--force]
  exit /b 2
)
call "%~dp0render.bat"  %*
exit /b %errorlevel%
