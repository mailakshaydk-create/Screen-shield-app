; electron-builder henter selv filen. Fjerner Start ved login, når appen afinstalleres, men ikke ved en opdatering.
!macro customUnInstall
  ${ifNot} ${isUpdated}
    DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "com.screenshield.app"
    DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved\Run" "com.screenshield.app"
  ${endIf}
!macroend
