# Download Vazirmatn fonts for Farsiamo extension
# Vazirmatn is open-source (OFL license) – https://github.com/rastikerdar/vazirmatn

$fontsDir = "$PSScriptRoot\fonts"
New-Item -ItemType Directory -Force -Path $fontsDir | Out-Null

$base = "https://github.com/rastikerdar/vazirmatn/raw/master/fonts/webfonts"

$files = @(
    "Vazirmatn-Regular.woff2",
    "Vazirmatn-Medium.woff2",
    "Vazirmatn-Bold.woff2"
)

foreach ($file in $files) {
    $dest = Join-Path $fontsDir $file
    if (-not (Test-Path $dest)) {
        Write-Host "Downloading $file..."
        Invoke-WebRequest -Uri "$base/$file" -OutFile $dest -UseBasicParsing
    } else {
        Write-Host "$file already exists, skipping."
    }
}

Write-Host "Done. Fonts saved to: $fontsDir"
