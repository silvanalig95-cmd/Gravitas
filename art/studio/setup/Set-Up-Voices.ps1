<#
Set-Up-Voices.ps1: puts what the page "Voices" of the Gravitas Art Studio needs into ComfyUI, and tries it.
Started by "Set Up Voices.cmd" (a double-click) or by the page itself. Nothing is typed but numbers; Enter alone takes what stands in [brackets].

What it puts there (voices.json names the versions):
  the add-on  into ComfyUI\custom_nodes, one fixed version from its own page
  packages    into the Python that belongs to ComfyUI: only those that are missing. No package that is there is changed.
  the model   into ComfyUI\models\tts\VoxCPM\VoxCPM2. A download that was cut off goes on where it stopped, and every file is checked.
It can be run again at any time: what is there and in order is left alone.

For the tests only: -Comfy <folder>, -Address <address>, -List <file>, -Choose <numbers, one after another>.
#>
param([string]$Comfy, [string]$Address, [string]$List, [string]$Choose)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$Here = Split-Path -Parent $MyInvocation.MyCommand.Path
$Utf8 = New-Object System.Text.UTF8Encoding($false)
$OnWindows = ($env:OS -eq 'Windows_NT')
$Own = Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'GravitasVoices'
$Script:Given = @()
if ($Choose) { $Script:Given = @($Choose -split ',') }
if (-not $List) { $List = Join-Path $Here 'voices.json' }
$Want = [System.IO.File]::ReadAllText($List, $Utf8) | ConvertFrom-Json
try { [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12 } catch { }

# ---------------------------------------------------------------- words

function Say([string]$Text, [string]$Colour) {
    if ($Colour) { Write-Host $Text -ForegroundColor $Colour } else { Write-Host $Text }
}
function Good([string]$Text) { Say "  $Text" 'Green' }
function Bad([string]$Text) { Say "  $Text" 'Yellow' }

# One line from the keyboard; Enter alone gives the default. When there is nothing more to read, the menu ends.
function Ask([string]$Question, [string]$Default) {
    $shown = $Question
    if ($Default -ne '') { $shown = "$Question [$Default]" }
    if ($Choose) {
        if ($Script:Given.Count -eq 0) { Say ''; Say 'Nothing more to read. Ending.'; exit 0 }
        $answer = $Script:Given[0]
        $Script:Given = @($Script:Given | Select-Object -Skip 1)
        Say "$($shown): $answer"
    }
    else { $answer = Read-Host $shown }
    if ($null -eq $answer) { Say ''; Say 'Nothing more to read. Ending.' 'Yellow'; exit 0 }
    $answer = "$answer".Trim().Trim('"')
    if ($answer -eq '') { return $Default }
    return $answer
}

function Ask-Number([string]$Question, [int]$Default, [int]$Min, [int]$Max) {
    while ($true) {
        $answer = Ask $Question "$Default"
        $number = 0
        if ([int]::TryParse($answer, [ref]$number) -and $number -ge $Min -and $number -le $Max) { return $number }
        Bad "Please a number from $Min to $Max."
    }
}

function Size-Of([double]$Bytes) {
    if ($Bytes -ge 1e9) { return ('{0:0.0} GB' -f ($Bytes / 1e9)) }
    return ('{0:0.0} MB' -f ($Bytes / 1e6))
}

# ---------------------------------------------------------------- where ComfyUI lies

# Whether this Python has torch, and so is the one ComfyUI works with, and whether it has pip.
$Script:Probed = @{}
function Probe([string]$Exe) {
    if ($Script:Probed.ContainsKey($Exe)) { return $Script:Probed[$Exe] }
    $answer = New-Object PSObject -Property @{ there = $false; pip = $false }
    $ErrorActionPreference = 'Continue'
    try { foreach ($line in @(& $Exe -s (Join-Path $Here 'look.py') torch 2>&1 | ForEach-Object { "$_" })) { if ($line.StartsWith('FOUND ')) { $answer = $line.Substring(6) | ConvertFrom-Json } } } catch { }
    $Script:Probed[$Exe] = $answer
    return $answer
}

# Every Python (or program named $Name) in these folders and a few levels below them. Folders that only hold packages, models, or pictures are left out.
function Find-Below([string[]]$Tops, [string]$Name) {
    $skip = @('site-packages', 'lib', 'libs', 'dlls', 'include', 'models', 'custom_nodes', 'node_modules', 'input', 'output', 'temp', 'user', 'web', 'web_extensions', '.git', 'comfy', 'comfy_extras', 'cache', 'tcl', 'doc', 'share')
    $out = @(); $level = @($Tops | Where-Object { $_ -and (Test-Path -LiteralPath $_) }); $n = 0
    for ($deep = 0; $deep -lt 6 -and $level.Count -and $n -lt 4000; $deep++) {
        $next = @()
        foreach ($d in $level) {
            $n++
            $full = Join-Path $d $Name
            if (Test-Path -LiteralPath $full -PathType Leaf) { $out += [System.IO.Path]::GetFullPath($full) }
            try { $next += @(Get-ChildItem -LiteralPath $d -Directory -Force -ErrorAction SilentlyContinue | Where-Object { $skip -notcontains $_.Name.ToLowerInvariant() } | ForEach-Object { $_.FullName }) } catch { }
        }
        $level = $next
    }
    # one in a virtual environment (Scripts) comes before the bare one it was made from
    return @(@($out | Where-Object { $_ -match '[\\/]Scripts[\\/]' }) + @($out | Where-Object { $_ -notmatch '[\\/]Scripts[\\/]' }))
}

# Where the programs of the ComfyUI in $Folder may lie: around it, and where Comfy Desktop keeps what is its own.
function Around([string]$Folder) {
    $tops = @($Folder); $up = Split-Path -Parent $Folder
    if ($up -and (Split-Path -Parent $up)) { $tops += $up }
    foreach ($base in @($env:LOCALAPPDATA, $env:APPDATA, $env:USERPROFILE)) {
        if (-not $base -or -not (Test-Path -LiteralPath $base)) { continue }
        $tops += @(Get-ChildItem -LiteralPath $base -Directory -ErrorAction SilentlyContinue | Where-Object { $_.Name -match '^(Comfy|@comfyorg)' } | ForEach-Object { $_.FullName })
    }
    return @($tops | Select-Object -Unique)
}

# The Python of the ComfyUI in $Folder: the first that has torch. A program started from a virtual environment shows itself as two, itself and the bare Python
# it was made from, so the one that seems to run ComfyUI is asked like all others.
function Choose-Python([string[]]$First, [string]$Folder) {
    $known = @($First | Where-Object { $_ })
    foreach ($p in @('.venv/Scripts/python.exe', 'venv/Scripts/python.exe', '../python_embeded/python.exe', '../.venv/Scripts/python.exe', '../venv/Scripts/python.exe')) { $known += [System.IO.Path]::GetFullPath((Join-Path $Folder $p)) }
    $some = ''
    foreach ($exe in @($known | Select-Object -Unique)) {
        if (-not (Test-Path -LiteralPath $exe -PathType Leaf)) { continue }
        if (-not $some) { $some = $exe }
        if ((Probe $exe).there) { return $exe }
    }
    foreach ($exe in (Find-Below (Around $Folder) 'python.exe')) {
        if (-not $some) { $some = $exe }
        if ((Probe $exe).there) { return $exe }
    }
    return $some
}

# A folder of ComfyUI: "root" holds custom_nodes and models, "code" holds main.py, "python" is the program that runs it.
function Look-At([string]$Root, [string]$Code, [string[]]$Python) {
    if (-not $Root) { return $null }
    foreach ($try in @($Root, (Join-Path $Root 'ComfyUI'))) {
        if (-not (Test-Path -LiteralPath (Join-Path $try 'custom_nodes'))) { continue }
        $own = $Code
        if (-not $own -and (Test-Path -LiteralPath (Join-Path $try 'main.py'))) { $own = $try }
        $near = $try
        if ($own) { $near = $own }
        $exe = Choose-Python $Python $near
        return (New-Object PSObject -Property @{ root = (Resolve-Path -LiteralPath $try).ProviderPath; code = $own; python = $exe })
    }
    return $null
}

# The ComfyUI that is running now, from the command it was started with.
function Find-Running {
    if (-not $OnWindows) { return $null }
    $all = @()
    try { $all = @(Get-CimInstance Win32_Process -Filter "Name like 'python%'" | Where-Object { $_.CommandLine -match 'main\.py' }) } catch { return $null }
    foreach ($p in $all) {
        $line = "$($p.CommandLine)"
        $main = ''
        if ($line -match '"([^"]*main\.py)"') { $main = $Matches[1] } elseif ($line -match '(\S*main\.py)') { $main = $Matches[1] }
        $base = ''
        if ($line -match '--base-directory[ =]+"([^"]+)"') { $base = $Matches[1] } elseif ($line -match '--base-directory[ =]+(\S+)') { $base = $Matches[1] }
        $exe = "$($p.ExecutablePath)"
        if ($main -and -not [System.IO.Path]::IsPathRooted($main) -and $exe) { $main = Join-Path (Split-Path -Parent (Split-Path -Parent $exe)) $main }
        $code = ''
        if ($main -and (Test-Path -LiteralPath $main)) { $code = Split-Path -Parent $main }
        $root = $base
        if (-not $root) { $root = $code }
        # the program as it was called, its file, and the one that started it
        $names = @()
        if ($line -match '^\s*"([^"]+\.exe)"') { $names += $Matches[1] } elseif ($line -match '^\s*(\S+\.exe)') { $names += $Matches[1] }
        foreach ($q in $all) { if ($q.ProcessId -eq $p.ParentProcessId -or $q.ParentProcessId -eq $p.ProcessId) { $names += "$($q.ExecutablePath)" } }
        $names += $exe
        $found = Look-At $root $code @($names | Where-Object { $_ -and [System.IO.Path]::IsPathRooted($_) })
        if ($found) { return $found }
    }
    return $null
}

function Find-Comfy {
    if ($Comfy) { return (Look-At $Comfy '' @()) }
    $found = Find-Running
    if ($found) { return $found }
    $places = @()
    $kept = Join-Path $Own 'comfyui.txt'
    if (Test-Path -LiteralPath $kept) { $places += [System.IO.File]::ReadAllText($kept, $Utf8).Trim() }
    # the program ComfyUI for Windows keeps its folder in a file of its own
    $app = Join-Path "$env:APPDATA" 'ComfyUI/config.json'
    if ($env:APPDATA -and (Test-Path -LiteralPath $app)) { try { $places += ([System.IO.File]::ReadAllText($app, $Utf8) | ConvertFrom-Json).basePath } catch { } }
    $tops = @()
    foreach ($d in [System.IO.DriveInfo]::GetDrives()) { if ($OnWindows -and $d.DriveType -eq 'Fixed' -and $d.IsReady) { $tops += $d.RootDirectory.FullName } }
    foreach ($d in @($tops)) { foreach ($n in @('AI', 'Programs', 'Tools', 'Apps', 'Games')) { $tops += (Join-Path $d $n) } }
    if ($env:USERPROFILE) { foreach ($n in @('', 'Documents', 'Desktop', 'Downloads', 'AI')) { $tops += (Join-Path $env:USERPROFILE $n) } }
    foreach ($t in $tops) { if (Test-Path -LiteralPath $t) { try { $places += @(Get-ChildItem -LiteralPath $t -Directory -Filter 'ComfyUI*' -ErrorAction SilentlyContinue | ForEach-Object { $_.FullName }) } catch { } } }
    foreach ($place in $places) {
        $found = Look-At $place '' @()
        if ($found) { return $found }
    }
    return $null
}

function Ask-Comfy {
    Say ''
    Say ' Where is ComfyUI? Copy the path of its folder from the Explorer and paste it here (a right click pastes).'
    Say ' It is the folder that holds "custom_nodes" and "models". Enter alone goes back.'
    while ($true) {
        $path = Ask ' Folder' ''
        if (-not $path) { return $null }
        $found = Look-At $path '' @()
        if ($found) {
            if (-not (Test-Path -LiteralPath $Own)) { New-Item -ItemType Directory -Force -Path $Own | Out-Null }
            [System.IO.File]::WriteAllText((Join-Path $Own 'comfyui.txt'), $found.root, $Utf8)
            return $found
        }
        Bad 'There is no "custom_nodes" in it.'
    }
}

# ---------------------------------------------------------------- what is there

function Ask-Python($C, [string[]]$Words) {
    $out = @()
    $ErrorActionPreference = 'Continue'   # what a program writes beside its answer is no fault
    try { $out = @(& $C.python -s (Join-Path $Here 'look.py') @Words 2>&1 | ForEach-Object { "$_" }) } catch { return (New-Object PSObject -Property @{ fault = "$_" }) }
    foreach ($line in $out) { if ($line.StartsWith('FOUND ')) { return ($line.Substring(6) | ConvertFrom-Json) } }
    return (New-Object PSObject -Property @{ fault = (($out | Select-Object -Last 3) -join ' ') })
}

function AddOn-Folder($C) {
    # it may have been installed by hand, under another name
    foreach ($d in @(Get-ChildItem -LiteralPath (Join-Path $C.root 'custom_nodes') -Directory)) {
        if ((Test-Path -LiteralPath (Join-Path $d.FullName $Want.addon.sign)) -and -not $d.Name.EndsWith('.disabled')) { return $d.FullName }
    }
    return ''
}
function Version-Of([string]$Folder) {
    $file = Join-Path $Folder 'pyproject.toml'
    if ((Test-Path -LiteralPath $file) -and [System.IO.File]::ReadAllText($file, $Utf8) -match '(?m)^version\s*=\s*"([^"]+)"') { return $Matches[1] }
    return 'unknown'
}

function Model-Folder($C) { return (Join-Path $C.root $Want.model.folder) }
function Missing-Files($C) {
    $folder = Model-Folder $C
    return @($Want.model.files | Where-Object { $f = Join-Path $folder $_.name; -not (Test-Path -LiteralPath $f) -or (Get-Item -LiteralPath $f).Length -ne $_.size })
}
function Sum-Of($Files) { $n = [double]0; foreach ($f in @($Files)) { $n += $f.size }; return $n }
function Free-On([string]$Folder) { try { return [double](New-Object System.IO.DriveInfo ([System.IO.Path]::GetFullPath($Folder))).AvailableFreeSpace } catch { return [double]-1 } }

function Get-State($C) {
    $s = New-Object PSObject -Property @{ python = $null; addon = (AddOn-Folder $C); version = ''; files = @(Missing-Files $C); free = (Free-On $C.root) }
    if ($s.addon) { $s.version = Version-Of $s.addon }
    if ($C.python) { $s.python = Ask-Python $C @('packages', (@($Want.packages + 'torchaudio') -join ',')) }
    return $s
}

function Show-State($C, $S) {
    Say ''
    Say ' Gravitas voices: setting up ComfyUI' 'Cyan'
    Say ' -----------------------------------' 'Cyan'
    Say "  ComfyUI         $($C.root)"
    if (-not $C.python) { Bad 'Its Python      not found. Start ComfyUI, then run this again: the running one is found by itself.' }
    elseif ($S.python.fault) { Bad "Its Python      does not work: $($S.python.fault)"; Bad "                $($C.python)" }
    else { Say "  Its Python      $($C.python)" }
    if ($S.python -and $S.python.card) {
        $gb = [double]$S.python.memory / 1GB
        $line = ('Graphics card   {0}, {1:0} GB of memory' -f $S.python.card, $gb)
        if ($gb -lt $Want.memory_gb - .3) { Bad "$line. The model wants $($Want.memory_gb) GB: it may be very slow, or fail." } else { Good $line }
    }
    elseif ($S.python -and $S.python.torch) { Bad 'Graphics card   none that ComfyUI can use for this. The voices would take many hours.' }
    if ($S.addon) { Good "The add-on      is there ($($Want.addon.name) $($S.version))" } else { Say "  The add-on      is missing ($($Want.addon.name))" }
    if ($S.python -and $S.python.missing) { if (@($S.python.missing).Count) { Say "  Packages        missing: $(@($S.python.missing) -join ', ')" } } elseif ($S.python -and -not $S.python.fault) { Good 'Packages        are there' }
    if (@($S.files).Count) { Say "  The model       is missing ($(Size-Of (Sum-Of $S.files)) to download)" } else { Good 'The model       is there' }
    if ($S.free -ge 0) { Say "  Free space      $(Size-Of $S.free) on this drive" }
}

# ---------------------------------------------------------------- setting up

function Get-File([string]$Url, [string]$To, [double]$Size, [string]$Hash) {
    $part = "$To.part"
    if ((Test-Path -LiteralPath $part) -and $Size -gt 0 -and (Get-Item -LiteralPath $part).Length -gt $Size) { Remove-Item -LiteralPath $part }
    for ($try = 1; $try -le 5; $try++) {
        if (-not ((Test-Path -LiteralPath $part) -and $Size -gt 0 -and (Get-Item -LiteralPath $part).Length -eq $Size)) {
            $curl = 'curl'
            if ($OnWindows) { $curl = 'curl.exe' }
            $words = @('--location', '--fail', '--retry', '3', '--connect-timeout', '30', '--output', $part)
            if ($Size -gt 5e6 -or $Size -le 0) { $words += '--progress-bar' } else { $words += @('--silent', '--show-error') }
            if ($Size -gt 0) { $words += @('--continue-at', '-') }
            $ErrorActionPreference = 'Continue'
            & $curl @words $Url
            $code = $LASTEXITCODE
            $ErrorActionPreference = 'Stop'
            if ($code -ne 0) { Bad "The download was cut off (curl says $code). Trying again, from where it stopped."; Start-Sleep -Seconds ([Math]::Min(20, 3 * $try)); continue }
        }
        if ($Hash) {
            if ($Size -gt 1e8) { Say '  Checking the file.' }
            if ((Get-FileHash -LiteralPath $part -Algorithm SHA256).Hash -ne $Hash) { Bad 'The file did not arrive as it should be. It is downloaded again.'; Remove-Item -LiteralPath $part; continue }
        }
        if (Test-Path -LiteralPath $To) { Remove-Item -LiteralPath $To }
        Move-Item -LiteralPath $part -Destination $To
        return $true
    }
    return $false
}

function Install-AddOn($C) {
    $work = Join-Path ([System.IO.Path]::GetTempPath()) ('gravitas-voices-' + [Guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Force -Path $work | Out-Null
    try {
        $zip = Join-Path $work 'addon.zip'
        if (-not (Get-File $Want.addon.url $zip 0 '')) { return $false }
        Expand-Archive -LiteralPath $zip -DestinationPath (Join-Path $work 'out')
        $from = @(Get-ChildItem -LiteralPath (Join-Path $work 'out') -Directory | Where-Object { Test-Path -LiteralPath (Join-Path $_.FullName $Want.addon.sign) })
        if ($from.Count -ne 1) { Bad 'The add-on is not packed as it was. Please tell whoever keeps the Studio.'; return $false }
        $to = Join-Path (Join-Path $C.root 'custom_nodes') $Want.addon.folder
        if (Test-Path -LiteralPath $to) { Bad "There is a folder $to already, without the add-on in it. Please look at it and remove it."; return $false }
        Copy-Item -LiteralPath $from[0].FullName -Destination $to -Recurse
        return $true
    }
    finally { Remove-Item -LiteralPath $work -Recurse -Force -ErrorAction SilentlyContinue }
}

# Only what is missing. Every package that is there is named with its version, so that none of them is changed; if that cannot be, nothing is installed.
function Install-Packages($C, $Found) {
    $missing = @($Found.missing)
    if (-not $missing.Count) { return $true }
    $keep = Join-Path ([System.IO.Path]::GetTempPath()) 'gravitas-voices-keep.txt'
    [System.IO.File]::WriteAllText($keep, ((@($Found.frozen) -join "`n") + "`n"), $Utf8)
    $tool = $C.python
    $pip = @('-s', '-m', 'pip', 'install', '--disable-pip-version-check', '--no-warn-script-location')
    if (-not (Probe $C.python).pip) {
        # Comfy Desktop installs with uv and may leave pip out
        $uv = @(Find-Below (Around $C.code) 'uv.exe') | Select-Object -First 1
        if (-not $uv) { $known = Get-Command uv -ErrorAction SilentlyContinue; if ($known) { $uv = $known.Source } }
        if ($uv) { $tool = $uv; $pip = @('pip', 'install', '--python', $C.python) }
        else {
            Say '  This Python has no pip. It is put there first.'
            $ErrorActionPreference = 'Continue'
            & $C.python -s -m ensurepip --upgrade | Out-Host
            if ($LASTEXITCODE -ne 0) { return $false }
        }
    }
    $ErrorActionPreference = 'Continue'
    if ($missing -contains 'torchaudio') {
        # it belongs to the torch that is there: from 2.11 on one version fits all later ones, before that it has the same number and comes from the same place
        $words = @()
        if ("$($Found.torch)" -match '^(\d+)\.(\d+)\.(\d+)(?:\+(\w+))?') {
            $major = [int]$Matches[1]; $minor = [int]$Matches[2]
            if ($major -gt 2 -or $minor -ge 11) { $words = @('torchaudio>=2.11') }
            else {
                $words = @("torchaudio==$major.$minor.$($Matches[3])")
                if ($Matches[4]) { $words += @('--index-url', "https://download.pytorch.org/whl/$($Matches[4])") }
            }
        }
        else { Bad 'The torch of this ComfyUI has no version that can be read.'; return $false }
        & $tool @pip --no-deps @words | Out-Host
        if ($LASTEXITCODE -ne 0) { return $false }
        $missing = @($missing | Where-Object { $_ -ne 'torchaudio' })
    }
    if ($missing.Count) {
        & $tool @pip --constraint $keep @missing | Out-Host
        if ($LASTEXITCODE -ne 0) { return $false }
    }
    return $true
}

function Set-Up($C, $S) {
    if (-not $C.python -or $S.python.fault) {
        Say ''
        Say ' Start ComfyUI, wait until it shows its page, and run this again: then its Python is found by itself.'
        Say ' Or paste the path of the python.exe that ComfyUI uses (its black window often names it at the top). Enter alone goes back.'
        $path = Ask ' python.exe' ''
        if ($path -and (Test-Path -LiteralPath $path -PathType Container)) { $path = Join-Path $path 'python.exe' }
        if (-not $path -or -not (Test-Path -LiteralPath $path -PathType Leaf) -or -not (Probe $path).there) { Bad 'Nothing was changed: without the Python of ComfyUI it cannot be done.'; if ($path) { Bad 'The one you named has no torch, so ComfyUI does not run with it.' }; return $false }
        $C.python = $path
        $S = Get-State $C
        if ($S.python.fault) { Bad "Nothing was changed: $($S.python.fault)"; return $false }
    }
    $need = (Sum-Of $S.files) + [double]$Want.spare_gb * 1e9
    if ($S.free -ge 0 -and $S.free -lt $need) { Say ''; Bad "Nothing was changed: $(Size-Of $need) of free space are needed on this drive, and there are $(Size-Of $S.free)."; return $false }
    if ($S.python.memory -and [double]$S.python.memory / 1GB -lt $Want.memory_gb - .3) { if ((Ask-Number ' The graphics card has little memory for this. Go on all the same? 1 yes, 2 no' 2 1 2) -ne 1) { return $false } }

    Say ''
    Say ' 1 of 4: the add-on' 'Cyan'
    if ($S.addon) { Good "It is there: $($S.addon)"; if ($S.version -ne $Want.addon.version) { Bad "It is version $($S.version); the Studio was made with $($Want.addon.version). It is left as it is. If the last step fails, remove its folder and run this again." } }
    elseif (Install-AddOn $C) { Good 'It is installed.' }
    else { Bad 'It could not be installed.'; return $false }

    Say ''
    Say ' 2 of 4: the packages it needs' 'Cyan'
    if (-not (Install-Packages $C $S.python)) { Bad 'They could not be installed. The lines above say why. Nothing that was there before was changed.'; return $false }
    $after = Ask-Python $C @('packages', (@($Want.packages + 'torchaudio') -join ','))
    if ($after.fault -or @($after.missing).Count) { Bad "Something is still missing: $(@($after.missing) -join ', ') $($after.fault)"; return $false }
    Good 'They are there.'

    Say ''
    Say ' 3 of 4: the model' 'Cyan'
    $folder = Model-Folder $C
    New-Item -ItemType Directory -Force -Path $folder | Out-Null
    $files = @(Missing-Files $C)
    if ($files.Count) { Say "  $(Size-Of (Sum-Of $files)) are downloaded. If it is cut off, start this again: it goes on where it stopped." }
    foreach ($f in $files) {
        Say "  $($f.name), $(Size-Of $f.size)"
        if (-not (Get-File ($Want.model.url + $f.name) (Join-Path $folder $f.name) $f.size $f.sha256)) { Bad 'It could not be downloaded. Is the computer online? Start this again later: it goes on where it stopped.'; return $false }
    }
    Good 'It is there, and every file is as it should be.'

    Say ''
    Say ' 4 of 4: can ComfyUI read the add-on?' 'Cyan'
    if ($C.code) {
        $read = Ask-Python $C @('addon', $C.code, (AddOn-Folder $C))
        if (-not $read.ok) { Bad "Not yet: $($read.fault)"; Bad 'Please copy this line and pass it on.'; return $false }
        Good 'Yes.'
    }
    else { Say '  This is seen when ComfyUI starts.' }
    Say ''
    Say ' Everything is in its place. Now close ComfyUI and start it again: it reads new add-ons only when it starts.' 'Green'
    Say ' Then come back to this window and choose 2, or go to the page Voices of the Studio.' 'Green'
    return $true
}

# ---------------------------------------------------------------- trying it: one sentence, made by the running ComfyUI

function Get-Address {
    $all = @('http://127.0.0.1:8188', 'http://127.0.0.1:8000')
    if ($Address) { $all = @($Address) }
    foreach ($a in $all) { try { $null = Invoke-RestMethod -Uri "$a/system_stats" -TimeoutSec 5; return $a } catch { } }
    return ''
}

# The inputs of a box, each with the value the box itself offers, and those that are given.
function Box-Of([string]$At, [string]$Kind, $Given) {
    $info = $null
    try { $info = (Invoke-RestMethod -Uri "$At/object_info/$Kind" -TimeoutSec 60).$Kind } catch { }
    if (-not $info) { return $null }
    $in = @{}
    foreach ($p in $info.input.required.PSObject.Properties) {
        $spec = @($p.Value)
        if ($spec.Count -gt 1 -and $null -ne $spec[1].default) { $in[$p.Name] = $spec[1].default }
        elseif ($spec[0] -is [array] -and $spec[0].Count) { $in[$p.Name] = $spec[0][0] }
        elseif ($spec.Count -gt 1 -and @($spec[1].options).Count) { $in[$p.Name] = @($spec[1].options)[0] }
    }
    foreach ($k in $Given.Keys) { $in[$k] = $Given[$k] }
    return @{ class_type = $Kind; inputs = $in }
}

function Try-It {
    Say ''
    $at = Get-Address
    if (-not $at) { Bad 'ComfyUI does not answer. Start it, wait until its page is open, then choose this again.'; return $false }
    $tts = Box-Of $at $Want.addon.boxes[0] @{ model_name = $Want.model.name; lora_name = 'None'; normalize_text = $false; text = 'The road is long, and the light is going. We should walk on.'; voice_description = 'An old woman, dry and calm, a low voice, unhurried'; seed = 7 }
    $save = Box-Of $at 'SaveAudio' @{ audio = @('1', 0); filename_prefix = 'gravitas-voices/try' }
    if (-not $tts) { Bad 'ComfyUI runs, but does not know the add-on. Was it started again after the setting up? If it was, its black window says why the add-on was not read.'; return $false }
    Say '  ComfyUI makes one sentence. The first time takes a minute or more, because the model is loaded.'
    $body = @{ prompt = @{ '1' = $tts; '2' = $save }; client_id = 'gravitas-voices-setup' } | ConvertTo-Json -Depth 8
    $begun = Get-Date
    try { $id = (Invoke-RestMethod -Method Post -Uri "$at/prompt" -ContentType 'application/json; charset=utf-8' -Body ([System.Text.Encoding]::UTF8.GetBytes($body)) -TimeoutSec 60).prompt_id }
    catch { Bad "ComfyUI refused it: $($_.ErrorDetails.Message) $($_.Exception.Message)"; return $false }
    while (((Get-Date) - $begun).TotalMinutes -lt 20) {
        Start-Sleep -Milliseconds 1500
        $job = $null
        try { $job = (Invoke-RestMethod -Uri "$at/history/$id" -TimeoutSec 30).$id } catch { }
        if (-not $job) { continue }
        if ($job.status.status_str -eq 'error') {
            $why = ''
            foreach ($m in @($job.status.messages)) { if ($m[0] -eq 'execution_error') { $why = "$($m[1].exception_message)".Trim() } }
            Bad "It did not work: $why"
            if ($why -match 'memory') { Bad 'The memory of the graphics card was full. Close other programs that use it, and try again.' }
            return $false
        }
        $file = $null
        foreach ($o in $job.outputs.PSObject.Properties) { foreach ($x in @($o.Value.audio)) { if ($x.filename) { $file = $x } } }
        if (-not $file) { if ($job.status.completed) { Bad 'ComfyUI finished without a recording.'; return $false }; continue }
        $to = Join-Path ([System.IO.Path]::GetTempPath()) 'gravitas-voice-try.flac'
        Invoke-WebRequest -Uri ("$at/view?filename={0}&subfolder={1}&type={2}" -f [Uri]::EscapeDataString($file.filename), [Uri]::EscapeDataString("$($file.subfolder)"), $file.type) -OutFile $to -UseBasicParsing -TimeoutSec 60
        Say ''
        Good ('Everything works. It took {0:0} seconds. You hear the sentence now, if a player opens.' -f ((Get-Date) - $begun).TotalSeconds)
        Say "  The recording: $to"
        Say '  Go on in the Studio, on the page Voices: begin with the trial.'
        if ($OnWindows -and -not $Choose) { try { Start-Process -FilePath $to } catch { } }
        return $true
    }
    Bad 'It has taken more than 20 minutes. Something is wrong: look at the black window of ComfyUI.'
    return $false
}

# ---------------------------------------------------------------- the menu

$c = Find-Comfy
if (-not $c) { Say ''; Say ' ComfyUI was not found.'; $c = Ask-Comfy; if (-not $c) { exit 1 } }
while ($true) {
    Say ''
    Say ' Looking at what is there. This takes a few seconds.' 'DarkGray'
    $s = Get-State $c
    Show-State $c $s
    $ready = $s.addon -and @($s.files).Count -eq 0 -and $s.python -and -not $s.python.fault -and -not @($s.python.missing).Count
    Say ''
    if ($ready) { Say '   1  Check everything again' } else { Say '   1  Set up what is missing' }
    Say '   2  Try it: ComfyUI speaks one sentence (it must be running)'
    Say '   3  Another ComfyUI folder'
    Say '   0  End'
    $default = 1
    if ($ready) { $default = 2 }
    $n = Ask-Number ' What' $default 0 3
    if ($n -eq 0) { break }
    if ($n -eq 1) { $null = Set-Up $c $s }
    if ($n -eq 2) { $null = Try-It }
    if ($n -eq 3) { $other = Ask-Comfy; if ($other) { $c = $other } }
    if (-not $Choose) { $null = Read-Host ' Enter goes back to the menu' }
}
