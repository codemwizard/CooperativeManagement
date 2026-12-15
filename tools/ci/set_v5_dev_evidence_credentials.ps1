param(
  [ValidateSet('owner', 'ci')]
  [string]$Role = 'ci'
)

$ErrorActionPreference = 'Stop'
$RepoRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$CredentialsPath = Join-Path $RepoRoot '.local-evidence-store\credentials.json'
if (-not (Test-Path -LiteralPath $CredentialsPath -PathType Leaf)) {
  throw 'Run tools/ci/start_v5_dev_evidence_store.ps1 first to generate local development credentials.'
}
$Credentials = Get-Content -LiteralPath $CredentialsPath -Raw | ConvertFrom-Json
$Selected = $Credentials.$Role
$env:V5_EVIDENCE_S3_ENDPOINT = 'http://127.0.0.1:8333'
$env:V5_EVIDENCE_S3_BUCKET = 'symphony-v5-candidate-evidence'
$env:V5_EVIDENCE_S3_REGION = 'us-east-1'
$env:V5_EVIDENCE_S3_ACCESS_KEY_ID = $Selected.access_key_id
$env:V5_EVIDENCE_S3_SECRET_ACCESS_KEY = $Selected.secret_access_key
Write-Output "Loaded the $Role development evidence identity into this PowerShell process; secret values were not displayed."
