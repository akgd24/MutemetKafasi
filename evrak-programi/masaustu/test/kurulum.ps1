# Kurulum dosyasını gerçekten kurar, açar, denetler ve kaldırır (yalnızca sınama makinesinde).
param([string]$Cikti)
$ErrorActionPreference = 'Stop'; [void](New-Item -ItemType Directory -Force $Cikti)
function Olmali($ad, $sonuc) { if (-not $sonuc) { throw "HATA: $ad" }; "tamam  $ad" }
function Goruntu($ad) { Add-Type -AssemblyName System.Windows.Forms, System.Drawing; $e = [Windows.Forms.Screen]::PrimaryScreen.Bounds; $b = New-Object Drawing.Bitmap $e.Width, $e.Height; [Drawing.Graphics]::FromImage($b).CopyFromScreen(0, 0, 0, 0, $b.Size); $b.Save("$Cikti/$ad.png") }
$k = (Get-ChildItem dist/Muhurdar-Kurulum-*.exe).FullName; Start-Process $k '/S' -Wait
$y = (Get-ChildItem "$env:LOCALAPPDATA\Programs" -Recurse -Filter Muhurdar.exe | Select-Object -First 1).FullName; Olmali 'kuruldu' $y; $y
Olmali 'masaüstü simgesi' (Test-Path (Join-Path ([Environment]::GetFolderPath('Desktop')) 'Mühürdar.lnk'))
Get-Process Muhurdar -ErrorAction SilentlyContinue | Stop-Process -Force; Start-Sleep 1
Start-Process $y; Start-Sleep 10; Goruntu 'masaustu'
Olmali 'açıldı' (Get-Process Muhurdar | Where-Object MainWindowTitle -like '*Mühürdar*')
$r = Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run'; Olmali 'Windows ile başlama kaydı' ($r.Muhurdar -like '*--gizli*'); $r.Muhurdar
$a = Get-NetTCPConnection -OwningProcess (Get-Process Muhurdar).Id -ErrorAction SilentlyContinue; Olmali 'açık ağ bağlantısı yok' (-not $a)
[void](Get-Process Muhurdar | Where-Object MainWindowTitle -like '*Mühürdar*').CloseMainWindow(); Start-Sleep 3; Goruntu 'bildirim'
Olmali 'pencere kapanınca çalışmaya devam eder' (Get-Process Muhurdar -ErrorAction SilentlyContinue)
Get-Process Muhurdar | Stop-Process -Force; Start-Sleep 2
Start-Process (Get-ChildItem (Split-Path $y) -Filter 'Uninstall*.exe').FullName '/S' -Wait; for ($i = 0; $i -lt 20 -and (Test-Path $y); $i++) { Start-Sleep 1 }
Olmali 'kaldırıldı' (-not (Test-Path $y))
Olmali 'başlangıç kaydı silindi' (-not (Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run').Muhurdar)
Olmali 'evrak verisi durur' (Test-Path "$env:APPDATA\Muhurdar")
