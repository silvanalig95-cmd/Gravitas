<#
Run-StyleSearch.ps1: paints the test set of the style search in ComfyUI and lays the results out as contact sheets.

It reads three files beside it:
  subjects.json   the twelve test subjects, their classes (size, framing) and seeds
  styles.json     the style directions (the words before and after the subject, the negative words),
                  the ready-made LoRAs that make variants of them, and, if wished, tints
  models.json     the models to try, each with a workflow file in workflows\

For every model that is ready (its workflow file is there and ComfyUI has its files), every style and
every subject, it sends one job to ComfyUI, waits, fetches the picture and writes it to
  out\<run>\<model>\<subject>_<style>_<model>_<NN>.png
Then it writes, into out\<run>\ :
  index.html                      the way in
  sheet_<style>_<model>.html      one contact sheet per style and model
  compare_<model>.html            every subject in every style, side by side, at the size of the game
  compare_<style>_<model>.html    one style beside its LoRA variants
  tints_<model>.html              every picture as a two-tone print in each tint (if styles.json has tints)
  sheet_<style>_<model>.png       the same sheet as one picture (Windows only; left out if that fails)
  log.csv                         one line per job: name, seed, prompt, negative, the number ComfyUI gave it

A set (-Set <name>) is a trial of its own: its styles.json and subjects.json lie in sets\<name>\ and
are read in place of the two beside the script; its runs go to out\<name>\<run>\ . models.json and
workflows\ are shared.

It follows the manner of the Rimfolk kit: a workflow exported from ComfyUI with Workflow > Export (API),
with %PROMPT% (and %NEGATIVE%) in its prompt boxes; pictures that carry their subject and style in their
name; a run that can be stopped and taken up again (the same -Run: what is there is not painted twice).

  .\Run-StyleSearch.cmd                           everything that is ready
  .\Run-StyleSearch.cmd -PromptsOnly              write prompts.md and prompts.csv, ask ComfyUI nothing
  .\Run-StyleSearch.cmd -Model flux1-dev -Style woodcut,shadow-play
  .\Run-StyleSearch.cmd -Loras                    also every LoRA variant whose LoRA file ComfyUI has
  .\Run-StyleSearch.cmd -Style woodcut+durer      one LoRA variant: the words of a style, painted with a ready-made LoRA
  .\Run-StyleSearch.cmd -Set woodcut              the set in sets\woodcut\
  .\Run-StyleSearch.cmd -Run 261228-1900          go on with that run, or rebuild its sheets
  .\Run-StyleSearch.cmd -Server http://127.0.0.1:8188

Nothing has to be installed: Windows PowerShell 5.1 is enough. The only thing it changes in ComfyUI is
its queue (it adds jobs, and takes its own waiting jobs out again when it is stopped).
#>
param(
    [string]$Server = '',
    [string[]]$Model = @(),
    [string[]]$Style = @(),
    [string[]]$Subject = @(),
    [int]$Count = 1,
    [string]$Out = '',
    [string]$Run = '',
    [string]$Set = '',
    [int]$StallMinutes = 30,
    [switch]$Loras,
    [switch]$PromptsOnly,
    [switch]$SheetsOnly,
    [switch]$NoWait,
    [switch]$NoPng
)

$ErrorActionPreference = 'Stop'
$Here = Split-Path -Parent $MyInvocation.MyCommand.Path
$Utf8 = New-Object System.Text.UTF8Encoding($false)

function Stop-With([string]$Text) {
    Write-Host ''
    Write-Host $Text -ForegroundColor Red
    exit 1
}

function Split-Names([string[]]$Names) {
    # "-Style a,b" arrives as one string when the script is started through the .cmd file.
    $all = @()
    foreach ($name in $Names) { foreach ($part in ("$name" -split '[,; ]+')) { if ($part) { $all += $part } } }
    return ,$all
}

function Read-JsonFile([string]$Folder, [string]$Name, [string]$What) {
    $path = Join-Path $Folder $Name
    if (-not (Test-Path -LiteralPath $path)) { Stop-With "$Name is not there. It holds $What and belongs in $Folder." }
    try { return ([System.IO.File]::ReadAllText($path, $Utf8) | ConvertFrom-Json) }
    catch { Stop-With "$Name does not read as JSON, so $What cannot be used.`n$($_.Exception.Message)`nA comma too many or a missing quotation mark is the usual cause." }
}

function Clean-Name([string]$Text) { return ($Text -replace '[^A-Za-z0-9-]', '-') }
function Html([string]$Text) { return [System.Net.WebUtility]::HtmlEncode($Text) }
function Csv([string]$Text) { return '"' + ("$Text" -replace '"', '""') + '"' }

# ---------------------------------------------------------------- the data

# A set (-Set <name>) is a trial of its own: its styles.json and subjects.json lie in sets\<name>\ and are read
# in place of the two beside this script; its runs go to out\<name>\. models.json and workflows\ are shared.
$DataFolder = $Here
$SetNote = ''
$PrefixRoot = 'Gravitas/style-search'
if ($Set) {
    $setsFolder = Join-Path $Here 'sets'
    $setNames = @()
    if (Test-Path -LiteralPath $setsFolder) { $setNames = @(Get-ChildItem -LiteralPath $setsFolder -Directory | ForEach-Object { $_.Name }) }
    $found = @($setNames | Where-Object { $_ -eq $Set })
    if ($found.Count -eq 0) {
        $there = 'There are no sets yet.'
        if ($setNames.Count -gt 0) { $there = "The sets are: $($setNames -join ', ')." }
        Stop-With "There is no set called '$Set'. A set is a folder in $setsFolder that holds a styles.json and a subjects.json. $there"
    }
    $Set = "$($found[0])"
    if ((Clean-Name $Set) -ne $Set) { Stop-With "The folder of a set is named with letters, digits and hyphens only, because the name goes into file names; '$Set' is not." }
    $DataFolder = Join-Path $setsFolder $Set
    $SetNote = " of the set '$Set'"
    $PrefixRoot = "Gravitas/style-search/$Set"
}
$subjectsFile = Read-JsonFile $DataFolder 'subjects.json' "the test subjects$SetNote"
$stylesFile = Read-JsonFile $DataFolder 'styles.json' "the styles$SetNote"
$modelsFile = Read-JsonFile $Here 'models.json' 'the models'

# Tints (optional, a list in styles.json): two colours each. The sheets then show every picture as a two-tone print
# in each of them, made by the browser alone: the black of the picture becomes "dark", the white becomes "light".
function Get-Rgb([string]$Hex) {
    $h = $Hex.TrimStart('#')
    if ($h.Length -eq 3) { $h = "$($h[0])$($h[0])$($h[1])$($h[1])$($h[2])$($h[2])" }
    return @([Convert]::ToInt32($h.Substring(0, 2), 16), [Convert]::ToInt32($h.Substring(2, 2), 16), [Convert]::ToInt32($h.Substring(4, 2), 16))
}
$tints = @()
foreach ($tint in @($stylesFile.tints)) {
    if (-not $tint) { continue }
    $name = "$($tint.id)"
    if (-not $name) { $name = "$($tint.label)" }
    foreach ($key in @('dark', 'light')) {
        if ("$($tint.$key)" -notmatch '^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$') { Stop-With "The tint '$name' in styles.json$SetNote needs a colour for '$key', written as #rrggbb (for example #1a1410). It has: '$($tint.$key)'." }
    }
    $label = "$($tint.label)"
    if (-not $label) { $label = $name }
    # The colour of the box under the picture: chosen so that, with the dark layer screened over it, white comes out
    # as exactly "light" and every grey lies on the straight line between the two: (light - dark) / (1 - dark).
    $d = Get-Rgb "$($tint.dark)"; $l = Get-Rgb "$($tint.light)"; $box = @()
    for ($i = 0; $i -lt 3; $i++) {
        $value = 0
        if ($d[$i] -lt 255) { $value = [int][Math]::Round(255.0 * ($l[$i] - $d[$i]) / (255 - $d[$i])) }
        if ($value -lt 0) { $value = 0 }
        $box += $value
    }
    $tints += (New-Object PSObject -Property @{ id = $name; label = $label; dark = "$($tint.dark)"; light = "$($tint.light)"; box = "rgb($($box -join ','))" })
}

$Model = Split-Names $Model
$Style = Split-Names $Style
$Subject = Split-Names $Subject
if ($Count -lt 1) { $Count = 1 }

function Pick-Named($All, [string[]]$Names, [string]$What, [string]$File) {
    if ($Names.Count -eq 0) { return ,@($All) }
    $picked = @()
    foreach ($name in $Names) {
        $found = @($All | Where-Object { $_.id -eq $name })
        if ($found.Count -eq 0) { Stop-With "There is no $What called '$name' in $File. It has: $((@($All | ForEach-Object { $_.id })) -join ', ')." }
        $picked += $found[0]
    }
    return ,$picked
}

