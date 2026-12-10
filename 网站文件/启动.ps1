param(
    [switch]$NoBrowser,
    [switch]$Serve,
    [ValidateRange(1024,65535)][int]$Port = 18119,
    [string]$RootIdentity,
    [string]$PackageSha256,
    [ValidatePattern('^[0-9T]+$')][string]$RunStamp = '0'
)
$ErrorActionPreference = 'Stop'
$appId = 'openai-developers-zh-v8-2'
$version = 'V8.2'
$websiteRoot = [IO.Path]::GetFullPath($PSScriptRoot)
$packagePath = Join-Path $websiteRoot 'content.zip'
if (-not (Test-Path -LiteralPath $packagePath -PathType Leaf)) { throw '缺少网站文件\content.zip。请完整保留 V8.2 网站文件夹。' }

function Get-Sha256([string]$Path) {
    $sha = [Security.Cryptography.SHA256]::Create()
    $stream = [IO.File]::OpenRead($Path)
    try { return ([BitConverter]::ToString($sha.ComputeHash($stream))).Replace('-','').ToLowerInvariant() }
    finally { $stream.Dispose(); $sha.Dispose() }
}
function Get-RootIdentity([string]$ContentIdentity) {
    $sha = [Security.Cryptography.SHA256]::Create()
    try { return ([BitConverter]::ToString($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($appId + "|" + $version + "|" + $websiteRoot.ToLowerInvariant() + "|" + $ContentIdentity)))).Replace('-','').ToLowerInvariant() }
    finally { $sha.Dispose() }
}
$actualPackageSha = Get-Sha256 $packagePath
$staticIdentityParts = @($actualPackageSha)
foreach ($staticName in @('index.html','app.js','app.css','server.cs','启动.ps1','README.md')) {
    $staticIdentityParts += ($staticName + '=' + (Get-Sha256 (Join-Path $websiteRoot $staticName)))
}
$calculatedIdentity = Get-RootIdentity ($staticIdentityParts -join '|')
if ($PackageSha256 -and $PackageSha256.ToLowerInvariant() -ne $actualPackageSha) { throw '内容包 SHA-256 不匹配，拒绝启动。' }
$runtimeRoot = Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'OpenAI-Developers-ZH-V8.2'
$instanceRoot = Join-Path $runtimeRoot $calculatedIdentity.Substring(0,16)
[IO.Directory]::CreateDirectory($instanceRoot) | Out-Null
$packageBytes = (Get-Item -LiteralPath $packagePath).Length

if ($Serve) {
    if ($RootIdentity -ne $calculatedIdentity -or $PackageSha256.ToLowerInvariant() -ne $actualPackageSha) { throw 'V8.2 站点身份或内容包身份不匹配。' }
    $stdoutPath = Join-Path $instanceRoot ($RunStamp + '-server.log')
    $stderrPath = Join-Path $instanceRoot ($RunStamp + '-server-error.log')
    $outputWriter = [IO.StreamWriter]::new($stdoutPath,$false,[Text.UTF8Encoding]::new($false)); $errorWriter = [IO.StreamWriter]::new($stderrPath,$false,[Text.UTF8Encoding]::new($false))
    $outputWriter.AutoFlush = $true; $errorWriter.AutoFlush = $true; [Console]::SetOut($outputWriter); [Console]::SetError($errorWriter)
    try {
        $serverSource = Join-Path $websiteRoot 'server.cs'
        if ($PSVersionTable.PSEdition -eq 'Core') { Add-Type -Path $serverSource }
        else { Add-Type -Path $serverSource -ReferencedAssemblies 'System.IO.Compression.dll','System.IO.Compression.FileSystem.dll','System.Core.dll' }
        [DevelopersLocalServerV82]::Run($websiteRoot, $Port, $RootIdentity, $PackageSha256.ToLowerInvariant(), $packageBytes)
    } catch { $errorWriter.WriteLine(($_ | Out-String)); exit 1 }
    finally { $outputWriter.Dispose(); $errorWriter.Dispose() }
    exit
}

