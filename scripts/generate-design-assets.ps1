param(
  [string]$CatalogPath = (Join-Path $PSScriptRoot '..\src\features\design-selection\designCatalog.ts'),
  [string]$ManifestPath = (Join-Path $PSScriptRoot '..\src\features\design-selection\designAssetMap.json'),
  [string[]]$GarmentFamily = @(),
  [string]$PublicRoot = (Join-Path $PSScriptRoot '..\public'),
  [switch]$Overwrite
)

Set-StrictMode -Version Latest
Add-Type -AssemblyName System.Drawing

$AssetWidth = 640
$AssetHeight = 420
$Canvas = [System.Drawing.RectangleF]::new(42, 86, 556, 270)

function New-Color([string]$hex) {
  return [System.Drawing.ColorTranslator]::FromHtml($hex)
}

function Get-HashValue([string]$value) {
  $hash = 17
  foreach ($character in $value.ToCharArray()) {
    $hash = (($hash * 31) + [int][char]$character) -band 0x7fffffff
  }
  return $hash
}

function Format-AssetLabel([string]$value) {
  $text = ($value -replace '[-_]+', ' ').Trim()
  return (Get-Culture).TextInfo.ToTitleCase($text.ToLowerInvariant())
}

function Get-Palette([string]$garment) {
  switch ($garment) {
    'shirt' { return @{ Dark = '#173f46'; Accent = '#2f7f93'; Soft = '#dff4f3'; Cloth = '#ffffff'; Trim = '#e7f1ef' } }
    'suit' { return @{ Dark = '#202938'; Accent = '#536171'; Soft = '#eef1f4'; Cloth = '#f9fafb'; Trim = '#d8dee5' } }
    'pant' { return @{ Dark = '#263238'; Accent = '#61756b'; Soft = '#eef4ef'; Cloth = '#fbfbf6'; Trim = '#dce7df' } }
    'panjabi' { return @{ Dark = '#3d3152'; Accent = '#8a5d7e'; Soft = '#f5eefa'; Cloth = '#fffdf8'; Trim = '#eadff1' } }
    'waistcoat' { return @{ Dark = '#302a2a'; Accent = '#8a6b4f'; Soft = '#f5efe8'; Cloth = '#fffdfa'; Trim = '#eadfce' } }
    'generic' { return @{ Dark = '#2f3a45'; Accent = '#60758a'; Soft = '#eef3f7'; Cloth = '#ffffff'; Trim = '#dce5ec' } }
    default { return @{ Dark = '#263238'; Accent = '#607d8b'; Soft = '#eef3f6'; Cloth = '#ffffff'; Trim = '#e2e8f0' } }
  }
}

function Draw-Text([System.Drawing.Graphics]$graphics, [string]$text, [System.Drawing.RectangleF]$rect, [System.Drawing.Font]$font, [System.Drawing.Color]$color, [System.Drawing.StringAlignment]$alignment) {
  $brush = [System.Drawing.SolidBrush]::new($color)
  $format = [System.Drawing.StringFormat]::new()
  $format.Alignment = $alignment
  $format.LineAlignment = [System.Drawing.StringAlignment]::Center
  $format.Trimming = [System.Drawing.StringTrimming]::EllipsisWord
  $graphics.DrawString($text, $font, $brush, $rect, $format)
  $format.Dispose()
  $brush.Dispose()
}

