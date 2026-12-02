<#
.SYNOPSIS
Compila y firma el APK optimizado de RangeLog.
.EXAMPLE
.\package\scripts\android\build.ps1
.EXAMPLE
.\package\scripts\android\build.ps1 -Arquitectura armv7
.EXAMPLE
.\package\scripts\android\build.ps1 -ComprobarEntorno
#>
[CmdletBinding()]
param(
    [ValidateSet('aarch64', 'armv7', 'x86_64', 'i686')][string]$Arquitectura = 'aarch64',
    [switch]$ComprobarEntorno
)
$ErrorActionPreference = 'Stop'
$projectRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..\..'))
Import-Module (Join-Path $PSScriptRoot 'AndroidTools.psm1') -Force
$tools = Get-RangeLogAndroidEnvironment -ProjectRoot $projectRoot -Signing
if ($ComprobarEntorno) {
    Write-Host "Entorno de compilacion verificado. VERSION: $($tools.Version). No se ha compilado."
    return
}

Push-Location $tools.Frontend
try {
    & npm.cmd run tauri -- android build --apk --target $Arquitectura --ci
    if ($LASTEXITCODE -ne 0) { throw 'Fallo la compilacion Android.' }
} finally { Pop-Location }

$outputDirectory = [IO.Path]::GetFullPath((Join-Path $projectRoot 'package\build'))
if (-not $outputDirectory.StartsWith($projectRoot + [IO.Path]::DirectorySeparatorChar)) { throw 'La salida de compilacion debe estar dentro del proyecto.' }
$keyPath = Get-RangeLogSigningKey -ProjectRoot $projectRoot -Tools $tools
New-Item -ItemType Directory -Force -Path $outputDirectory | Out-Null
$unsignedApk = Join-Path $projectRoot 'src\backend\gen\android\app\build\outputs\apk\universal\release\app-universal-release-unsigned.apk'
if (-not (Test-Path -LiteralPath $unsignedApk)) { throw 'No se encuentra el APK release sin firmar.' }
$architectureNames = @{ aarch64 = 'arm64'; armv7 = 'armv7'; x86_64 = 'x86_64'; i686 = 'x86' }
$outputApk = Join-Path $outputDirectory "RangeLog-$($tools.Version)-$($architectureNames[$Arquitectura]).apk"
$stagingDirectory = Join-Path $tools.Frontend '.cache\android-release'
New-Item -ItemType Directory -Force -Path $stagingDirectory | Out-Null
$stagedApk = Join-Path $stagingDirectory "RangeLog-$([guid]::NewGuid().ToString('N')).apk"
try {
    & $tools.Signer sign --v4-signing-enabled false --ks $keyPath --ks-key-alias rangelog-test --ks-pass pass:android --key-pass pass:android --out $stagedApk $unsignedApk
    if ($LASTEXITCODE -ne 0) { throw 'Fallo la firma del APK.' }
    & $tools.Signer verify --verbose $stagedApk
    if ($LASTEXITCODE -ne 0) { throw 'La firma del APK no es valida.' }
    $hash = Get-FileHash -LiteralPath $stagedApk -Algorithm SHA256
    Move-Item -LiteralPath $stagedApk -Destination $outputApk -Force
    [IO.File]::WriteAllText(($outputApk + '.sha256'), ($hash.Hash + '  ' + [IO.Path]::GetFileName($outputApk) + [Environment]::NewLine))
    # Solo retirar entregables anteriores despues de verificar y publicar el nuevo.
    Get-ChildItem -LiteralPath $outputDirectory -File | Where-Object {
        ($_.Name -like '*.apk' -or $_.Name -like '*.apk.sha256' -or $_.Name -like '*.apk.idsig') -and
        $_.FullName -ne $outputApk -and $_.FullName -ne ($outputApk + '.sha256')
    } | ForEach-Object { Remove-Item -LiteralPath $_.FullName -Force }
} finally {
    if (Test-Path -LiteralPath $stagedApk) { Remove-Item -LiteralPath $stagedApk -Force }
}
Write-Host "APK instalable: $outputApk"
Write-Host "SHA-256: $($hash.Hash)"
