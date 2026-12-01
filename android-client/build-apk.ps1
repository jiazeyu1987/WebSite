param(
    [Parameter(Mandatory=$true)][string]$SdkRoot,
    [string]$Origin = 'http://172.30.30.57:8083',
    [string]$SiteKey = 'yingtai-showroom',
    [ValidateSet('TEST','PROD')][string]$Stage = 'PROD'
)
$ErrorActionPreference = 'Stop'
[Console]::InputEncoding = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [Console]::OutputEncoding
$repo = Split-Path -Parent $PSScriptRoot
$build = Join-Path $repo 'output/android-build'
$web = Join-Path $repo 'output/android-web'
$platform = Join-Path $SdkRoot 'platforms/android-36/android.jar'
$tools = Join-Path $SdkRoot 'build-tools/35.0.0'
if (!(Test-Path -LiteralPath $platform)) { throw "Required SDK platform missing: $platform" }
foreach ($tool in @('aapt2.exe','d8.bat','zipalign.exe','apksigner.bat')) {
    if (!(Test-Path -LiteralPath (Join-Path $tools $tool))) { throw "Required tool missing: $tool" }
}
foreach ($name in @('java','javac','jar','keytool','node','npm')) { if (!(Get-Command $name -ErrorAction SilentlyContinue)) { throw "Required command missing: $name" } }
if ($Origin -notmatch '^https?://[a-zA-Z0-9.:-]+$') { throw 'Origin must contain only HTTP(S) scheme, host and port.' }
if ($SiteKey -notmatch '^[a-zA-Z0-9_-]+$') { throw 'Invalid SiteKey' }
function Run-Checked([string]$Executable, [string[]]$Arguments) {
    & $Executable @Arguments
    if ($LASTEXITCODE -ne 0) { throw "Command failed ($LASTEXITCODE): $Executable" }
}
New-Item -ItemType Directory -Force -Path $build,(Join-Path $build 'classes'),(Join-Path $build 'dex'),(Join-Path $build 'generated/com/yingtai/showroom'),(Join-Path $build 'assets/www') | Out-Null
Push-Location $repo
try { Run-Checked 'npx' @('vite','build','--config','vite.android.config.js') } finally { Pop-Location }
# New per-run directory avoids mixing older bundles into an APK. It is retained as build evidence.
$assets = Join-Path $build ('assets-' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force -Path (Join-Path $assets 'www') | Out-Null
Copy-Item -LiteralPath (Join-Path $web 'android.html') -Destination (Join-Path $assets 'www/index.html')
Copy-Item -LiteralPath (Join-Path $web 'assets') -Destination (Join-Path $assets 'www') -Recurse
Get-ChildItem -LiteralPath (Join-Path $repo 'public') | Where-Object Name -ne 'mock' | ForEach-Object { Copy-Item -LiteralPath $_.FullName -Destination (Join-Path $assets 'www') -Recurse }
$generated = Join-Path $build 'generated/com/yingtai/showroom/BuildConfig.java'
$source = "package com.yingtai.showroom; public final class BuildConfig { public static final String ORIGIN = `"$Origin`", SITE = `"$SiteKey`", STAGE = `"$Stage`"; }"
[System.IO.File]::WriteAllText($generated, $source, [System.Text.UTF8Encoding]::new($false))
$resources = Join-Path $build 'resources.zip'
Run-Checked (Join-Path $tools 'aapt2.exe') @('compile','--dir',(Join-Path $PSScriptRoot 'res'),'-o',$resources)
$unsigned = Join-Path $build 'unsigned.apk'
Run-Checked (Join-Path $tools 'aapt2.exe') @('link','-o',$unsigned,'--manifest',(Join-Path $PSScriptRoot 'AndroidManifest.xml'),'-I',$platform,'-A',$assets,'--min-sdk-version','26','--target-sdk-version','36',$resources)
$sources = @(Get-ChildItem -LiteralPath (Join-Path $PSScriptRoot 'src') -Recurse -Filter '*.java' | ForEach-Object FullName) + @($generated)
Run-Checked 'javac' (@('-J-Dfile.encoding=UTF-8','-J-Duser.language=en','-encoding','UTF-8','--release','8','-classpath',$platform,'-d',(Join-Path $build 'classes')) + $sources)
$classesJar = Join-Path $build 'classes.jar'
Run-Checked 'jar' @('cf',$classesJar,'-C',(Join-Path $build 'classes'),'.')
Run-Checked (Join-Path $tools 'd8.bat') @('--lib',$platform,'--min-api','26','--output',(Join-Path $build 'dex'),$classesJar)
foreach ($dexFile in Get-ChildItem -LiteralPath (Join-Path $build 'dex') -Filter 'classes*.dex') {
    Run-Checked 'jar' @('uf',$unsigned,'-C',(Join-Path $build 'dex'),$dexFile.Name)
}
# aapt2 on Windows emits backslashes for nested asset paths; Android requires ZIP '/' paths.
Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.IO.Compression
$normalized = Join-Path $build ('normalized-' + [Guid]::NewGuid().ToString('N') + '.apk')
$hostClasses = Join-Path $build 'host-tools'
New-Item -ItemType Directory -Force -Path $hostClasses | Out-Null
Run-Checked 'javac' @('-J-Dfile.encoding=UTF-8','-J-Duser.language=en','-encoding','UTF-8','--release','8','-d',$hostClasses,(Join-Path $PSScriptRoot 'tools/NormalizeApk.java'))
Run-Checked 'java' @('-Dfile.encoding=UTF-8','-cp',$hostClasses,'NormalizeApk',$unsigned,$normalized)
$checkedArchive = [System.IO.Compression.ZipFile]::OpenRead($normalized)
try {
    if (@($checkedArchive.Entries | Where-Object FullName -Match '\\').Count -gt 0) { throw 'APK_ASSET_PATH_INVALID' }
    if (!$checkedArchive.GetEntry('assets/www/index.html')) { throw 'APK_LOCAL_ENTRY_MISSING' }
} finally { $checkedArchive.Dispose() }
$aligned = Join-Path $build 'aligned.apk'
Run-Checked (Join-Path $tools 'zipalign.exe') @('-f','4',$normalized,$aligned)
$keyRoot = Join-Path $env:LOCALAPPDATA 'YingtaiShowroomBuild'
New-Item -ItemType Directory -Path $keyRoot -Force | Out-Null
$key = Join-Path $keyRoot 'android-debug.keystore'
if (!(Test-Path -LiteralPath $key)) { Run-Checked 'keytool' @('-genkeypair','-keystore',$key,'-storepass','android','-keypass','android','-alias','androiddebugkey','-keyalg','RSA','-keysize','2048','-validity','10000','-dname','CN=Android Debug,O=Android,C=US') }
$apk = Join-Path $repo ("output/YingtaiShowroom-Android-$Stage-debug.apk")
Run-Checked (Join-Path $tools 'apksigner.bat') @('sign','--ks',$key,'--ks-key-alias','androiddebugkey','--ks-pass','pass:android','--key-pass','pass:android','--out',$apk,$aligned)
Run-Checked (Join-Path $tools 'apksigner.bat') @('verify','--verbose',$apk)
Run-Checked (Join-Path $tools 'aapt2.exe') @('dump','badging',$apk)
Get-FileHash -LiteralPath $apk -Algorithm SHA256
Write-Output "APK: $apk"
