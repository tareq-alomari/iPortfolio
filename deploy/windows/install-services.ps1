<#
  Installs the backend and frontend as Windows services using WinSW.
  Run from PowerShell as Administrator:

    powershell -ExecutionPolicy Bypass -File deploy\windows\install-services.ps1 `
      -WinSwPath C:\inetpub\iPortfolio\winsw\WinSW-x64.exe
#>
param(
  [Parameter(Mandatory = $true)]
  [string]$WinSwPath,

  [string]$Root = 'C:\inetpub\iPortfolio'
)

$ErrorActionPreference = 'Stop'

if (-not (Test-Path $WinSwPath)) {
  throw "WinSW executable not found: $WinSwPath"
}

$winswDir = Join-Path $Root 'winsw'
New-Item -ItemType Directory -Path $winswDir -Force | Out-Null
New-Item -ItemType Directory -Path (Join-Path $Root 'data\logs') -Force | Out-Null

$services = @(
  @{ Exe = 'iportfolio-api.exe'; Xml = 'backend-winsw.xml';  Name = 'iportfolio-api' },
  @{ Exe = 'iportfolio-web.exe'; Xml = 'frontend-winsw.xml'; Name = 'iportfolio-web' }
)

foreach ($svc in $services) {
  $exe = Join-Path $winswDir $svc.Exe
  $xml = Join-Path $winswDir ($svc.Name + '.xml')

  if ([IO.Path]::GetFullPath($WinSwPath) -ne [IO.Path]::GetFullPath($exe)) {
    Copy-Item -Path $WinSwPath -Destination $exe -Force
  }
  Copy-Item -Path (Join-Path $PSScriptRoot $svc.Xml) -Destination $xml -Force

  Write-Host "Installing $($svc.Name)..."
  & $exe install
  if ($LASTEXITCODE -ne 0) { throw "Failed to install $($svc.Name) (exit $LASTEXITCODE)" }

  Set-Service -Name $svc.Name -StartupType Automatic
  & $exe start
  if ($LASTEXITCODE -ne 0) { throw "Failed to start $($svc.Name) (exit $LASTEXITCODE)" }
}

Write-Host ''
Get-Service -Name 'iportfolio-api', 'iportfolio-web' | Format-Table Name, Status, StartType
Write-Host 'Services installed. Run verify-deployment.ps1 next.'
