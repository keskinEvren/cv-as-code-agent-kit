#!/usr/bin/env python3
"""My Dev Space bootstrap, structural validator, sync, and deterministic gate runner."""

from __future__ import annotations

import argparse
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
import time
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
CONFIG_NAME = "harness.config.json"
PROFILES = {"fast", "full"}
DEFAULT_GATE_TIMEOUT = 600
REQUIRED_PATHS = (
    "AGENTS.md",
    "README.md",
    "ARCHITECTURE.md",
    CONFIG_NAME,
    "schemas/harness.schema.json",
    "docs/workflow.md",
    "docs/quality/definition-of-done.md",
    "scripts/harness.py",
    "skills/verification-before-completion/SKILL.md",
    ".agents/rules/my-dev-space.md",
    ".agents/skills.json",
    ".agents/hooks.json",
    ".github/workflows/verify.yml",
)
TEMPLATE_ONLY_PATHS = {
    "scripts/check_upstreams.py",
    ".github/workflows/upstream-check.yml",
}
COPY_ROOTS = (
    "AGENTS.md",
    "ARCHITECTURE.md",
    "CONTRIBUTING.md",
    CONFIG_NAME,
    "schemas",
    "scripts",
    "skills",
    "specs/templates",
    "templates",
    "docs/workflow.md",
    "docs/quality",
    "docs/security",
    "docs/decisions/ADR-template.md",
    "docs/adopting-existing-project.md",
    ".github",
    ".agents",
    "CLAUDE.md",
    "GEMINI.md",
    ".cursor",
    ".clinerules",
)
MANAGED_ROOTS = (
    "schemas/harness.schema.json",
    "scripts/harness.py",
    "scripts/verify",
    "scripts/verify.ps1",
    "scripts/bootstrap",
    "scripts/bootstrap.ps1",
    "scripts/hooks",
    "skills",
    "specs/templates",
    "templates",
    "docs/workflow.md",
    "docs/quality",
    "docs/security",
    "docs/decisions/ADR-template.md",
    "docs/adopting-existing-project.md",
    ".agents/rules/my-dev-space.md",
    ".agents/skills.json",
    ".agents/hooks.json",
    "CLAUDE.md",
    "GEMINI.md",
    ".cursor",
    ".clinerules",
)


class ConfigError(ValueError):
    """Raised when harness configuration is unsafe or malformed."""


def load_config(root: Path) -> dict[str, Any]:
    path = root / CONFIG_NAME
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError as exc:
        raise ConfigError(f"missing {CONFIG_NAME}") from exc
    except json.JSONDecodeError as exc:
        raise ConfigError(f"invalid JSON in {CONFIG_NAME}: {exc}") from exc
    validate_config(data)
    return data


def validate_config(data: Any) -> None:
    if not isinstance(data, dict):
        raise ConfigError("configuration must be a JSON object")
    if set(data) - {"$schema", "project", "commands"}:
        raise ConfigError("configuration contains unknown top-level keys")
    project = data.get("project")
    if not isinstance(project, dict) or not all(
        isinstance(project.get(key), str) and project[key].strip()
        for key in ("name", "purpose")
    ):
        raise ConfigError("project.name and project.purpose must be non-empty strings")
    commands = data.get("commands")
    if not isinstance(commands, list):
        raise ConfigError("commands must be an array")
    names: set[str] = set()
    allowed_gate_keys = {"name", "command", "profiles", "required", "timeoutSeconds"}
    required_gate_keys = {"name", "command", "profiles", "required"}
    for index, gate in enumerate(commands):
        label = f"commands[{index}]"
        if not isinstance(gate, dict):
            raise ConfigError(f"{label} must be an object")
        keys = set(gate)
        if not required_gate_keys.issubset(keys) or keys - allowed_gate_keys:
            raise ConfigError(f"{label} has missing or unknown keys")
        name = gate["name"]
        if not isinstance(name, str) or not re.fullmatch(r"[a-z0-9][a-z0-9-]*", name):
            raise ConfigError(f"{label}.name must be lowercase kebab-case")
        if name in names:
            raise ConfigError(f"duplicate command name: {name}")
        names.add(name)
        command = gate["command"]
        if not isinstance(command, list) or not command or not all(
            isinstance(arg, str) and arg for arg in command
        ):
            raise ConfigError(f"{label}.command must be a non-empty string array")
        profiles = gate["profiles"]
        if not isinstance(profiles, list) or not profiles or set(profiles) - PROFILES:
            raise ConfigError(f"{label}.profiles must contain fast and/or full")
        if len(profiles) != len(set(profiles)):
            raise ConfigError(f"{label}.profiles contains duplicates")
        if not isinstance(gate["required"], bool):
            raise ConfigError(f"{label}.required must be boolean")
        if "timeoutSeconds" in gate:
            timeout = gate["timeoutSeconds"]
            if isinstance(timeout, bool) or not isinstance(timeout, int) or timeout < 1:
                raise ConfigError(f"{label}.timeoutSeconds must be a positive integer")


