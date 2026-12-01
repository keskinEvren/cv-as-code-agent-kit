#!/usr/bin/env python3
"""Antigravity PreToolUse safety guard for destructive commands and sensitive files."""

from __future__ import annotations

import json
from pathlib import Path
import re
import sys


DESTRUCTIVE_COMMAND_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("force git push", re.compile(r"\bgit\s+push\b.*(?:--force(?:-with-lease)?|\s-f\b)", re.IGNORECASE)),
    ("hard git reset", re.compile(r"\bgit\s+reset\s+--hard\b", re.IGNORECASE)),
    ("recursive force delete", re.compile(r"\brm\s+-[a-z]*r[a-z]*f|\brm\s+-[a-z]*f[a-z]*r", re.IGNORECASE)),
    ("PowerShell recursive force remove", re.compile(r"\bRemove-Item\b.*-Recurse.*-Force|\bRemove-Item\b.*-Force.*-Recurse", re.IGNORECASE)),
    ("SQL DROP TABLE/DATABASE", re.compile(r"\bDROP\s+(?:TABLE|DATABASE|SCHEMA)\b", re.IGNORECASE)),
)

SENSITIVE_BASENAME_RE = re.compile(
    r"^(?:\.env(?:\..+)?|id_rsa(?:\.pub)?|id_ed25519(?:\.pub)?|.*\.(?:pem|key|p12|pfx))$",
    re.IGNORECASE,
)
SAFE_ENV_BASENAMES = {".env.example", ".env.sample", ".env.template"}


def evaluate_tool_call(payload: dict) -> dict[str, str]:
    tool_call = payload.get("toolCall") or {}
    name = str(tool_call.get("name") or "")
    args = tool_call.get("args") or {}

    if name == "run_command":
        cmd = str(args.get("CommandLine") or args.get("command") or "")
        for label, pattern in DESTRUCTIVE_COMMAND_PATTERNS:
            if pattern.search(cmd):
                return {
                    "decision": "force_ask",
                    "reason": f"My Dev Space safety guard flagged potentially destructive command ({label}).",
                }
        return {"decision": "allow"}

    if name in {"write_file", "edit_file"}:
        target = str(args.get("Path") or args.get("TargetFile") or args.get("path") or "")
        if target:
            base = Path(target).name
            if base.lower() not in SAFE_ENV_BASENAMES and SENSITIVE_BASENAME_RE.match(base):
                return {
                    "decision": "force_ask",
                    "reason": f"My Dev Space safety guard requires confirmation before modifying sensitive file: {base}",
                }
        return {"decision": "allow"}

    return {"decision": "allow"}


def main() -> int:
    raw = sys.stdin.read().strip()
    if not raw:
        print(json.dumps({"decision": "allow"}))
        return 0
    try:
        payload = json.loads(raw)
    except json.JSONDecodeError:
        print(json.dumps({"decision": "allow"}))
        return 0
    print(json.dumps(evaluate_tool_call(payload)))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