function Draw-BaseGarment([System.Drawing.Graphics]$graphics, [string]$garment, [hashtable]$palette) {
  $cloth = [System.Drawing.SolidBrush]::new((New-Color $palette.Cloth))
  $trim = [System.Drawing.SolidBrush]::new((New-Color $palette.Trim))
  $pen = [System.Drawing.Pen]::new((New-Color $palette.Dark), 5)
  $thinPen = [System.Drawing.Pen]::new((New-Color $palette.Accent), 3)

  if ($garment -eq 'pant') {
    $points = [System.Drawing.PointF[]]@(
      [System.Drawing.PointF]::new(250, 106), [System.Drawing.PointF]::new(390, 106),
      [System.Drawing.PointF]::new(430, 340), [System.Drawing.PointF]::new(350, 340),
      [System.Drawing.PointF]::new(320, 184), [System.Drawing.PointF]::new(290, 340),
      [System.Drawing.PointF]::new(210, 340)
    )
    $graphics.FillPolygon($cloth, $points)
    $graphics.DrawPolygon($pen, $points)
    $graphics.DrawLine($thinPen, 248, 130, 392, 130)
    $graphics.DrawLine($thinPen, 320, 130, 320, 324)
  } elseif ($garment -eq 'suit') {
    $points = [System.Drawing.PointF[]]@(
      [System.Drawing.PointF]::new(234, 104), [System.Drawing.PointF]::new(406, 104),
      [System.Drawing.PointF]::new(472, 172), [System.Drawing.PointF]::new(434, 338),
      [System.Drawing.PointF]::new(206, 338), [System.Drawing.PointF]::new(168, 172)
    )
    $graphics.FillPolygon($cloth, $points)
    $graphics.DrawPolygon($pen, $points)
    $graphics.FillPolygon($trim, [System.Drawing.PointF[]]@([System.Drawing.PointF]::new(278,108),[System.Drawing.PointF]::new(320,180),[System.Drawing.PointF]::new(362,108)))
    $graphics.DrawLine($thinPen, 320, 184, 320, 330)
  } elseif ($garment -eq 'waistcoat') {
    $points = [System.Drawing.PointF[]]@(
      [System.Drawing.PointF]::new(258, 104), [System.Drawing.PointF]::new(382, 104),
      [System.Drawing.PointF]::new(430, 176), [System.Drawing.PointF]::new(390, 348),
      [System.Drawing.PointF]::new(250, 348), [System.Drawing.PointF]::new(210, 176)
    )
    $graphics.FillPolygon($cloth, $points)
    $graphics.DrawPolygon($pen, $points)
    $graphics.DrawLine($thinPen, 278, 106, 320, 184)
    $graphics.DrawLine($thinPen, 362, 106, 320, 184)
    $graphics.DrawLine($thinPen, 320, 184, 320, 338)
  } elseif ($garment -eq 'generic') {
    $graphics.FillRectangle($cloth, 214, 112, 212, 226)
    $graphics.DrawRectangle($pen, 214, 112, 212, 226)
    $graphics.DrawLine($thinPen, 232, 148, 408, 148)
    $graphics.DrawLine($thinPen, 232, 302, 408, 302)
  } elseif ($garment -eq 'panjabi') {
    $points = [System.Drawing.PointF[]]@(
      [System.Drawing.PointF]::new(246, 104), [System.Drawing.PointF]::new(394, 104),
      [System.Drawing.PointF]::new(470, 168), [System.Drawing.PointF]::new(430, 206),
      [System.Drawing.PointF]::new(398, 182), [System.Drawing.PointF]::new(398, 352),
      [System.Drawing.PointF]::new(242, 352), [System.Drawing.PointF]::new(242, 182),
      [System.Drawing.PointF]::new(210, 206), [System.Drawing.PointF]::new(170, 168)
    )
    $graphics.FillPolygon($cloth, $points)
    $graphics.DrawPolygon($pen, $points)
    $graphics.DrawLine($thinPen, 320, 134, 320, 270)
  } else {
    $points = [System.Drawing.PointF[]]@(
      [System.Drawing.PointF]::new(242, 106), [System.Drawing.PointF]::new(398, 106),
      [System.Drawing.PointF]::new(476, 172), [System.Drawing.PointF]::new(432, 214),
      [System.Drawing.PointF]::new(394, 180), [System.Drawing.PointF]::new(394, 340),
      [System.Drawing.PointF]::new(246, 340), [System.Drawing.PointF]::new(246, 180),
      [System.Drawing.PointF]::new(208, 214), [System.Drawing.PointF]::new(164, 172)
    )
    $graphics.FillPolygon($cloth, $points)
    $graphics.DrawPolygon($pen, $points)
    $graphics.DrawLine($thinPen, 320, 142, 320, 330)
  }

  $cloth.Dispose(); $trim.Dispose(); $pen.Dispose(); $thinPen.Dispose()
}

