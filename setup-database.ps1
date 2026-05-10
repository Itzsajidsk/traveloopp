# Traveloopp Database Setup Script for Windows
# Run this script in PowerShell as Administrator

Write-Host "🗄️ Setting up Traveloopp Database..." -ForegroundColor Green

# Check if MySQL is available
try {
    $mysqlVersion = mysql --version 2>$null
    Write-Host "✅ MySQL found: $mysqlVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ MySQL not found. Please install MySQL and add to PATH" -ForegroundColor Red
    Write-Host "📥 Download from: https://dev.mysql.com/downloads/mysql/" -ForegroundColor Yellow
    exit 1
}

# Create database
Write-Host "📝 Creating database..." -ForegroundColor Blue
try {
    $result = mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS traveloopp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Database 'traveloopp' created successfully" -ForegroundColor Green
    } else {
        Write-Host "⚠️ Database creation failed - may already exist" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Failed to create database. Check MySQL credentials." -ForegroundColor Red
    exit 1
}

# Import schema file
Write-Host "📋 Importing schema..." -ForegroundColor Blue
try {
    $schemaPath = "database/schema.sql"
    if (Test-Path $schemaPath) {
        $result = Get-Content $schemaPath | mysql -u root -p traveloopp 2>$null
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ Schema imported successfully" -ForegroundColor Green
        } else {
            Write-Host "❌ Schema import failed" -ForegroundColor Red
            exit 1
        }
    } else {
        Write-Host "❌ Schema file not found at $schemaPath" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "❌ Failed to import schema. Check MySQL credentials." -ForegroundColor Red
    exit 1
}

# Verify setup
Write-Host "🔍 Verifying setup..." -ForegroundColor Blue
try {
    $cityCount = mysql -u root -p traveloopp -e "SELECT COUNT(*) as count FROM cities;" -s -N 2>$null
    $activityCount = mysql -u root -p traveloopp -e "SELECT COUNT(*) as count FROM activity_templates;" -s -N 2>$null
    
    Write-Host "✅ Cities: $cityCount" -ForegroundColor Green
    Write-Host "✅ Activities: $activityCount" -ForegroundColor Green
    
    if ([int]$cityCount -ge 8 -and [int]$activityCount -ge 20) {
        Write-Host "🎉 Database setup completed successfully!" -ForegroundColor Green
        Write-Host "🚀 You can now run: npm run dev" -ForegroundColor Cyan
    } else {
        Write-Host "⚠️ Database may not have all sample data" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Verification failed" -ForegroundColor Red
}

Write-Host "📝 Next steps:" -ForegroundColor Cyan
Write-Host "1. Copy .env.example to .env and configure your MySQL password" -ForegroundColor White
Write-Host "2. Run: npm run dev" -ForegroundColor White
Write-Host "3. Visit: http://localhost:8080" -ForegroundColor White
