@echo off
echo Starting Spring Boot Application...
echo.

REM Check if Maven is available
where mvn >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo Maven found! Starting application...
    mvn spring-boot:run
    goto :end
)

REM Check for IntelliJ Maven (common locations)
set INTELLIJ_MAVEN=
if exist "C:\Program Files\JetBrains\IntelliJ IDEA Community Edition\plugins\maven\lib\maven3\bin\mvn.cmd" (
    set INTELLIJ_MAVEN=C:\Program Files\JetBrains\IntelliJ IDEA Community Edition\plugins\maven\lib\maven3\bin\mvn.cmd
)
if exist "C:\Program Files\JetBrains\IntelliJ IDEA\plugins\maven\lib\maven3\bin\mvn.cmd" (
    set INTELLIJ_MAVEN=C:\Program Files\JetBrains\IntelliJ IDEA\plugins\maven\lib\maven3\bin\mvn.cmd
)

if not "%INTELLIJ_MAVEN%"=="" (
    echo Using IntelliJ Maven...
    "%INTELLIJ_MAVEN%" spring-boot:run
    goto :end
)

echo.
echo ERROR: Maven is not installed or not found in PATH.
echo.
echo Please either:
echo 1. Install Maven and add it to PATH, OR
echo 2. Run from IntelliJ IDEA (Right-click PetStoreApplication.java -^> Run)
echo.
pause

:end

