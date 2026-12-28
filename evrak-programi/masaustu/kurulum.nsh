; Kaldırılınca Windows başlangıç kaydı da silinir; güncellemede kalır. Evrak verileri silinmez.
!macro customUnInstall
  ${ifNot} ${isUpdated}
    DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "Muhurdar"
  ${endIf}
!macroend
