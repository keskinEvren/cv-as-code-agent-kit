param(
    [Parameter(Mandatory = $true)][string]$Name,
    [Parameter(Mandatory = $true)][string]$Purpose,
    [string]$Target = ".",
    [switch]$Force
)

$ErrorActionPreference = "Stop"
$arguments = @("scripts/harness.py", "init", "--target", $Target, "--name", $Name, "--purpose", $Purpose)
if ($Force) { $arguments += "--force" }

if (Get-Command python -ErrorAction SilentlyContinue) {
    & python @arguments
} elseif (Get-Command py -ErrorAction SilentlyContinue) {
    & py -3 @arguments
} else {
    Write-Error "Python 3 was not found."
}
exit $LASTEXITCODE
