$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path

Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$projectRoot'; node --experimental-sqlite server.js"
Start-Sleep -Seconds 2
Start-Process "http://localhost:8000"