# Every style of styles.json and, behind each, its LoRA variants: the same words, painted with a ready-made LoRA
# from the list "loras" in styles.json. A variant is called <style>+<lora>; in file names the + becomes a hyphen.
function Get-AllStyles {
    $all = @()
    foreach ($styleRow in @($stylesFile.styles)) {
        if (-not $styleRow -or -not $styleRow.id) { continue }
        $all += $styleRow
        foreach ($key in @($styleRow.variants)) {
            if (-not $key) { continue }
            $entry = $null
            if ($stylesFile.loras) { $p = $stylesFile.loras.PSObject.Properties["$key"]; if ($p) { $entry = $p.Value } }
            if (-not $entry -or -not $entry.files) { Stop-With "The style '$($styleRow.id)' names the LoRA variant '$key', and styles.json has no entry of that name under loras (or the entry has no files)." }
            $map = New-Object PSObject
            foreach ($f in $entry.files.PSObject.Properties) { $map | Add-Member -NotePropertyName $f.Name -NotePropertyValue @($f.Value) }
            $all += (New-Object PSObject -Property @{
                id = "$($styleRow.id)+$key"; of = "$($styleRow.id)"; label = "$($styleRow.label) + $($entry.label)"
                style = $styleRow.style; style_end = $styleRow.style_end; negative = $styleRow.negative; frames = $styleRow.frames
                settings = $styleRow.settings; loras = $map; page = "$($entry.page)"; about = "$($entry.about)"
            })
        }
    }
    $seen = @{}
    foreach ($row in $all) {
        $clean = Clean-Name "$($row.id)"
        if ($seen.ContainsKey($clean)) { Stop-With "The styles '$($seen[$clean])' and '$($row.id)' of styles.json would both be written as '$clean' in file names. Rename one of them." }
        $seen[$clean] = "$($row.id)"
    }
    return ,$all
}
$allStyles = Get-AllStyles
$allSubjects = @($subjectsFile.subjects)
$plainStyles = @($allStyles | Where-Object { -not $_.of })
$chosen = @()
if ($Style.Count -eq 0) {
    # Without -Style: the plain styles. -Loras adds every variant; the list of prompts always holds them all.
    $chosen = @($plainStyles | ForEach-Object { $_.id })
    if ($Loras -or $PromptsOnly) { $chosen = @($allStyles | ForEach-Object { $_.id }) }
} else {
    foreach ($name in $Style) {
        if (@($allStyles | Where-Object { $_.id -eq $name }).Count -eq 0) {
            $variantNames = @($allStyles | Where-Object { $_.of } | ForEach-Object { $_.id })
            $more = ''
            if ($variantNames.Count -gt 0) { $more = "`nLoRA variants: $($variantNames -join ', ')." }
            Stop-With "There is no style called '$name' in styles.json$SetNote. It has: $((@($plainStyles | ForEach-Object { $_.id })) -join ', ').$more"
        }
        $chosen += $name
        if ($Loras) { $chosen += @($allStyles | Where-Object { $_.of -eq $name } | ForEach-Object { $_.id }) }
    }
}
# In the order of styles.json, so that a variant stands beside its style.
$styles = @($allStyles | Where-Object { $chosen -contains $_.id })
$subjects = Pick-Named @($subjectsFile.subjects) $Subject 'subject' "subjects.json$SetNote"
$models = Pick-Named @($modelsFile.models) $Model 'model' 'models.json'
if ($styles.Count -eq 0) { Stop-With "styles.json$SetNote holds no styles." }
if ($subjects.Count -eq 0) { Stop-With "subjects.json$SetNote holds no subjects." }
if ($models.Count -eq 0) { Stop-With 'models.json holds no models.' }

function Get-Class($SubjectRow) {
    $p = $subjectsFile.classes.PSObject.Properties[$SubjectRow.class]
    if (-not $p) { Stop-With "The subject '$($SubjectRow.id)' is of the class '$($SubjectRow.class)', and subjects.json$SetNote has no such class." }
    return $p.Value
}

# The words of one picture: the style, the frame of the class with the subject in it, the world, the style's end.
function Get-Prompt($StyleRow, $SubjectRow) {
    $class = Get-Class $SubjectRow
    $frame = "$($class.frame)"
    if ($StyleRow.frames) {
        $own = $StyleRow.frames.PSObject.Properties[$SubjectRow.class]
        if ($own -and $own.Value) { $frame = "$($own.Value)" }
    }
    if (-not $frame.Contains('{subject}')) { Stop-With "The frame of the class '$($SubjectRow.class)' (style '$($StyleRow.id)') has no {subject} in it: the subject would not be in the prompt." }
    $parts = @("$($StyleRow.style)", $frame.Replace('{subject}', "$($SubjectRow.subject)"))
    if ($class.world -and $subjectsFile.world) { $parts += "$($subjectsFile.world)" }
    if ($StyleRow.style_end) { $parts += "$($StyleRow.style_end)" }
    $text = (($parts | Where-Object { $_ }) -join ' ')
    # What belongs to the subject and not to the style: its ground, its colour, its mood (how light or dark, how it feels),
    # and its setting (where it is and what is behind it).
    $text = $text.Replace('{ground}', "$($SubjectRow.ground)").Replace('{accent}', "$($SubjectRow.accent)").Replace('{mood}', "$($SubjectRow.mood)").Replace('{setting}', "$($SubjectRow.setting)")
    return ($text -replace '\s+', ' ').Trim()
}

# The LoRAs a style names for a model (a LoRA variant has one).
function Get-Loras($ModelRow, $StyleRow) {
    $list = @()
    if (-not $StyleRow.loras) { return ,$list }
    $p = $StyleRow.loras.PSObject.Properties["$($ModelRow.id)"]
    if (-not $p) { return ,$list }
    foreach ($lora in @($p.Value)) { if ($lora -and $lora.name) { $list += $lora } }
    return ,$list
}

# Does the style name a LoRA for any model at all?
function Test-NamesLora($StyleRow) {
    if (-not $StyleRow.loras) { return $false }
    foreach ($p in $StyleRow.loras.PSObject.Properties) { if (@($p.Value | Where-Object { $_ -and $_.name }).Count -gt 0) { return $true } }
    return $false
}

function Get-Strength($Lora) {
    if ($null -ne $Lora.strength) { return $Lora.strength }
    return 1
}

# A LoRA's trigger words go before the prompt (with ", " between, or with what the LoRA's "join" says).
function Add-Triggers([string]$Prompt, $LoraList) {
    $text = $Prompt
    foreach ($lora in $LoraList) {
        if (-not $lora.trigger) { continue }
        $join = ', '
        if ($null -ne $lora.join) { $join = "$($lora.join)" }
        # A trigger that is the opening of a sentence ("... illustration of") is joined by a space: the prompt then goes on in small letters.
        if ($join -match '^\s*$' -and $text.Length -gt 1) { $text = $text.Substring(0, 1).ToLowerInvariant() + $text.Substring(1) }
        $text = "$($lora.trigger)$join$text"
    }
    return $text
}

function Get-Jobs($ModelRow, $StyleRows, [int]$Many, $SubjectRows) {
    $jobs = New-Object System.Collections.Generic.List[object]
    foreach ($styleRow in $StyleRows) {
        $loraList = Get-Loras $ModelRow $styleRow
        $loraNote = (@($loraList | ForEach-Object { "$($_.name) at $(Get-Strength $_)" }) -join '; ')
        foreach ($subjectRow in $SubjectRows) {
            $class = Get-Class $subjectRow
            for ($n = 1; $n -le $Many; $n++) {
                $name = '{0}_{1}_{2}_{3:00}' -f (Clean-Name $subjectRow.id), (Clean-Name $styleRow.id), (Clean-Name $ModelRow.id), $n
                $negative = ''
                if ($ModelRow.negative) { $negative = "$($styleRow.negative)" }
                $jobs.Add((New-Object PSObject -Property @{
                    Name = $name; Model = $ModelRow.id; Style = $styleRow.id; Subject = $subjectRow.id; Class = $subjectRow.class
                    N = $n; Seed = ([long]$subjectRow.seed + $n - 1); Width = [int]$class.width; Height = [int]$class.height
                    Prompt = (Add-Triggers (Get-Prompt $styleRow $subjectRow) $loraList); Negative = $negative; Lora = $loraNote
                    Id = ''; File = ''; State = 'todo'; Why = ''
                }))
            }
        }
    }
    return ,$jobs
}

# ---------------------------------------------------------------- prompts only

if ($PromptsOnly) {
    $folder = $DataFolder
    if ($Out) { $folder = $Out; New-Item -ItemType Directory -Force -Path $folder | Out-Null }
    $md = New-Object System.Text.StringBuilder
    $csv = New-Object System.Collections.Generic.List[string]
    [void]$md.AppendLine("# The prompts of the style search$SetNote")
    [void]$md.AppendLine('')
    [void]$md.AppendLine('Written by `Run-StyleSearch.ps1 -PromptsOnly` from subjects.json and styles.json. Do not edit: change those files and write it again.')
    [void]$md.AppendLine('')
    [void]$md.AppendLine('A style that names a LoRA is painted only with the models it names one for, and the trigger words of the LoRA are set before each prompt: the prompts of such a style stand here as they are sent. After the prompts of a style come its LoRA variants, if it has any: the same prompts, painted with a ready-made LoRA; they are listed in short. prompts.csv holds every prompt in full, one row for each model where a LoRA is named.')
    $csv.Add('subject,class,style,of,model,lora,strength,width,height,seed,prompt,negative')
    foreach ($styleRow in $styles) {
        # the LoRAs of this style, model by model
        $withLoras = @()
        if ($styleRow.loras) {
            foreach ($modelProp in $styleRow.loras.PSObject.Properties) {
                $list = @($modelProp.Value | Where-Object { $_ -and $_.name })
                if ($list.Count -gt 0) { $withLoras += (New-Object PSObject -Property @{ Model = "$($modelProp.Name)"; List = $list }) }
            }
        }
        $loraLines = @()
        foreach ($entry in $withLoras) {
            $files = (@($entry.List | ForEach-Object { '`' + "$($_.name)" + '` at strength ' + "$(Get-Strength $_)" }) -join ' and ')
            $before = Add-Triggers '' $entry.List
            if ($before) { $before = '`' + $before + '`' } else { $before = 'nothing' }
            $loraLines += "- with ``$($entry.Model)``: LoRA file $files; set before each prompt: $before"
        }
        [void]$md.AppendLine('')
        if ($styleRow.of) {
            # A LoRA variant has the prompts of its style: one block, not twelve prompts again.
            [void]$md.AppendLine("### LoRA variant ``$($styleRow.id)``")
            [void]$md.AppendLine('')
            [void]$md.AppendLine("The prompts of ``$($styleRow.of)``, painted with a LoRA from $($styleRow.page)")
            [void]$md.AppendLine('')
            foreach ($line in $loraLines) { [void]$md.AppendLine($line) }
        } else {
            [void]$md.AppendLine("## $($styleRow.label) (``$($styleRow.id)``)")
            [void]$md.AppendLine('')
            if ($styleRow.about) { [void]$md.AppendLine("$($styleRow.about)"); [void]$md.AppendLine('') }
            if ("$($styleRow.negative)") { [void]$md.AppendLine("Negative, for models that take one: $($styleRow.negative)") }
            else { [void]$md.AppendLine('Negative: none.') }
            if ($loraLines.Count -gt 0) {
                [void]$md.AppendLine('')
                [void]$md.AppendLine('Painted with a LoRA of its own, and only with the models named here:')
                [void]$md.AppendLine('')
                foreach ($line in $loraLines) { [void]$md.AppendLine($line) }
                if ($withLoras.Count -gt 1) { [void]$md.AppendLine(''); [void]$md.AppendLine("The prompts below are those for ``$($withLoras[0].Model)``.") }
            }
        }
        foreach ($subjectRow in $subjects) {
            $class = Get-Class $subjectRow
            $prompt = Get-Prompt $styleRow $subjectRow
            if (-not $styleRow.of) {
                [void]$md.AppendLine('')
                [void]$md.AppendLine("**$($subjectRow.id)** ($($subjectRow.class), $($class.width) x $($class.height), seed $($subjectRow.seed))")
                [void]$md.AppendLine('')
                if ($withLoras.Count -gt 0) {
                    [void]$md.AppendLine("> $(Add-Triggers $prompt $withLoras[0].List)")
                } else {
                    [void]$md.AppendLine("> $prompt")
                    $csv.Add((@((Csv $subjectRow.id), (Csv $subjectRow.class), (Csv $styleRow.id), '""', '""', '""', '""', $class.width, $class.height, $subjectRow.seed, (Csv $prompt), (Csv $styleRow.negative)) -join ','))
                }
            }
            foreach ($entry in $withLoras) {
                $names = (@($entry.List | ForEach-Object { "$($_.name)" }) -join '; ')
                $strengths = (@($entry.List | ForEach-Object { "$(Get-Strength $_)" }) -join '; ')
                $csv.Add((@((Csv $subjectRow.id), (Csv $subjectRow.class), (Csv $styleRow.id), (Csv $styleRow.of), (Csv $entry.Model), (Csv $names), (Csv $strengths), $class.width, $class.height, $subjectRow.seed, (Csv (Add-Triggers $prompt $entry.List)), (Csv $styleRow.negative)) -join ','))
            }
        }
    }
    [System.IO.File]::WriteAllText((Join-Path $folder 'prompts.md'), ($md.ToString() -replace "`r`n", "`n"), $Utf8)
    [System.IO.File]::WriteAllText((Join-Path $folder 'prompts.csv'), (($csv -join "`n") + "`n"), $Utf8)
    $plainCount = @($styles | Where-Object { -not $_.of }).Count
    $variantNote = ''
    if ($styles.Count -gt $plainCount) { $variantNote = ", and $($styles.Count - $plainCount) LoRA variants of them" }
    Write-Host "Written: prompts.md and prompts.csv in $folder (styles: $plainCount, subjects: $($subjects.Count), prompts: $($plainCount * $subjects.Count)$variantNote)."
    exit 0
}

