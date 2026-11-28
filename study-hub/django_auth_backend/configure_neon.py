"""Write one pooled development DATABASE_URL without echoing credentials."""
import argparse
import json
import os
import re
import subprocess
import tempfile
from pathlib import Path
from urllib.parse import urlsplit


def neon(*args):
    try:
        result = subprocess.run(["neonctl", *args], capture_output=True, text=True, timeout=30)
    except (OSError, subprocess.TimeoutExpired):
        raise SystemExit("Neon CLI unavailable. Verify PATH and sign in with neonctl auth.") from None
    if result.returncode:
        raise SystemExit("Neon CLI request failed. Check authentication, project ID and development branch.")
    return result.stdout.strip()


def write_url(target, url, replace):
    if target.is_symlink():
        raise SystemExit("The environment file is a symlink. Use a regular local file.")
    existing = target.read_text() if target.exists() else ""
    setting = r"(?m)^[ \t]*(?:export[ \t]+)?DATABASE_URL[ \t]*=.*(?:\n|$)"
    if re.search(setting, existing) and not replace:
        raise SystemExit("DATABASE_URL already exists. Use --replace after confirming the development branch.")
    content = re.sub(setting, "", existing).rstrip()
    fd, temp = tempfile.mkstemp(prefix=".env.", dir=target.parent)
    try:
        with os.fdopen(fd, "w") as handle:
            handle.write(content + ("\n" if content else "") + "DATABASE_URL=" + url + "\n")
        os.replace(temp, target)
    finally:
        Path(temp).unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--project", required=True)
    parser.add_argument("--branch", required=True, help="An existing development branch name or ID")
    parser.add_argument("--replace", action="store_true")
    args = parser.parse_args()
    try:
        result = json.loads(neon("branches", "list", "--project-id", args.project, "--output", "json"))
        branches = result if isinstance(result, list) else result.get("branches", [])
        branch = next((entry for entry in branches if args.branch in (entry.get("name"), entry.get("id"))), None)
    except (ValueError, AttributeError, TypeError):
        raise SystemExit("Could not verify the branch from Neon CLI output.") from None
    if not branch or branch.get("default") or branch.get("is_default") or branch.get("protected"):
        raise SystemExit("Select an existing non-default, unprotected development branch.")
    name = branch.get("name", "").lower()
    if re.search(r"(?:^|[-_/])(?:main|prod|production)(?:$|[-_/])", name):
        raise SystemExit("This branch name indicates production. Select your development branch.")
    url = neon("connection-string", branch["id"], "--project-id", args.project, "--pooled")
    try:
        parsed = urlsplit(url)
        host = parsed.hostname or ""
        valid = (
            parsed.scheme in ("postgres", "postgresql")
            and bool(parsed.password)
            and "-pooler." in host
            and host.endswith(".neon.tech")
            and bool(parsed.path.strip("/"))
            and not any(char.isspace() for char in url)
        )
    except ValueError:
        valid = False
    if not valid:
        raise SystemExit("Neon CLI did not return a valid pooled connection URL.")
    write_url(Path(__file__).resolve().parent / ".env.local", url, args.replace)
    print("Saved pooled development DATABASE_URL to .env.local without displaying it.")


if __name__ == "__main__":
    main()
