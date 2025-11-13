Param(
  [string]$BaseUrl = "http://localhost:8011",
  [string]$Symbol = "TVRS",
  [string]$Description = "Trollverse NFT",
  [string]$OutputDir = "assets/NFT/metadata"
)

function Get-ContentType($ext) {
  switch ($ext.ToLower()) {
    ".png" { return "image/png" }
    ".jpg" { return "image/jpeg" }
    ".jpeg" { return "image/jpeg" }
    default { return "application/octet-stream" }
  }
}

function Minify-JsonString($str) {
  # Simple minifier: removes newlines and extra spaces outside of strings
  return ($str -replace "\r?\n", "" -replace "\s{2,}", " ")
}

$root = (Get-Location).Path
$imagesDir = Join-Path $root "assets/NFT"
$outDir = Join-Path $root $OutputDir
if (!(Test-Path $outDir)) { New-Item -ItemType Directory -Path $outDir | Out-Null }

$files = Get-ChildItem -Path $imagesDir -File -Recurse | Where-Object { $_.Extension -in ".png", ".jpg", ".jpeg" }
if ($files.Count -eq 0) {
  Write-Host "No image files found in $imagesDir" -ForegroundColor Yellow
  exit 0
}

foreach ($f in $files) {
  $fileName = $f.Name
  $nameBase = [System.IO.Path]::GetFileNameWithoutExtension($fileName)
  # Derive display name and rarity from filename
  $rarity = "Common"
  if ($nameBase -match "legendary") { $rarity = "Legendary" }
  elseif ($nameBase -match "epic") { $rarity = "Epic" }
  elseif ($nameBase -match "rare") { $rarity = "Rare" }
  elseif ($nameBase -match "uncommon") { $rarity = "Uncommon" }

  # Humanized name: replace underscores with spaces and title-case
  $displayName = ($nameBase -replace "_", " ")
  $displayName = (Get-Culture).TextInfo.ToTitleCase($displayName)

  $imgUrl = "$BaseUrl/assets/NFT/$fileName"
  $ext = [System.IO.Path]::GetExtension($fileName)
  $contentType = Get-ContentType $ext

  # Minimal Metaplex-style metadata
  $json = '{' +
    '"name":"' + $displayName + '",' +
    '"symbol":"' + $Symbol + '",' +
    '"description":"' + $Description + '",' +
    '"image":"' + $imgUrl + '",' +
    '"external_url":"' + $BaseUrl + '/index.html",' +
    '"attributes":[{"trait_type":"rarity","value":"' + $rarity + '"}],'+
    '"properties":{"files":[{"uri":"' + $imgUrl + '","type":"' + $contentType + '"}],"category":"image"}' +
  '}'

  $minified = Minify-JsonString $json
  $outFile = Join-Path $outDir ($nameBase + ".json")
  Set-Content -Path $outFile -Value $minified -Encoding UTF8
  Write-Host "Wrote $outFile" -ForegroundColor Green
}

Write-Host "Metadata generation complete: $outDir" -ForegroundColor Cyan