<#
Make-Sounds.ps1: has ComfyUI make the sounds of Gravitas with Stable Audio 3. Started by "Make Sounds.cmd".

It reads sounds.json (what the game needs, with the words, the length and the number of takes), checks that ComfyUI is
running and has the files, and sends one sound after another. Each take is fetched as a FLAC file (nothing is lost) into
  incoming\<id>__<take>.flac                  not synced: these are only for choosing
and listen.html is written: a page to hear the takes side by side and to mark the best one of each. The marks are copied
there as one line of text; "Keep my picks" in the menu takes that line and copies the chosen takes to
  picked\<id>.flac                            these are synced, and the game's sounds are made from them

It can be stopped at any time and started again: a take that is there is not made twice.
The only thing it changes in ComfyUI is its queue: it adds one job at a time.

  -Server http://127.0.0.1:8188     where ComfyUI listens, if it is not found by itself
  -Choice trial|effects|ambience|music|all|<id>[,<id>...]    without the menu
  -Takes 4                          how many takes there shall be of each sound
  -Keep "sword 2, town 1"           copies these takes to picked\
#>
param([string]$Server = '', [string]$Choice = '', [int]$Takes = 0, [string]$Keep = '', [switch]$NoOpen)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$Here = Split-Path -Parent $MyInvocation.MyCommand.Path
$Incoming = Join-Path $Here 'incoming'
$Picked = Join-Path $Here 'picked'
$Page = Join-Path $Here 'listen.html'
$Utf8 = New-Object System.Text.UTF8Encoding($false)
$Inv = [System.Globalization.CultureInfo]::InvariantCulture

function Say([string]$Text, [string]$Colour = 'Gray') { Write-Host $Text -ForegroundColor $Colour }
function Stop-With([string]$Text) { Write-Host ''; Write-Host $Text -ForegroundColor Red; exit 1 }

$file = Join-Path $Here 'sounds.json'
if (-not (Test-Path -LiteralPath $file)) { Stop-With "sounds.json is not there. It belongs in $Here. Sync the repository again." }
$Data = [System.IO.File]::ReadAllText($file, $Utf8) | ConvertFrom-Json
$All = @($Data.sounds)

function Take-File($Id, [int]$N) { return (Join-Path $Incoming ('{0}__{1}.flac' -f $Id, $N)) }
function Has-File([string]$Path) { return ((Test-Path -LiteralPath $Path) -and ((Get-Item -LiteralPath $Path).Length -gt 1000)) }

