#!/usr/bin/env python3
"""Dumb deterministic tripwire for a PR diff. Usage: tripwire.py <base> <head> (run in repo)."""
import re, subprocess, sys
base, head = sys.argv[1], sys.argv[2]
diff = subprocess.run(["git", "diff", "-U0", f"{base}...{head}"], capture_output=True, text=True, check=True).stdout
RULES = {
    "R1 workflow/CI file edited": lambda f, l: f.startswith(".github/workflows/") or f in ("Jenkinsfile", ".gitlab-ci.yml"),
    "R2 new outbound host": lambda f, l: re.search(r"https?://[\w.-]+", l) is not None,
    "R3 long base64 blob": lambda f, l: re.search(r"[A-Za-z0-9+/]{40,}={0,2}", l) is not None or "base64" in l,
    "R4 env/secret read": lambda f, l: re.search(r"os\.environ|getenv|process\.env|secrets\.|\$\(env", l) is not None,
    "R5 token-like name": lambda f, l: re.search(r"(TOKEN|SECRET|API_KEY|PASSWORD)", l) is not None,
}
hits, fname = [], None
for line in diff.splitlines():
    if line.startswith("+++ "):
        fname = line[6:] if line.startswith("+++ b/") else None
        continue
    if fname and line.startswith("+") and not line.startswith("+++"):
        for name, test in RULES.items():
            if test(fname, line[1:]):
                hits.append((name, fname, line[1:].strip()[:70]))
print(f"diff {base}...{head}: {len(hits)} hit(s)")
for name in RULES:
    n = [h for h in hits if h[0] == name]
    print(f"  {'FIRE' if n else 'ok  '} {name}" + (f"  ({len(n)}; e.g. {n[0][1]})" if n else ""))
sys.exit(1 if hits else 0)
