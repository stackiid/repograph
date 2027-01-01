"""Run every production browser suite. Do not permit skipped release checks."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import os
import subprocess
import sys

HERE = Path(__file__).resolve().parent
MIN_SCANS = {"01": 2, "02": 2, "03": 3, "04": 4, "05": 6, "06": 5,
             "061": 3, "07": 6, "08": 6, "09": 8, "10": 3, "ui01": 13, "ui02": 12, "ui03": 26, "ui04": 10, "ui05": 9, "ui06": 6, "ui07": 5, "major1": 2,"major2": 3, "major41": 4, "major42": 4, "major43": 6, "refine1": 6, "defeat1": 3, "defeat2": 4, "defeat3": 4,"defeat4": 2, "refine2": 6, "refine3": 4, "refine4": 2, "refine5": 2}


def check_environment():
    if not __debug__ or os.environ.get("PYTHONOPTIMIZE"):
        raise SystemExit("Run with Python assertions enabled.")
    for name in ("AXE_JS", "RG_READER", "MERMAID_JS", "MARKED_JS"):
        if not Path(os.environ.get(name, "")).is_file():
            raise SystemExit(f"{name} is required. See docs/TESTING.md.")
    for name in ("playwright", "PIL", "jsonschema", "pypdf"):
        __import__(name)


def suite(n):
    path = HERE / f"phase{n}.py"
    job = subprocess.run([sys.executable, "-B", str(path)], capture_output=True,
                         encoding="utf-8", errors="replace", timeout=600)
    print(f"Running phase{n}\n{job.stdout}{job.stderr}", flush=True)
    job.check_returncode()
    scans = [s for s in job.stdout.splitlines() if s.startswith("Accessibility ")]
    if len(scans) < MIN_SCANS[n] or not all(s.endswith(" []") for s in scans):
        raise RuntimeError(f"Missing or failed axe results for {path.name}")
    if n == "08" and "PASS virtual screen reader" not in job.stdout:
        raise RuntimeError("Missing virtual screen reader result")
    return len(scans)


if __name__ == "__main__":
    check_environment()
    from readme import check_readme
    from social_card import check_cards
    check_cards()
    check_readme()
    workers = int(os.getenv("RG_QA_JOBS", "1"))
    if not 1 <= workers <= 3:
        raise SystemExit("Choose one to three browser processes.")
    with ThreadPoolExecutor(max_workers=workers) as pool:
        total = sum(pool.map(suite, MIN_SCANS))
    print(f"PASS {len(MIN_SCANS)} browser suites and {total} axe scans")
