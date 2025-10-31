@echo off
chcp 65001 >nul
echo ========================================
echo Network Configuration Setup
echo ========================================
echo.
echo This script will automatically detect your IP address
echo and configure the project for network access.
echo.
echo Press any key to continue...
pause >nul
echo.

echo [1/3] Detecting local IP address...
node setup-network.js

echo.
echo [2/3] Configuration files created!
echo.

echo [3/3] Summary:
echo ----------------------------------------
echo.
type client\.env 2>nul | findstr "REACT_APP_API_URL"
echo.
echo ========================================
echo Setup Complete!
echo.
echo Next steps:
echo   1. Restart your development servers
echo   2. Access from other devices using the IP shown above
echo   3. Make sure devices are on the same WiFi network
echo.
echo Press any key to exit...
pause >nul

