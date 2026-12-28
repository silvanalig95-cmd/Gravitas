<#
Start-Menu.ps1: asks what to paint and starts Run-StyleSearch.ps1 with those choices.
Started by Start.cmd (a double-click). Nothing is typed but numbers; Enter alone takes what stands in [brackets].

It reads the same files as Run-StyleSearch.ps1: styles.json and subjects.json beside it (the first search) and in
every folder of sets\ (a set). A styles.json may carry, for this menu only:
  "title"     one line that says what the set is
  "featured"  true: this set is offered first until it has been run once; after that, the set used last is
  "presets"   ready choices: [ { "label": "...", "styles": [ids], "subjects": [ids], "count": 1 } ]  (each part may be left out)
What was chosen last is kept in out\menu-last.json, so that a run can be gone on with.
It changes nothing itself: everything is done by Run-StyleSearch.ps1, which it starts with the parameters it shows.
#>
$ErrorActionPreference = 'Stop'
$Here = Split-Path -Parent $MyInvocation.MyCommand.Path
$Utf8 = New-Object System.Text.UTF8Encoding($false)
$Runner = Join-Path $Here 'Run-StyleSearch.ps1'
$OutRoot = Join-Path $Here 'out'
$LastFile = Join-Path $OutRoot 'menu-last.json'
$OnWindows = ($env:OS -eq 'Windows_NT')
# The PowerShell that runs this menu also runs the search: Windows PowerShell (powershell.exe) or PowerShell 7 (pwsh).
$Shell = Join-Path $PSHOME 'powershell.exe'
if ($PSVersionTable.PSEdition -eq 'Core') { $Shell = Join-Path $PSHOME 'pwsh'; if ($OnWindows) { $Shell = "$Shell.exe" } }

function Read-Json([string]$Path) {
    if (-not (Test-Path -LiteralPath $Path)) { return $null }
    try { return ([System.IO.File]::ReadAllText($Path, $Utf8) | ConvertFrom-Json) } catch { return $null }
}

function Say([string]$Text, [string]$Colour) {
    if ($Colour) { Write-Host $Text -ForegroundColor $Colour } else { Write-Host $Text }
}

# One line from the keyboard; Enter alone gives the default. When there is nothing more to read, the menu ends.
function Ask([string]$Question, [string]$Default) {
    $shown = $Question
    if ($Default -ne '') { $shown = "$Question [$Default]" }
    $answer = Read-Host $shown
    if ($null -eq $answer) { Say ''; Say 'Nothing more to read. Ending.' 'Yellow'; exit 0 }
    $answer = "$answer".Trim()
    if ($answer -eq '') { return $Default }
    return $answer
}

function Ask-Number([string]$Question, [int]$Default, [int]$Min, [int]$Max) {
    while ($true) {
        $answer = Ask $Question "$Default"
        $number = 0
        if ([int]::TryParse($answer, [ref]$number) -and $number -ge $Min -and $number -le $Max) { return $number }
        Say "  Please a number from $Min to $Max." 'Yellow'
    }
}

function Ask-Yes([string]$Question, [bool]$Default) {
    $hint = 'y/N'
    if ($Default) { $hint = 'Y/n' }
    while ($true) {
        $answer = (Ask "$Question ($hint)" '').ToLower()
        if ($answer -eq '') { return $Default }
        if ($answer -eq 'y' -or $answer -eq 'yes' -or $answer -eq 'j' -or $answer -eq 'ja') { return $true }
        if ($answer -eq 'n' -or $answer -eq 'no' -or $answer -eq 'nein') { return $false }
        Say '  Please y or n.' 'Yellow'
    }
}

