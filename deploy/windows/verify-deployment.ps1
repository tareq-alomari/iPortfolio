<#
  Post-deploy smoke check: local services + public HTTPS route via Cloudflare/IIS.
  Run from PowerShell as Administrator:

    powershell -ExecutionPolicy Bypass -File deploy\windows\verify-deployment.ps1
#>
$ErrorActionPreference = 'Continue'

$checks = @(
  @{ Name = 'API health (loopback)';  Url = 'http://127.0.0.1:5000/api/health';        Expect = 200 },
  @{ Name = 'Frontend (loopback)';    Url = 'http://127.0.0.1:3000';                    Expect = 200 },
  @{ Name = 'API health (public)';    Url = 'https://tareq.mixstoneksa.com/api/health';  Expect = 200 },
  @{ Name = 'Homepage (public)';      Url = 'https://tareq.mixstoneksa.com/';            Expect = 200 },
  @{ Name = 'Sitemap canonical host'; Url = 'https://tareq.mixstoneksa.com/sitemap.xml'; Expect = 200; Contains = 'tareq.mixstoneksa.com' }
)

if (-not (Get-Command curl.exe -ErrorAction SilentlyContinue)) {
  throw 'curl.exe is required (built into Windows Server 2019/2022).'
}

$failed = 0
foreach ($check in $checks) {
  $code = (& curl.exe -sS -o NUL -w '%{http_code}' --max-time 20 $check.Url 2>$null).Trim()
  $ok = ($code -eq [string]$check.Expect)

  if ($ok -and $check.Contains) {
    $body = (& curl.exe -sS --max-time 20 $check.Url 2>$null)
    $ok = $body -match [regex]::Escape($check.Contains)
  }

  if ($ok) {
    Write-Host "PASS  $($check.Name) -> $code" -ForegroundColor Green
  } else {
    Write-Host "FAIL  $($check.Name) -> HTTP $code (expected $($check.Expect))" -ForegroundColor Red
    $failed++
  }
}

Write-Host ''
if ($failed -eq 0) {
  Write-Host 'All deployment checks passed.' -ForegroundColor Green
  exit 0
}

Write-Host "$failed check(s) failed. See C:\inetpub\iPortfolio\data\logs and deploy\windows\README.md." -ForegroundColor Red
exit 1
