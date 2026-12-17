@echo off
call "%~dp0render.bat" atlas %*
exit /b %errorlevel%
