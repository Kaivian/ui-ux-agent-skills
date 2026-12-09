param(
  [string]$Agent = "all",
  [ValidateSet("project", "user")]
  [string]$Scope = "project",
  [string]$TargetDir = (Get-Location).Path,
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
      & node $CliPath install --agent $Agent --scope $Scope --target $TargetDir
      if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
      return
    }
  }

  $BaseDir = if ($Scope -eq "user") { $HOME } else { $TargetDir }
  $SkillsSrc = Join-Path $RepoDir "skills"

  function Copy-SkillsTo([string]$DestPath) {
    New-Item -ItemType Directory -Force -Path $DestPath | Out-Null
    Copy-Item -Path (Join-Path $SkillsSrc "*") -Destination $DestPath -Recurse -Force
  }

  $Targets = if ($Agent -eq "all") { @("antigravity", "claude", "cursor", "codex", "gemini", "copilot", "windsurf") } else { $Agent.Split(",") }
  foreach ($Item in $Targets) {
    switch ($Item.Trim().ToLowerInvariant()) {
      "antigravity" { Copy-SkillsTo (Join-Path $BaseDir ".agents\skills") }
      "codex"       { Copy-SkillsTo (Join-Path $BaseDir ".agents\skills") }
      "claude"      { Copy-SkillsTo (Join-Path $BaseDir ".claude\skills") }
      "cursor"      { Copy-SkillsTo (Join-Path $BaseDir ".cursor\skills") }
      "gemini"      { Copy-SkillsTo (Join-Path $BaseDir ".gemini\skills") }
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
