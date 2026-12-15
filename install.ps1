param(
  [string]$Agent = "all",
  [ValidateSet("project", "user")]
  [string]$Scope = "project",
  [string]$TargetDir,
  [string]$Repo = "Kaivian/ui-ux-agent-skills",
  [string]$Ref = "main"
)

$ErrorActionPreference = "Stop"

$TempRoot = Join-Path ([System.IO.Path]::GetTempPath()) ("ui-ux-agent-skills-" + [Guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Force -Path $TempRoot | Out-Null

try {
  $ZipPath = Join-Path $TempRoot "repo.zip"
  $ZipUrl = "https://github.com/$Repo/archive/refs/heads/$Ref.zip"
  Write-Host "Downloading $Repo@$Ref..."
  Invoke-WebRequest -Uri $ZipUrl -OutFile $ZipPath -UseBasicParsing

  $ExtractDir = Join-Path $TempRoot "src"
  Expand-Archive -Path $ZipPath -DestinationPath $ExtractDir -Force
  $RepoDir = (Get-ChildItem -Path $ExtractDir -Directory | Select-Object -First 1).FullName

  $NodeCmd = Get-Command node -ErrorAction SilentlyContinue
  if ($NodeCmd) {
    $NodeMajor = [int](& node -p "process.versions.node.split('.')[0]")
    if ($NodeMajor -ge 20) {
      $CliPath = Join-Path $RepoDir "bin\cli.mjs"
      $TargetArgs = @()
      if ($TargetDir) { $TargetArgs = @('--target', $TargetDir) }
      & node $CliPath install --agent $Agent --scope $Scope @TargetArgs
      if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
      return
    }
  }

  $BaseDir = if ($TargetDir) { $TargetDir } elseif ($Scope -eq "user") { $HOME } else { (Get-Location).Path }
  $BaseDir = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($BaseDir)
  $SkillsSrc = Join-Path $RepoDir "skills"

  function Copy-SkillsTo([string]$DestPath) {
    foreach ($File in (Get-ChildItem -LiteralPath $SkillsSrc -Recurse -File)) {
      $DestFile = Join-Path $DestPath $File.FullName.Substring($SkillsSrc.Length + 1)
      if (Test-Path -LiteralPath $DestFile) {
        if ((Get-FileHash -LiteralPath $File.FullName).Hash -ne (Get-FileHash -LiteralPath $DestFile).Hash) {
          throw "Conflict (preserved): $DestFile"
        }
        continue
      }
      [void][IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($DestFile))
      [IO.File]::Copy($File.FullName, $DestFile)
    }
  }

  $Targets = if ($Agent -eq "all") { @("antigravity", "claude", "cursor", "codex", "gemini", "copilot", "windsurf") } else { $Agent.Split(",") }
  foreach ($Item in $Targets) {
    switch ($Item.Trim().ToLowerInvariant()) {
      "antigravity" {
        $Sub = if ($Scope -eq "user") { ".gemini\config\plugins\ui-ux-agent-skills\skills" } else { ".agents\skills" }
        Copy-SkillsTo (Join-Path $BaseDir $Sub)
      }
      "codex"       { Copy-SkillsTo (Join-Path $BaseDir ".agents\skills") }
      "claude"      { Copy-SkillsTo (Join-Path $BaseDir ".claude\skills") }
      "cursor"      { Copy-SkillsTo (Join-Path $BaseDir ".cursor\skills") }
      "gemini"      {
        $Sub = if ($Scope -eq "user") { ".gemini\extensions\ui-ux-agent-skills\skills" } else { ".gemini\skills" }
        Copy-SkillsTo (Join-Path $BaseDir $Sub)
      }
      "copilot"     {
        $Sub = if ($Scope -eq "user") { ".copilot\skills" } else { ".github\skills" }
        Copy-SkillsTo (Join-Path $BaseDir $Sub)
      }
      "windsurf"    {
        $Sub = if ($Scope -eq "user") { ".codeium\windsurf\skills" } else { ".windsurf\skills" }
        Copy-SkillsTo (Join-Path $BaseDir $Sub)
      }
      default { throw "Unsupported agent: $Item" }
    }
  }

  Write-Host "Installed ui-ux-agent-skills into $BaseDir ($Agent / $Scope)."
}
finally {
  if (Test-Path $TempRoot) {
    Remove-Item -Path $TempRoot -Recurse -Force -ErrorAction SilentlyContinue
  }
}