# Several of a numbered list: "1,3", "2-5", "1 4 6". Enter alone means all, and gives nothing back. Callers wrap it in @( ).
function Ask-Many([string]$What, $Rows) {
    $rows = @($Rows)
    Say ''
    Say "  ${What}:"
    for ($i = 0; $i -lt $rows.Count; $i++) {
        $line = ('   {0,2}  {1,-18} {2}' -f ($i + 1), $rows[$i].id, $rows[$i].text)
        if ($line.Length -gt 118) { $line = $line.Substring(0, 115) + '...' }
        Say $line
    }
    while ($true) {
        $answer = Ask "  $What (numbers, for example 1,3 or 2-5; Enter = all)" ''
        if ($answer -eq '') { return }
        $picked = @()
        $good = $true
        foreach ($part in ($answer -split '[,; ]+')) {
            if (-not $part) { continue }
            $from = 0; $to = 0
            if ($part -match '^(\d+)-(\d+)$') { $from = [int]$Matches[1]; $to = [int]$Matches[2] }
            elseif ($part -match '^\d+$') { $from = [int]$part; $to = $from }
            else { $good = $false; break }
            if ($from -lt 1 -or $to -gt $rows.Count -or $from -gt $to) { $good = $false; break }
            for ($n = $from; $n -le $to; $n++) { if ($picked -notcontains $rows[$n - 1].id) { $picked += $rows[$n - 1].id } }
        }
        if ($good -and $picked.Count -gt 0) { return $picked }
        Say "  Please numbers from 1 to $($rows.Count)." 'Yellow'
    }
}

# The sets: every folder of sets\ with its two files, and the first search beside this script.
function Get-Sets {
    $all = @()
    $folder = Join-Path $Here 'sets'
    if (Test-Path -LiteralPath $folder) {
        foreach ($dir in (Get-ChildItem -LiteralPath $folder -Directory | Sort-Object Name)) {
            $styles = Read-Json (Join-Path $dir.FullName 'styles.json')
            $subjects = Read-Json (Join-Path $dir.FullName 'subjects.json')
            if ($styles -and $subjects) { $all += (New-Object PSObject -Property @{ name = $dir.Name; key = $dir.Name; folder = $dir.FullName; styles = $styles; subjects = $subjects }) }
        }
    }
    $styles = Read-Json (Join-Path $Here 'styles.json')
    $subjects = Read-Json (Join-Path $Here 'subjects.json')
    if ($styles -and $subjects) { $all += (New-Object PSObject -Property @{ name = ''; key = '(first search)'; folder = $Here; styles = $styles; subjects = $subjects }) }
    return ,$all
}

function Get-Last {
    $last = Read-Json $LastFile
    if (-not $last) { $last = New-Object PSObject -Property @{ set = $null; runs = (New-Object PSObject) } }
    if (-not $last.runs) { $last | Add-Member -NotePropertyName runs -NotePropertyValue (New-Object PSObject) -Force }
    return $last
}

function Save-Last($Last, [string]$Key, $Choice) {
    $Last | Add-Member -NotePropertyName set -NotePropertyValue $Key -Force
    $Last.runs | Add-Member -NotePropertyName $Key -NotePropertyValue $Choice -Force
    if (-not (Test-Path -LiteralPath $OutRoot)) { New-Item -ItemType Directory -Force -Path $OutRoot | Out-Null }
    [System.IO.File]::WriteAllText($LastFile, ($Last | ConvertTo-Json -Depth 6), $Utf8)
}

function Count-Of($List, $All) {
    $n = @($List | Where-Object { $_ }).Count
    if ($n -eq 0) { return @($All).Count }
    return $n
}

# Starts Run-StyleSearch.ps1 in a process of its own, so that its end (or its stop) does not end the menu's last words.
function Start-Runner($SetRow, $Choice, [string]$Mode) {
    $arguments = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', $Runner)
    if ($SetRow.name) { $arguments += @('-Set', $SetRow.name) }
    if (@($Choice.styles).Count -gt 0) { $arguments += @('-Style', (@($Choice.styles) -join ',')) }
    if (@($Choice.subjects).Count -gt 0) { $arguments += @('-Subject', (@($Choice.subjects) -join ',')) }
    if ($Mode -eq 'prompts') { $arguments += '-PromptsOnly' }
    else {
        if ([int]$Choice.count -gt 1) { $arguments += @('-Count', "$($Choice.count)") }
        if ($Choice.loras) { $arguments += '-Loras' }
        $arguments += @('-Run', "$($Choice.run)")
        if ($Mode -eq 'sheets') { $arguments += '-SheetsOnly' }
    }
    $shown = @()
    for ($i = 5; $i -lt $arguments.Count; $i++) { $shown += $arguments[$i] }
    Say ''
    Say ("  Starting: Run-StyleSearch " + ($shown -join ' ')) 'DarkGray'
    Say ''
    # Out-Host: what the search writes goes to the window as it comes, and not into what this function gives back.
    & $Shell @arguments | Out-Host
    return $LASTEXITCODE
}

