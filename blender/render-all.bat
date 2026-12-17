@echo off
call "%~dp0render.bat" all %*
exit /b %errorlevel%
