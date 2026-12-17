@echo off
call "%~dp0render.bat" landmarks %*
exit /b %errorlevel%
