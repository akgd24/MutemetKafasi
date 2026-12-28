# Windows yardımcısının sınaması: pwsh -NoProfile -File test/yardimci.ps1 <kurulum.cmd> <geçici klasör>
param([string]$Cmd, [string]$Gecici)
$ErrorActionPreference = 'Stop'; $hata = 0
function Bekle($ad, $gercek, $beklenen) { if ("$gercek" -ceq "$beklenen") { "tamam  $ad" } else { $script:hata++; "HATA   $ad`n  gelen:    $gercek`n  beklenen: $beklenen" } }
$b = Join-Path $PSScriptRoot '../windows/bekci.ps1'; $kok = Join-Path $Gecici 'kok'; $ind = Join-Path $Gecici 'ind'
[void](New-Item -ItemType Directory -Force $kok, $ind)
function Plan($no, $liste, $ad = 'muhurdar-plan.json') { [IO.File]::WriteAllText((Join-Path $ind $ad), (ConvertTo-Json -Depth 5 @{ tur = 'muhurdar-plan'; surumNo = ("{0:0000}" -f [int]$no); liste = @($liste) })) }
function Is($z, $b, $k = $b) { @{ z = $z; b = $b; a = 'alt'; k = $k } }
function Calis($s) { (& $b -Kok $kok -Indirilenler $ind -Simdi $s -Sinama) -join ' ; ' }
Plan 1000 @((Is '2027-01-04 09:00' 'Şule'), (Is '2027-01-04 14:30' 'İkinci'))
Bekle 'ilk çalışma geçmişi göstermez' (Calis '2027-01-04 08:58') ''
Bekle 'plan dosyası alınıp silinir' (@(Get-ChildItem $ind).Count) 0
Bekle 'vakti gelince' (Calis '2027-01-04 09:03') 'Şule|alt'
Bekle 'yinelenmez' (Calis '2027-01-04 09:08') ''
Bekle 'kapalıyken biriken' (Calis '2027-01-06 08:00') 'İkinci|alt'
Plan 0900 @(Is '2027-01-06 09:00' 'Eski'); [void](Calis '2027-01-06 08:05')
Plan 2000 @((Is '2027-01-06 09:00' 'Yeni' 'x'), (Is '2027-01-06 09:00' 'Yeni' 'y')) 'muhurdar-plan (1).json'
[IO.File]::WriteAllText((Join-Path $ind 'muhurdar-plan (2).json'), '{"tur":"muh'); [IO.File]::WriteAllText((Join-Path $ind 'baska.json'), '{}')
Bekle 'en yeni plan geçerli, adaş işler ayrı' (Calis '2027-01-06 09:01') 'Yeni|alt ; Yeni|alt'
Bekle 'yarım ve ilgisiz dosyaya dokunulmaz' ((Get-ChildItem $ind | Sort-Object Name).Name -join ',') 'baska.json,muhurdar-plan (2).json'
$oz = 8..10 | ForEach-Object { @{ z = "2027-01-$('{0:00}' -f $_) 09:00"; b = 'Evrak özetiniz'; a = "$_"; ozet = $true } }
Plan 3000 (@(1..5 | ForEach-Object { Is '2027-01-08 09:00' "İş $_" }) + $oz)
Bekle 'toplu bildirim ve tek özet' (Calis '2027-01-11 08:00') '5 hatırlatmanız var|İş 1, İş 2, İş 3… ; Evrak özetiniz|10'

# Kurulum dosyası: Windows komutları taklit edilir, betiğin kendisi olduğu gibi çalışır.
$t = [IO.File]::ReadAllText($Cmd); $ps = $t.Substring($t.IndexOf('#PS' + '1')); $h = $null; [void][Management.Automation.Language.Parser]::ParseInput($ps, [ref]$null, [ref]$h); Bekle 'kurulum betiği ayrıştırılır' $h.Count 0
$env:LOCALAPPDATA = $Gecici; $env:SystemRoot = 'C:\Windows'; $env:USERPROFILE = $Gecici; $script:kayit = @(); $gercek = Get-Command New-Item -CommandType Cmdlet
function New-Item { param($Path, $ItemType, [switch]$Force) if ("$Path" -like 'HKCU*') { $script:kayit += 'kimlik' } else { & $gercek -Path $Path -ItemType $ItemType -Force } }
function New-ItemProperty { param($Path, $Name, $Value, [switch]$Force) $script:kayit += "$Name=$Value" }
function Get-ScheduledTask { param($TaskName, $ErrorAction) }
function New-ScheduledTaskAction { param($Execute, $Argument) $script:kayit += $Argument; 1 }
function New-ScheduledTaskTrigger { param([switch]$Once, $At, $RepetitionInterval, $RepetitionDuration) 1 }
function New-ScheduledTaskSettingsSet { param([switch]$AllowStartIfOnBatteries, [switch]$DontStopIfGoingOnBatteries, [switch]$StartWhenAvailable, $MultipleInstances, $ExecutionTimeLimit) 1 }
function Register-ScheduledTask { param($TaskName, $Action, $Trigger, $Settings, $Description, [switch]$Force) $script:kayit += "görev:$TaskName" }
Invoke-Expression $ps 6>&1 | ForEach-Object { "       > $_" } # Linux'ta bildirim gösterilemediği için "Kurulamadı" beklenir
Bekle 'kimlik ve görev kaydedilir' ($script:kayit[0, 1, 3] -join ',') 'kimlik,DisplayName=Mühürdar,görev:Muhurdar bildirimleri'
Bekle 'yardımcı aynen yazılır' ([IO.File]::ReadAllText((Join-Path $Gecici 'Muhurdar/bekci.ps1')).Replace("`r", '').Trim()) ([IO.File]::ReadAllText($b).Trim())
"$hata hata"; exit $hata
