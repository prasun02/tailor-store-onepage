param(
  [string]$CatalogPath = (Join-Path $PSScriptRoot '..\src\features\design-selection\designCatalog.ts'),
  [string]$PublicRoot = (Join-Path $PSScriptRoot '..\public')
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

  if ($category -match 'collar|lapel') {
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
  } elseif ($category -match 'placket|buttoning|fly') {
    $graphics.DrawLine($accentPen, 320, 138, 320, 322)
    for ($index = 0; $index -le (2 + ($variant % 4)); $index++) { $graphics.FillEllipse($accentBrush, 312, 168 + ($index * 34), 16, 16) }
    if ($option -match 'hidden|concealed') { $graphics.DrawRectangle($darkPen, 304, 142, 32, 170) }
    if ($option -match 'double') { $graphics.DrawLine($thinPen, 286, 154, 286, 314); $graphics.DrawLine($thinPen, 354, 154, 354, 314) }
  } elseif ($category -match 'pleat|yoke|front|back|panel') {
    $graphics.DrawLine($accentPen, 236, 166, 404, 166)
    for ($index = 0; $index -le (1 + ($variant % 3)); $index++) { $graphics.DrawLine($thinPen, 282 + ($index * 28), 166, 282 + ($index * 28), 326) }
    if ($option -match 'western|yoke|angrakha|asymmetric') { $graphics.DrawLine($darkPen, 238, 176, 320, 226); $graphics.DrawLine($darkPen, 402, 176, 320, 226) }
  } elseif ($category -match 'hem|bottom|slit|vent') {
    $y = 332
    if ($option -match 'curve|round') { $graphics.DrawArc($accentPen, 236, 292, 168, 68, 8, 164) } else { $graphics.DrawLine($accentPen, 236, $y, 404, $y) }
    if ($option -match 'turn|cuff|french') { $graphics.DrawLine($darkPen, 236, $y - 24, 404, $y - 24) }
    if ($option -match 'slit|vent|double') { $graphics.DrawLine($darkPen, 278, 288, 278, 352); $graphics.DrawLine($darkPen, 362, 288, 362, 352) }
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
  Save-Jpeg $bitmap $targetPath

  $titleFont.Dispose(); $metaFont.Dispose(); $labelFont.Dispose()
  $background.Dispose(); $header.Dispose(); $panel.Dispose(); $border.Dispose()
  $graphics.Dispose(); $bitmap.Dispose()
}

function Get-KeyFromLabel([string]$value) {
  return (($value.Trim().ToLowerInvariant() -replace '&', 'and') -replace '[^a-z0-9]+', '_' -replace '^_+|_+$', '')
}

$assetFolderOverrides = @{
  'shirt:collar_type' = 'collar'; 'shirt:cuff_type' = 'cuff'; 'shirt:sleeve_type' = 'sleeve'; 'shirt:pocket_type' = 'pocket'; 'shirt:placket_style' = 'placket'; 'shirt:back_pleat' = 'back-pleat'; 'shirt:yoke_style' = 'yoke'; 'shirt:bottom_hem_style' = 'hem'; 'shirt:fit_type' = 'fit'; 'shirt:front_style' = 'front-style'; 'shirt:button_style' = 'button'; 'shirt:monogram_embroidery' = 'monogram'; 'shirt:contrast_options' = 'contrast'; 'shirt:additional_details' = 'additional-details';
  'suit:lapel_design' = 'lapel'; 'suit:satin_lapel' = 'satin-lapel'; 'suit:jacket_pocket' = 'jacket-pocket'; 'suit:chest_pocket' = 'chest-pocket'; 'suit:shoulder_type' = 'shoulder'; 'suit:buttoning_style' = 'buttoning'; 'suit:vent_style' = 'vent'; 'suit:sleeve_button' = 'sleeve-button'; 'suit:lining_style' = 'lining'; 'suit:trouser_front' = 'trouser-front'; 'suit:trouser_waist' = 'trouser-waist'; 'suit:trouser_bottom' = 'trouser-bottom'; 'suit:fit_type' = 'fit';
  'pant:front_style' = 'front'; 'pant:waistband_style' = 'waistband'; 'pant:belt_adjuster' = 'belt-adjuster'; 'pant:front_pocket' = 'front-pocket'; 'pant:back_pocket' = 'back-pocket'; 'pant:fly_type' = 'fly'; 'pant:bottom_opening_cuff' = 'bottom'; 'pant:crease_style' = 'crease'; 'pant:rise' = 'rise'; 'pant:fit_type' = 'fit'; 'pant:lining' = 'lining';
  'panjabi:collar_type' = 'collar'; 'panjabi:placket_style' = 'placket'; 'panjabi:button_style' = 'button'; 'panjabi:sleeve_cuff_style' = 'sleeve'; 'panjabi:side_pocket' = 'side-pocket'; 'panjabi:chest_pocket' = 'chest-pocket'; 'panjabi:side_slit' = 'slit'; 'panjabi:hem_bottom' = 'hem'; 'panjabi:embroidery_detailing' = 'embroidery'; 'panjabi:front_style' = 'front-style'; 'panjabi:back_style' = 'back-style'; 'panjabi:fit_type' = 'fit'; 'panjabi:fabric_weight' = 'fabric-weight'; 'panjabi:lining_interfacing' = 'lining-interfacing';
}

$catalogText = Get-Content -Raw -LiteralPath $CatalogPath
$assetPaths = New-Object System.Collections.Generic.List[string]
$seedMatches = [regex]::Matches($catalogText, "const (?<garment>suit|shirt|pant|panjabi)Seeds: CategorySeed\[\] = \[(?<body>.*?)\];", [System.Text.RegularExpressions.RegexOptions]::Singleline)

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
      $assetPaths.Add("design-assets/$garment/$assetFolder/$optionKey.jpg")
    }
  }
}

$uniqueAssetPaths = @($assetPaths | Sort-Object -Unique)
foreach ($assetPath in $uniqueAssetPaths) {
  $parts = $assetPath -split '/'
  if ($parts.Length -ne 4) { continue }
  $garment = $parts[1]
  $category = $parts[2]
  $option = [System.IO.Path]::GetFileNameWithoutExtension($parts[3])
  $targetPath = Join-Path $PublicRoot ($assetPath -replace '/', [System.IO.Path]::DirectorySeparatorChar)
  New-DesignAsset $targetPath $garment $category $option
}

Write-Host "Generated $($uniqueAssetPaths.Count) design assets."