function Draw-Feature([System.Drawing.Graphics]$graphics, [string]$garment, [string]$category, [string]$option, [hashtable]$palette) {
  $hash = Get-HashValue "$garment/$category/$option"
  $variant = $hash % 6
  $darkPen = [System.Drawing.Pen]::new((New-Color $palette.Dark), 6)
  $accentPen = [System.Drawing.Pen]::new((New-Color $palette.Accent), 5)
  $thinPen = [System.Drawing.Pen]::new((New-Color $palette.Accent), 3)
  $softBrush = [System.Drawing.SolidBrush]::new((New-Color $palette.Soft))
  $accentBrush = [System.Drawing.SolidBrush]::new((New-Color $palette.Accent))

  if ($category -match 'neckline') {
    if ($option -match '^u-neck') {
      $graphics.DrawLine($accentPen, 272, 124, 272, 164)
      $graphics.DrawArc($accentPen, 272, 120, 96, 110, 0, 180)
      $graphics.DrawLine($accentPen, 368, 124, 368, 164)
    } elseif ($option -match 'mandarin') {
      $graphics.DrawEllipse($accentPen, 278, 122, 84, 42)
      $graphics.DrawLine($thinPen, 286, 166, 320, 214)
      $graphics.DrawLine($thinPen, 354, 166, 320, 214)
    } elseif ($option -match 'shawl') {
      $graphics.DrawArc($accentPen, 258, 114, 124, 132, 8, 164)
      $graphics.DrawArc($thinPen, 270, 126, 100, 108, 8, 164)
    } else {
      $graphics.DrawLine($accentPen, 278, 120, 320, 214)
      $graphics.DrawLine($accentPen, 362, 120, 320, 214)
      if ($option -match 'notch') { $graphics.DrawLine($thinPen, 278, 158, 302, 174); $graphics.DrawLine($thinPen, 362, 158, 338, 174) }
    }
  } elseif ($category -match 'collar|lapel') {
    $spread = 34 + ($variant * 8)
    $graphics.DrawLine($accentPen, 320, 132, 320 - $spread, 188)
    $graphics.DrawLine($accentPen, 320, 132, 320 + $spread, 188)
    $graphics.DrawLine($thinPen, 320 - $spread, 188, 320, 214)
    $graphics.DrawLine($thinPen, 320 + $spread, 188, 320, 214)
    if ($option -match 'button|tab|mandarin|band|stand|chinese') { $graphics.DrawEllipse($accentPen, 286, 130, 68, 36) }
    if ($option -match 'shawl|club|curved') { $graphics.DrawArc($accentPen, 258, 118, 124, 98, 12, 156) }
  } elseif ($category -match 'cuff|sleeve-button') {
    $graphics.FillRectangle($softBrush, 206, 274, 228, 44)
    $graphics.DrawRectangle($accentPen, 206, 274, 228, 44)
    for ($index = 0; $index -le (2 + ($variant % 3)); $index++) { $graphics.FillEllipse($accentBrush, 250 + ($index * 36), 289, 12, 12) }
    if ($option -match 'angle') { $graphics.DrawLine($darkPen, 206, 318, 434, 274) }
    if ($option -match 'round|french') { $graphics.DrawArc($darkPen, 204, 260, 232, 68, 0, 180) }
  } elseif ($category -match 'sleeve') {
    $length = if ($option -match 'sleeveless') { 28 } elseif ($option -match 'short') { 58 } elseif ($option -match 'half') { 94 } else { 150 }
    $graphics.DrawLine($accentPen, 198, 178, 162, 178 + $length)
    $graphics.DrawLine($accentPen, 442, 178, 478, 178 + $length)
    $graphics.DrawLine($thinPen, 154, 178 + $length, 184, 178 + $length)
    $graphics.DrawLine($thinPen, 456, 178 + $length, 486, 178 + $length)
  } elseif ($category -match 'pocket') {
    $x = if ($category -match 'back') { 276 } elseif ($category -match 'front') { 238 } else { 346 }
    $y = if ($category -match 'chest') { 168 } else { 222 }
    if ($option -match '^no') {
      $graphics.DrawLine($darkPen, $x, $y, $x + 78, $y + 58)
      $graphics.DrawLine($darkPen, $x + 78, $y, $x, $y + 58)
    } else {
      $graphics.FillRectangle($softBrush, $x, $y, 82, 64)
      $graphics.DrawRectangle($accentPen, $x, $y, 82, 64)
      if ($option -match 'flap|ticket|button') { $graphics.DrawLine($darkPen, $x, $y, $x + 41, $y + 24); $graphics.DrawLine($darkPen, $x + 82, $y, $x + 41, $y + 24) }
      if ($option -match 'slant|slash|angled') { $graphics.DrawLine($darkPen, $x + 8, $y + 8, $x + 74, $y - 8) }
      if ($option -match 'welt|jetted') { $graphics.DrawLine($darkPen, $x + 4, $y + 24, $x + 78, $y + 24) }
    }
  } elseif ($category -match 'placket|buttoning|fly|opening') {
    $graphics.DrawLine($accentPen, 320, 138, 320, 322)
    for ($index = 0; $index -le (2 + ($variant % 4)); $index++) { $graphics.FillEllipse($accentBrush, 312, 168 + ($index * 34), 16, 16) }
    if ($option -match 'hidden|concealed') { $graphics.DrawRectangle($darkPen, 304, 142, 32, 170) }
    if ($option -match 'double') { $graphics.DrawLine($thinPen, 286, 154, 286, 314); $graphics.DrawLine($thinPen, 354, 154, 354, 314) }
  } elseif ($category -match 'pleat|yoke|front|back|panel') {
    $graphics.DrawLine($accentPen, 236, 166, 404, 166)
    for ($index = 0; $index -le (1 + ($variant % 3)); $index++) { $graphics.DrawLine($thinPen, 282 + ($index * 28), 166, 282 + ($index * 28), 326) }
    if ($option -match 'western|yoke|angrakha|asymmetric') { $graphics.DrawLine($darkPen, 238, 176, 320, 226); $graphics.DrawLine($darkPen, 402, 176, 320, 226) }
  } elseif ($category -match 'hem|bottom|slit|vent|length') {
    $y = if ($option -match 'short') { 286 } elseif ($option -match 'long') { 350 } else { 322 }
    if ($option -match 'curve|round') { $graphics.DrawArc($accentPen, 236, 292, 168, 68, 8, 164) } else { $graphics.DrawLine($accentPen, 236, $y, 404, $y) }
    if ($option -match 'turn|cuff|french') { $graphics.DrawLine($darkPen, 236, $y - 24, 404, $y - 24) }
    if ($option -match 'slit|vent|double') { $graphics.DrawLine($darkPen, 278, 288, 278, 352); $graphics.DrawLine($darkPen, 362, 288, 362, 352) }
  } elseif ($category -match 'fit') {
    $inset = if ($option -match 'slim') { 44 } elseif ($option -match 'tailored') { 32 } elseif ($option -match 'relaxed') { 10 } else { 22 }
    $fitPoints = [System.Drawing.PointF[]]@(
      [System.Drawing.PointF]::new(244, 146), [System.Drawing.PointF]::new(396, 146),
      [System.Drawing.PointF]::new(410 - $inset, 326), [System.Drawing.PointF]::new(230 + $inset, 326)
    )
    $graphics.DrawPolygon($accentPen, $fitPoints)
    $graphics.DrawLine($thinPen, 270, 172, 370, 300)
  } elseif ($category -match 'waist|belt|rise|adjuster') {
    $y = if ($option -match 'high') { 118 } elseif ($option -match 'low') { 154 } else { 136 }
    $graphics.FillRectangle($softBrush, 232, $y, 176, 34)
    $graphics.DrawRectangle($accentPen, 232, $y, 176, 34)
    for ($index = 0; $index -lt 5; $index++) { $graphics.DrawLine($thinPen, 252 + ($index * 32), $y, 252 + ($index * 32), $y + 34) }
    if ($option -match 'adjuster|tab') { $graphics.DrawRectangle($darkPen, 214, $y + 8, 38, 16); $graphics.DrawRectangle($darkPen, 388, $y + 8, 38, 16) }
  } elseif ($category -match 'button') {
    for ($index = 0; $index -lt 5; $index++) {
      $x = 238 + (($index % 3) * 72)
      $y = 164 + ([math]::Floor($index / 3) * 72)
      $graphics.FillEllipse($softBrush, $x, $y, 48, 48)
      $graphics.DrawEllipse($accentPen, $x, $y, 48, 48)
      $graphics.DrawLine($thinPen, $x + 16, $y + 24, $x + 32, $y + 24)
      $graphics.DrawLine($thinPen, $x + 24, $y + 16, $x + 24, $y + 32)
    }
  } elseif ($category -match 'additional|detail') {
    if ($option -match 'piping|contrast') {
      $graphics.DrawRectangle($accentPen, 246, 142, 148, 174)
      $graphics.DrawRectangle($thinPen, 258, 154, 124, 150)
    } elseif ($option -match 'embroidery') {
      for ($index = 0; $index -lt 5; $index++) { $graphics.DrawBezier($thinPen, 252 + ($index * 28), 178, 270 + ($index * 20), 146, 278 + ($index * 24), 238, 294 + ($index * 20), 198) }
    } elseif ($option -match 'button') {
      for ($index = 0; $index -lt 5; $index++) { $graphics.FillEllipse($accentBrush, 304, 154 + ($index * 34), 18, 18) }
    } elseif ($option -match 'adjuster') {
      $graphics.DrawLine($accentPen, 238, 226, 402, 226)
      $graphics.DrawRectangle($darkPen, 300, 210, 40, 32)
    } else {
      $graphics.DrawLine($darkPen, 266, 178, 374, 286)
      $graphics.DrawLine($darkPen, 374, 178, 266, 286)
    }
  } elseif ($category -match 'embroidery|monogram|contrast|lining|fabric|crease') {
    for ($index = 0; $index -lt 5; $index++) {
      $x = 248 + ($index * 32)
      $graphics.DrawBezier($thinPen, $x, 184, $x + 18, 154 + (($hash + $index) % 24), $x + 28, 224, $x + 46, 194)
    }
    if ($option -match '^no|none') { $graphics.DrawLine($darkPen, 266, 178, 374, 286); $graphics.DrawLine($darkPen, 374, 178, 266, 286) }
  } else {
    $graphics.DrawEllipse($accentPen, 250, 150, 140, 120)
    $graphics.DrawLine($thinPen, 270, 228, 370, 168)
  }

  $darkPen.Dispose(); $accentPen.Dispose(); $thinPen.Dispose(); $softBrush.Dispose(); $accentBrush.Dispose()
}

