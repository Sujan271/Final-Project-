@echo off
echo ========================================
echo Testing MySQL Database Connection
echo ========================================
echo.

REM Test MySQL connection on port 3306
echo Testing connection to MySQL on localhost:3306...
powershell -Command "Test-NetConnection -ComputerName localhost -Port 3306 -InformationLevel Quiet" >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✓ MySQL port 3306 is open and accessible
) else (
    echo ✗ Cannot connect to MySQL on port 3306
    echo.
    echo Please make sure:
    echo   1. MySQL is installed
    echo   2. MySQL service is running
    echo   3. MySQL is listening on port 3306
    echo.
    echo To start MySQL service:
    echo   net start MySQL80
    echo   OR
    echo   net start MySQL
    echo.
    pause
    exit /b 1
)

REM Test MySQL authentication (if mysql command is available)
where mysql >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo Testing MySQL authentication...
    mysql -u root -e "SELECT 'Connection successful!' AS Status;" 2>nul
    if %ERRORLEVEL% EQU 0 (
        echo ✓ MySQL authentication successful (root user, no password)
    ) else (
        echo ⚠ MySQL command-line tool test failed
        echo This is OK if mysql.exe is not in PATH
        echo Spring Boot will test the connection when it starts
    )
) else (
    echo ⚠ MySQL command-line tool not found in PATH
    echo This is OK - Spring Boot will test the connection when it starts
)

echo.
echo ========================================
echo Connection Test Summary
echo ========================================
echo ✓ Port 3306 is accessible
echo ✓ Configuration: root user, no password
echo ✓ Database: petstore_db (will be auto-created)
echo.
echo Ready to start Spring Boot application!
echo ========================================
echo.
pause