function Open-File([string]$Path) {
    if (-not (Test-Path -LiteralPath $Path)) { return }
    if (-not $OnWindows) { Say "  It is here: $Path"; return }
    try { Start-Process -FilePath $Path } catch { Say "  It could not be opened from here. It is at: $Path" 'Yellow' }
}

if (-not (Test-Path -LiteralPath $Runner)) { Say "Run-StyleSearch.ps1 is not beside this file ($Here)." 'Red'; exit 1 }

while ($true) {
    $sets = Get-Sets
    if ($sets.Count -eq 0) { Say 'No styles.json and subjects.json were found beside this file or in sets\.' 'Red'; exit 1 }
    $last = Get-Last

    Say ''
    Say ' Gravitas art: the style search' 'Cyan'
    Say ' ------------------------------' 'Cyan'
    Say ' ComfyUI must be running. Type a number and press Enter; Enter alone takes what stands in [brackets].'
    Say ''
    Say ' Which set?'
    $default = 1
    $found = $false
    for ($i = 0; $i -lt $sets.Count; $i++) { if ($last.set -and $sets[$i].key -eq $last.set) { $default = $i + 1; $found = $true } }
    # a featured set that has never been run comes before the set used last: it is the new thing to try
    for ($i = $sets.Count - 1; $i -ge 0; $i--) { if ($sets[$i].styles.featured -and -not $last.runs.PSObject.Properties[$sets[$i].key]) { $default = $i + 1; $found = $true } }
    if (-not $found) { for ($i = $sets.Count - 1; $i -ge 0; $i--) { if ($sets[$i].styles.featured) { $default = $i + 1 } } }
    for ($i = 0; $i -lt $sets.Count; $i++) {
        $title = "$($sets[$i].styles.title)"
        $line = ('   {0,2}  {1,-16} {2}' -f ($i + 1), $sets[$i].key, $title)
        Say $line
        Say ('       {0} styles, {1} subjects' -f @($sets[$i].styles.styles).Count, @($sets[$i].subjects.subjects).Count) 'DarkGray'
    }
    Say '    0  End'
    $number = Ask-Number ' Set' $default 0 $sets.Count
    if ($number -eq 0) { break }
    $set = $sets[$number - 1]
    $allStyles = @($set.styles.styles)
    $allSubjects = @($set.subjects.subjects)
    $before = $null
    $property = $last.runs.PSObject.Properties[$set.key]
    if ($property) { $before = $property.Value }
    if ($before) {
        $folder = Join-Path $OutRoot $set.name
        if (-not (Test-Path -LiteralPath (Join-Path $folder "$($before.run)"))) { $before = $null }
    }

    # ---- what to do ----
    $options = @()
    foreach ($preset in @($set.styles.presets)) {
        if (-not $preset) { continue }
        $count = 1
        if ($preset.count) { $count = [int]$preset.count }
        $pictures = (Count-Of $preset.styles $allStyles) * (Count-Of $preset.subjects $allSubjects) * $count
        $options += (New-Object PSObject -Property @{ kind = 'preset'; text = "$($preset.label) ($pictures pictures)"; preset = $preset })
    }
    $options += (New-Object PSObject -Property @{ kind = 'all'; text = "Everything ($($allStyles.Count * $allSubjects.Count) pictures)"; preset = $null })
    $options += (New-Object PSObject -Property @{ kind = 'choose'; text = 'Choose styles and subjects myself'; preset = $null })
    if ($before) {
        $options += (New-Object PSObject -Property @{ kind = 'goon'; text = "Go on with the last run ($($before.run)): paint what is missing, then make the sheets"; preset = $null })
        $options += (New-Object PSObject -Property @{ kind = 'sheets'; text = "Make the sheets of the last run ($($before.run)) again, paint nothing"; preset = $null })
        $options += (New-Object PSObject -Property @{ kind = 'open'; text = "Open the sheets of the last run ($($before.run))"; preset = $null })
    }
    $options += (New-Object PSObject -Property @{ kind = 'prompts'; text = 'Only write the prompts out to read them, paint nothing'; preset = $null })

    Say ''
    Say " What to do with '$($set.key)'?"
    for ($i = 0; $i -lt $options.Count; $i++) { Say ('   {0,2}  {1}' -f ($i + 1), $options[$i].text) }
    Say '    0  Back'
    $number = Ask-Number ' Choice' 1 0 $options.Count
    if ($number -eq 0) { continue }
    $option = $options[$number - 1]

    $runFolder = Join-Path $OutRoot $set.name
    if ($option.kind -eq 'open') { Open-File (Join-Path (Join-Path $runFolder "$($before.run)") 'index.html'); continue }

    $mode = 'paint'
    $choice = New-Object PSObject -Property @{ run = (Get-Date).ToString('yyMMdd-HHmm'); styles = @(); subjects = @(); count = 1; loras = $false }
    if ($option.kind -eq 'preset') {
        $choice.styles = @($option.preset.styles | Where-Object { $_ })
        $choice.subjects = @($option.preset.subjects | Where-Object { $_ })
        if ($option.preset.count) { $choice.count = [int]$option.preset.count }
    }
    elseif ($option.kind -eq 'choose' -or $option.kind -eq 'prompts') {
        if ($option.kind -eq 'prompts') { $mode = 'prompts' }
        if ($option.kind -eq 'choose') {
            $rows = @(); foreach ($row in $allStyles) { $rows += (New-Object PSObject -Property @{ id = "$($row.id)"; text = "$($row.label)" }) }
            $choice.styles = @(Ask-Many 'Styles' $rows)
            $rows = @(); foreach ($row in $allSubjects) { $rows += (New-Object PSObject -Property @{ id = "$($row.id)"; text = "$($row.class)" }) }
            $choice.subjects = @(Ask-Many 'Subjects' $rows)
            if ($set.styles.loras) { Say ''; $choice.loras = Ask-Yes '  Also the LoRA variants of these styles, where ComfyUI has the LoRA file?' $false }
        }
    }
    elseif ($option.kind -eq 'goon' -or $option.kind -eq 'sheets') {
        $choice.run = "$($before.run)"
        $choice.styles = @($before.styles | Where-Object { $_ })
        $choice.subjects = @($before.subjects | Where-Object { $_ })
        if ($before.count) { $choice.count = [int]$before.count }
        if ($before.loras) { $choice.loras = $true }
        if ($option.kind -eq 'sheets') { $mode = 'sheets' }
    }

    if ($mode -eq 'paint' -and $option.kind -ne 'goon') {
        Say ''
        $choice.count = Ask-Number ' How many pictures of each, with different seeds?' ([int]$choice.count) 1 8
    }
    if ($mode -eq 'paint') {
        $styleCount = Count-Of $choice.styles $allStyles
        $subjectCount = Count-Of $choice.subjects $allSubjects
        Say ''
        Say (" That is {0} pictures: {1} styles x {2} subjects x {3}." -f ($styleCount * $subjectCount * [int]$choice.count), $styleCount, $subjectCount, [int]$choice.count)
        if ($option.kind -eq 'goon') { Say ' Pictures that are there already are kept.' }
        Say ' Ctrl+C stops it; what is painted stays, and "Go on with the last run" takes it up again.' 'DarkGray'
        if (-not (Ask-Yes ' Start?' $true)) { continue }
        Save-Last $last $set.key $choice
    }

    $code = Start-Runner $set $choice $mode
    Say ''
    if ($code -ne 0) { Say " It ended with a fault (see the lines above). Nothing is lost: what was painted is in out\." 'Yellow' }
    elseif ($mode -eq 'prompts') {
        $file = Join-Path $set.folder 'prompts.md'
        if ((Test-Path -LiteralPath $file) -and (Ask-Yes ' Open prompts.md?' $true)) { Open-File $file }
    }
    else {
        $index = Join-Path (Join-Path $runFolder "$($choice.run)") 'index.html'
        if ((Test-Path -LiteralPath $index) -and (Ask-Yes ' Open the sheets in the browser?' $true)) { Open-File $index }
    }
    Say ''
    if (-not (Ask-Yes ' Back to the menu?' $true)) { break }
}
