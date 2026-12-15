# Packages every theme subfolder into <theme>/<theme>.plugin (a zip with forward-slash entries).
# Dev-only files (.claude-plugin/types, tsconfig.json, node_modules, *.plugin) are left out.
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$root = $PSScriptRoot
Get-ChildItem $root -Directory | Where-Object { Test-Path (Join-Path $_.FullName '.claude-plugin\plugin.json') } | ForEach-Object {
  $dir = $_.FullName; $out = Join-Path $dir "$($_.Name).plugin"
  if (Test-Path $out) { Remove-Item $out }
  $zip = [System.IO.Compression.ZipFile]::Open($out, 'Create')
  Get-ChildItem $dir -Recurse -File | ForEach-Object {
    $rel = $_.FullName.Substring($dir.Length + 1).Replace('\', '/')
    if ($rel -match '^(\.claude-plugin/types/|node_modules/|dist/|tools/|tsconfig\.json$|preview\.html$|CHANGELOG\.md$)' -or $rel -like '*.plugin') { return }
    [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $_.FullName, $rel, 'Optimal')
  }
  $zip.Dispose()
  "Built $out"
}
