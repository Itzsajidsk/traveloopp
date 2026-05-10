@echo off
echo Setting up Traveloopp Database...
echo.

REM Check if MySQL is available
mysql --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: MySQL not found. Please install MySQL and add to PATH
    echo Download from: https://dev.mysql.com/downloads/mysql/
    pause
    exit /b 1
)

echo MySQL found successfully
echo.

REM Create database
echo Creating database...
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS traveloopp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" 2>nul
if errorlevel 1 (
    echo WARNING: Database creation failed - may already exist or wrong password
) else (
    echo Database 'traveloopp' created successfully
)

REM Import schema
echo Importing schema...
if exist "database\schema.sql" (
    mysql -u root -p traveloopp < database\schema.sql 2>nul
    if errorlevel 1 (
        echo ERROR: Schema import failed. Check MySQL credentials.
        pause
        exit /b 1
    ) else (
        echo Schema imported successfully
    )
) else (
    echo ERROR: Schema file not found at database\schema.sql
    pause
    exit /b 1
)

REM Verify setup
echo Verifying setup...
for /f %%i in ('mysql -u root -p traveloopp -e "SELECT COUNT(*) FROM cities;" -s -N 2^>nul') do set cityCount=%%i
for /f %%i in ('mysql -u root -p traveloopp -e "SELECT COUNT(*) FROM activity_templates;" -s -N 2^>nul') do set activityCount=%%i

echo Cities: %cityCount%
echo Activities: %activityCount%

if %cityCount% GEQ 8 (
    echo Database setup completed successfully!
) else (
    echo WARNING: Database may not have all sample data
)

echo.
echo Next steps:
echo 1. Copy .env.example to .env and configure your MySQL password
echo 2. Run: npm run dev  
echo 3. Visit: http://localhost:8080
echo.
pause