function Save-Jpeg([System.Drawing.Bitmap]$bitmap, [string]$targetPath) {
  $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1
  if ($null -eq $codec) {
    $bitmap.Save($targetPath, [System.Drawing.Imaging.ImageFormat]::Jpeg)
    return
  }

  $encoderParameters = [System.Drawing.Imaging.EncoderParameters]::new(1)
  $encoderParameters.Param[0] = [System.Drawing.Imaging.EncoderParameter]::new([System.Drawing.Imaging.Encoder]::Quality, [int64]88)
  $bitmap.Save($targetPath, $codec, $encoderParameters)
  $encoderParameters.Dispose()
}

function New-DesignAsset([string]$targetPath, [string]$garment, [string]$category, [string]$option) {
  $palette = Get-Palette $garment
  $bitmap = [System.Drawing.Bitmap]::new($AssetWidth, $AssetHeight)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::ClearTypeGridFit

  $background = [System.Drawing.SolidBrush]::new((New-Color '#fffdf8'))
  $header = [System.Drawing.SolidBrush]::new((New-Color $palette.Dark))
  $panel = [System.Drawing.SolidBrush]::new((New-Color $palette.Soft))
  $border = [System.Drawing.Pen]::new((New-Color $palette.Dark), 3)
  $graphics.FillRectangle($background, 0, 0, $AssetWidth, $AssetHeight)
  $graphics.FillRectangle($header, 0, 0, $AssetWidth, 64)
  $graphics.FillRectangle($panel, $Canvas)
  $graphics.DrawRectangle($border, [int]$Canvas.X, [int]$Canvas.Y, [int]$Canvas.Width, [int]$Canvas.Height)

  $titleFont = [System.Drawing.Font]::new('Segoe UI', 19, [System.Drawing.FontStyle]::Bold)
  $metaFont = [System.Drawing.Font]::new('Segoe UI', 10, [System.Drawing.FontStyle]::Bold)
  $labelFont = [System.Drawing.Font]::new('Segoe UI', 15, [System.Drawing.FontStyle]::Bold)
  Draw-Text $graphics (Format-AssetLabel $option) ([System.Drawing.RectangleF]::new(22, 6, 596, 34)) $titleFont (New-Color '#ffffff') ([System.Drawing.StringAlignment]::Center)
  Draw-Text $graphics ((Format-AssetLabel $garment) + ' / ' + (Format-AssetLabel $category)) ([System.Drawing.RectangleF]::new(22, 38, 596, 20)) $metaFont (New-Color '#dbeafe') ([System.Drawing.StringAlignment]::Center)

  Draw-BaseGarment $graphics $garment $palette
  Draw-Feature $graphics $garment $category $option $palette
  Draw-Text $graphics (Format-AssetLabel $option) ([System.Drawing.RectangleF]::new(68, 366, 504, 32)) $labelFont (New-Color $palette.Dark) ([System.Drawing.StringAlignment]::Center)

  $directory = Split-Path -Parent $targetPath
  New-Item -ItemType Directory -Force -Path $directory | Out-Null
  if ([IO.Path]::GetExtension($targetPath) -eq '.png') {
    $bitmap.Save($targetPath, [System.Drawing.Imaging.ImageFormat]::Png)
  } else {
    Save-Jpeg $bitmap $targetPath
  }

  $titleFont.Dispose(); $metaFont.Dispose(); $labelFont.Dispose()
  $background.Dispose(); $header.Dispose(); $panel.Dispose(); $border.Dispose()
  $graphics.Dispose(); $bitmap.Dispose()
}

