param([Parameter(Mandatory)][string]$Dossier, [string]$RepertoireTest = [IO.Path]::GetTempPath())
$ErrorActionPreference = 'Stop'
$stage = New-Item -ItemType Directory -Path (Join-Path $RepertoireTest ('grindpoker-qa-' + [guid]::NewGuid()))
foreach ($nom in 'GrindPoker.exe','Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll','WebView2Loader.dll') {
    Copy-Item -LiteralPath (Join-Path $Dossier $nom) -Destination $stage.FullName
}
$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
Push-Location $stage.FullName
try {
    & $csc /nologo /target:exe /platform:x64 /codepage:65001 /reference:System.Windows.Forms.dll /reference:System.Drawing.dll /reference:Microsoft.Web.WebView2.Core.dll /reference:Microsoft.Web.WebView2.WinForms.dll "$PSScriptRoot\AuditRestore.cs"
    if ($LASTEXITCODE) {throw 'Compilation du test impossible'}
    & .\AuditRestore.exe
    if ($LASTEXITCODE) {throw 'Echec du test WebView2'}
} finally {Pop-Location}
