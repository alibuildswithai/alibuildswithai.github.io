# Windows: builds the website, checks it, and makes the copy that opens with a double click.
#
#   powershell -ExecutionPolicy Bypass -File tools\build.ps1

$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$onPath = Get-Command node -ErrorAction SilentlyContinue
$node = if ($onPath) { $onPath.Source } else { Join-Path $env:USERPROFILE '.website-tools\node\node.exe' }
if (-not (Test-Path $node)) {
  Write-Host 'Node.js 22 or newer is missing. Get it from https://nodejs.org, or put the portable version in %USERPROFILE%\.website-tools\node.'
  exit 1
}

& $node (Join-Path $root 'build.mjs')
if ($LASTEXITCODE) { exit $LASTEXITCODE }

& $node (Join-Path $root 'tools\check.mjs')
if ($LASTEXITCODE) { exit $LASTEXITCODE }

& $node (Join-Path $root 'build.mjs') --preview --no-media
exit $LASTEXITCODE
