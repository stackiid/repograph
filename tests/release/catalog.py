"""Keep the documented language and framework matrices synchronized with the built reference."""
from html.parser import HTMLParser
from pathlib import Path
import json
import sys

ROOT = Path(__file__).resolve().parents[2]
DEST = ROOT / "docs/LANGUAGES.md"


class Records(HTMLParser):
    def __init__(self):
        super().__init__()
        self.data = []
        self.cells = None

    def handle_starttag(self, tag, attrs):
        if tag == "th" and dict(attrs).get("scope") == "row":
            self.cells = [""]
        elif self.cells is not None and tag in ("span", "code", "td", "strong"):
            self.cells.append("")

    def handle_data(self, data):
        if self.cells is not None:
            self.cells[-1] += data

    def handle_endtag(self, tag):
        if tag == "strong" and self.cells is not None:
            self.cells.append("")
        if tag == "tr" and self.cells is not None:
            self.data.append([s.strip() for s in self.cells if s.strip()])
            self.cells = None


def matrix():
    reader = Records()
    reader.feed((ROOT/"dist/coverage/index.html").read_text(encoding="utf8"))
    samples = json.loads((ROOT/"src/test/languages/samples.json").read_text(encoding="utf8"))
    assert len(samples) == 70 and len(reader.data) == 206
    lines = ["| No. | Language | Explorer | Filename or suffix | Method | Evidence and limits |",
             "|---|---|---|---|---|---|"]
    for i, (prefix, name, token, files, method, detail) in enumerate(reader.data[:70], 1):
        assert prefix.startswith(f"{i:02d}") and token == "lang:" + samples[i-1][0], (i, token)
        detail = detail.replace("|", "&#124;")
        lines.append(f"| {i:02d} | {name} | `{token}` | {files} | {method} | {detail} |")
    registry=json.loads((ROOT/"src/core/technologies/python.json").read_text(encoding="utf8"))
    assert len(registry)==40
    registry+=json.loads((ROOT/"src/core/technologies/javascript.json").read_text(encoding="utf8"))
    assert len(registry)==90
    registry+=json.loads((ROOT/"src/core/technologies/multi.json").read_text(encoding="utf8"))
    assert len(registry)==120
    for title,start,count in [("Python frameworks",70,20),("Python libraries",90,20),("JavaScript frameworks",110,25),("JavaScript libraries",135,25),("Other languages",160,30)]:
        lines+=["", "## "+title, "", "| No. | Technology | Explorer | Distribution or module | First supported | Evidence example |", "|---|---|---|---|---|---|"]
        for i,(prefix,name,token,packages,version,detail) in enumerate(reader.data[start:start+count]):
            profile=registry[start+i-70]
            assert token=="tech:"+profile["id"] and profile["name"]==name and int(prefix)==profile.get("order",i+1)
            lines.append(f"| {prefix} | {name} | `{token}` | {packages} | {version} | {detail} |")
    for title, rows in [("Frameworks and libraries", reader.data[190:200]), ("Other support", reader.data[200:])]:
        lines += ["", "## " + title, "", "| No. | Name | Look for | Interpretation |", "|---|---|---|---|"]
        for i, (number, name, examples, detail) in enumerate(rows, 1):
            assert int(number) == i
            lines.append(f"| {number} | {name} | {examples} | {detail} |")
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    header = DEST.read_text(encoding="utf8").split("## Language profiles\n", 1)[0]
    content = header + "## Language profiles\n\n" + matrix()
    if "--write" in sys.argv:
        DEST.write_text(content, encoding="utf8")
    assert DEST.read_text(encoding="utf8") == content, "Review Coverage and refresh the language tables"
    print("PASS 70 ordered language profiles, 40 Python profiles, 50 JS profiles, 30 other profiles, 10 JS and TS evidence groups, 6 other entries")

