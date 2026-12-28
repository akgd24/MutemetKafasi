$ErrorActionPreference = 'Stop'
$kok = Join-Path $env:LOCALAPPDATA 'Muhurdar'; $gorev = 'Muhurdar bildirimleri'; $kimlik = 'HKCU:\Software\Classes\AppUserModelId\Muhurdar.Evrak'
try {
  if (Get-ScheduledTask -TaskName $gorev -ErrorAction SilentlyContinue) {
    $s = Read-Host 'Yardımcı zaten kurulu. Yenilemek için Enter, kaldırmak için K yazıp Enter'
    if ($s -match '^[kK]$') {
      Unregister-ScheduledTask -TaskName $gorev -Confirm:$false
      foreach ($d in 'bekci.ps1', 'plan.dat', 'son.txt') { $y = Join-Path $kok $d; if (Test-Path -LiteralPath $y) { Remove-Item -LiteralPath $y } }
      if (Test-Path $kimlik) { Remove-Item $kimlik }
      Write-Host 'Kaldırıldı. Program kapalıyken artık bildirim gelmez.'; return
    }
  }
  [void](New-Item -ItemType Directory -Force -Path $kok); $betik = Join-Path $kok 'bekci.ps1'
  [IO.File]::WriteAllText($betik, $bekci, (New-Object Text.UTF8Encoding $true))
  [void](New-Item -Force -Path $kimlik); [void](New-ItemProperty -Path $kimlik -Name DisplayName -Value 'Mühürdar' -Force)
  # Yönetici izni gerekmez: görev yalnızca bu kullanıcı oturum açıkken, görünmeden çalışır.
  $e = New-ScheduledTaskAction -Execute "$env:SystemRoot\System32\conhost.exe" -Argument "--headless `"$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe`" -NoProfile -NonInteractive -ExecutionPolicy Bypass -File `"$betik`""
  $z = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 5) -RepetitionDuration (New-TimeSpan -Days 3650)
  $a = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 2)
  [void](Register-ScheduledTask -TaskName $gorev -Action $e -Trigger $z -Settings $a -Description 'Mühürdar evrak hatırlatmaları' -Force)
  & $betik -Kok $kok -Deneme
  & $betik -Kok $kok
  Write-Host ''; Write-Host 'Kuruldu. Sağ altta bir deneme bildirimi görmüş olmalısınız.'
  Write-Host 'Görmediyseniz: Ayarlar > Sistem > Bildirimler bölümünde bildirimleri açın, Rahatsız Etmeyin''i kapatın.'
} catch { Write-Host ''; Write-Host "Kurulamadı: $($_.Exception.Message)"; Write-Host 'Kurum bilgisayarında betikler engelliyse bilgi işlem biriminize danışın ya da programdaki "Takvime aktar"ı kullanın.' }
