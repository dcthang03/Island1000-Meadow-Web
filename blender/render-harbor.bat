@echo off
call "%~dp0render.bat" harbor %*
exit /b %errorlevel%
