$client = New-Object System.Net.WebClient
try {
    $result1 = $client.DownloadString('http://localhost:5000/api/health')
    Write-Host "=== 1. GET http://localhost:5000/api/health ==="
    Write-Host $result1
    Write-Host ""
    
    $result2 = $client.DownloadString('http://localhost:5000/api/dashboard/summary?role=seeker')
    Write-Host "=== 2. GET http://localhost:5000/api/dashboard/summary?role=seeker ==="
    Write-Host $result2
    Write-Host ""
    
    $result3 = $client.DownloadString('http://localhost:5000/api/dashboard/summary?role=owner&userId=6b1c8858a1e77a751895ed39')
    Write-Host "=== 3. GET http://localhost:5000/api/dashboard/summary?role=owner&userId=6b1c8858a1e77a751895ed39 ==="
    Write-Host $result3
    Write-Host ""
    
    $result4 = $client.DownloadString('http://localhost:5000/api/dashboard/summary?role=admin')
    Write-Host "=== 4. GET http://localhost:5000/api/dashboard/summary?role=admin ==="
    Write-Host $result4
    Write-Host ""
}
catch {
    Write-Host "Error: $_"
}