$statePath = Join-Path $instanceRoot 'instance.json'
$mutex = [Threading.Mutex]::new($false, ('Local\OpenAI-Developers-ZH-V8.2-' + $calculatedIdentity.Substring(0,16)))
$lockTaken = $false
function Get-OwnHealth([int]$CandidatePort) {
    try {
        $answer = Invoke-RestMethod -Uri ('http://127.0.0.1:{0}/__health' -f $CandidatePort) -TimeoutSec 2
        if ($answer.state -eq 'ready' -and $answer.appId -eq $appId -and $answer.version -eq $version -and $answer.rootIdentity -eq $calculatedIdentity -and $answer.packageSha256 -eq $actualPackageSha) { return $answer }
    } catch { }
    return $null
}
try {
    try { $lockTaken = $mutex.WaitOne(15000) } catch [Threading.AbandonedMutexException] { $lockTaken = $true }
    if (-not $lockTaken) { throw '另一个 V8.2 启动操作仍在进行。' }
    $selectedPort = $null
    if (Test-Path -LiteralPath $statePath -PathType Leaf) {
        try { $state = Get-Content -LiteralPath $statePath -Raw -Encoding UTF8 | ConvertFrom-Json; $savedPort = [int]$state.port; if ($savedPort -ge 1024 -and $savedPort -le 65535 -and (Get-OwnHealth $savedPort)) { $selectedPort = $savedPort } } catch { }
    }
    if ($null -eq $selectedPort) {
        $listeners = @([Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners() | ForEach-Object { $_.Port }); $firstFree = $null
        foreach ($candidatePort in $Port..([Math]::Min(65535,$Port + 50))) {
            if ($listeners -contains $candidatePort) { if (Get-OwnHealth $candidatePort) { $selectedPort = $candidatePort; break } }
            elseif ($null -eq $firstFree) { $firstFree = $candidatePort }
        }
        if ($null -eq $selectedPort) {
            if ($null -eq $firstFree) { throw '本地端口暂不可用。' }
            $selectedPort = $firstFree
            $shellExe = if ($PSVersionTable.PSEdition -eq 'Core') { Join-Path $PSHOME 'pwsh.exe' } else { Join-Path $PSHOME 'powershell.exe' }
            $thisScript = (Join-Path $websiteRoot '启动.ps1').Replace("'", "''")
            $runStamp = [DateTime]::UtcNow.ToString('yyyyMMddTHHmmssfff')
            $childCode = "& '$thisScript' -Serve -Port $selectedPort -RootIdentity '$calculatedIdentity' -PackageSha256 '$actualPackageSha' -RunStamp '$runStamp'"
            $encodedCommand = [Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($childCode))
            $child = Start-Process -FilePath $shellExe -ArgumentList @('-NoLogo','-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-EncodedCommand',$encodedCommand) -WindowStyle Hidden -PassThru
            $ready = $false
            for ($attempt = 0; $attempt -lt 60; $attempt++) {
                if ($child.HasExited) {
                    $log = Join-Path $instanceRoot ($runStamp + '-server-error.log')
                    $details = ''
                    if (Test-Path -LiteralPath $log) { $details = Get-Content -LiteralPath $log -Raw -Encoding UTF8 }
                    throw ('V8.2 本地服务启动失败。日志：' + $log + [Environment]::NewLine + $details)
                }
                if (Get-OwnHealth $selectedPort) { $ready = $true; break }
                Start-Sleep -Milliseconds 200
            }
            if (-not $ready) { throw 'V8.2 服务尚未就绪，请查看 LocalAppData 日志。' }
        }
    }
    $url = 'http://127.0.0.1:{0}/' -f $selectedPort
    @{appId=$appId;version=$version;rootIdentity=$calculatedIdentity;packageSha256=$actualPackageSha;port=$selectedPort;url=$url}|ConvertTo-Json -Compress|Set-Content -LiteralPath $statePath -Encoding UTF8
    Write-Output $url
    if (-not $NoBrowser) { Start-Process -FilePath $url }
}
finally { if ($lockTaken) { $mutex.ReleaseMutex() }; $mutex.Dispose() }