function Get-KeyFromLabel([string]$value) {
  return (($value.Trim().ToLowerInvariant() -replace '&', 'and') -replace '[^a-z0-9]+', '_' -replace '^_+|_+$', '')
}

function Get-AssetSlug([string]$value) {
  return (($value.Trim().ToLowerInvariant() -replace '&', 'and') -replace '[^a-z0-9]+', '-' -replace '^-+|-+$', '')
}

$manifest = Get-Content -Raw -LiteralPath $ManifestPath | ConvertFrom-Json
$assetFolderOverrides = @{}
foreach ($property in $manifest.categoryFolders.PSObject.Properties) { $assetFolderOverrides[$property.Name] = [string]$property.Value }
$fileNameStyles = @{}
foreach ($property in $manifest.fileNameStyles.PSObject.Properties) { $fileNameStyles[$property.Name] = [string]$property.Value }
$catalogFamilies = @($manifest.catalogFamilies)
$families = if ($GarmentFamily.Count -gt 0) { @($GarmentFamily) } else { $catalogFamilies }
$unknownFamilies = @($families | Where-Object { $_ -notin $catalogFamilies })
if ($unknownFamilies.Count -gt 0) { throw "Unknown garment families: $($unknownFamilies -join ', ')" }
$familyPattern = [string]::Join('|', @($families | ForEach-Object { [regex]::Escape([string]$_) }))
$catalogText = Get-Content -Raw -LiteralPath $CatalogPath
$assetPaths = New-Object System.Collections.Generic.List[string]
$seedMatches = [regex]::Matches($catalogText, "const (?<garment>$familyPattern)Seeds: CategorySeed\[\] = \[(?<body>.*?)\];", [System.Text.RegularExpressions.RegexOptions]::Singleline)

