"""Export the last 500 non-merge revisions from a trusted local Git checkout.
Run separately. RepoGraph does not invoke this tool or Git.
"""
import json
import re
import subprocess
import sys


def git(*args):
    return subprocess.check_output(["git", "--no-pager", *args], stdin=subprocess.DEVNULL)


def summary():
    log = git("log", "--no-show-signature", "--no-merges", "-n", "500",
              "--format=%H %cs").decode("ascii").splitlines()
    commits, total = [], 0
    for record in reversed(log):
        key, date = record.split()
        if not re.fullmatch("[0-9a-f]{40}|[0-9a-f]{64}", key):
            raise ValueError("Unexpected Git identifier.")
        stats = git("diff-tree", "--root", "-r", "--no-commit-id", "--no-ext-diff",
                    "--no-textconv", "--no-renames", "-z", "--numstat", key)
        files = []
        for row in stats.split(b"\0"):
            if not row:
                continue
            plus, minus, raw = row.split(b"\t", 2)
            if b"-" in (plus, minus):
                continue
            path = raw.decode("utf-8")
            if (len(path) > 2048 or re.search(r"^[a-z]+:|[\\\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]", path, re.I)
                    or any(v.lower() in {"", ".", "..", ".git"} for v in path.split("/"))):
                raise ValueError("Unsupported relative path. No summary written.")
            if max(int(plus), int(minus)) > 10_000_000:
                raise ValueError("History count exceeds the input limit.")
            files.append(dict(path=path, additions=int(plus), deletions=int(minus)))
        total += len(files)
        if files:
            commits.append(dict(order=len(commits)+1, month=date[:7], files=files))
    data = json.dumps(dict(version=1, commits=commits), indent=1, ensure_ascii=False).encode()
    if total > 40_000 or not total or len(data) >= 4194304 or data.count(b"\n") >= 100_000:
        raise ValueError("Empty or excessive history. Use a smaller local history.")
    return data


if __name__ == "__main__":
    sys.stdout.buffer.write(summary()+b"\n")