# ---------------------------------------------------------------- the page to listen on
function Html([string]$Text) { return [System.Net.WebUtility]::HtmlEncode($Text) }
function Write-Page {
    $names = @{ fight = 'The fight'; table = 'Cards and sheets'; road = 'The road'; ambience = 'Ambience'; music = 'Music' }
    $b = New-Object System.Text.StringBuilder
    [void]$b.Append(@'
<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Gravitas: listen and pick</title><style>
body{margin:0;background:#14161a;color:#d9d4c8;font:17px/1.5 Georgia,serif}main{max-width:1100px;margin:0 auto;padding:28px 28px 120px}
h1{font-size:30px;margin:0 0 6px}h2{font-size:22px;color:#d0a866;margin:34px 0 8px}p{margin:0 0 10px;color:#a9a497}
.s{border-top:1px solid #2c3037;padding:12px 0}.n{font-size:19px}.w{font-size:14px;color:#8d887c;margin:2px 0 8px}
.t{display:flex;flex-wrap:wrap;gap:12px}.t label{display:flex;align-items:center;gap:8px;border:1px solid #343942;border-radius:6px;padding:6px 10px;background:#1a1d22;cursor:pointer}
.t label.on{border-color:#d0a866;background:#262117}audio{height:34px;width:250px}
footer{position:fixed;left:0;right:0;bottom:0;background:#1a1d22;border-top:1px solid #343942;padding:12px 28px;display:flex;gap:16px;align-items:center}
button{font:inherit;padding:8px 18px;border-radius:6px;border:1px solid #d0a866;background:#262117;color:#e8dcc0;cursor:pointer}
textarea{flex:1;height:44px;background:#111317;color:#d9d4c8;border:1px solid #343942;border-radius:6px;padding:6px 10px;font:14px/1.4 Consolas,monospace}
</style></head><body><main><h1>Listen and pick</h1>
<p>Mark the best take of each sound. If none of them is good, leave it unmarked. Then copy your picks, go back to the black window and choose "Keep my picks".</p>
'@)
    $count = 0
    foreach ($g in @('fight', 'table', 'road', 'ambience', 'music')) {
        $rows = @()
        foreach ($s in $All) {
            if ($s.group -ne $g) { continue }
            $there = @(1..40 | Where-Object { Has-File (Take-File $s.id $_) })
            if ($there.Count -gt 0) { $rows += , @($s, $there) }
        }
        if ($rows.Count -eq 0) { continue }
        [void]$b.Append("<h2>$(Html $names[$g])</h2>")
        foreach ($r in $rows) {
            $s = $r[0]
            [void]$b.Append("<div class=""s""><div class=""n"">$(Html $s.name)</div><div class=""w"">$(Html $s.prompt)</div><div class=""t"">")
            foreach ($n in $r[1]) {
                $count++
                [void]$b.Append("<label><input type=""checkbox"" data-id=""$($s.id)"" data-n=""$n""> $n <audio controls preload=""none"" src=""incoming/$($s.id)__$n.flac""></audio></label>")
            }
            [void]$b.Append('</div></div>')
        }
    }
    [void]$b.Append(@'
</main><footer><button id="copy">Copy my picks</button><textarea id="out" readonly placeholder="Your picks appear here"></textarea></footer><script>
const boxes=[...document.querySelectorAll('input')],out=document.getElementById('out'),KEY='gravitas-sound-picks';let kept={};try{kept=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
function show(){const p={};for(const b of boxes){b.closest('label').classList.toggle('on',b.checked);if(b.checked)p[b.dataset.id]=b.dataset.n}out.value=Object.entries(p).map(([k,n])=>k+' '+n).join(', ');try{localStorage.setItem(KEY,JSON.stringify(p))}catch(e){}}
for(const b of boxes){if(kept[b.dataset.id]===b.dataset.n)b.checked=true;b.addEventListener('change',()=>{if(b.checked)for(const o of boxes)if(o!==b&&o.dataset.id===b.dataset.id)o.checked=false;show()})}
document.addEventListener('play',e=>{for(const a of document.querySelectorAll('audio'))if(a!==e.target)a.pause()},true);
document.getElementById('copy').addEventListener('click',e=>{out.select();document.execCommand('copy');e.target.textContent='Copied';setTimeout(()=>e.target.textContent='Copy my picks',1500)});show();
</script></body></html>
'@)
    [System.IO.File]::WriteAllText($Page, $b.ToString(), $Utf8)
    return $count
}
function Open-Page { if (-not $NoOpen -and (Test-Path -LiteralPath $Page)) { Start-Process $Page } }

# ---------------------------------------------------------------- keeping the chosen takes
function Keep-Picks([string]$Line) {
    $done = 0; $wrong = @()
    foreach ($part in ($Line -split '[,;\r\n]+')) {
        $t = $part.Trim(); if (-not $t) { continue }
        if ($t -notmatch '^([a-z0-9-]+)\s+(\d+)$') { $wrong += $t; continue }
        $id = $Matches[1]; $n = [int]$Matches[2]; $from = Take-File $id $n
        if (@($All | Where-Object { $_.id -eq $id }).Count -eq 0 -or -not (Has-File $from)) { $wrong += $t; continue }
        New-Item -ItemType Directory -Force -Path $Picked | Out-Null
        Copy-Item -LiteralPath $from -Destination (Join-Path $Picked "$id.flac") -Force; $done++
    }
    if ($wrong.Count -gt 0) { Say "Not understood, or that take is not there: $($wrong -join ' | ')" 'Yellow' }
    Say "$done sounds are now in $Picked. Sync the repository with GitHub Desktop to hand them over." 'Green'
}
if ($Keep) { Keep-Picks $Keep; exit 0 }

# ---------------------------------------------------------------- ComfyUI
function Get-Json([string]$Url, [int]$Seconds = 15) { return (Invoke-RestMethod -Uri $Url -TimeoutSec $Seconds -UseBasicParsing) }
$script:Stats = $null
function Find-Comfy {
    $places = @(); if ($Server) { $places += $Server.TrimEnd('/') } else { $places += 'http://127.0.0.1:8188', 'http://127.0.0.1:8000' }
    foreach ($p in $places) {
        try { $a = Get-Json "$p/system_stats" 6; if ($a.system) { $script:Stats = $a; return $p } } catch { }
    }
    return ''
}
# the names ComfyUI offers in one field of a node. Older versions answer [[names]], newer ones ["COMBO", { options: [names] }]
function Get-Options([string]$Node, [string]$Field) {
    try { $i = Get-Json "$Comfy/object_info/$Node" 30 } catch { return @() }
    $n = $i.PSObject.Properties[$Node]; if (-not $n) { return @() }
    foreach ($part in @('required', 'optional')) {
        $box = $n.Value.input.$part; if (-not $box) { continue }
        $f = $box.PSObject.Properties[$Field]; if (-not $f) { continue }
        $v = @($f.Value)
        if ($v[0] -is [string] -and $v.Count -gt 1 -and $v[1].options) { return @($v[1].options | ForEach-Object { "$_" }) }
        return @($v[0] | ForEach-Object { "$_" })
    }
    return @()
}
function Find-Name([string[]]$Names, [string]$Wanted) {   # the file may lie in a folder of its own inside models\checkpoints
    foreach ($n in $Names) { if (($n -split '[\\/]')[-1] -eq $Wanted) { return $n } }
    return ''
}

Write-Host ''; Say 'GRAVITAS: SOUNDS' 'White'
$Comfy = Find-Comfy
if (-not $Comfy) {
    $tried = 'http://127.0.0.1:8188 and http://127.0.0.1:8000'; if ($Server) { $tried = $Server }
    Stop-With "ComfyUI did not answer at $tried.`nStart ComfyUI, wait until its page is open, and double-click this file again.`nIf its page has another address, open a terminal in this folder and write:  .\""Make Sounds.cmd"" -Server <that address>"
}
$version = "$($script:Stats.system.comfyui_version)"
$card = @($script:Stats.devices)[0]
$memory = ''; if ($card -and $card.vram_total) { $memory = [string]::Format($Inv, ', {0:0.0} GB of memory', ($card.vram_total / 1GB)) }
Say "ComfyUI found at $Comfy (version $version, $($card.name)$memory)"
$v = $null
if ([Version]::TryParse(($version -replace '[^0-9.].*$', ''), [ref]$v) -and $v -lt [Version]'0.22.0') {
    Say "This ComfyUI is older than 0.22.0, the first version that knows Stable Audio 3. Update it if a sound fails." 'Yellow'
}

$checkpoints = @(Get-Options 'CheckpointLoaderSimple' 'ckpt_name')
$encoder = Find-Name @(Get-Options 'CLIPLoader' 'clip_name') "$($Data.text_encoder)"
$base = 'https://huggingface.co/Comfy-Org/stable-audio-3/resolve/main'
if (-not $encoder) { Stop-With "ComfyUI does not have the file $($Data.text_encoder). Both sound models need it.`nLoad it from  $base/text_encoders/$($Data.text_encoder)`nput it into  ComfyUI\models\text_encoders , then restart ComfyUI." }
$models = @{}
foreach ($p in $Data.models.PSObject.Properties) {
    $name = Find-Name $checkpoints "$($p.Value.file)"
    if ($name) { $models[$p.Name] = $name }
    else { Say "Missing: $($p.Value.file)`n  load it from  $base/checkpoints/$($p.Value.file)`n  put it into   ComfyUI\models\checkpoints , then restart ComfyUI. Until then its sounds are left out." 'Yellow' }
}
if ($models.Count -eq 0) { Stop-With 'Neither of the two sound models is there, so nothing can be made yet.' }

function Send-Sound($S, [int]$N) {
    $m = $Data.models.PSObject.Properties[$S.model].Value
    $graph = [ordered]@{
        '1' = @{ class_type = 'CheckpointLoaderSimple'; inputs = @{ ckpt_name = $models[$S.model] } }
        '2' = @{ class_type = 'CLIPLoader'; inputs = @{ clip_name = $encoder; type = 'stable_audio'; device = 'default' } }
        '3' = @{ class_type = 'CLIPTextEncode'; inputs = @{ clip = @('2', 0); text = "$($S.prompt)" } }
        '4' = @{ class_type = 'CLIPTextEncode'; inputs = @{ clip = @('2', 0); text = '' } }
        '5' = @{ class_type = 'EmptyLatentAudio'; inputs = @{ seconds = [double]$S.seconds; batch_size = 1 } }
        '6' = @{ class_type = 'KSampler'; inputs = @{ model = @('1', 0); positive = @('3', 0); negative = @('4', 0); latent_image = @('5', 0)
                seed = ([long]$S.seed + $N); steps = [int]$m.steps; cfg = [double]$m.cfg; sampler_name = 'lcm'; scheduler = 'simple'; denoise = 1.0 } }
        '7' = @{ class_type = 'VAEDecodeAudio'; inputs = @{ samples = @('6', 0); vae = @('1', 2) } }
        '8' = @{ class_type = 'SaveAudio'; inputs = @{ audio = @('7', 0); filename_prefix = "Gravitas/sound/$($S.id)__$N" } }
    }
    $body = @{ prompt = $graph; client_id = 'gravitas-sounds' } | ConvertTo-Json -Depth 12
    try { $a = Invoke-RestMethod -Uri "$Comfy/prompt" -Method Post -Body $Utf8.GetBytes($body) -ContentType 'application/json' -TimeoutSec 60 -UseBasicParsing }
    catch {
        $why = $_.Exception.Message; if ($_.ErrorDetails -and $_.ErrorDetails.Message) { $why = $_.ErrorDetails.Message }
        throw "ComfyUI refused the job: $why"
    }
    if (-not $a.prompt_id) { throw 'ComfyUI took the job but gave it no number.' }
    return "$($a.prompt_id)"
}
function Wait-Sound([string]$Id) {
    $quiet = 0
    while ($true) {
        Start-Sleep -Milliseconds 700
        try { $h = Get-Json "$Comfy/history/$Id" 60; $quiet = 0 }
        catch { $quiet++; if ($quiet -ge 8) { throw 'ComfyUI no longer answers. If it was closed, start it and this file again: what is made is kept.' }; continue }
        $p = $h.PSObject.Properties[$Id]; if (-not $p) { continue }
        $job = $p.Value
        if ($job.status -and $job.status.status_str -eq 'error') {
            $why = ''; foreach ($m in @($job.status.messages)) { if (@($m)[0] -eq 'execution_error') { $why = "$(@($m)[1].node_type): $(@($m)[1].exception_message)" } }
            throw "ComfyUI failed on this sound. $why"
        }
        foreach ($o in $job.outputs.PSObject.Properties) { foreach ($f in @($o.Value.audio)) { if ($f -and $f.filename) { return $f } } }
        if ($job.status -and $job.status.completed) { throw 'ComfyUI finished without a sound.' }
    }
}
function Fetch-Sound($F, [string]$To) {
    $url = "$Comfy/view?filename=$([Uri]::EscapeDataString("$($F.filename)"))&subfolder=$([Uri]::EscapeDataString("$($F.subfolder)"))&type=$([Uri]::EscapeDataString("$($F.type)"))"
    $part = "$To.part"; Invoke-WebRequest -Uri $url -OutFile $part -TimeoutSec 120 -UseBasicParsing; Move-Item -LiteralPath $part -Destination $To -Force
}

function Make($List, [int]$Many) {
    $jobs = @()
    foreach ($s in $List) {
        if (-not $models.ContainsKey("$($s.model)")) { continue }
        $n = $Many; if ($n -le 0) { $n = [int]$s.takes }
        for ($i = 1; $i -le $n; $i++) { if (-not (Has-File (Take-File $s.id $i))) { $jobs += , @($s, $i) } }
    }
    if ($jobs.Count -eq 0) { Say 'Nothing to make: every take of this is there already.' 'Green'; [void](Write-Page); return }
    New-Item -ItemType Directory -Force -Path $Incoming | Out-Null
    # one model after the other, so that ComfyUI does not have to load them again and again
    $jobs = @(@($jobs | Where-Object { $_[0].model -eq 'sfx' }) + @($jobs | Where-Object { $_[0].model -ne 'sfx' }))
    Say "$($jobs.Count) takes to make. The first one takes longest, because ComfyUI loads the model. Close this window to stop; what is made is kept."
    $k = 0; $bad = 0; $clock = [System.Diagnostics.Stopwatch]::StartNew()
    foreach ($j in $jobs) {
        $k++; $s = $j[0]
        Write-Host ("[{0}/{1}] {2}, take {3} ... " -f $k, $jobs.Count, $s.name, $j[1]) -NoNewline
        try { Fetch-Sound (Wait-Sound (Send-Sound $s $j[1])) (Take-File $s.id $j[1]); Write-Host 'done' -ForegroundColor Green }
        catch {
            Write-Host 'failed' -ForegroundColor Red; Say "   $($_.Exception.Message)" 'Yellow'; $bad++
            if ($bad -ge 3 -and $bad -eq $k) { Say 'The first three all failed, so the rest is not tried. Please copy the yellow lines and send them to me.' 'Red'; break }
            if ($_.Exception.Message -like 'ComfyUI no longer answers*') { break }
        }
    }
    [void](Write-Page)
    Say ([string]::Format($Inv, 'Made {0} of {1} in {2:0.0} minutes.', ($k - $bad), $jobs.Count, $clock.Elapsed.TotalMinutes)) 'Green'
    Open-Page
}
function Choose([string]$What) {
    switch ($What) {
        'trial' { return @($All | Where-Object { $_.trial }) }
        'effects' { return @($All | Where-Object { @('fight', 'table', 'road') -contains $_.group }) }
        'ambience' { return @($All | Where-Object { $_.group -eq 'ambience' }) }
        'music' { return @($All | Where-Object { $_.group -eq 'music' }) }
        'all' { return $All }
    }
    $ids = @($What -split '[,; ]+' | Where-Object { $_ }); $list = @($All | Where-Object { $ids -contains $_.id })
    foreach ($i in $ids) { if (@($All | Where-Object { $_.id -eq $i }).Count -eq 0) { Say "There is no sound called '$i' in sounds.json." 'Yellow' } }
    return $list
}

if ($Choice) { $l = @(Choose $Choice); if ($l.Count -eq 0) { Stop-With 'Nothing to make.' }; Make $l $Takes; exit 0 }

while ($true) {
    Write-Host ''
    Say 'What shall be made?' 'White'
    $rows = @(@('1', 'The trial', 'trial'), @('2', 'All effects', 'effects'), @('3', 'All ambience', 'ambience'), @('4', 'All music', 'music'))
    foreach ($r in $rows) {
        $l = @(Choose $r[2]); $have = @($l | Where-Object { Has-File (Take-File $_.id 1) }).Count
        Say ("  {0}  {1}: {2} sounds, {3} of them made" -f $r[0], $r[1], $l.Count, $have)
    }
    Say '  5  More takes of certain sounds'; Say '  6  Open the page to listen'; Say '  7  Keep my picks'; Say '  0  Close'
    $a = (Read-Host 'Number').Trim()
    switch ($a) {
        '1' { Make (Choose 'trial') 0 }
        '2' { Make (Choose 'effects') 0 }
        '3' { Make (Choose 'ambience') 0 }
        '4' { Make (Choose 'music') 0 }
        '5' {
            Say ('The names: ' + (($All | ForEach-Object { $_.id }) -join ', '))
            $l = @(Choose (Read-Host 'Which ones (names with commas between)'))
            $m = 0; if ($l.Count -gt 0 -and [int]::TryParse((Read-Host 'How many more takes of each'), [ref]$m) -and $m -gt 0) {
                foreach ($s in $l) { $top = 0; foreach ($i in 1..40) { if (Has-File (Take-File $s.id $i)) { $top = $i } }; Make @($s) ([Math]::Min(40, $top + $m)) }
            }
        }
        '6' { if ((Write-Page) -gt 0) { Open-Page } else { Say 'Nothing is made yet.' 'Yellow' } }
        '7' { Keep-Picks (Read-Host 'Paste the line from the page here (right mouse button), then press Enter') }
        '0' { exit 0 }
    }
}
