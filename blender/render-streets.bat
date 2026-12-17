@echo off
setlocal
pushd "%~dp0.."
if defined BLENDER_EXE goto found
for /f "delims=" %%B in ('where.exe blender.exe 2^>nul') do if not defined BLENDER_EXE set "BLENDER_EXE=%%B"
if defined BLENDER_EXE goto found
for /d %%B in ("%ProgramFiles%\Blender Foundation\Blender *") do if exist "%%~fB\blender.exe" set "BLENDER_EXE=%%~fB\blender.exe"
:found
if not exist "%BLENDER_EXE%" (
  echo Set BLENDER_EXE to the full path of Blender 5.3 or install Blender.
  popd
  exit /b 1
)
for %%B in ("%BLENDER_EXE%") do set "BLENDER_DIR=%%~dpB"
for /d %%D in ("%BLENDER_DIR%*.*") do if exist "%%~fD\python\bin\python.exe" set "BLENDER_PY=%%~fD\python\bin\python.exe"
if not defined BLENDER_PY (
  echo Cannot find Blender Python. See blender\README.md
  popd
  exit /b 1
)
if exist "blender\.deps\PIL\Image.py" goto render
"%BLENDER_PY%" -m pip install --only-binary=:all: --target "blender\.deps" Pillow==13.0.0
if errorlevel 1 (
  popd
  exit /b 1
)
:render
if /i "%~1"=="pack" goto pack
if /i "%~1"=="check" goto check
if /i "%~1"=="verify" goto verify
if "%~1"=="" goto resume
"%BLENDER_EXE%" -b --factory-startup --python-exit-code 1 -P blender/scripts/streets.py -- %*
goto done
:resume
"%BLENDER_EXE%" -b --factory-startup --python-exit-code 1 -P blender/scripts/streets.py -- all
goto done
:pack
"%BLENDER_PY%" blender/scripts/pack_streets.py
goto done
:check
"%BLENDER_EXE%" -b --factory-startup --python-exit-code 1 -P blender/scripts/check_streets.py
goto done
:verify
"%BLENDER_PY%" blender/scripts/verify_streets.py
:done
set "result=%errorlevel%"
popd
exit /b %result%
