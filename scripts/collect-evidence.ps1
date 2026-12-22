param(
  [string]$EvidenceRoot = "E:\SlopGuard_Evidence\Snapshots"
)

$ErrorActionPreference = "Stop"
$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot ".." )).Path
$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$snapshot = Join-Path $EvidenceRoot $stamp
New-Item -ItemType Directory -Path $snapshot -Force | Out-Null

function Invoke-GitSafe([string[]]$Arguments) {
  if (-not (Test-Path (Join-Path $projectRoot ".git"))) { return "Not a Git repository" }
  & git -C $projectRoot @Arguments 2>&1 | Out-String
}

$package = Get-Content (Join-Path $projectRoot "package.json") -Raw | ConvertFrom-Json
$summary = [ordered]@{
  collectedAt = (Get-Date).ToString("o")
  project = $projectRoot
  version = $package.version
  commit = (Invoke-GitSafe @("rev-parse", "HEAD")).Trim()
  status = (Invoke-GitSafe @("status", "--short")).Trim()
  changedFiles = (Invoke-GitSafe @("diff", "--name-only")).Trim()
  testResults = "Not collected by this script"
  buildResults = "Not collected by this script"
  secrets = "Excluded. This snapshot contains metadata only."
}

$summary | ConvertTo-Json -Depth 4 | Set-Content (Join-Path $snapshot "summary.json") -Encoding utf8
Get-ChildItem $projectRoot -File | Select-Object Name,Length,LastWriteTime | Export-Csv (Join-Path $snapshot "root-files.csv") -NoTypeInformation
Write-Output "Evidence snapshot: $snapshot"