def validate_antigravity_adapters(root: Path) -> list[str]:
    """Verify Antigravity workspace rule and skills.json manifest."""
    errors: list[str] = []
    rule_path = root / ".agents" / "rules" / "my-dev-space.md"
    expected_rule_pointer = "@../../AGENTS.md"
    if not rule_path.is_file():
        errors.append("missing Antigravity workspace rule: .agents/rules/my-dev-space.md")
    else:
        rule_text = rule_path.read_text(encoding="utf-8")
        if expected_rule_pointer not in rule_text:
            errors.append("Antigravity workspace rule must point to @../../AGENTS.md")
        if not (root / "AGENTS.md").is_file():
            errors.append("Antigravity workspace rule target is missing: AGENTS.md")

    skills_manifest = root / ".agents" / "skills.json"
    if not skills_manifest.is_file():
        errors.append("missing Antigravity skills manifest: .agents/skills.json")
    else:
        try:
            manifest = json.loads(skills_manifest.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            errors.append(f"invalid JSON in .agents/skills.json: {exc}")
            return errors
        entries = manifest.get("entries") if isinstance(manifest, dict) else None
        if not isinstance(entries, list) or not any(
            isinstance(entry, dict) and entry.get("path") == "skills" for entry in entries
        ):
            errors.append(".agents/skills.json must declare an entry with path 'skills'")
    return errors


def validate_repository(root: Path) -> list[str]:
    errors = [f"missing required path: {path}" for path in REQUIRED_PATHS if not (root / path).is_file()]
    try:
        load_config(root)
    except ConfigError as exc:
        errors.append(str(exc))

    skills_dir = root / "skills"
    if not skills_dir.is_dir():
        errors.append("missing skills directory")
    else:
        skills = sorted(skills_dir.glob("*/SKILL.md"))
        if not 1 <= len(skills) <= 12:
            errors.append(f"expected 1-12 focused skills, found {len(skills)}")
        for path in skills:
            text = path.read_text(encoding="utf-8")
            if not text.startswith("---\n") or "\nname:" not in text or "\ndescription:" not in text:
                errors.append(f"invalid skill frontmatter: {path.relative_to(root)}")

    root_guide = root / "AGENTS.md"
    if root_guide.is_file():
        lines = root_guide.read_text(encoding="utf-8").splitlines()
        if not 60 <= len(lines) <= 120:
            errors.append(f"AGENTS.md must remain 60-120 lines; found {len(lines)}")
    errors.extend(validate_antigravity_adapters(root))
    return errors


def cmd_validate(args: argparse.Namespace) -> int:
    root = Path(args.root).resolve()
    errors = validate_repository(root)
    if errors:
        print("Harness validation failed:")
        for error in errors:
            print(f"  - {error}")
        return 1
    print(f"Harness structure valid: {root}")
    return 0


def command_available(command: list[str], root: Path) -> bool:
    executable = command[0]
    if "/" in executable or "\\" in executable:
        return (root / executable).exists() if not Path(executable).is_absolute() else Path(executable).exists()
    return shutil.which(executable) is not None


def resolve_command(command: list[str], root: Path) -> list[str]:
    """Resolve generic python or PATH executables (e.g., Windows .cmd shims)."""
    executable = command[0]
    if executable in {"python", "python3"} and shutil.which(executable) is None:
        return [sys.executable, *command[1:]]
    if "/" not in executable and "\\" not in executable:
        resolved = shutil.which(executable)
        if resolved is not None:
            return [resolved, *command[1:]]
    return command


def cmd_verify(args: argparse.Namespace) -> int:
    root = Path(args.root).resolve()
    try:
        config = load_config(root)
    except ConfigError as exc:
        if args.json:
            print(json.dumps({"ok": False, "error": str(exc)}, indent=2))
        else:
            print(f"Configuration error: {exc}", file=sys.stderr)
        return 2

    selected = [gate for gate in config["commands"] if args.profile in gate["profiles"]]
    if not selected:
        msg = f"No commands configured for profile: {args.profile}"
        if args.json:
            print(json.dumps({"ok": False, "error": msg}, indent=2))
        else:
            print(msg, file=sys.stderr)
        return 2

    failures: list[str] = []
    results: list[dict[str, Any]] = []
    default_timeout = args.timeout if args.timeout and args.timeout > 0 else DEFAULT_GATE_TIMEOUT

    for gate in selected:
        command = resolve_command(gate["command"], root)
        rendered = " ".join(command)
        timeout = gate.get("timeoutSeconds", default_timeout)
        if not args.json:
            print(f"\n==> {gate['name']}: {rendered}", flush=True)

        if not command_available(command, root):
            status = "fail" if gate["required"] else "skip"
            if not args.json:
                print(f"[{status.upper()}] executable not found: {command[0]}")
            results.append({
                "name": gate["name"],
                "status": status,
                "durationSeconds": 0.0,
                "exitCode": None,
                "reason": f"executable not found: {command[0]}",
            })
            if gate["required"]:
                failures.append(gate["name"])
                if args.fail_fast:
                    break
            continue

        started = time.monotonic()
        try:
            completed = subprocess.run(
                command,
                cwd=root,
                check=False,
                timeout=timeout,
                capture_output=args.json,
                text=args.json,
            )
            duration = round(time.monotonic() - started, 3)
            if completed.returncode:
                if not args.json:
                    print(f"[FAIL] exit {completed.returncode}: {gate['name']} ({duration:.2f}s)")
                failures.append(gate["name"])
                results.append({
                    "name": gate["name"],
                    "status": "fail",
                    "durationSeconds": duration,
                    "exitCode": completed.returncode,
                })
                if args.fail_fast:
                    break
            else:
                if not args.json:
                    print(f"[PASS] {gate['name']} ({duration:.2f}s)")
                results.append({
                    "name": gate["name"],
                    "status": "pass",
                    "durationSeconds": duration,
                    "exitCode": 0,
                })
        except subprocess.TimeoutExpired:
            duration = round(time.monotonic() - started, 3)
            if not args.json:
                print(f"[TIMEOUT] exceeded {timeout}s: {gate['name']}")
            failures.append(gate["name"])
            results.append({
                "name": gate["name"],
                "status": "timeout",
                "durationSeconds": duration,
                "exitCode": None,
                "timeoutSeconds": timeout,
            })
            if args.fail_fast:
                break

    ok = not failures
    if args.json:
        print(
            json.dumps(
                {
                    "ok": ok,
                    "profile": args.profile,
                    "gates": results,
                    "failures": failures,
                },
                indent=2,
            )
        )
        return 0 if ok else 1

    if failures:
        print(f"\nVerification failed: {', '.join(failures)}")
        return 1
    print(f"\nVerification passed ({args.profile} profile, {len(selected)} gates).")
    return 0


def iter_files_from_roots(source: Path, roots: tuple[str, ...]) -> list[Path]:
    files: list[Path] = []
    for item in roots:
        path = source / item
        if path.is_file():
            files.append(path)
        elif path.is_dir():
            files.extend(p for p in path.rglob("*") if p.is_file() and "__pycache__" not in p.parts)
    filtered: list[Path] = []
    for path in sorted(set(files)):
        rel = path.relative_to(source).as_posix()
        if rel not in TEMPLATE_ONLY_PATHS:
            filtered.append(path)
    return filtered


def iter_source_files(source: Path) -> list[Path]:
    return iter_files_from_roots(source, COPY_ROOTS)


def copy_harness(source: Path, target: Path, force: bool) -> tuple[list[Path], list[Path]]:
    copied: list[Path] = []
    skipped: list[Path] = []
    for src in iter_source_files(source):
        relative = src.relative_to(source)
        dst = target / relative
        if dst.exists() and not force:
            skipped.append(relative)
            continue
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)
        copied.append(relative)
    return copied, skipped


