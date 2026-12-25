# Apply Supabase migrations 0001-0004 in order using psql.
# Usage:
#   $env:SUPABASE_DB_URL = "postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:6543/postgres"
#   .\scripts\apply-migrations.ps1
# Or set SUPABASE_DB_URL in web/.env.local.

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot

$dbUrl = $env:SUPABASE_DB_URL
if (-not $dbUrl -and (Test-Path "$root\.env.local")) {
  foreach ($line in Get-Content "$root\.env.local") {
    if ($line -match '^\s*SUPABASE_DB_URL\s*=\s*(.+?)\s*$') {
      $dbUrl = $Matches[1].Trim().Trim('"', "'")
      break
    }
  }
}

if (-not $dbUrl) {
  throw "Set SUPABASE_DB_URL in the environment or web/.env.local first."
}

$files = @(
  "0001_init.sql",
  "0002_seed.sql",
  "0003_storage.sql",
  "0004_admin.sql"
)

foreach ($file in $files) {
  $path = Join-Path $root "supabase/migrations/$file"
  if (-not (Test-Path $path)) { throw "Missing migration: $path" }
  Write-Host "Applying $file ..." -ForegroundColor Cyan
  & psql "$dbUrl" -v ON_ERROR_STOP=1 -f $path
  if ($LASTEXITCODE -ne 0) { throw "Failed on $file" }
}

Write-Host "All migrations applied." -ForegroundColor Green
