@echo off
call "%~dp0render.bat" houses %*
exit /b %errorlevel%
