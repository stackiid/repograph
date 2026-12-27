"""Refresh release membership after an intentional source path change."""
from hashlib import sha256
import json
from archive import ROOT, manifest


if __name__ == "__main__":
    paths = sorted(name.removeprefix("RepoGraph/") for name in manifest())
    digest = sha256("\n".join(paths).encode()).hexdigest()
    data = {"files":len(paths), "sha256":digest}
    (ROOT / "tests/release/paths.json").write_text(json.dumps(data, indent=2)+"\n", encoding="utf8")
    print("Recorded", len(paths), "source paths", digest)

