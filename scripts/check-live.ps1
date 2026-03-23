try {
  $r = Invoke-WebRequest -Uri 'https://ngocdat.thiepcuoi.art/' -Method Head -UseBasicParsing
  Write-Host 'home' $r.StatusCode
} catch {
  Write-Host 'home error' $_.Exception.Message
}
try {
  $r2 = Invoke-WebRequest -Uri 'https://ngocdat.thiepcuoi.art/uploads/background-music.mp3' -Method Head -UseBasicParsing
  Write-Host 'music' $r2.StatusCode
} catch {
  Write-Host 'music error' $_.Exception.Message
}