# ---------------------------------------------------------------- the run folder

if (-not $Out) {
    $Out = Join-Path $Here 'out'
    if ($Set) { $Out = Join-Path $Out $Set }
}
if (-not $Run) { $Run = (Get-Date).ToString('yyMMdd-HHmm') }
$Run = Clean-Name $Run
if (-not $Set -and (Test-Path -LiteralPath (Join-Path (Join-Path $Here 'sets') $Run) -PathType Container)) {
    Stop-With "'$Run' is the name of a set, and the runs of that set lie in the folder out\$Run. Give this run another name; or, if the set is meant, write -Set $Run."
}
$RunFolder = Join-Path $Out $Run
$Again = "-Run $Run"                      # what to write to take this run up again
if ($Set) { $Again = "-Set $Set -Run $Run" }
$LogFile = Join-Path $RunFolder 'log.csv'
if ($SheetsOnly -and -not (Test-Path -LiteralPath $RunFolder)) { Stop-With "There is no run called '$Run' in $Out. Name one with -Run; the runs are the folders in there." }

function Is-Whole([string]$Path) {
    # A PNG that is still being written does not end with its closing piece (IEND).
    try {
        $stream = [System.IO.File]::Open($Path, 'Open', 'Read', 'ReadWrite')
        try {
            if ($stream.Length -lt 20) { return $false }
            $tail = New-Object byte[] 12
            [void]$stream.Seek(-12, 'End')
            [void]$stream.Read($tail, 0, 12)
            return ([System.Text.Encoding]::ASCII.GetString($tail, 4, 4) -eq 'IEND')
        } finally { $stream.Close() }
    } catch { return $false }
}

function Picture-Path($Job) { return (Join-Path (Join-Path $RunFolder (Clean-Name $Job.Model)) ($Job.Name + '.png')) }

# ---------------------------------------------------------------- the contact sheets

