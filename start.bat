@echo off
setlocal enabledelayedexpansion
REM ============================================================
REM  leech launcher. Pick a proxy mode, then start the backend.
REM  Run this from the leech\ folder (where backend\ lives).
REM ============================================================

cd /d "%~dp0"

echo.
echo  leech launcher
echo  ---------------------------------------------
echo   [1] Tor              (free rotation via start_tor.bat)
echo   [2] Free proxy list  (fetch + validate from ProxyScrape)
echo   [3] Custom proxy     (your own file or a single proxy)
echo   [4] None             (direct IP, no proxy)
echo  ---------------------------------------------
set "CHOICE="
set /p "CHOICE=Choose a proxy mode [1-4] (default 4): "
if "%CHOICE%"=="" set "CHOICE=4"

set "LEECH_PROXY_MODE="
set "LEECH_PROXY_FILE="
set "LEECH_PROXY_INLINE="

if "%CHOICE%"=="1" goto mode_tor
if "%CHOICE%"=="2" goto mode_list
if "%CHOICE%"=="3" goto mode_custom
goto mode_none

:mode_tor
set "LEECH_PROXY_MODE=tor"
if exist "%~dp0start_tor.bat" (
  echo Launching Tor in a new window...
  start "Tor" cmd /c "%~dp0start_tor.bat"
  echo Waiting a few seconds for Tor to bootstrap...
  timeout /t 8 /nobreak >nul
) else (
  echo [!] start_tor.bat not found next to this script -- start Tor yourself.
)
goto launch

:mode_list
set "LEECH_PROXY_MODE=file"
set "LEECH_PROXY_FILE=proxies.txt"
echo Fetching + validating free proxies (this can take a minute)...
python -m worker.proxy_sources
goto launch

:mode_custom
set "LEECH_PROXY_MODE=file"
echo.
echo   A) a path to a proxy file (one proxy per line)
echo   B) a single proxy line, e.g. socks5://user:pass@1.2.3.4:1080
set "CUSTOM="
set /p "CUSTOM=Enter a file path or a single proxy: "
if exist "%CUSTOM%" (
  set "LEECH_PROXY_FILE=%CUSTOM%"
) else (
  set "LEECH_PROXY_INLINE=%CUSTOM%"
  set "LEECH_PROXY_FILE="
)
goto launch

:mode_none
set "LEECH_PROXY_MODE=none"
goto launch

:launch
echo.
echo Proxy mode: %LEECH_PROXY_MODE%
if defined LEECH_PROXY_FILE if not "%LEECH_PROXY_FILE%"=="" echo Proxy file: %LEECH_PROXY_FILE%
if defined LEECH_PROXY_INLINE if not "%LEECH_PROXY_INLINE%"=="" echo Proxy:      %LEECH_PROXY_INLINE%
echo.

if exist "%~dp0.venv\Scripts\activate.bat" (
  call "%~dp0.venv\Scripts\activate.bat"
)

echo Starting backend on http://127.0.0.1:8000  (Ctrl+C to stop)
start "" http://localhost:8000
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000

echo.
echo [!] Backend exited. See messages above.
pause
