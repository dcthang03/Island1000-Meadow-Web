@echo off
call "%~dp0render.bat" steamship %*
exit /b %errorlevel%