$SheetCss = @'
body { background: #0f1115; color: #d8d2c4; font-family: Spectral, Georgia, 'Times New Roman', serif; margin: 32px 40px; }
h1, h2, h3, .cap { font-family: Cinzel, 'Trajan Pro', Georgia, serif; font-weight: normal; letter-spacing: .08em; text-transform: uppercase; }
h1 { color: #d9b46a; font-size: 26px; margin: 0 0 4px; }
h2 { color: #d9b46a; font-size: 15px; border-bottom: 1px solid #3a3323; padding-bottom: 6px; margin: 36px 0 14px; }
a { color: #d9b46a; }
p, li, td, th, summary { font-size: 15px; line-height: 1.45; }
.dim { color: #8d8676; }
.row { display: flex; flex-wrap: wrap; gap: 26px 30px; align-items: flex-end; }
.cell { background: #1b1f27; border: 1px solid #2b303b; padding: 12px; }
.cell .cap { font-size: 11px; color: #a79f8d; margin-top: 8px; max-width: 420px; }
.pair { display: flex; gap: 16px; align-items: flex-end; }
.big img { display: block; height: 340px; width: auto; }
.missing { width: 192px; height: 192px; display: flex; align-items: center; justify-content: center; text-align: center; color: #a05a4c; border: 1px dashed #5a3a34; font-size: 12px; padding: 8px; box-sizing: border-box; }
/* the card of the game: 216 x 304, a square picture window of 192, the picture sinking into the dark where the name sits */
.card { position: relative; width: 216px; height: 304px; background: #0c0e12; border: 1px solid #8a6f3c; outline: 1px solid #3a3323; outline-offset: 2px; box-sizing: border-box; }
.card img { position: absolute; left: 11px; top: 11px; width: 192px; height: 192px; object-fit: cover; }
.card .fade { position: absolute; left: 11px; top: 118px; width: 192px; height: 92px; background: linear-gradient(rgba(12,14,18,0), #0c0e12 88%); }
.card .name { position: absolute; left: 0; right: 0; top: 196px; text-align: center; font-family: Cinzel, Georgia, serif; font-size: 14px; letter-spacing: .1em; text-transform: uppercase; color: #e6dcc4; }
.card .text { position: absolute; left: 18px; right: 18px; top: 226px; text-align: center; font-size: 12px; color: #9a927f; }
.card .gem { position: absolute; left: 50%; bottom: 9px; width: 9px; height: 9px; margin-left: -5px; transform: rotate(45deg); background: #d9b46a; }
.niche { width: 150px; height: 200px; border-radius: 75px 75px 0 0; overflow: hidden; border: 1px solid #3a3323; background: #0c0e12; }
.niche img { width: 150px; height: 200px; object-fit: cover; display: block; }
.tile { width: 96px; height: 96px; border: 1px solid #3a3323; background: #0c0e12; }
.tile img { width: 96px; height: 96px; object-fit: cover; display: block; }
.banner img { width: 456px; height: 190px; object-fit: cover; display: block; border: 1px solid #3a3323; }
/* the stage of the fight screen: 1600 x 560 in the game, veiled towards the foot and the sides */
.stage { position: relative; width: 560px; height: 196px; overflow: hidden; }
.stage img { width: 560px; height: 196px; object-fit: cover; display: block; }
.stage .veil { position: absolute; inset: 0; background: linear-gradient(rgba(15,17,21,.2), rgba(15,17,21,.1) 50%, #0f1115 98%), linear-gradient(90deg, #0f1115, transparent 12%, transparent 88%, #0f1115); }
.scene img { width: 304px; height: 208px; object-fit: cover; display: block; border: 1px solid #3a3323; }
table { border-collapse: collapse; }
th { text-align: left; font-weight: normal; color: #a79f8d; padding: 6px 10px; vertical-align: bottom; }
td { padding: 8px 10px; vertical-align: top; border-top: 1px solid #2b303b; }
td.small img { display: block; }
details { margin: 10px 0 0; max-width: 1100px; }
blockquote { margin: 8px 0; padding-left: 14px; border-left: 2px solid #3a3323; color: #b9b2a2; font-size: 14px; }
/* a two-tone print by the browser alone: the picture, made grey, is multiplied onto a coloured box, and a layer of the dark
   colour is screened over both. With the box at (light - dark) / (1 - dark), black comes out as dark and white as light. */
.tint { display: inline-block; position: relative; isolation: isolate; vertical-align: top; line-height: 0; }
.tint img { filter: grayscale(1) contrast(1.15); mix-blend-mode: multiply; }
.tint i { position: absolute; left: 0; top: 0; right: 0; bottom: 0; mix-blend-mode: screen; pointer-events: none; }
.card .tint { position: absolute; left: 11px; top: 11px; width: 192px; height: 192px; }
.card .tint img { left: 0; top: 0; }
.chip { display: inline-block; width: 12px; height: 12px; border: 1px solid #3a3323; margin-right: 3px; vertical-align: -1px; }
.strip { display: flex; flex-wrap: wrap; gap: 14px 18px; align-items: flex-end; padding: 12px 0; border-top: 1px solid #2b303b; }
.strip .who { width: 120px; color: #a79f8d; font-size: 15px; }
.strip figure { margin: 0; }
.strip figcaption { font-size: 11px; color: #8d8676; margin-top: 5px; }
'@

function Game-View($Job, [string]$Source, [string]$Title, $Tint = $null) {
    # The picture as the game would show it, by the class of the subject; with a tint, as a two-tone print in its colours.
    $img = '<img src="' + (Html $Source) + '" alt="">'
    if ($Tint) { $img = '<span class="tint" style="background:' + $Tint.box + '">' + $img + '<i style="background:' + $Tint.dark + '"></i></span>' }
    # A class may name the view it is shown in ("view" in subjects.json); without one, its own name decides.
    $view = "$($Job.Class)"
    $classRow = $subjectsFile.classes.PSObject.Properties[$view]
    if ($classRow -and $classRow.Value.view) { $view = "$($classRow.Value.view)" }
    switch ($view) {
        'card'       { return '<div class="card">' + $img + '<div class="fade"></div><div class="name">' + (Html $Title) + '</div><div class="text">The rules of the card stand here.</div><div class="gem"></div></div>' }
        'figure'     { return '<div class="niche">' + $img + '</div>' }
        'follower'   { return '<div class="niche">' + $img + '</div>' }
        'item'       { return '<div class="tile">' + $img + '</div>' }
        'tile'       { return '<div class="tile">' + $img + '</div>' }
        'niche'      { return '<div class="niche">' + $img + '</div>' }
        'place'      { return '<div class="banner">' + $img + '</div>' }
        'background' { return '<div class="stage">' + $img + '<div class="veil"></div></div>' }
        default      { return '<div class="scene">' + $img + '</div>' }
    }
}

function Page([string]$Title, [string]$Body) {
    return "<!doctype html>`n<html lang=`"en`"><head><meta charset=`"utf-8`"><title>" + (Html $Title) + "</title>`n<style>`n$SheetCss</style></head>`n<body>`n$Body`n</body></html>`n"
}

# Subjects (rows) in some styles (columns), each picture as the game shows it: one table for each class of
# subject, so that the columns of the cards are not as wide as the banners.
function Compare-Table([string]$Title, $ModelRow, $Columns, $Have, [int]$Many) {
    $modelFolder = Clean-Name $ModelRow.id
    $table = New-Object System.Text.StringBuilder
    [void]$table.AppendLine('<p><a href="index.html">All sheets</a></p><h1>' + (Html $Title) + '</h1><p class="dim">' + (Html $ModelRow.label) + ' &middot; run ' + (Html $Run) + ' &middot; every picture at the size the game shows it</p>')
    $heads = New-Object System.Text.StringBuilder
    foreach ($styleRow in $Columns) {
        $head = Html $styleRow.label
        if ($styleRow.of) { $head = '<span class="dim">' + (Html $styleRow.of) + '</span><br>+ ' + (Html ($styleRow.id -replace '^[^+]*\+', '')) }
        [void]$heads.Append('<th>' + $head + '</th>')
    }
    foreach ($classProp in $subjectsFile.classes.PSObject.Properties) {
        $lines = New-Object System.Text.StringBuilder
        foreach ($subjectRow in @($allSubjects | Where-Object { $_.class -eq $classProp.Name })) {
            for ($n = 1; $n -le $Many; $n++) {
                $line = New-Object System.Text.StringBuilder
                $any = $false
                foreach ($styleRow in $Columns) {
                    $job = $Have["$($styleRow.id)|$($subjectRow.id)|$n"]
                    if ($job) {
                        $any = $true
                        $source = $modelFolder + '/' + $job.Name + '.png'
                        [void]$line.Append('<td class="small"><a href="' + $source + '">' + (Game-View $job $source $subjectRow.id) + '</a></td>')
                    } else { [void]$line.Append('<td class="dim">none</td>') }
                }
                if ($any) { [void]$lines.AppendLine('<tr><th>' + (Html $subjectRow.id) + '</th>' + $line.ToString() + '</tr>') }
            }
        }
        if ($lines.Length -eq 0) { continue }
        [void]$table.AppendLine('<h2>' + (Html $classProp.Value.label) + '</h2>')
        [void]$table.AppendLine('<table><tr><th></th>' + $heads.ToString() + '</tr>')
        [void]$table.Append($lines.ToString())
        [void]$table.AppendLine('</table>')
    }
    return $table.ToString()
}

# Every picture as it was painted and, beside it, as a two-tone print in each tint of styles.json.
function Tint-Page($ModelRow, $Columns, $Have, [int]$Many) {
    $modelFolder = Clean-Name $ModelRow.id
    $page = New-Object System.Text.StringBuilder
    [void]$page.AppendLine('<p><a href="index.html">All sheets</a></p><h1>Every picture in each tint</h1><p class="dim">' + (Html $ModelRow.label) + ' &middot; run ' + (Html $Run) + ' &middot; every picture at the size the game shows it</p>')
    [void]$page.AppendLine('<p class="dim" style="max-width: 980px">First in each row is the picture as it was painted. After it comes the same picture as a two-tone print in each tint: the black of the picture becomes the dark colour of the tint, the white becomes the light one, and greys fall between. The browser does this while it draws the page (three lines of CSS), as the game could; the picture files are not changed. If a style holds in every tint, its pictures can be painted in plain black and white, and the game gives every card the same ground and ink.</p>')
    [void]$page.Append('<p class="dim">The tints:')
    foreach ($tint in $tints) { [void]$page.Append(' &nbsp; <span class="chip" style="background:' + $tint.dark + '"></span><span class="chip" style="background:' + $tint.light + '"></span> ' + (Html $tint.label)) }
    [void]$page.AppendLine('</p>')
    foreach ($styleRow in $Columns) {
        [void]$page.AppendLine('<h2>' + (Html $styleRow.label) + '</h2>')
        foreach ($subjectRow in $allSubjects) {
            for ($n = 1; $n -le $Many; $n++) {
                $job = $Have["$($styleRow.id)|$($subjectRow.id)|$n"]
                if (-not $job) { continue }
                $source = $modelFolder + '/' + $job.Name + '.png'
                [void]$page.Append('<div class="strip"><div class="who">' + (Html $subjectRow.id) + '</div>')
                [void]$page.Append('<figure><a href="' + $source + '">' + (Game-View $job $source $subjectRow.id) + '</a><figcaption>as painted</figcaption></figure>')
                foreach ($tint in $tints) { [void]$page.Append('<figure>' + (Game-View $job $source $subjectRow.id $tint) + '<figcaption>' + (Html $tint.label) + '</figcaption></figure>') }
                [void]$page.AppendLine('</div>')
            }
        }
    }
    return $page.ToString()
}

function Write-Sheets($CurrentJobs) {
    # The sheets show everything the run's folder holds: also what an earlier start of the same run painted,
    # and LoRA variants beside their styles. What failed in this start is shown with its reason.
    $now = @{}
    foreach ($job in $CurrentJobs) { $now[$job.Name] = $job }
    $many = $Count
    foreach ($file in @(Get-ChildItem -LiteralPath $RunFolder -Recurse -Filter '*.png' -ErrorAction SilentlyContinue)) {
        if ($file.BaseName -match '_(\d\d)$') { $n = [int]$Matches[1]; if ($n -gt $many) { $many = $n } }
    }
    $made = @()
    $index = New-Object System.Text.StringBuilder
    $what = 'Style search'
    if ($Set) { $what = "Style search, set $Set" }
    [void]$index.AppendLine('<h1>' + (Html $what) + ': run ' + (Html $Run) + '</h1>')
    [void]$index.AppendLine('<p class="dim">Each sheet shows the test subjects in one style from one model: large, and as the game would show them. The comparisons show the styles side by side, a LoRA variant next to the style whose words it paints.</p>')
    foreach ($modelRow in @($modelsFile.models)) {
        $mine = @()
        foreach ($job in (Get-Jobs $modelRow $allStyles $many $allSubjects)) {
            if ($now.ContainsKey($job.Name)) { $job = $now[$job.Name] }
            $job | Add-Member -NotePropertyName There -NotePropertyValue (Test-Path -LiteralPath (Picture-Path $job)) -Force
            if ($job.There -or $job.Why) { $mine += $job }
        }
        if (@($mine | Where-Object { $_.There }).Count -eq 0) { continue }
        $modelFolder = Clean-Name $modelRow.id
        [void]$index.AppendLine('<h2>' + (Html $modelRow.label) + '</h2><ul>')

        # one sheet per style
        foreach ($styleRow in $allStyles) {
            $rows = @($mine | Where-Object { $_.Style -eq $styleRow.id })
            if (@($rows | Where-Object { $_.There }).Count -eq 0) { continue }
            $body = New-Object System.Text.StringBuilder
            [void]$body.AppendLine('<p><a href="index.html">All sheets</a> &middot; <a href="compare_' + $modelFolder + '.html">all styles side by side</a></p>')
            [void]$body.AppendLine('<h1>' + (Html $styleRow.label) + '</h1><p class="dim">' + (Html $modelRow.label) + ' &middot; run ' + (Html $Run) + '</p>')
            if ($styleRow.about) { [void]$body.AppendLine('<p style="max-width: 900px">' + (Html $styleRow.about) + '</p>') }
            $with = Get-Loras $modelRow $styleRow
            if ($with.Count -gt 0) {
                $what = (@($with | ForEach-Object { "$($_.name) at strength $(Get-Strength $_)" }) -join ', ')
                if ($styleRow.of) {
                    [void]$body.AppendLine('<p class="dim">A LoRA variant: the words of <a href="sheet_' + (Clean-Name $styleRow.of) + '_' + $modelFolder + '.html">' + (Html $styleRow.of) + '</a>, painted with ' + (Html $what) + '. <a href="' + (Html $styleRow.page) + '">Where the LoRA comes from</a>.</p>')
                } else {
                    [void]$body.AppendLine('<p class="dim">Painted with the LoRA ' + (Html $what) + '.</p>')
                }
            }
            $extra = ''
            if ($styleRow.settings) { $extra = '<blockquote>Settings of this style: ' + (Html ((@($styleRow.settings.PSObject.Properties | ForEach-Object { "$($_.Name) $($_.Value)" })) -join ', ')) + '</blockquote>' }
            [void]$body.AppendLine('<details><summary>The words of this style</summary><blockquote>' + (Html $styleRow.style) + '</blockquote><blockquote>' + (Html $styleRow.style_end) + '</blockquote><blockquote>Negative: ' + (Html $styleRow.negative) + '</blockquote>' + $extra + '</details>')
            foreach ($classProp in $subjectsFile.classes.PSObject.Properties) {
                $ofClass = @($rows | Where-Object { $_.Class -eq $classProp.Name })
                if ($ofClass.Count -eq 0) { continue }
                [void]$body.AppendLine('<h2>' + (Html $classProp.Value.label) + '</h2><div class="row">')
                foreach ($job in $ofClass) {
                    $source = $modelFolder + '/' + $job.Name + '.png'
                    [void]$body.Append('<div class="cell">')
                    if (Test-Path -LiteralPath (Picture-Path $job)) {
                        [void]$body.Append('<div class="pair"><a class="big" href="' + $source + '"><img src="' + $source + '" alt=""></a>' + (Game-View $job $source $job.Subject) + '</div>')
                    } else {
                        $why = 'not painted'
                        if ($job.Why) { $why = $job.Why }
                        [void]$body.Append('<div class="missing">' + (Html $why) + '</div>')
                    }
                    [void]$body.AppendLine('<div class="cap">' + (Html $job.Subject) + ' &middot; seed ' + $job.Seed + '</div></div>')
                }
                [void]$body.AppendLine('</div>')
            }
            $file = 'sheet_' + (Clean-Name $styleRow.id) + '_' + $modelFolder + '.html'
            [System.IO.File]::WriteAllText((Join-Path $RunFolder $file), (Page ($styleRow.label + ', ' + $modelRow.label) $body.ToString()), $Utf8)
            [void]$index.AppendLine('<li><a href="' + $file + '">' + (Html $styleRow.label) + '</a></li>')
            $made += $file
            if (-not $NoPng) { Write-PngSheet $rows ($styleRow.label + ' / ' + $modelRow.label) (Join-Path $RunFolder ('sheet_' + (Clean-Name $styleRow.id) + '_' + $modelFolder + '.png')) }
        }

        # side by side, at the size of the game: every style and variant that has a picture, in the order of styles.json,
        # so that a LoRA variant stands beside its style; and each style alone with its variants, which is the page to judge a LoRA by
        $have = @{}
        foreach ($job in $mine) { if ($job.There) { $have["$($job.Style)|$($job.Subject)|$($job.N)"] = $job } }
        $columns = @()
        foreach ($styleRow in $allStyles) { if (@($mine | Where-Object { $_.Style -eq $styleRow.id -and $_.There }).Count -gt 0) { $columns += $styleRow } }
        foreach ($base in @($columns | Where-Object { -not $_.of })) {
            $group = @($columns | Where-Object { $_.id -eq $base.id -or $_.of -eq $base.id })
            if ($group.Count -lt 2) { continue }
            $file = 'compare_' + (Clean-Name $base.id) + '_' + $modelFolder + '.html'
            $text = Compare-Table ($base.label + ' beside its LoRA variants') $modelRow $group $have $many
            [System.IO.File]::WriteAllText((Join-Path $RunFolder $file), (Page ($base.label + ' and its LoRA variants, ' + $modelRow.label) $text), $Utf8)
            [void]$index.AppendLine('<li><a href="' + $file + '">' + (Html $base.label) + ' beside its LoRA variants</a></li>')
            $made += $file
        }
        $file = 'compare_' + $modelFolder + '.html'
        $text = Compare-Table 'All styles side by side' $modelRow $columns $have $many
        [System.IO.File]::WriteAllText((Join-Path $RunFolder $file), (Page ('All styles, ' + $modelRow.label) $text), $Utf8)
        [void]$index.AppendLine('<li><a href="' + $file + '">All styles side by side</a></li>')
        $made += $file
        if ($tints.Count -gt 0) {
            $file = 'tints_' + $modelFolder + '.html'
            $text = Tint-Page $modelRow $columns $have $many
            [System.IO.File]::WriteAllText((Join-Path $RunFolder $file), (Page ('Tints, ' + $modelRow.label) $text), $Utf8)
            [void]$index.AppendLine('<li><a href="' + $file + '">Every picture as a two-tone print in each tint</a></li>')
            $made += $file
        }
        [void]$index.AppendLine('</ul>')
    }
    $failed = @($CurrentJobs | Where-Object { $_.State -eq 'failed' })
    if ($failed.Count -gt 0) {
        [void]$index.AppendLine('<h2>Not painted</h2><ul>')
        foreach ($job in $failed) { [void]$index.AppendLine('<li>' + (Html $job.Name) + ': ' + (Html $job.Why) + '</li>') }
        [void]$index.AppendLine('</ul>')
    }
    [System.IO.File]::WriteAllText((Join-Path $RunFolder 'index.html'), (Page ('Style search ' + $Run) $index.ToString()), $Utf8)
    return ,$made
}

$script:PngSheets = $true
function Write-PngSheet($Rows, [string]$Title, [string]$Path) {
    # The sheet as one picture, to send or to keep. It needs System.Drawing, which Windows has. If it fails, the HTML sheets stand.
    if (-not $script:PngSheets) { return }
    try {
        Add-Type -AssemblyName System.Drawing
        $there = @($Rows | Where-Object { Test-Path -LiteralPath (Picture-Path $_) })
        if ($there.Count -eq 0) { return }
        $columns = 4; $box = 400; $gap = 20; $label = 34; $top = 70
        $lines = [int][Math]::Ceiling($there.Count / $columns)
        $width = $gap + $columns * ($box + $gap)
        $height = $top + $lines * ($box + $label + $gap)
        $sheet = New-Object System.Drawing.Bitmap $width, $height
        $g = [System.Drawing.Graphics]::FromImage($sheet)
        try {
            $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
            $g.Clear([System.Drawing.Color]::FromArgb(15, 17, 21))
            $titleFont = New-Object System.Drawing.Font 'Georgia', 22
            $smallFont = New-Object System.Drawing.Font 'Georgia', 12
            $gold = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(217, 180, 106))
            $grey = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(167, 159, 141))
            $g.DrawString($Title, $titleFont, $gold, [single]$gap, [single]18)
            for ($i = 0; $i -lt $there.Count; $i++) {
                $x = $gap + ($i % $columns) * ($box + $gap)
                $y = $top + [int][Math]::Floor($i / $columns) * ($box + $label + $gap)
                $picture = [System.Drawing.Image]::FromFile((Picture-Path $there[$i]))
                try {
                    $scale = [Math]::Min($box / $picture.Width, $box / $picture.Height)
                    $w = [int]($picture.Width * $scale); $h = [int]($picture.Height * $scale)
                    $g.DrawImage($picture, [int]($x + ($box - $w) / 2), [int]($y + ($box - $h) / 2), $w, $h)
                } finally { $picture.Dispose() }
                $g.DrawString($there[$i].Subject, $smallFont, $grey, [single]$x, [single]($y + $box + 6))
            }
        } finally { $g.Dispose() }
        $sheet.Save($Path, [System.Drawing.Imaging.ImageFormat]::Png)
        $sheet.Dispose()
    } catch {
        $script:PngSheets = $false
        Write-Host "  (The sheets could not be written as PNG pictures here: $($_.Exception.Message) The HTML sheets are complete without them.)" -ForegroundColor DarkGray
    }
}

function Read-Log {
    # name -> the last line the log has for it
    $known = @{}
    if (Test-Path -LiteralPath $LogFile) {
        try { foreach ($line in @(Import-Csv -LiteralPath $LogFile)) { if ($line.name) { $known[$line.name] = $line } } }
        catch { Write-Host "  (log.csv of this run does not read; it is not used: $($_.Exception.Message))" -ForegroundColor DarkGray }
    }
    return $known
}

function Add-Log($Job) {
    if (-not (Test-Path -LiteralPath $LogFile)) { [System.IO.File]::WriteAllText($LogFile, "name,model,style,subject,n,seed,width,height,prompt_id,prompt,negative,lora`n", $Utf8) }
    $line = (@((Csv $Job.Name), (Csv $Job.Model), (Csv $Job.Style), (Csv $Job.Subject), $Job.N, $Job.Seed, $Job.Width, $Job.Height, (Csv $Job.Id), (Csv $Job.Prompt), (Csv $Job.Negative), (Csv $Job.Lora)) -join ',')
    [System.IO.File]::AppendAllText($LogFile, $line + "`n", $Utf8)
}

if ($SheetsOnly) {
    $sheets = Write-Sheets @()
    if ($sheets.Count -eq 0) { Stop-With "The run '$Run' holds no pictures, so there is nothing to lay out." }
    Write-Host "Written again: $($sheets.Count) sheets. Open $(Join-Path $RunFolder 'index.html')"
    exit 0
}

# ---------------------------------------------------------------- ComfyUI

Add-Type -AssemblyName System.Net.Http
$script:Client = New-Object System.Net.Http.HttpClient
$script:Client.Timeout = [TimeSpan]::FromSeconds(120)

function Inner-Message($Exception) {
    $e = $Exception
    while ($e.InnerException) { $e = $e.InnerException }
    return $e.Message
}

function Http-Get([string]$Url) {
    try {
        $response = $script:Client.GetAsync($Url).GetAwaiter().GetResult()
        $text = $response.Content.ReadAsStringAsync().GetAwaiter().GetResult()
        return (New-Object PSObject -Property @{ Ok = [bool]$response.IsSuccessStatusCode; Status = [int]$response.StatusCode; Text = $text })
    } catch { return (New-Object PSObject -Property @{ Ok = $false; Status = 0; Text = (Inner-Message $_.Exception) }) }
}

function Http-Post([string]$Url, [string]$Json) {
    try {
        $content = New-Object System.Net.Http.StringContent($Json, [System.Text.Encoding]::UTF8, 'application/json')
        $response = $script:Client.PostAsync($Url, $content).GetAwaiter().GetResult()
        $text = $response.Content.ReadAsStringAsync().GetAwaiter().GetResult()
        return (New-Object PSObject -Property @{ Ok = [bool]$response.IsSuccessStatusCode; Status = [int]$response.StatusCode; Text = $text })
    } catch { return (New-Object PSObject -Property @{ Ok = $false; Status = 0; Text = (Inner-Message $_.Exception) }) }
}

function From-Json([string]$Text) { try { return ($Text | ConvertFrom-Json) } catch { return $null } }

function Test-Comfy([string]$Address) {
    $answer = Http-Get ($Address.TrimEnd('/') + '/system_stats')
    if (-not $answer.Ok) { return $null }
    $stats = From-Json $answer.Text
    if ($stats -and $stats.system) { return $stats }
    return $null
}

function Find-Server {
    $tried = @()
    foreach ($address in @($Server, "$($modelsFile.server)", 'http://127.0.0.1:8000', 'http://127.0.0.1:8188')) {
        if (-not $address -or ($tried -contains $address)) { continue }
        $tried += $address
        $stats = Test-Comfy $address
        if ($stats) { $script:Server = $address.TrimEnd('/'); return $stats }
    }
    Stop-With ("ComfyUI does not answer. Tried: $($tried -join ', ').`n" +
        "Start ComfyUI and wait until its window shows the canvas, then run this again.`n" +
        "If it listens somewhere else, name the address: Run-StyleSearch.cmd -Server http://127.0.0.1:8188`n" +
        "(the address is what the browser shows when ComfyUI is open; the desktop program uses port 8000).")
}

$script:NodeInfo = @{}
function Get-NodeInfo([string]$Class) {
    if ($script:NodeInfo.ContainsKey($Class)) { return $script:NodeInfo[$Class] }
    $info = $null
    $answer = Http-Get ($script:Server + '/object_info/' + [System.Uri]::EscapeDataString($Class))
    if ($answer.Status -eq 0) { Stop-With "ComfyUI stopped answering at $($script:Server) while its boxes were looked up ($($answer.Text))." }
    if ($answer.Ok) {
        $all = From-Json $answer.Text
        if ($all) { $p = $all.PSObject.Properties[$Class]; if ($p) { $info = $p.Value } }
    }
    $script:NodeInfo[$Class] = $info
    return $info
}

# The values a box offers for one of its inputs (file names, samplers), or nothing if the input is free.
function Get-Choices($Info, [string]$Name) {
    if (-not $Info -or -not $Info.input) { return $null }
    foreach ($part in @('required', 'optional')) {
        $group = $Info.input.$part
        if (-not $group) { continue }
        $p = $group.PSObject.Properties[$Name]
        if (-not $p) { continue }
        $spec = $p.Value
        if ($spec -is [System.Array] -and $spec.Count -gt 0) {
            if ($spec[0] -is [System.Array]) { return ,@($spec[0]) }
            if ("$($spec[0])" -eq 'COMBO' -and $spec.Count -gt 1 -and $spec[1] -and $spec[1].options) { return ,@($spec[1].options) }
        }
        return $null
    }
    return $null
}

# The value ComfyUI lists for a file, also when the file lies in a subfolder of its models folder.
function Find-Choice($Choices, [string]$Name) {
    if ($null -eq $Choices) { return $null }
    foreach ($choice in $Choices) { if ("$choice" -eq $Name) { return "$choice" } }
    foreach ($choice in $Choices) { if ((("$choice" -replace '\\', '/') -split '/')[-1] -eq $Name) { return "$choice" } }
    return $null
}

function Some([object[]]$List, [int]$Most = 10) {
    if ($List.Count -eq 0) { return 'nothing' }
    $text = (@($List | Select-Object -First $Most) -join ', ')
    if ($List.Count -gt $Most) { $text += ", and $($List.Count - $Most) more" }
    return $text
}

function Get-Nodes($Graph) {
    return ,@($Graph.PSObject.Properties | Where-Object { $_.Value -and $_.Value.class_type -and $_.Value.inputs })
}

function Is-Link($Value) { return ($Value -is [System.Array]) }

function Set-Slot($Node, [string]$Name, $Value) {
    $slot = $Node.inputs.PSObject.Properties[$Name]
    if ($slot) { $slot.Value = $Value } else { $Node.inputs | Add-Member -NotePropertyName $Name -NotePropertyValue $Value }
}

# Reads the workflow of a model and decides whether the model is ready. Returns the reasons why it is not.
function Prepare-Model($ModelRow) {
    $problems = New-Object System.Collections.Generic.List[string]
    $notes = New-Object System.Collections.Generic.List[string]
    $ModelRow | Add-Member -NotePropertyName Chosen -NotePropertyValue @{} -Force
    $ModelRow | Add-Member -NotePropertyName Text -NotePropertyValue '' -Force
    $path = Join-Path $Here "$($ModelRow.workflow)"
    if (-not (Test-Path -LiteralPath $path)) {
        $how = "Open the template in ComfyUI, write %PROMPT% into its prompt box, choose Workflow > Export (API) and save the file as $($ModelRow.workflow) beside this script."
        if ($ModelRow.template) { $how = "The template is called: $($ModelRow.template). " + $how }
        $problems.Add("its workflow file $($ModelRow.workflow) is not there. $how")
        return (New-Object PSObject -Property @{ Problems = $problems; Notes = $notes })
    }
    $text = [System.IO.File]::ReadAllText($path, $Utf8)
    $graph = From-Json $text
    if (-not $graph) { $problems.Add("$($ModelRow.workflow) does not read as JSON."); return (New-Object PSObject -Property @{ Problems = $problems; Notes = $notes }) }
    if ($graph.PSObject.Properties['nodes']) {
        $problems.Add("$($ModelRow.workflow) is a saved workflow, not an exported one. In ComfyUI choose Workflow > Export (API), not Save. (If the menu has no Export (API), switch on the developer mode in ComfyUI's settings.)")
        return (New-Object PSObject -Property @{ Problems = $problems; Notes = $notes })
    }
    $nodes = Get-Nodes $graph
    if ($nodes.Count -eq 0) { $problems.Add("$($ModelRow.workflow) holds no boxes."); return (New-Object PSObject -Property @{ Problems = $problems; Notes = $notes }) }
    if (-not $text.Contains('%PROMPT%')) { $problems.Add("$($ModelRow.workflow) has no %PROMPT% in it. Write %PROMPT% into the box that holds the prompt, and export again.") }
    if ($ModelRow.negative -and -not $text.Contains('%NEGATIVE%')) { $notes.Add("the model takes a negative prompt, and $($ModelRow.workflow) has no %NEGATIVE% in it: the negative words of the styles are not used.") }
    if (-not $ModelRow.negative -and $text.Contains('%NEGATIVE%')) { $notes.Add("$($ModelRow.workflow) has a %NEGATIVE% box, and models.json says this model takes no negative prompt: the box is left empty.") }
    if (@($nodes | Where-Object { $_.Value.class_type -match 'Latent' -and $_.Value.inputs.PSObject.Properties['width'] -and $_.Value.inputs.PSObject.Properties['height'] }).Count -eq 0) {
        $notes.Add("no box with a width and a height was found in $($ModelRow.workflow): every picture comes in the size the workflow has, whatever its class.")
    }
    if (@($nodes | Where-Object { $_.Value.inputs.PSObject.Properties['filename_prefix'] }).Count -eq 0) { $problems.Add("$($ModelRow.workflow) has no box that saves the picture (Save Image).") }

    foreach ($entry in $nodes) {
        $node = $entry.Value
        $info = Get-NodeInfo "$($node.class_type)"
        if (-not $info) {
            $problems.Add("this ComfyUI has no box of the kind '$($node.class_type)', which the workflow uses. Update ComfyUI, or install the pack that brings this box.")
            continue
        }
        foreach ($slot in @($node.inputs.PSObject.Properties)) {
            if (Is-Link $slot.Value) { continue }
            $value = $slot.Value
            # settings of the model come first, so that they are checked too
            if ($ModelRow.settings) { $s = $ModelRow.settings.PSObject.Properties[$slot.Name]; if ($s) { $value = $s.Value } }
            $choices = Get-Choices $info $slot.Name
            if ($null -eq $choices) { continue }
            $wanted = @()
            if ($ModelRow.files) { $f = $ModelRow.files.PSObject.Properties[$slot.Name]; if ($f) { $wanted = @($f.Value) } }
            $picked = $null
            foreach ($candidate in $wanted) { $picked = Find-Choice $choices "$candidate"; if ($null -ne $picked) { break } }
            if ($null -eq $picked -and ($choices -contains $value)) { $picked = $value }
            if ($null -ne $picked) {
                if ($wanted.Count -gt 0) { $ModelRow.Chosen[$slot.Name] = $picked }
                continue
            }
            if ($wanted.Count -gt 0) {
                $problems.Add("the box '$($node.class_type)' needs a file for '$($slot.Name)', and ComfyUI has none of: $($wanted -join ', '). It has: $(Some $choices). Download the file into ComfyUI's models folder, or put the name of the file you have first in models.json (files > $($slot.Name)).")
            } else {
                $problems.Add("the box '$($node.class_type)' is set to '$value' for '$($slot.Name)', which this ComfyUI does not offer. It offers: $(Some $choices).")
            }
        }
    }
    $ModelRow.Text = $text
    return (New-Object PSObject -Property @{ Problems = $problems; Notes = $notes })
}

function Id-Order([string]$Id) {
    $number = 0
    if ([int]::TryParse(($Id -replace '^.*[^0-9]', ''), [ref]$number)) { return $number }
    return 0
}

function Lora-File($ModelRow, $Lora) {
    # The name as ComfyUI lists it (it may lie in a subfolder), found when the styles of the model were chosen.
    if ($ModelRow.LoraFiles -and $ModelRow.LoraFiles.ContainsKey("$($Lora.name)")) { return $ModelRow.LoraFiles["$($Lora.name)"] }
    return "$($Lora.name)"
}

# One job as ComfyUI wants it: the workflow with the words, the seed, the size, the file name and the settings filled in.
function Build-Graph($ModelRow, $StyleRow, $Job) {
    $graph = $ModelRow.Text | ConvertFrom-Json
    $nodes = Get-Nodes $graph
    $loras = Get-Loras $ModelRow $StyleRow
    $prompt = $Job.Prompt        # the LoRAs' trigger words are in it already

    foreach ($entry in $nodes) {
        $node = $entry.Value
        foreach ($slot in @($node.inputs.PSObject.Properties)) {
            if (Is-Link $slot.Value) { continue }
            if ($slot.Value -is [string]) {
                if ($slot.Value.Contains('%PROMPT%')) { $slot.Value = $slot.Value.Replace('%PROMPT%', $prompt) }
                if ($slot.Value.Contains('%NEGATIVE%')) { $slot.Value = $slot.Value.Replace('%NEGATIVE%', $Job.Negative) }
            }
            if ($slot.Name -eq 'seed' -or $slot.Name -eq 'noise_seed') { $slot.Value = $Job.Seed }
            if ($slot.Name -eq 'filename_prefix') { $slot.Value = "$PrefixRoot/$Run/$(Clean-Name $Job.Model)/$($Job.Name)" }
            foreach ($set in @($ModelRow.settings, $StyleRow.settings)) {
                if ($set) { $s = $set.PSObject.Properties[$slot.Name]; if ($s) { $slot.Value = $s.Value } }
            }
            if ($ModelRow.Chosen.ContainsKey($slot.Name)) { $slot.Value = $ModelRow.Chosen[$slot.Name] }
        }
        # The size goes onto the box that makes the empty picture, even where another box fed it before.
        if ($node.class_type -match 'Latent' -and $node.inputs.PSObject.Properties['width'] -and $node.inputs.PSObject.Properties['height']) {
            Set-Slot $node 'width' $Job.Width
            Set-Slot $node 'height' $Job.Height
        }
    }

    # LoRAs: the boxes the workflow has are filled in their order; one the style does not use is set to nothing,
    # so that a LoRA left in the workflow cannot colour a style that names none.
    $boxes = @($nodes | Where-Object { $_.Value.class_type -eq 'LoraLoader' -or $_.Value.class_type -eq 'LoraLoaderModelOnly' } | Sort-Object { Id-Order $_.Name })
    for ($i = 0; $i -lt $boxes.Count; $i++) {
        $inputs = $boxes[$i].Value.inputs
        if ($i -lt $loras.Count) {
            Set-Slot $boxes[$i].Value 'lora_name' (Lora-File $ModelRow $loras[$i])
            foreach ($name in @('strength_model', 'strength_clip')) { if ($inputs.PSObject.Properties[$name]) { Set-Slot $boxes[$i].Value $name (Get-Strength $loras[$i]) } }
        } else {
            foreach ($name in @('strength_model', 'strength_clip')) { if ($inputs.PSObject.Properties[$name]) { Set-Slot $boxes[$i].Value $name 0 } }
        }
    }
    # More LoRAs than boxes: a box is set in behind the box that loads the model.
    for ($i = $boxes.Count; $i -lt $loras.Count; $i++) {
        $source = @($nodes | Where-Object { $_.Value.class_type -match '^(UNETLoader|UnetLoaderGGUF|CheckpointLoaderSimple)$' } | Select-Object -First 1)
        if ($source.Count -eq 0) {
            Write-Host "  The LoRA $($loras[$i].name) could not be set into the workflow of $($ModelRow.id) (no box that loads the model was found). Add a LoRA box to the workflow yourself and export it again." -ForegroundColor Yellow
            break
        }
        $from = $source[0].Name
        if ($i -gt 0 -and $graph.PSObject.Properties["lora-$i"]) { $from = "lora-$i" }
        $newId = "lora-$($i + 1)"
        foreach ($entry in (Get-Nodes $graph)) {
            foreach ($slot in @($entry.Value.inputs.PSObject.Properties)) {
                if ((Is-Link $slot.Value) -and "$($slot.Value[0])" -eq $from -and [int]$slot.Value[1] -eq 0) { $slot.Value = @($newId, 0) }
            }
        }
        $box = New-Object PSObject -Property @{ class_type = 'LoraLoaderModelOnly'; inputs = (New-Object PSObject -Property @{ model = @($from, 0); lora_name = (Lora-File $ModelRow $loras[$i]); strength_model = (Get-Strength $loras[$i]) }) }
        $graph | Add-Member -NotePropertyName $newId -NotePropertyValue $box
    }
    return $graph
}

# What ComfyUI said when it refused a job, in one line.
function Error-Of([string]$Text) {
    $answer = From-Json $Text
    if (-not $answer) { if ($Text.Length -gt 300) { return $Text.Substring(0, 300) }; return $Text }
    $parts = @()
    if ($answer.error) { if ($answer.error.message) { $parts += "$($answer.error.message)" } else { $parts += "$($answer.error)" } }
    if ($answer.node_errors) {
        foreach ($p in $answer.node_errors.PSObject.Properties) {
            foreach ($e in @($p.Value.errors)) {
                $line = "box $($p.Name) ($($p.Value.class_type)): $($e.message)"
                if ($e.details) { $line += " ($($e.details))" }
                $parts += $line
            }
        }
    }
    if ($parts.Count -eq 0) { return $Text }
    return ($parts -join '; ')
}

function Queue-Ids {
    $ids = @{}
    $answer = Http-Get ($script:Server + '/queue')
    if (-not $answer.Ok) { return $null }
    $queue = From-Json $answer.Text
    if (-not $queue) { return $null }
    foreach ($list in @($queue.queue_running, $queue.queue_pending)) { foreach ($item in @($list)) { if ($item -and $item.Count -gt 1) { $ids["$($item[1])"] = $true } } }
    return $ids
}

# Fetches the picture of a finished job. Returns '' when it is done, a reason when it failed, $null while it is not finished.
function Collect-Job($Job) {
    $answer = Http-Get ($script:Server + '/history/' + $Job.Id)
    if ($answer.Status -eq 0) { return $null }
    $history = From-Json $answer.Text
    if (-not $history) { return $null }
    $p = $history.PSObject.Properties[$Job.Id]
    if (-not $p) { return $null }
    $entry = $p.Value
    if ($entry.status -and "$($entry.status.status_str)" -eq 'error') {
        $why = 'ComfyUI reported an error'
        foreach ($message in @($entry.status.messages)) {
            if ($message -and $message.Count -gt 1 -and "$($message[0])" -eq 'execution_error') { $why = "the box '$($message[1].node_type)' failed: $($message[1].exception_message)".Trim() }
        }
        return $why
    }
    $image = $null
    if ($entry.outputs) {
        foreach ($output in $entry.outputs.PSObject.Properties) {
            foreach ($candidate in @($output.Value.images)) {
                if (-not $candidate -or -not $candidate.filename) { continue }
                if (-not $image -or ("$($candidate.type)" -eq 'output' -and "$($image.type)" -ne 'output')) { $image = $candidate }
            }
        }
    }
    if (-not $image) {
        if ($entry.status -and $entry.status.completed) { return 'ComfyUI finished the job and saved no picture (does the workflow end in a Save Image box?)' }
        return $null
    }
    $url = $script:Server + '/view?filename=' + [System.Uri]::EscapeDataString("$($image.filename)") + '&subfolder=' + [System.Uri]::EscapeDataString("$($image.subfolder)") + '&type=' + [System.Uri]::EscapeDataString("$($image.type)")
    try {
        $response = $script:Client.GetAsync($url).GetAwaiter().GetResult()
        if (-not $response.IsSuccessStatusCode) { return "the picture could not be fetched from ComfyUI (answer $([int]$response.StatusCode))" }
        $bytes = $response.Content.ReadAsByteArrayAsync().GetAwaiter().GetResult()
    } catch { return "the picture could not be fetched from ComfyUI ($(Inner-Message $_.Exception))" }
    $target = Picture-Path $Job
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $target) | Out-Null
    [System.IO.File]::WriteAllBytes($target, $bytes)
    if (-not (Is-Whole $target)) { Remove-Item -LiteralPath $target -Force; return 'what ComfyUI sent is not a whole PNG picture' }
    return ''
}

# ---------------------------------------------------------------- the run

$stats = Find-Server
$device = ''
if ($stats.devices -and @($stats.devices).Count -gt 0) {
    $d = @($stats.devices)[0]
    $device = "$($d.name)"
    if ($d.vram_total) { $device += (', {0:0.#} GB of video memory' -f ($d.vram_total / 1GB)) }
}
Write-Host "ComfyUI $($stats.system.comfyui_version) answers at $($script:Server). $device"
Write-Host ''

# Styles that all name a LoRA are painted only with the models they name one for: the other models need not be looked at.
$loraModels = @{}
foreach ($styleRow in $styles) {
    if (-not $styleRow.loras) { continue }
    foreach ($p in $styleRow.loras.PSObject.Properties) { if (@($p.Value | Where-Object { $_ -and $_.name }).Count -gt 0) { $loraModels["$($p.Name)"] = $true } }
}
if ($Model.Count -eq 0 -and @($styles | Where-Object { -not (Test-NamesLora $_) }).Count -eq 0) {
    $narrow = @($models | Where-Object { $loraModels.ContainsKey("$($_.id)") })
    if ($narrow.Count -eq 0) { Stop-With "The styles asked for name a LoRA for: $((@($loraModels.Keys)) -join ', '). models.json has no model of that name; it has: $((@($models | ForEach-Object { $_.id })) -join ', ')." }
    $models = $narrow
}

$ready = @()
$notReady = @()
foreach ($modelRow in $models) {
    $check = Prepare-Model $modelRow
    if ($check.Problems.Count -eq 0) {
        $ready += $modelRow
        Write-Host "Ready: $($modelRow.label) ($($modelRow.id))" -ForegroundColor Green
        foreach ($name in $modelRow.Chosen.Keys) { Write-Host "  $name = $($modelRow.Chosen[$name])" -ForegroundColor DarkGray }
    } else {
        $notReady += $modelRow
        Write-Host "Not ready: $($modelRow.label) ($($modelRow.id))" -ForegroundColor Yellow
        foreach ($problem in $check.Problems) { Write-Host "  - $problem" }
    }
    foreach ($note in $check.Notes) { Write-Host "  Note: $note" -ForegroundColor DarkGray }
}
Write-Host ''
if ($ready.Count -eq 0) { Stop-With 'No model is ready, so nothing was sent to ComfyUI. The reasons stand above; STYLE-SEARCH.md says how to make a model ready.' }

# Which styles each ready model paints. A style that names a LoRA (its own, or as a LoRA variant) is painted only
# with the models it names one for, and only if ComfyUI has the file: without the LoRA the picture would say nothing about it.
$stylesFor = @{}
$skippedCount = 0
foreach ($modelRow in $ready) {
    $modelRow | Add-Member -NotePropertyName LoraFiles -NotePropertyValue @{} -Force
    $list = @()
    $choices = $null
    $asked = $false
    $missing = New-Object System.Collections.Specialized.OrderedDictionary
    $forOthers = @()
    foreach ($styleRow in $styles) {
        $wanted = Get-Loras $modelRow $styleRow
        if ($wanted.Count -eq 0 -and (Test-NamesLora $styleRow)) { $forOthers += "$($styleRow.id)"; continue }
        $lacking = @()
        if ($wanted.Count -gt 0) {
            if (-not $asked) { $choices = Get-Choices (Get-NodeInfo 'LoraLoaderModelOnly') 'lora_name'; $asked = $true }
            foreach ($lora in $wanted) {
                $file = Find-Choice $choices "$($lora.name)"
                if ($null -eq $file) { $lacking += "$($lora.name)" } else { $modelRow.LoraFiles["$($lora.name)"] = $file }
            }
        }
        if ($lacking.Count -gt 0) {
            $page = "$($styleRow.page)"
            foreach ($lora in $wanted) { if ($lora.page) { $page = "$($lora.page)" } }
            $where = ''
            if ($page) { $where = " Get it at $page (the version for $($modelRow.label))." }
            $say = "The LoRA file $($lacking -join ', ') is not in ComfyUI's models\loras folder.$where Put it there (a subfolder of it will do), then press R in ComfyUI or start it anew."
            if (-not $missing.Contains($say)) { $missing[$say] = @() }
            $missing[$say] = @($missing[$say]) + "$($styleRow.id)"
            $skippedCount++
            continue
        }
        $list += $styleRow
    }
    foreach ($say in @($missing.Keys)) { Write-Host "Skipped with $($modelRow.label): $(@($missing[$say]) -join ', '). $say" -ForegroundColor Yellow }
    if ($forOthers.Count -gt 0) { Write-Host "(Not painted with $($modelRow.label), because their LoRA is for other models: $($forOthers -join ', ').)" -ForegroundColor DarkGray }
    $stylesFor["$($modelRow.id)"] = $list
}
$variantsDefined = @($allStyles | Where-Object { $_.of }).Count
if ($variantsDefined -gt 0 -and @($styles | Where-Object { $_.of }).Count -eq 0) {
    Write-Host "($variantsDefined LoRA variants are defined in styles.json. They are painted only when asked for: with -Loras, or by name, as in -Style woodcut+durer.)" -ForegroundColor DarkGray
}
if ($skippedCount -gt 0) { Write-Host '' }
$toPaint = 0
foreach ($modelRow in $ready) { $toPaint += @($stylesFor["$($modelRow.id)"]).Count }
if ($toPaint -eq 0) {
    if ($skippedCount -gt 0) { Stop-With 'Nothing to paint: every style asked for needs a LoRA file that ComfyUI does not have (the lines above say which, and where to get it).' }
    Stop-With "Nothing to paint: the styles asked for name a LoRA for $((@($loraModels.Keys)) -join ', '), and the models that are ready are: $((@($ready | ForEach-Object { $_.id })) -join ', '). styles.json$SetNote says under loras which models each LoRA is for."
}
New-Item -ItemType Directory -Force -Path $RunFolder | Out-Null

$known = Read-Log
$allJobs = New-Object System.Collections.Generic.List[object]
$waiting = New-Object System.Collections.Generic.List[object]
$clientId = [guid]::NewGuid().ToString('N')
$finished = $false
$sent = 0; $kept = 0; $done = 0; $failed = 0

try {
    foreach ($modelRow in $ready) {
        $refusals = 0
        $mine = $stylesFor["$($modelRow.id)"]
        foreach ($job in (Get-Jobs $modelRow $mine $Count $subjects)) {
            $allJobs.Add($job)
            if ((Test-Path -LiteralPath (Picture-Path $job)) -and (Is-Whole (Picture-Path $job))) { $job.State = 'done'; $kept++; continue }
            # A job this run sent before (a run stopped, or started with -NoWait): take its picture, or wait for it.
            if ($known.ContainsKey($job.Name) -and $known[$job.Name].prompt_id) {
                $job.Id = "$($known[$job.Name].prompt_id)"
                $before = Collect-Job $job
                if ($before -eq '') { $job.State = 'done'; $kept++; continue }
                if ($null -eq $before) { $ids = Queue-Ids; if ($ids -and $ids.ContainsKey($job.Id)) { $job.State = 'waiting'; $waiting.Add($job); continue } }
                $job.Id = ''
            }
            if ($refusals -ge 2) { $job.State = 'failed'; $job.Why = 'not sent: ComfyUI refused the jobs of this model before it'; $failed++; continue }
            $styleRow = @($styles | Where-Object { $_.id -eq $job.Style })[0]
            $graph = Build-Graph $modelRow $styleRow $job
            $body = ConvertTo-Json -InputObject (New-Object PSObject -Property @{ prompt = $graph; client_id = $clientId }) -Depth 40 -Compress
            $answer = Http-Post ($script:Server + '/prompt') $body
            if ($answer.Status -eq 0) { Stop-With "ComfyUI stopped answering at $($script:Server) ($($answer.Text)). What was painted so far is kept; run this again with $Again to go on." }
            $reply = From-Json $answer.Text
            if (-not $answer.Ok -or -not $reply -or -not $reply.prompt_id) {
                $refusals++
                $job.State = 'failed'; $job.Why = 'ComfyUI refused the job: ' + (Error-Of $answer.Text); $failed++
                Write-Host "  ComfyUI refused $($job.Name): $(Error-Of $answer.Text)" -ForegroundColor Red
                if ($refusals -ge 2) { Write-Host "  Two refusals: the other jobs of $($modelRow.label) are not sent." -ForegroundColor Red }
                continue
            }
            $job.Id = "$($reply.prompt_id)"; $job.State = 'waiting'
            Add-Log $job
            $waiting.Add($job); $sent++
        }
    }
    $total = $allJobs.Count
    $skippedNote = ''
    if ($skippedCount -gt 0) { $skippedNote = "; $skippedCount with a missing LoRA skipped, see above" }
    Write-Host "$sent jobs sent to ComfyUI, $kept pictures were there already, $failed not sent. ($total in all$skippedNote)"

    if ($NoWait) {
        $finished = $true
        Write-Host "Not waiting (-NoWait). When ComfyUI is through, run this again with $Again to fetch the pictures and write the sheets."
        exit 0
    }

    $started = Get-Date
    $lastProgress = Get-Date
    $round = 0
    $misses = 0
    while ($waiting.Count -gt 0) {
        $round++
        # ComfyUI paints in the order of its queue: looking at the first few is enough.
        $look = @($waiting | Select-Object -First 4)
        $progress = $false
        foreach ($job in $look) {
            $result = Collect-Job $job
            if ($null -eq $result) { continue }
            [void]$waiting.Remove($job)
            $progress = $true
            if ($result -eq '') {
                $job.State = 'done'; $done++
                Write-Host ("[{0}/{1}] {2}" -f ($kept + $done + $failed), $total, $job.Name)
            } else {
                $job.State = 'failed'; $job.Why = $result; $failed++
                Write-Host ("[{0}/{1}] {2}: {3}" -f ($kept + $done + $failed), $total, $job.Name, $result) -ForegroundColor Red
            }
        }
        if ($progress) { $lastProgress = Get-Date; $misses = 0; continue }
        if ($round % 5 -eq 0 -and $waiting.Count -gt 0) {
            $ids = Queue-Ids
            if ($null -eq $ids) {
                if (-not (Test-Comfy $script:Server)) { Stop-With "ComfyUI stopped answering at $($script:Server). What was painted so far is kept in $RunFolder; start ComfyUI and run this again with $Again to go on." }
            } elseif (-not $ids.ContainsKey($waiting[0].Id)) {
                $misses++
                if ($misses -ge 3) {
                    $job = $waiting[0]; [void]$waiting.Remove($job)
                    $job.State = 'failed'; $job.Why = 'ComfyUI dropped the job: it is neither in its queue nor among its finished jobs (was the queue cleared, or ComfyUI started anew?)'; $failed++
                    Write-Host ("[{0}/{1}] {2}: {3}" -f ($kept + $done + $failed), $total, $job.Name, $job.Why) -ForegroundColor Red
                    $misses = 0
                }
            } else { $misses = 0 }
        }
        if (((Get-Date) - $lastProgress).TotalMinutes -ge $StallMinutes) {
            Stop-With "Nothing came from ComfyUI for $StallMinutes minutes, so the wait ends here; $($waiting.Count) jobs are taken out of its queue. Look at ComfyUI's own window for the reason (out of memory is the usual one). The pictures so far are kept; $Again goes on, and -StallMinutes gives it longer."
        }
        Start-Sleep -Milliseconds 1000
    }
    $finished = $true
}
finally {
    # Stopped with Ctrl+C, or by an error: our waiting jobs leave ComfyUI's queue. The one being painted is finished by ComfyUI.
    if (-not $finished -and $waiting.Count -gt 0) {
        $ids = @($waiting | ForEach-Object { $_.Id })
        [void](Http-Post ($script:Server + '/queue') (ConvertTo-Json -InputObject @{ delete = $ids } -Compress))
        Write-Host ''
        Write-Host "Stopped. $($ids.Count) waiting jobs were taken out of ComfyUI's queue. Run this again with $Again to go on where it stopped." -ForegroundColor Yellow
    }
    if ($allJobs.Count -gt 0 -and -not $NoWait) {
        $sheets = Write-Sheets $allJobs
        if ($sheets.Count -gt 0) { Write-Host ''; Write-Host "Sheets written: $($sheets.Count). Open $(Join-Path $RunFolder 'index.html')" }
    }
}

Write-Host ''
Write-Host "Done: $($kept + $done) pictures in $RunFolder, $failed failed."
foreach ($modelRow in $notReady) { Write-Host "Not tried: $($modelRow.label) (not ready, see above)." -ForegroundColor Yellow }
if ($failed -gt 0) { exit 1 }
exit 0
