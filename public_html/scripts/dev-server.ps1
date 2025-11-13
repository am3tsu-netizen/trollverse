Param(
  [int]$Port = 8010
)

$root = (Get-Location).Path
Add-Type -AssemblyName System.Net
$listener = New-Object System.Net.HttpListener
$prefix = "http://localhost:$Port/"
$listener.Prefixes.Add($prefix)
$listener.Start()
Write-Host "Serving $root on $prefix"

while ($true) {
  try {
    $context = $listener.GetContext()
    $request = $context.Request
    $response = $context.Response
    $relPath = $request.Url.LocalPath.TrimStart('/')
    if ([string]::IsNullOrEmpty($relPath)) { $relPath = 'index.html' }
    $filePath = Join-Path $root $relPath

    if (Test-Path $filePath) {
      $bytes = [System.IO.File]::ReadAllBytes($filePath)
      $contentType = 'text/plain'
      if ($filePath.EndsWith('.html')) { $contentType = 'text/html' }
      elseif ($filePath.EndsWith('.css')) { $contentType = 'text/css' }
      elseif ($filePath.EndsWith('.js')) { $contentType = 'application/javascript' }
      elseif ($filePath.EndsWith('.png')) { $contentType = 'image/png' }
      elseif ($filePath.EndsWith('.jpg') -or $filePath.EndsWith('.jpeg')) { $contentType = 'image/jpeg' }
      elseif ($filePath.EndsWith('.svg')) { $contentType = 'image/svg+xml' }
      elseif ($filePath.EndsWith('.json')) { $contentType = 'application/json' }
      $response.ContentType = $contentType
      $response.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
      $response.StatusCode = 404
      $msg = "Not Found: $relPath"
      $bytes = [System.Text.Encoding]::UTF8.GetBytes($msg)
      $response.OutputStream.Write($bytes, 0, $bytes.Length)
    }
    $response.Close()
  } catch {
    # swallow transient errors
  }
}