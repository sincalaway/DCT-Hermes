# DCT-Hermes Windows installer
# Right-click -> "Run with PowerShell" (it asks for administrator rights once to trust the certificate).
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
if (-not ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
  Start-Process powershell -Verb RunAs -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$($MyInvocation.MyCommand.Path)`""
  exit
}
$cer = Get-ChildItem $here -Filter 'DCT-Hermes.cer' | Select-Object -First 1
$pkg = Get-ChildItem $here -Filter '*.msix' | Select-Object -First 1
if (-not $cer -or -not $pkg) { throw 'DCT-Hermes.cer or the .msix package is missing next to this script.' }
Write-Host 'Trusting the DCT-Hermes signing certificate...'
Import-Certificate -FilePath $cer.FullName -CertStoreLocation Cert:\LocalMachine\TrustedPeople | Out-Null
Write-Host "Installing $($pkg.Name)..."
Add-AppxPackage -Path $pkg.FullName -ForceUpdateFromAnyVersion
Write-Host 'DCT-Hermes is installed. Find it in the Start menu.'
Read-Host 'Press Enter to close'
