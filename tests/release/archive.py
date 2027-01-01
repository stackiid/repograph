"""Enumerate approved release files and build a repeatable source ZIP."""
from hashlib import sha256
from pathlib import Path
import unicodedata
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[2]
TOP = {"index.html", "package.json", "package-lock.json", "tsconfig.json",
       "vite.config.ts", "CHANGELOG.md", "README.md", "SECURITY.md", "CONTRIBUTING.md","GOVERNANCE.md","LICENCE", "SUPPORT.md", "PRIVACY.md", "netlify.toml", "vercel.json"}
FOLDERS = {"src", "tests", "docs", ".github", "site", "public"}
EXCLUDED = {"node_modules", ".git", "dist", "private-dist", "coverage", "__pycache__", ".cache", ".vite",
            ".pytest_cache", ".DS_Store", "Thumbs.db"}
TYPES = {".ts", ".tsx", ".css", ".js", ".json", ".mjs", ".md", ".py", ".yml", ".html"}


ASSETS = {
    "site/assets/cover.png",
    "public/assets/social.png", "public/assets/social-1280x640.png",
    "public/assets/social-1000x658.webp", "public/favicon.ico",
    "public/assets/apple-touch-icon.png",
    *("src/shared/brand/assets/" + name for name in (
        "master.svg", "favicon.svg",
        "account_tree.svg", "Apache-2.0.txt", "icon-16.png", "icon-32.png",
        "icon-48.png", "icon-96.png", "icon-192.png", "icon-512.png",
    )),
    *("src/shared/theme/fonts/" + name for name in (
        "inter.woff2", "inter-OFL.txt", "jetbrains-mono.woff2", "jetbrains-mono-OFL.txt",
    )),
}


def paths(root=ROOT):
    for name in sorted(TOP):
        path = root / name
        if not path.is_file() or path.is_symlink():
            raise ValueError(f"Missing or linked root file {name}")
        yield path
    for name in sorted(FOLDERS):
        folder = root / name
        if folder.is_symlink() or not folder.is_dir():
            raise ValueError(f"Missing or linked folder {name}")
        for path in sorted(folder.rglob("*")):
            if EXCLUDED.intersection(path.relative_to(root).parts):
                continue
            if path.is_symlink():
                raise ValueError(f"Refusing symbolic link {path}")
            if path.is_dir() or path.suffix in {".log", ".tmp", ".pyc", ".zip"}:
                continue
            if (not path.is_file() or
                    (path.suffix not in TYPES and path.relative_to(root).as_posix() not in ASSETS) or
                    path.name.startswith(".env") or "\\" in path.name):
                raise ValueError(f"Review unexpected release file {path}")
            yield path


# A case-insensitive checkout can retain legacy Git spellings after
# unzipping a release. Only known GitHub template basenames have aliases.
# Keep their disk paths for reading. ZIPs and link targets use published names.
TEMPLATES = {".github/ISSUE_TEMPLATE/PROPOSAL.md", ".github/ISSUE_TEMPLATE/BUG.md",
             ".github/PULL_REQUEST_TEMPLATE.md"}
TEMPLATE_NAMES = {str(Path(item).parent.as_posix()) + "/" + Path(item).name.lower(): item
                  for item in TEMPLATES}


def release_name(relative):
    return TEMPLATE_NAMES.get(relative, relative)


def manifest(root=ROOT):
    result = {}
    names = set()
    for path in paths(root):
        name = "RepoGraph/" + release_name(path.relative_to(root).as_posix())
        folded = unicodedata.normalize("NFC", name).casefold()
        if folded in names:
            raise ValueError(f"Ambiguous release path {name}")
        names.add(folded)
        result[name] = path
    return result


def verify_zip(file, expected=None):
    expected = manifest() if expected is None else expected
    with ZipFile(file) as z:
        names = z.namelist()
        if len(names) != len(expected) or set(names) != set(expected):
            raise ValueError("Unexpected, missing or duplicate source path")
        # Compare uncompressed sizes before opening any entry. Reading each file
        # to EOF verifies its CRC as well as the actual payload.
        for entry in z.infolist():
            disk = expected[entry.filename]
            kind = (entry.external_attr >> 16) & 0o170000
            if kind not in (0, 0o100000) or entry.flag_bits & 1:
                raise ValueError(f"Not a plain file {entry.filename}")
            if entry.file_size != disk.stat().st_size or z.read(entry) != disk.read_bytes():
                raise ValueError(f"Source mismatch {entry.filename}")
    print(f"PASS ZIP paths, sizes, CRCs and bytes for {len(expected)} files")


def package(file):
    if file.suffix != ".zip" or file.exists() or file.is_symlink():
        raise ValueError("Specify a new .zip path. Existing files are never replaced.")
    expected = manifest()
    with ZipFile(file, "x") as z:
        for name, path in sorted(expected.items()):
            info = ZipInfo(name, date_time=(2026, 12, 21, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            z.writestr(info, path.read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
    verify_zip(file)
    print(sha256(file.read_bytes()).hexdigest(), file.name)