def sync_harness(source: Path, target: Path, dry_run: bool = False) -> tuple[list[Path], list[Path]]:
    """Update only harness-managed files without touching project-owned config or specs."""
    updated: list[Path] = []
    unchanged: list[Path] = []
    for src in iter_files_from_roots(source, MANAGED_ROOTS):
        relative = src.relative_to(source)
        dst = target / relative
        if dst.is_file() and dst.read_bytes() == src.read_bytes():
            unchanged.append(relative)
            continue
        updated.append(relative)
        if not dry_run:
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, dst)
    return updated, unchanged


def cmd_init(args: argparse.Namespace) -> int:
    target = Path(args.target).resolve()
    target.mkdir(parents=True, exist_ok=True)
    copied: list[Path] = []
    skipped: list[Path] = []
    if target != ROOT:
        copied, skipped = copy_harness(ROOT, target, args.force)

    config_path = target / CONFIG_NAME
    if not config_path.exists():
        print(f"Cannot initialize: {CONFIG_NAME} was not copied", file=sys.stderr)
        return 1
    config = json.loads(config_path.read_text(encoding="utf-8"))
    config["project"] = {"name": args.name, "purpose": args.purpose}
    config_path.write_text(json.dumps(config, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    context_path = target / "docs/project-context.md"
    if not context_path.exists() or args.force:
        context_path.parent.mkdir(parents=True, exist_ok=True)
        context_path.write_text(
            f"# {args.name} project context\n\n"
            f"## Purpose\n\n{args.purpose}\n\n"
            "## Technology and commands\n\n"
            "Document the stack, runtime versions, and why each configured gate exists.\n\n"
            "## Architecture and constraints\n\n"
            "Record project-specific boundaries, data flow, external systems, and invariants.\n",
            encoding="utf-8",
        )
        copied.append(context_path.relative_to(target))
    else:
        skipped.append(context_path.relative_to(target))

    print(f"Initialized My Dev Space for {args.name} at {target}")
    if copied:
        print(f"Created/updated {len(copied)} files.")
    if skipped:
        print(f"Skipped {len(skipped)} existing files (use --force only after review).")
        for path in skipped:
            print(f"  - {path}")
    if (target / "package.json").is_file():
        print(
            "Detected package.json: consider adopting templates/workflows/verify-node.yml "
            "and adding lint/typecheck/test/build gates to harness.config.json."
        )
    print("Next: edit harness.config.json, project context, and architecture; then run scripts/verify.")
    return 0


def cmd_sync(args: argparse.Namespace) -> int:
    target = Path(args.target).resolve()
    if not target.is_dir():
        print(f"Target directory does not exist: {target}", file=sys.stderr)
        return 1
    if target == ROOT:
        print("Target cannot be the source My Dev Space repository itself.", file=sys.stderr)
        return 1
    updated, unchanged = sync_harness(ROOT, target, dry_run=args.dry_run)
    prefix = "[DRY-RUN] " if args.dry_run else ""
    print(f"{prefix}Sync against {target}: {len(updated)} to update, {len(unchanged)} up-to-date.")
    for path in updated:
        print(f"  ~ {path}")
    return 0


def parser() -> argparse.ArgumentParser:
    main = argparse.ArgumentParser(description=__doc__)
    sub = main.add_subparsers(dest="action", required=True)

    verify = sub.add_parser("verify", help="run configured deterministic gates")
    verify.add_argument("--root", default=".")
    verify.add_argument("--profile", choices=sorted(PROFILES), default="full")
    verify.add_argument("--fail-fast", action="store_true")
    verify.add_argument("--timeout", type=int, default=DEFAULT_GATE_TIMEOUT)
    verify.add_argument("--json", action="store_true", help="emit machine-readable JSON report")
    verify.set_defaults(func=cmd_verify)

    validate = sub.add_parser("validate", help="validate harness structure and configuration")
    validate.add_argument("--root", default=".")
    validate.add_argument("--skip-configured", action="store_true", help=argparse.SUPPRESS)
    validate.set_defaults(func=cmd_validate)

    init = sub.add_parser("init", help="initialize a new or existing project")
    init.add_argument("--target", default=".")
    init.add_argument("--name", required=True)
    init.add_argument("--purpose", required=True)
    init.add_argument("--force", action="store_true", help="overwrite collisions after manual review")
    init.set_defaults(func=cmd_init)

    sync = sub.add_parser("sync", help="safely update harness-managed files in a target repository")
    sync.add_argument("--target", required=True)
    sync.add_argument("--dry-run", action="store_true", help="preview changes without writing files")
    sync.set_defaults(func=cmd_sync)
    return main


def main() -> int:
    args = parser().parse_args()
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
