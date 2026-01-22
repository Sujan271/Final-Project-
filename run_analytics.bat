@echo off
echo ===================================================
echo   Setup and Run Admin Analytics (Python)
echo ===================================================

echo.
echo [1/4] Checking Directory Structure...
if not exist "frontend\public\analytics" (
    echo Creating directory: frontend\public\analytics
    mkdir "frontend\public\analytics"
) else (
    echo Directory exists: frontend\public\analytics
)

echo.
echo [2/4] Finding Python...
:: Try to find a valid python command
set PYTHON_CMD=python
%PYTHON_CMD% --version >nul 2>&1
if %errorlevel% neq 0 (
    set PYTHON_CMD=py
    %PYTHON_CMD% --version >nul 2>&1
    if %errorlevel% neq 0 (
        set PYTHON_CMD=python3
        %PYTHON_CMD% --version >nul 2>&1
        if %errorlevel% neq 0 (
            echo ERROR: Python is not installed or not in your PATH.
            echo Please install Python from python.org or the Microsoft Store.
            pause
            exit /b 1
        )
    )
)
echo Using Python command: %PYTHON_CMD%

echo.
echo [3/4] Installing Requirements...
%PYTHON_CMD% -m pip install mysql-connector-python matplotlib pandas

echo.
echo [4/4] Generating Charts...
%PYTHON_CMD% analytics/generate_charts.py

if %errorlevel% equ 0 (
    echo.
    echo SUCCESS! Dashboard generated.
    echo You can now refresh the Admin Analytics page.
) else (
    echo.
    echo ERROR: The script failed to run. Check the error message above.
)

pause
