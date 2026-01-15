@echo off
echo ========================================
echo Auto-Setting Up and Running Spring Boot
echo ========================================
echo.

REM Check Java
java -version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Java not found!
    pause
    exit /b 1
)

echo [Step 1] Checking for Maven...
where mvn >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✓ Maven found in PATH
    goto :run_app
)

REM Check IntelliJ Maven locations
set MAVEN_CMD=
if exist "C:\Program Files\JetBrains\IntelliJ IDEA Community Edition\plugins\maven\lib\maven3\bin\mvn.cmd" (
    set MAVEN_CMD=C:\Program Files\JetBrains\IntelliJ IDEA Community Edition\plugins\maven\lib\maven3\bin\mvn.cmd
    goto :run_with_cmd
)
if exist "C:\Program Files\JetBrains\IntelliJ IDEA\plugins\maven\lib\maven3\bin\mvn.cmd" (
    set MAVEN_CMD=C:\Program Files\JetBrains\IntelliJ IDEA\plugins\maven\lib\maven3\bin\mvn.cmd
    goto :run_with_cmd
)

echo ✗ Maven not found. Downloading portable Maven...
echo.

REM Create temp directory for Maven
set MAVEN_DIR=%~dp0maven-portable
if not exist "%MAVEN_DIR%" mkdir "%MAVEN_DIR%"
set MAVEN_ZIP=%MAVEN_DIR%\maven.zip
set MAVEN_EXTRACTED=%MAVEN_DIR%\apache-maven-3.9.5

REM Check if already downloaded
if exist "%MAVEN_EXTRACTED%\bin\mvn.cmd" (
    echo ✓ Using existing Maven installation
    set MAVEN_CMD=%MAVEN_EXTRACTED%\bin\mvn.cmd
    goto :run_with_cmd
)

echo [Step 2] Downloading Maven 3.9.5...
powershell -NoProfile -ExecutionPolicy Bypass -Command "& {[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; $ProgressPreference = 'SilentlyContinue'; Invoke-WebRequest -Uri 'https://dlcdn.apache.org/maven/maven-3/3.9.5/binaries/apache-maven-3.9.5-bin.zip' -OutFile '%MAVEN_ZIP%'}"

if not exist "%MAVEN_ZIP%" (
    echo ERROR: Failed to download Maven
    echo Trying alternative download source...
    powershell -NoProfile -ExecutionPolicy Bypass -Command "& {[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; $ProgressPreference = 'SilentlyContinue'; Invoke-WebRequest -Uri 'https://archive.apache.org/dist/maven/maven-3/3.9.5/binaries/apache-maven-3.9.5-bin.zip' -OutFile '%MAVEN_ZIP%'}"
)

if not exist "%MAVEN_ZIP%" (
    echo ERROR: Could not download Maven automatically
    echo Please install Maven manually or use IntelliJ IDEA
    pause
    exit /b 1
)

echo [Step 3] Extracting Maven...
powershell -NoProfile -ExecutionPolicy Bypass -Command "Expand-Archive -Path '%MAVEN_ZIP%' -DestinationPath '%MAVEN_DIR%' -Force"

if not exist "%MAVEN_EXTRACTED%\bin\mvn.cmd" (
    echo ERROR: Maven extraction failed
    pause
    exit /b 1
)

set MAVEN_CMD=%MAVEN_EXTRACTED%\bin\mvn.cmd
echo ✓ Maven downloaded and ready
echo.

:run_with_cmd
echo [Step 4] Building project (this may take a few minutes on first run)...
echo.
call "%MAVEN_CMD%" clean install -DskipTests -q
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERROR: Build failed! Check the errors above.
    pause
    exit /b 1
)

echo.
echo [Step 5] Starting Spring Boot application...
echo ========================================
echo Backend will be available at:
echo http://localhost:8080
echo ========================================
echo.
echo Press Ctrl+C to stop the server
echo.

call "%MAVEN_CMD%" spring-boot:run
goto :end

:run_app
echo [Step 2] Building project (this may take a few minutes on first run)...
echo.
call mvn clean install -DskipTests -q
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERROR: Build failed! Check the errors above.
    pause
    exit /b 1
)

echo.
echo [Step 3] Starting Spring Boot application...
echo ========================================
echo Backend will be available at:
echo http://localhost:8080
echo ========================================
echo.
echo Press Ctrl+C to stop the server
echo.

call mvn spring-boot:run

:end
pause

