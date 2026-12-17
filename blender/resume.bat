@echo off
call "%~dp0render.bat" resume %*
exit /b %errorlevel%
