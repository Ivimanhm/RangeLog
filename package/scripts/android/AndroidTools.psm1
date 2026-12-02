Set-StrictMode -Version Latest

function Get-RangeLogAndroidEnvironment {
    param([Parameter(Mandatory)][string]$ProjectRoot, [switch]$Signing)

    foreach ($command in @('node', 'npm.cmd', 'cargo')) {
        if (-not (Get-Command $command -ErrorAction SilentlyContinue)) {
            throw "No se encuentra $command. Consulta docs/DEVELOPMENT.md."
        }
    }
    $frontendPath = Join-Path $ProjectRoot 'src\frontend'
    if (-not (Test-Path -LiteralPath (Join-Path $frontendPath 'node_modules\@tauri-apps\cli\tauri.js'))) {
        throw 'Faltan dependencias. Ejecuta desde la raiz: npm --prefix src/frontend ci'
    }
    if (-not $env:JAVA_HOME -or -not (Test-Path -LiteralPath (Join-Path $env:JAVA_HOME 'bin\java.exe'))) {
        throw 'Configura JAVA_HOME con la carpeta de un JDK instalado.'
    }
    if (-not $env:ANDROID_HOME -and $env:ANDROID_SDK_ROOT) { $env:ANDROID_HOME = $env:ANDROID_SDK_ROOT }
    if (-not $env:ANDROID_HOME -or -not (Test-Path -LiteralPath $env:ANDROID_HOME)) {
        throw 'Configura ANDROID_HOME con la carpeta del SDK de Android.'
    }
    if (-not $env:NDK_HOME) {
        $ndkDirectory = Join-Path $env:ANDROID_HOME 'ndk'
        $ndk = Get-ChildItem -LiteralPath $ndkDirectory -Directory -ErrorAction SilentlyContinue |
            Where-Object { $_.Name -match '^\d+\.\d+\.\d+$' } |
            Sort-Object { [version]$_.Name } -Descending | Select-Object -First 1
        if ($ndk) { $env:NDK_HOME = $ndk.FullName }
    }
    if (-not $env:NDK_HOME -or -not (Test-Path -LiteralPath (Join-Path $env:NDK_HOME 'source.properties'))) {
        throw 'Instala Android NDK y configura NDK_HOME. Consulta docs/DEVELOPMENT.md.'
    }
    $adb = Join-Path $env:ANDROID_HOME 'platform-tools\adb.exe'
    if (-not (Test-Path -LiteralPath $adb)) { throw 'Faltan Android SDK Platform Tools (adb.exe).' }

    $versionPath = Join-Path $ProjectRoot 'VERSION'
    if (-not (Test-Path -LiteralPath $versionPath)) { throw 'No se encuentra VERSION en la raiz.' }
    $appVersion = [IO.File]::ReadAllText($versionPath).Trim()
    if ($appVersion -notmatch '^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$') {
        throw 'VERSION debe contener una version numerica como 0.1.0.'
    }
    $frontend = Get-Content -LiteralPath (Join-Path $frontendPath 'package.json') -Raw -Encoding UTF8 | ConvertFrom-Json
    # Node permite leer la clave vacia de package-lock en Windows PowerShell 5.1.
    $lockPath = Join-Path $frontendPath 'package-lock.json'
    $lockVersions = @(& node -e "const l=JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'));console.log(l.version);console.log(l.packages[''].version)" $lockPath)
    if ($LASTEXITCODE -ne 0 -or $lockVersions.Count -ne 2) { throw 'No se pudo leer package-lock.json.' }
    $tauri = Get-Content -LiteralPath (Join-Path $ProjectRoot 'src\backend\tauri.conf.json') -Raw -Encoding UTF8 | ConvertFrom-Json
    $cargo = Get-Content -LiteralPath (Join-Path $ProjectRoot 'src\backend\Cargo.toml') -Raw -Encoding UTF8
    $cargoVersion = [regex]::Match($cargo, '(?ms)^\[package\]\s*\r?\n(?:(?!^\[).)*?^version\s*=\s*"([^"]+)"').Groups[1].Value
    $cargoLock = Get-Content -LiteralPath (Join-Path $ProjectRoot 'src\backend\Cargo.lock') -Raw -Encoding UTF8
    $lockedVersion = [regex]::Match($cargoLock, '(?ms)^\[\[package\]\]\r?\nname = "rangelog"\r?\nversion = "([^"]+)"').Groups[1].Value
    $versions = @($frontend.version, $lockVersions[0], $lockVersions[1], $tauri.version, $cargoVersion, $lockedVersion)
    if (@($versions | Where-Object { $_ -cne $appVersion }).Count -gt 0) {
        throw "VERSION ($appVersion) no coincide con los manifiestos o archivos lock. Consulta docs/VERSIONING.md."
    }
    $signer = $null
    $keytool = Join-Path $env:JAVA_HOME 'bin\keytool.exe'
    if ($Signing) {
        $buildTools = Get-ChildItem -LiteralPath (Join-Path $env:ANDROID_HOME 'build-tools') -Directory |
            Where-Object { $_.Name -match '^\d+\.\d+\.\d+$' } |
            Sort-Object { [version]$_.Name } -Descending | Select-Object -First 1
        if (-not $buildTools) { throw 'Faltan Android SDK Build Tools.' }
        $signer = Join-Path $buildTools.FullName 'apksigner.bat'
        if (-not (Test-Path -LiteralPath $signer) -or -not (Test-Path -LiteralPath $keytool)) {
            throw 'No se encuentran apksigner o keytool para firmar el APK.'
        }
    }
    return [PSCustomObject]@{ Frontend = $frontendPath; Version = $appVersion; Adb = $adb; Signer = $signer; Keytool = $keytool }
}

function Get-RangeLogSigningKey {
    param([Parameter(Mandatory)][string]$ProjectRoot, [Parameter(Mandatory)]$Tools)

    $signingDirectory = Join-Path $ProjectRoot 'src\backend\.signing'
    $keyPath = Join-Path $signingDirectory 'rangelog-test.keystore'
    New-Item -ItemType Directory -Force -Path $signingDirectory | Out-Null
    # Compartir el certificado permite actualizar la misma app sin borrar datos.
    if (-not (Test-Path -LiteralPath $keyPath)) {
        & $Tools.Keytool -genkeypair -keystore $keyPath -storepass android -alias rangelog-test -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname 'CN=RangeLog Pruebas, O=RangeLog, C=ES' | Out-Host
        if ($LASTEXITCODE -ne 0) { throw 'No se pudo crear el certificado local de pruebas.' }
    }
    return $keyPath
}

Export-ModuleMember -Function Get-RangeLogAndroidEnvironment, Get-RangeLogSigningKey
