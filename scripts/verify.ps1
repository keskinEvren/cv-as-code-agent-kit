$ErrorActionPreference = "Stop"

if (Get-Command python -ErrorAction SilentlyContinue) {
    & python scripts/harness.py verify @args
} elseif (Get-Command py -ErrorAction SilentlyContinue) {
    & py -3 scripts/harness.py verify @args
} else {
    Write-Error "Python 3 was not found."
}
exit $LASTEXITCODE
