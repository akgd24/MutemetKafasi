# Mühürdar bildirim yardımcısı. Beş dakikada bir çalışır, vadesi gelen bildirimi gösterir ve kapanır.
# İnternete bağlanmaz; yalnızca İndirilenler'deki muhurdar-plan*.json dosyasını ve kendi klasörünü kullanır.
param([string]$Kok = $PSScriptRoot, [string]$Indirilenler = '', [string]$Simdi = '', [switch]$Sinama, [switch]$Deneme)
$ErrorActionPreference = 'Stop'
$kod = [Text.Encoding]::UTF8
$planYolu = Join-Path $Kok 'plan.dat'; $sonYolu = Join-Path $Kok 'son.txt'

function Goster([string]$baslik, [string]$alt) {
  if ($Sinama) { Write-Output "$baslik|$alt"; return }
  [void][Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime]
  [void][Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom, ContentType = WindowsRuntime]
  $k = { param($s) [Security.SecurityElement]::Escape($s) }
  $x = New-Object Windows.Data.Xml.Dom.XmlDocument
  $x.LoadXml("<toast scenario=`"reminder`"><visual><binding template=`"ToastGeneric`"><text>$(& $k $baslik)</text><text>$(& $k $alt)</text></binding></visual><actions><action content=`"Kapat`" arguments=`"dismiss`" activationType=`"system`"/></actions></toast>")
  [Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier('Muhurdar.Evrak').Show((New-Object Windows.UI.Notifications.ToastNotification $x))
}
# Plan, yalnızca bu Windows kullanıcısının açabileceği biçimde (DPAPI) saklanır.
function Koru([byte[]]$b) { if ($Sinama) { return ,$b }; Add-Type -AssemblyName System.Security; return ,[Security.Cryptography.ProtectedData]::Protect($b, $null, 'CurrentUser') }
function Coz([byte[]]$b) { if ($Sinama) { return ,$b }; Add-Type -AssemblyName System.Security; return ,[Security.Cryptography.ProtectedData]::Unprotect($b, $null, 'CurrentUser') }

if ($Deneme) { Goster 'Mühürdar bildirimleri kuruldu' 'Süresi gelen evraklar, program kapalıyken de böyle haber verilecek.'; return }

if (-not $Indirilenler) {
  try { $Indirilenler = (New-Object -ComObject Shell.Application).Namespace('shell:Downloads').Self.Path } catch { $Indirilenler = Join-Path $env:USERPROFILE 'Downloads' }
}
# Yeni plan geldiyse en yenisini al, okunan plan dosyalarını İndirilenler'den kaldır.
$mevcut = ''; if (Test-Path -LiteralPath $planYolu) { try { $mevcut = $kod.GetString((Coz ([IO.File]::ReadAllBytes($planYolu)))) } catch { $mevcut = '' } }
$enYeni = ''; if ($mevcut) { $enYeni = [string]($mevcut | ConvertFrom-Json).surumNo }
foreach ($d in @(Get-ChildItem -LiteralPath $Indirilenler -Filter 'muhurdar-plan*.json' -File -ErrorAction SilentlyContinue)) {
  try {
    $m = [IO.File]::ReadAllText($d.FullName, $kod); $p = $m | ConvertFrom-Json
    if ($p.tur -ne 'muhurdar-plan') { continue }
    if ([string]::CompareOrdinal([string]$p.surumNo, $enYeni) -gt 0) { [IO.File]::WriteAllBytes($planYolu, (Koru ($kod.GetBytes($m)))); $mevcut = $m; $enYeni = [string]$p.surumNo }
    Remove-Item -LiteralPath $d.FullName
  } catch { continue } # yarım inen dosya bir sonraki turda okunur
}
if (-not $mevcut) { return }

# Zamanlar yerel saatle YYYY-AA-GG SS:DD yazılıdır; metin olarak sıralanabilir.
$bicim = 'yyyy-MM-dd HH:mm'; $kultur = [Globalization.CultureInfo]::InvariantCulture
$t = if ($Simdi) { [datetime]::ParseExact($Simdi, $bicim, $kultur) } else { Get-Date }
$an = $t.ToString($bicim, $kultur); $enEski = $t.AddDays(-14).ToString($bicim, $kultur)
$son = if (Test-Path -LiteralPath $sonYolu) { [IO.File]::ReadAllText($sonYolu).Trim() } else { $an }
if ([string]::CompareOrdinal($son, $enEski) -lt 0) { $son = $enEski }
$gelen = @(($mevcut | ConvertFrom-Json).liste | Where-Object { [string]::CompareOrdinal([string]$_.z, $son) -gt 0 -and [string]::CompareOrdinal([string]$_.z, $an) -le 0 })
# Bilgisayar kapalıyken biriken özetlerden yalnızca sonuncusu gösterilir.
$ozet = @($gelen | Where-Object { $_.ozet } | Select-Object -Last 1); $is = @($gelen | Where-Object { -not $_.ozet })
# Aynı iş birden çok kez biriktiyse son durumu yeter.
$tekil = @($is | Group-Object k | ForEach-Object { $_.Group[-1] })
if ($tekil.Count -gt 3) { Goster "$($tekil.Count) hatırlatmanız var" ((@($tekil | Select-Object -First 3 | ForEach-Object { $_.b }) -join ', ') + '…') }
else { foreach ($g in $tekil) { Goster $g.b $g.a } }
foreach ($g in $ozet) { Goster $g.b $g.a }
[IO.File]::WriteAllText($sonYolu, $an) # gösterim hata verirse yazılmaz, sonraki turda yinelenir
