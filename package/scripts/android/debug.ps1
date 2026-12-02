<#
.SYNOPSIS
Abre RangeLog en desarrollo en el movil por ADB, con recarga de cambios por USB.
.EXAMPLE
.\package\scripts\android\debug.ps1
.EXAMPLE
.\package\scripts\android\debug.ps1 -Dispositivo SERIAL -Logs
.EXAMPLE
.\package\scripts\android\debug.ps1 -ComprobarEntorno
#>
[CmdletBinding()]
param([string]$Dispositivo, [switch]$Logs, [switch]$ComprobarEntorno)
$ErrorActionPreference = 'Stop'
$projectRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..\..'))
Import-Module (Join-Path $PSScriptRoot 'AndroidTools.psm1') -Force
$tools = Get-RangeLogAndroidEnvironment -ProjectRoot $projectRoot -Signing
& cargo tauri --version | Out-Host
if ($LASTEXITCODE -ne 0) { throw 'Falta cargo-tauri. Instala el ejecutor con cargo install tauri-cli --version "^2" --locked.' }
if ($ComprobarEntorno) {
    Write-Host "Herramientas de debug verificadas. VERSION: $($tools.Version). No se ha conectado ni instalado nada en el movil."
    return
}

$sessionDirectory = Join-Path $tools.Frontend '.cache'
New-Item -ItemType Directory -Force -Path $sessionDirectory | Out-Null
try {
    $sessionLock = [IO.File]::Open((Join-Path $sessionDirectory 'android-dev.lock'), [IO.FileMode]::OpenOrCreate, [IO.FileAccess]::ReadWrite, [IO.FileShare]::None)
} catch [IO.IOException] {
    throw 'Ya hay una sesion de debug de RangeLog activa. Detenla con Ctrl+C en su consola antes de iniciar otra.'
}
try {
    # Fallar antes de compilar o consultar la firma si Vite ya tiene ocupado el puerto.
    $portProbe = New-Object Net.Sockets.TcpListener([Net.IPAddress]::Loopback, 1420)
    try {
        $portProbe.ExclusiveAddressUse = $true
        $portProbe.Start()
    } catch [Net.Sockets.SocketException] {
        throw 'El puerto 1420 esta ocupado. Cierra la sesion de Vite o debug que lo utiliza con Ctrl+C y vuelve a ejecutar este script.'
    } finally {
        $portProbe.Stop()
    }

    $lines = @(& $tools.Adb devices)
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo consultar la lista de dispositivos con adb.' }
    $devices = @($lines | ForEach-Object {
        if ($_ -match '^(\S+)\s+(device|unauthorized|offline)(?:\s|$)' -and $Matches[1] -notlike 'emulator-*') {
            [PSCustomObject]@{ Serial = $Matches[1]; Status = $Matches[2] }
        }
    })
    if ($Dispositivo) { $devices = @($devices | Where-Object Serial -eq $Dispositivo) }
    if ($devices.Count -eq 0) { throw 'No se encuentra un movil conectado. Conectalo por USB, activa Depuracion USB y acepta la autorizacion. Consulta docs/DEVELOPMENT.md.' }
    if ($devices.Count -gt 1) { throw "Hay varios moviles. Usa -Dispositivo SERIAL. Disponibles: $($devices.Serial -join ', ')" }
    $device = $devices[0]
    if ($device.Status -ne 'device') { throw "El movil $($device.Serial) esta $($device.Status). Desbloquealo y acepta la autorizacion de Depuracion USB." }
    $serial = $device.Serial
    $abi = (& $tools.Adb -s $serial shell getprop ro.product.cpu.abi | Out-String).Trim()
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo consultar la arquitectura del movil.' }
    $targets = @{ 'arm64-v8a' = 'aarch64'; 'armeabi-v7a' = 'armv7'; 'x86_64' = 'x86_64'; 'x86' = 'i686' }
    if (-not $targets.ContainsKey($abi)) { throw "Arquitectura de Android no compatible: $abi" }
    $connectedSerials = @($lines | ForEach-Object { if ($_ -match '^(\S+)\s+device(?:\s|$)') { $Matches[1] } })
    $deviceName = $null
    if ($connectedSerials.Count -gt 1) {
        $deviceName = (& $tools.Adb -s $serial shell settings get global device_name | Out-String).Trim()
        if ($LASTEXITCODE -ne 0 -or -not $deviceName -or $deviceName -eq 'null') { throw 'No se pudo consultar el nombre del movil para el ejecutor Tauri.' }
        # Tauri selecciona por nombre; rechazar nombres repetidos evita actualizar otro movil.
        foreach ($otherSerial in @($connectedSerials | Where-Object { $_ -ne $serial })) {
            $otherName = (& $tools.Adb -s $otherSerial shell settings get global device_name | Out-String).Trim()
            if ($LASTEXITCODE -ne 0) { throw 'No se pudieron comprobar los nombres de los otros dispositivos conectados.' }
            if ($otherName -eq $deviceName) { throw 'Hay dispositivos con el mismo nombre. Desconecta los otros antes de iniciar el desarrollo para seleccionar el movil correcto.' }
        }
    }

    $keyPath = Get-RangeLogSigningKey -ProjectRoot $projectRoot -Tools $tools

    # Comprobar la firma antes de que el ejecutor intente actualizar la app instalada.
    $installedPackages = @(& $tools.Adb -s $serial shell pm list packages es.rangelog.app)
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo consultar la instalacion de RangeLog.' }
    if (@($installedPackages | Where-Object { $_.Trim() -eq 'package:es.rangelog.app' }).Count -gt 0) {
        $installedPaths = @(& $tools.Adb -s $serial shell pm path es.rangelog.app)
        if ($LASTEXITCODE -ne 0) { throw 'No se pudo consultar el binario de RangeLog.' }
        $installedBase = $installedPaths | Where-Object { $_ -match '^package:.*/base\.apk$' } | Select-Object -First 1
        if (-not $installedBase) { throw 'No se encuentra el binario base de la app instalada.' }
        $inspectionDirectory = Join-Path $tools.Frontend '.cache\android-signature'
        New-Item -ItemType Directory -Force -Path $inspectionDirectory | Out-Null
        $installedApk = Join-Path $inspectionDirectory 'installed-base.apk'
        $certificatePath = Join-Path $inspectionDirectory 'local-certificate.der'
        & $tools.Adb -s $serial pull $installedBase.Substring(8).Trim() $installedApk
        if ($LASTEXITCODE -ne 0) { throw 'No se pudo comprobar la firma de la app instalada.' }
        $certificates = @(& $tools.Signer verify --print-certs $installedApk)
        if ($LASTEXITCODE -ne 0) { throw 'No se pudo leer el certificado de la app instalada.' }
        & $tools.Keytool -exportcert -keystore $keyPath -storepass android -alias rangelog-test -file $certificatePath
        if ($LASTEXITCODE -ne 0) { throw 'No se pudo leer el certificado local.' }
        $expectedCertificate = (Get-FileHash -LiteralPath $certificatePath -Algorithm SHA256).Hash
        $matchesLocalCertificate = @($certificates | Where-Object {
            $_ -match 'certificate SHA-256 digest:\s*([0-9a-fA-F]+)' -and $Matches[1] -eq $expectedCertificate
        }).Count -gt 0
        if (-not $matchesLocalCertificate) {
            throw 'La app instalada usa otro certificado. Se cancela el inicio para conservar sus datos; utiliza su certificado original. No se desinstala nada.'
        }
    }

    $reverseRules = @(& $tools.Adb -s $serial reverse --list)
    if ($LASTEXITCODE -ne 0) { throw 'No se pudieron consultar los puertos USB de adb.' }
    $existingRule = @($reverseRules | Where-Object { $_ -match '\s+tcp:1420\s+' })
    if ($existingRule.Count -gt 0 -and @($existingRule | Where-Object { $_ -match '\s+tcp:1420\s+tcp:1420\s*$' }).Count -ne $existingRule.Count) {
        throw 'El puerto USB 1420 ya tiene otro destino. Libera ese puerto antes de iniciar RangeLog.'
    }
    & $tools.Adb -s $serial reverse tcp:1420 tcp:1420
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo conectar el servidor de desarrollo al movil por USB.' }
    Write-Host "Abriendo RangeLog (es.rangelog.app) en $serial por USB. Manten esta consola abierta; Ctrl+C detiene el desarrollo."
    Push-Location (Join-Path $projectRoot 'src\backend')
    $previousPath = $env:PATH
    $previousAndroidSerial = $env:ANDROID_SERIAL
    $previousDevHost = $env:TAURI_DEV_HOST
    $previousFrontendPath = $env:TAURI_FRONTEND_PATH
    $previousAppPath = $env:TAURI_APP_PATH
    $previousRunner = $env:RANGELOG_TAURI_RUNNER
    try {
        $env:PATH = (Split-Path -Parent $tools.Adb) + [IO.Path]::PathSeparator + $previousPath
        $env:ANDROID_SERIAL = $serial
        $env:TAURI_DEV_HOST = '127.0.0.1'
        $env:TAURI_FRONTEND_PATH = $tools.Frontend
        $env:TAURI_APP_PATH = (Get-Location).Path
        # Gradle debe usar el mismo ejecutor que inicia la sesion, tambien en su puente npm.
        $env:RANGELOG_TAURI_RUNNER = 'cargo'
        $devArguments = @('tauri', 'android', 'dev', '--host=127.0.0.1')
        if ($deviceName) { $devArguments += $deviceName }
        if ($Logs) { $devArguments += '--verbose' }
        & cargo @devArguments
        if ($LASTEXITCODE -ne 0) { throw 'Se ha detenido el desarrollo Android. Consulta la salida del ejecutor Tauri.' }
    } finally {
        $env:PATH = $previousPath
        $env:ANDROID_SERIAL = $previousAndroidSerial
        $env:TAURI_DEV_HOST = $previousDevHost
        $env:TAURI_FRONTEND_PATH = $previousFrontendPath
        $env:TAURI_APP_PATH = $previousAppPath
        $env:RANGELOG_TAURI_RUNNER = $previousRunner
        Pop-Location
        if ($existingRule.Count -eq 0) {
            & $tools.Adb -s $serial reverse --remove tcp:1420 | Out-Null
        }
    }
} finally {
    $sessionLock.Dispose()
}
