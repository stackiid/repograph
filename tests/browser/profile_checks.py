from ui_controls import pick_choice, decide
from phase01 import expect,axe,upload,repository
from pathlib import Path
import json

def profiles(p):
    b=lambda name:p.get_by_role("button",name=name,exact=True)
    field=lambda name:p.get_by_label(name,exact=True)
    upload(p,repository())
    b("Insights").click()
    b("Profiles").click()
    field("Profile name").fill("First")
    field("Outgoing file links").fill("0")
    b("Save profile").click()
    expect(p.get_by_role("dialog")).to_contain_text("Profile saved locally.")
    field("Profile name").fill("Architecture")
    b("Save profile").click()
    b("Run profile").click()
    expect(p.get_by_role("dialog")).to_contain_text("Outgoing file links 1 exceeds 0")
    axe(p,"analysis profiles")
    with p.expect_download() as event:
        b("Export profile").click()
    raw=Path(event.value.path()).read_bytes()
    assert json.loads(raw)["version"]==2 and b"src/main.ts" not in raw
    p.reload()
    upload(p,repository())
    b("Insights").click()
    b("Profiles").click()
    pick_choice(p.get_by_role("combobox",name="Saved profile",exact=True), label="Architecture")
    expect(field("Outgoing file links")).to_have_value("0")
    b("Delete profile").click()
    decide(p, True, "Delete local profile")
    def load(data):
        field("Import profile JSON").set_input_files({"name":"profile.json","mimeType":"application/json","buffer":data})
    load(raw)
    expect(field("Profile name")).to_have_value("Architecture")
    expect(p.get_by_role("combobox",name="Saved profile",exact=True)).to_have_attribute("data-selected", "")
    load(b'{"version":3}')
    expect(p.get_by_role("alert")).to_contain_text("Invalid profile")
    expect(field("Profile name")).to_have_value("Architecture")
    b("Save profile").click()
    expect(p.get_by_role("dialog")).to_contain_text("Profile saved locally.")
    p.keyboard.press("Escape")
    p.get_by_role("button",name="More",exact=True).click()
    p.get_by_role("menuitem",name="Import Another",exact=True).click()
    b("Limits and privacy").click()
    b("Clear Local Data").click()
    decide(p, True, "Clear local data")
    expect(b("Cleared!")).to_be_visible()
    assert p.evaluate("localStorage.getItem('repograph_profiles')") is None
