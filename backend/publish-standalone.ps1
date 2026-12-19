$ErrorActionPreference = 'Stop'

$publishRoot = Join-Path $PSScriptRoot 'publish'
$outputDirectory = Join-Path $publishRoot 'win-x64'
$buildCache = Join-Path $publishRoot '.build-cache'
$tempDirectory = Join-Path $buildCache 'temp'
$nugetPackages = Join-Path $buildCache 'nuget-packages'

New-Item -ItemType Directory -Force -Path $tempDirectory, $nugetPackages | Out-Null

$previousTemp = $env:TEMP
$previousTmp = $env:TMP
$previousNugetPackages = $env:NUGET_PACKAGES
try {
    $env:TEMP = $tempDirectory
    $env:TMP = $tempDirectory
    $env:NUGET_PACKAGES = $nugetPackages

    dotnet publish (Join-Path $PSScriptRoot 'SearchBackend.csproj') `
        --configuration Release `
        --runtime win-x64 `
        --self-contained true `
        -p:PublishSingleFile=true `
        -p:IncludeNativeLibrariesForSelfExtract=true `
        --output $outputDirectory

    if ($LASTEXITCODE -ne 0) {
        throw "dotnet publish failed with exit code $LASTEXITCODE. No standalone package was produced."
    }
}
finally {
    $env:TEMP = $previousTemp
    $env:TMP = $previousTmp
    $env:NUGET_PACKAGES = $previousNugetPackages
}

Write-Host "Standalone backend published to $outputDirectory"
