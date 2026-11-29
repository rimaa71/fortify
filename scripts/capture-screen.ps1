param(
  [string]$Output = "C:\Users\Rima\AppData\Local\Temp\opencode\shot.png",
  [string]$Demo = ""
)

$root = Split-Path -Parent $PSScriptRoot
$exe = Join-Path $root "node_modules\electron\dist\electron.exe"

$existing = Get-Process electron, Fortify -ErrorAction SilentlyContinue
if ($existing) { $existing | Stop-Process -Force; Start-Sleep -Seconds 1 }

$arguments = @(".", "--capture=$Output")
if ($Demo) { $arguments += "--demo=$Demo" }

$process = Start-Process -FilePath $exe -ArgumentList $arguments -WorkingDirectory $root -PassThru
$process | Wait-Process -Timeout 60 -ErrorAction SilentlyContinue

if (Test-Path $Output) {
  Write-Output "captured $Output"
} else {
  Write-Output "capture failed"
}