foreach ($seedMatch in $seedMatches) {
  $garment = $seedMatch.Groups['garment'].Value
  $categoryMatches = [regex]::Matches($seedMatch.Groups['body'].Value, "name: '(?<name>[^']+)'.*?options: \[(?<options>.*?)\]", [System.Text.RegularExpressions.RegexOptions]::Singleline)

  foreach ($categoryMatch in $categoryMatches) {
    $categoryKey = Get-KeyFromLabel $categoryMatch.Groups['name'].Value
    $folderKey = "$garment`:$categoryKey"
    $assetFolder = if ($assetFolderOverrides.ContainsKey($folderKey)) { $assetFolderOverrides[$folderKey] } else { $categoryKey -replace '_', '-' }
    $optionMatches = [regex]::Matches($categoryMatch.Groups['options'].Value, "'(?<option>[^']+)'")

    foreach ($optionMatch in $optionMatches) {
      $optionKey = Get-KeyFromLabel $optionMatch.Groups['option'].Value
      $categoryOverride = $manifest.pathOverrides.PSObject.Properties[$folderKey]
      $optionOverride = if ($null -ne $categoryOverride) { $categoryOverride.Value.PSObject.Properties[$optionKey] } else { $null }
      if ($null -ne $optionOverride -and -not [string]::IsNullOrWhiteSpace([string]$optionOverride.Value)) {
        $assetPaths.Add(([string]$optionOverride.Value).TrimStart('/'))
        continue
      }

      $fileStem = if ($fileNameStyles[$garment] -eq 'kebab') { Get-AssetSlug $optionKey } else { $optionKey }
      $assetPaths.Add("design-assets/$garment/$assetFolder/$fileStem.jpg")
    }
  }
}

$uniqueAssetPaths = @($assetPaths | Sort-Object -Unique)
$generatedCount = 0
foreach ($assetPath in $uniqueAssetPaths) {
  $parts = $assetPath -split '/'
  if ($parts.Length -ne 4) { continue }
  $garment = $parts[1]
  $category = $parts[2]
  $option = [System.IO.Path]::GetFileNameWithoutExtension($parts[3])
  $targetPath = Join-Path $PublicRoot ($assetPath -replace '/', [System.IO.Path]::DirectorySeparatorChar)
  if ((Test-Path -LiteralPath $targetPath) -and -not $Overwrite) { continue }
  New-DesignAsset $targetPath $garment $category $option
  $generatedCount++
}

Write-Host "Generated $generatedCount missing design assets. Catalog assets checked: $($uniqueAssetPaths.Count)."
