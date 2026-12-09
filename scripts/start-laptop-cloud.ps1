# Step A4: the Windows laptop's half of the free cloud. Both parts only connect out to MongoDB Atlas.
#   verifier:  checks apps in Docker sandboxes (deploy/laptop.yml, in Docker Desktop)
#   ui-worker: draws pages with Ollama on this GPU, or Gemini; a plain Node process in its own window, because
#              Ollama listens only on 127.0.0.1 (a container can't reach it, and it must not be opened to the Wi-Fi)
# Needs: Docker Desktop running; Ollama running; Node 22.
# Run:   powershell -ExecutionPolicy Bypass -File scripts\start-laptop-cloud.ps1
# Stop:  close the "ui-worker" window, and: docker compose -f deploy\laptop.yml --env-file deploy\.env.laptop down
$ErrorActionPreference = "Stop"
$repo = Split-Path -Parent $PSScriptRoot
Set-Location $repo

$envFile = "deploy\.env.laptop"
if (-not (Test-Path $envFile)) {
  Copy-Item "deploy\laptop.env.example" $envFile
  Write-Host "Made $envFile. Fill in MONGODB_URI and GEMINI_API_KEY, then run this again." -ForegroundColor Yellow
  exit 1
}
if (-not (Select-String -Path $envFile -Pattern '^MONGODB_URI=mongodb' -Quiet)) {
  Write-Host "MONGODB_URI is empty in $envFile (the Atlas connection string)." -ForegroundColor Red
  exit 1
}

# With ErrorActionPreference Stop, PowerShell 5 turns docker's error text into a red error before the
# message below: ask with Continue, then go back.
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) { Write-Host "Docker is not installed: install Docker Desktop, start it, then run this again." -ForegroundColor Red; exit 1 }
$ErrorActionPreference = "Continue"
docker info *> $null
$dockerUp = $LASTEXITCODE -eq 0
$ErrorActionPreference = "Stop"
if (-not $dockerUp) { Write-Host "Start Docker Desktop first (wait for 'Engine running'), then run this again." -ForegroundColor Red; exit 1 }

try { Invoke-RestMethod http://127.0.0.1:11434/api/tags -TimeoutSec 3 | Out-Null; Write-Host "  Ollama is up" -ForegroundColor Green }
catch { Write-Host "  Ollama is not answering: pages will be drawn by Gemini only" -ForegroundColor Yellow }

# The verifier, in Docker
docker compose -f deploy\laptop.yml --env-file $envFile up --build -d
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

# The ui-worker, here (its packages once)
$api = Join-Path $repo "builder-api"
if (-not (Test-Path (Join-Path $api "node_modules"))) { Push-Location $api; npm ci --omit=dev; Pop-Location }
$settings = Resolve-Path $envFile
Start-Process powershell -WorkingDirectory $api -ArgumentList "-NoExit", "-Command",
  "`$Host.UI.RawUI.WindowTitle = 'ui-worker'; `$env:ROLE = 'ui-worker'; `$env:PORT = '4200'; `$env:HOST = '127.0.0.1'; `$env:PLACEMENT_MS = '1000'; node --env-file='$settings' src/server.js"

Start-Sleep -Seconds 8
docker compose -f deploy\laptop.yml --env-file $envFile ps
Write-Host "Running: the verifier in Docker, the ui-worker in its own window. Leave both on while people build apps." -ForegroundColor Green
