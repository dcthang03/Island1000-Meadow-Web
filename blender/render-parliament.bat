@echo off
call "%~dp0render.bat" parliament %*
exit /b %errorlevel%
