param(
  [string]$WeedExe = 'C:\Workspace\GitHub\EvidenceStore\bin\weed.exe'
)

$ErrorActionPreference = 'Stop'
$RepoRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$StoreDir = Join-Path $RepoRoot '.local-evidence-store'
$DataDir = Join-Path $StoreDir 'data'
$ConfigPath = Join-Path $StoreDir 's3-config.json'
$CredentialsPath = Join-Path $StoreDir 'credentials.json'
$StdoutPath = Join-Path $StoreDir 'seaweedfs.stdout.log'
$StderrPath = Join-Path $StoreDir 'seaweedfs.stderr.log'
$PidPath = Join-Path $StoreDir 'seaweedfs.pid'
$EnvPath = Join-Path $StoreDir 'dev-ci-env.ps1'
$CandidateBucket = 'symphony-v5-candidate-evidence'
$AcceptedBucket = 'symphony-v5-accepted-evidence'

if (-not (Test-Path -LiteralPath $WeedExe -PathType Leaf)) {
  throw "SeaweedFS binary not found at '$WeedExe'. Pass -WeedExe with the installed weed.exe path."
}
New-Item -ItemType Directory -Force -Path $StoreDir, $DataDir | Out-Null

if (-not (Test-Path -LiteralPath $CredentialsPath) -or -not (Test-Path -LiteralPath $ConfigPath) -or -not (Test-Path -LiteralPath $EnvPath)) {
  $Bytes = New-Object byte[] 48
  $Rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
  try { $Rng.GetBytes($Bytes) } finally { $Rng.Dispose() }
  $OwnerSecret = [Convert]::ToBase64String($Bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_')
  $Bytes = New-Object byte[] 48
  $Rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
  try { $Rng.GetBytes($Bytes) } finally { $Rng.Dispose() }
  $CiSecret = [Convert]::ToBase64String($Bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_')
  $OwnerKey = 'owner' + [Guid]::NewGuid().ToString('N')
  $CiKey = 'v5ci' + [Guid]::NewGuid().ToString('N')

  $Credentials = [ordered]@{
    owner = [ordered]@{ access_key_id = $OwnerKey; secret_access_key = $OwnerSecret }
    ci = [ordered]@{ access_key_id = $CiKey; secret_access_key = $CiSecret }
  }
  $Config = [ordered]@{
    identities = @(
      [ordered]@{
        name = 'symphony-v5-dev-owner'
        credentials = @([ordered]@{ accessKey = $OwnerKey; secretKey = $OwnerSecret })
        actions = @('Admin', 'Read', 'List', 'Tagging', 'Write')
      },
      [ordered]@{
        name = 'symphony-v5-dev-ci'
        credentials = @([ordered]@{ accessKey = $CiKey; secretKey = $CiSecret })
        actions = @("Read:$CandidateBucket", "List:$CandidateBucket", "Tagging:$CandidateBucket", "Write:$CandidateBucket")
      }
    )
  }
  [System.IO.File]::WriteAllText($CredentialsPath, ($Credentials | ConvertTo-Json -Depth 8), [System.Text.UTF8Encoding]::new($false))
  [System.IO.File]::WriteAllText($ConfigPath, ($Config | ConvertTo-Json -Depth 8), [System.Text.UTF8Encoding]::new($false))
  $EnvScript = @"
`$env:V5_EVIDENCE_S3_ENDPOINT = 'http://127.0.0.1:8333'
`$env:V5_EVIDENCE_S3_BUCKET = '$CandidateBucket'
`$env:V5_EVIDENCE_S3_REGION = 'us-east-1'
`$env:V5_EVIDENCE_S3_ACCESS_KEY_ID = '$CiKey'
`$env:V5_EVIDENCE_S3_SECRET_ACCESS_KEY = '$CiSecret'
"@
  [System.IO.File]::WriteAllText($EnvPath, $EnvScript, [System.Text.UTF8Encoding]::new($false))
  Remove-Variable OwnerSecret, CiSecret, Bytes

}

$Principals = @([System.Security.Principal.WindowsIdentity]::GetCurrent().Name, "$env:USERDOMAIN\$env:USERNAME") | Select-Object -Unique
$DirectoryGrants = @('/inheritance:r', '/grant:r') + @($Principals | ForEach-Object { "${_}:(OI)(CI)F" })
& icacls.exe $StoreDir @DirectoryGrants | Out-Null
foreach ($FilePath in @($CredentialsPath, $ConfigPath, $EnvPath)) {
  $FileGrants = @('/inheritance:r', '/grant:r') + @($Principals | ForEach-Object { "${_}:F" })
  & icacls.exe $FilePath @FileGrants | Out-Null
}

$ExistingService = $false
try {
  $Probe = [System.Net.Sockets.TcpClient]::new()
  $Connect = $Probe.ConnectAsync('127.0.0.1', 8333)
  $ExistingService = $Connect.Wait(1500) -and $Probe.Connected
  $Probe.Dispose()
} catch { }
if ($ExistingService) {
  Write-Output 'A SeaweedFS service already answers on http://127.0.0.1:8333; existing service was left untouched.'
  Write-Output 'Confirm it uses this .local-evidence-store/s3-config.json and both V5 development buckets.'
  $Credentials = Get-Content -LiteralPath $CredentialsPath -Raw | ConvertFrom-Json
  $env:V5_EVIDENCE_S3_ENDPOINT = 'http://127.0.0.1:8333'
  $env:V5_EVIDENCE_S3_BUCKET = $CandidateBucket
  $env:V5_EVIDENCE_S3_REGION = 'us-east-1'
  $env:V5_EVIDENCE_S3_ACCESS_KEY_ID = $Credentials.owner.access_key_id
  $env:V5_EVIDENCE_S3_SECRET_ACCESS_KEY = $Credentials.owner.secret_access_key
  & node (Join-Path $RepoRoot 'tools/ci/v5-s3-evidence-store.mjs') init
  if ($LASTEXITCODE -ne 0) { throw 'Could not create/verify the development evidence buckets with the owner identity.' }
  exit 0
}

$Arguments = @(
  'server',
  "-dir=$DataDir",
  '-ip=127.0.0.1',
  '-ip.bind=127.0.0.1',
  '-master.volumeSizeLimitMB=256',
  '-volume.max=8',
  '-volume.minFreeSpace=512MiB',
  "-s3.config=$ConfigPath",
  '-master.telemetry=false',
  '-filer',
  '-s3',
  '-s3.iam'
)
$Process = Start-Process -FilePath $WeedExe -ArgumentList $Arguments -WindowStyle Hidden -RedirectStandardOutput $StdoutPath -RedirectStandardError $StderrPath -PassThru
[System.IO.File]::WriteAllText($PidPath, [string]$Process.Id)

$Ready = $false
for ($Attempt = 0; $Attempt -lt 90; $Attempt++) {
  Start-Sleep -Seconds 1
  try {
    $Probe = [System.Net.Sockets.TcpClient]::new()
    $Connect = $Probe.ConnectAsync('127.0.0.1', 8333)
    $Ready = $Connect.Wait(1500) -and $Probe.Connected
    $Probe.Dispose()
    if ($Ready) { break }
  } catch { }
}
if (-not $Ready) {
  $Tail = if (Test-Path -LiteralPath $StderrPath) { (Get-Content -LiteralPath $StderrPath -Tail 20) -join "`n" } else { '' }
  throw "SeaweedFS did not become ready at http://127.0.0.1:8333. See $StderrPath. $Tail"
}

$Credentials = Get-Content -LiteralPath $CredentialsPath -Raw | ConvertFrom-Json
$env:V5_EVIDENCE_S3_ENDPOINT = 'http://127.0.0.1:8333'
$env:V5_EVIDENCE_S3_BUCKET = $CandidateBucket
$env:V5_EVIDENCE_S3_REGION = 'us-east-1'
$env:V5_EVIDENCE_S3_ACCESS_KEY_ID = $Credentials.owner.access_key_id
$env:V5_EVIDENCE_S3_SECRET_ACCESS_KEY = $Credentials.owner.secret_access_key
& node (Join-Path $RepoRoot 'tools/ci/v5-s3-evidence-store.mjs') init
if ($LASTEXITCODE -ne 0) { throw 'Could not create/verify the development evidence buckets with the owner identity.' }

Write-Output "Development SeaweedFS is running on http://127.0.0.1:8333 with up to eight 256 MiB volumes and a 512 MiB free-space reserve."
Write-Output 'Generated owner/CI credentials and their PowerShell environment loader are stored under the git-ignored .local-evidence-store/ directory.'
