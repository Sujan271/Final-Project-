@echo off
echo ========================================
echo Pet Store - Spring Boot Setup and Run
echo ========================================
echo.

REM Check if Java is installed
java -version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Java is not installed or not in PATH!
    echo Please install Java 17 or higher.
    pause
    exit /b 1
)

echo [1/5] Checking MySQL connection...
echo.

REM Check if MySQL is running by testing connection
mysql -u root -e "SELECT 1" >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✓ MySQL is running and accessible
    echo ✓ Database connection test successful
    goto :check_maven
) else (
    echo ⚠ MySQL connection test failed
    echo.
    echo Checking if MySQL service is running...
    sc query MySQL80 >nul 2>&1
    if %ERRORLEVEL% EQU 0 (
        echo MySQL80 service found. Attempting to start...
        net start MySQL80 >nul 2>&1
        timeout /t 3 /nobreak >nul
        mysql -u root -e "SELECT 1" >nul 2>&1
        if %ERRORLEVEL% EQU 0 (
            echo ✓ MySQL service started successfully
            goto :check_maven
        )
    )
    
    REM Try other common MySQL service names
    sc query MySQL >nul 2>&1
    if %ERRORLEVEL% EQU 0 (
        echo MySQL service found. Attempting to start...
        net start MySQL >nul 2>&1
        timeout /t 3 /nobreak >nul
        mysql -u root -e "SELECT 1" >nul 2>&1
        if %ERRORLEVEL% EQU 0 (
            echo ✓ MySQL service started successfully
            goto :check_maven
        )
    )
    
    echo.
    echo ⚠ WARNING: Could not verify MySQL connection
    echo The application will attempt to connect when it starts.
    echo If you see database errors, please:
    echo   1. Make sure MySQL is installed and running
    echo   2. Verify MySQL is on port 3306
    echo   3. Check that root user has no password (as configured)
    echo.
    timeout /t 2 /nobreak >nul
)

:check_maven
echo.
echo [2/5] Checking for Maven...
echo.

REM Check if Maven is in PATH
where mvn >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✓ Maven found in PATH
    goto :run_maven
)

REM Check for IntelliJ Maven (Community Edition)
if exist "C:\Program Files\JetBrains\IntelliJ IDEA Community Edition\plugins\maven\lib\maven3\bin\mvn.cmd" (
    echo ✓ Found IntelliJ Community Edition Maven
    set MAVEN_CMD=C:\Program Files\JetBrains\IntelliJ IDEA Community Edition\plugins\maven\lib\maven3\bin\mvn.cmd
    goto :run_with_maven
)

REM Check for IntelliJ Maven (Ultimate Edition)
if exist "C:\Program Files\JetBrains\IntelliJ IDEA\plugins\maven\lib\maven3\bin\mvn.cmd" (
    echo ✓ Found IntelliJ Ultimate Edition Maven
    set MAVEN_CMD=C:\Program Files\JetBrains\IntelliJ IDEA\plugins\maven\lib\maven3\bin\mvn.cmd
    goto :run_with_maven
)

REM Check for IntelliJ in user directory
if exist "%USERPROFILE%\AppData\Local\JetBrains\Toolbox\apps\IDEA-C\ch-0\*\plugins\maven\lib\maven3\bin\mvn.cmd" (
    echo ✓ Found IntelliJ Maven in user directory
    for /d %%i in ("%USERPROFILE%\AppData\Local\JetBrains\Toolbox\apps\IDEA-C\ch-0\*") do (
        if exist "%%i\plugins\maven\lib\maven3\bin\mvn.cmd" (
            set MAVEN_CMD=%%i\plugins\maven\lib\maven3\bin\mvn.cmd
            goto :run_with_maven
        )
    )
)

echo ✗ Maven not found!
echo.
echo ========================================
echo SETUP REQUIRED
echo ========================================
echo.
echo Option 1: Use IntelliJ IDEA (Recommended)
echo   1. Open IntelliJ IDEA
echo   2. Open the 'backend' folder as a project
echo   3. Right-click PetStoreApplication.java
echo   4. Select 'Run PetStoreApplication'
echo.
echo Option 2: Install Maven
echo   1. Download from: https://maven.apache.org/download.cgi
echo   2. Extract to: C:\Program Files\Apache\maven
echo   3. Add to PATH: C:\Program Files\Apache\maven\bin
echo   4. Restart terminal and run this script again
echo.
echo Option 3: I'll try to download Maven for you...
echo.
set /p DOWNLOAD_MAVEN="Download portable Maven? (Y/N): "
if /i "%DOWNLOAD_MAVEN%"=="Y" (
    call :download_maven
) else (
    echo.
    echo Please install Maven manually or use IntelliJ IDEA.
    pause
    exit /b 1
)

:run_maven
echo.
echo [3/5] Building project...
call mvn clean install -DskipTests
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERROR: Build failed!
    pause
    exit /b 1
)

echo.
echo [4/5] Starting Spring Boot application...
echo.
echo Connecting to database: petstore_db
echo Database will be created automatically if it doesn't exist.
echo.
call mvn spring-boot:run
goto :end

:run_with_maven
echo.
echo [3/5] Building project...
call "%MAVEN_CMD%" clean install -DskipTests
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERROR: Build failed!
    pause
    exit /b 1
)

echo.
echo [4/5] Starting Spring Boot application...
echo.
echo Connecting to database: petstore_db
echo Database will be created automatically if it doesn't exist.
echo.
call "%MAVEN_CMD%" spring-boot:run
goto :end

:download_maven
echo.
echo [Downloading Maven...]
echo This may take a few minutes...
echo.

REM Create temp directory
set TEMP_DIR=%TEMP%\maven_setup
if not exist "%TEMP_DIR%" mkdir "%TEMP_DIR%"

REM Download Maven (using PowerShell)
powershell -Command "& {[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -Uri 'https://dlcdn.apache.org/maven/maven-3/3.9.5/binaries/apache-maven-3.9.5-bin.zip' -OutFile '%TEMP_DIR%\maven.zip'}"

if not exist "%TEMP_DIR%\maven.zip" (
    echo ERROR: Failed to download Maven
    echo Please download manually from: https://maven.apache.org/download.cgi
    pause
    exit /b 1
)

echo Extracting Maven...
powershell -Command "Expand-Archive -Path '%TEMP_DIR%\maven.zip' -DestinationPath '%TEMP_DIR%' -Force"

REM Set Maven path
set MAVEN_CMD=%TEMP_DIR%\apache-maven-3.9.5\bin\mvn.cmd

if not exist "%MAVEN_CMD%" (
    echo ERROR: Maven extraction failed
    pause
    exit /b 1
)

echo ✓ Maven downloaded and extracted
goto :run_with_maven

:end
echo.
echo ========================================
echo [5/5] Setup Complete!
echo ========================================
echo.
echo ✓ Backend is running on: http://localhost:8080
echo ✓ Database: petstore_db (auto-created)
echo ✓ MySQL Connection: localhost:3306
echo ✓ Username: root (no password)
echo.
echo Test the API:
echo   http://localhost:8080/api/products
echo.
echo To stop the server, press Ctrl+C in this window.
echo ========================================
pause

