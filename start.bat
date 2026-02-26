@echo off
echo ========================================
echo BlockAuth - Blockchain Product Authentication
echo Quick Start Script
echo ========================================
echo.

echo [1/5] Checking if hardhat node is running...
timeout /t 2 >nul

echo [2/5] Starting local blockchain in a new window...
start "Hardhat Blockchain" cmd /k "cd /d %~dp0 && npx hardhat node"
timeout /t 5 >nul

echo [3/5] Deploying smart contract...
call npx hardhat run scripts/deploy.js --network localhost
if errorlevel 1 (
    echo ERROR: Contract deployment failed!
    pause
    exit /b 1
)

echo.
echo [4/5] Contract deployed successfully!
echo.

echo [5/5] Starting backend server...
start "BlockAuth Server" cmd /k "cd /d %~dp0 && npm start"
timeout /t 3 >nul

echo.
echo ========================================
echo ✅ BlockAuth is now running!
echo ========================================
echo.
echo 🌐 Frontend: http://localhost:3000
echo 📡 API: http://localhost:3000/api
echo 🔗 Blockchain: http://localhost:8545
echo.
echo IMPORTANT: To authorize manufacturers, you'll need:
echo - Contract owner address (first account from hardhat node window)
echo - Contract owner private key (from hardhat node window)
echo.
echo Opening browser...
timeout /t 2 >nul
start http://localhost:3000
echo.
echo Press any key to stop all services...
pause >nul

echo.
echo Stopping services...
taskkill /FI "WindowTitle eq Hardhat Blockchain*" /T /F >nul 2>&1
taskkill /FI "WindowTitle eq BlockAuth Server*" /T /F >nul 2>&1
echo Services stopped.
echo.
pause
