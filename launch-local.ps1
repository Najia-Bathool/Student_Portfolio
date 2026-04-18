$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path

Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$projectRoot'; python -m http.server 8000"
Start-Sleep -Seconds 2
Start-Process "http://localhost:8000"
