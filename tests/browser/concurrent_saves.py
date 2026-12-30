from retention import keep_source
from ui_controls import decide
"""Use two real tabs on the same origin with a common saved workspace."""
from phase01 import expect, repository, upload, axe


def concurrent_saves(page, url):
    def button(tab, label):
        return tab.get_by_role("button", name=label, exact=True)

    page.goto(url)
    upload(page, repository())
    button(page, "Save").click()
    keep_source(page)
    expect(button(page, "Saved")).to_be_visible()
    page.reload()
    button(page, "Open").click()
    expect(button(page, "Export")).to_be_visible()
    other = page.context.new_page()
    errors = []
    other.on("pageerror", lambda error: errors.append(str(error)))
    try:
        other.goto(url)
        button(other, "Open").click()
        button(other, "Save").click()
        keep_source(other)
        expect(button(other, "Saved")).to_be_visible()
        button(page, "Save").click()
        keep_source(page)
        expect(page.get_by_role("alert")).to_contain_text("another tab")
        expect(button(page, "Saved")).to_have_count(0)
        expect(button(page, "Export")).to_be_enabled()
        button(page, "Export open project").click()
        expect(button(page, "Download .repograph")).to_be_enabled()
        page.keyboard.press("Escape")
        button(page,"Reload saved projects").click()
        decide(page, False,"Reload saved projects")
        expect(button(page,"Export open project")).to_be_visible()
        axe(page, "stale workspace warning")
        page.reload()
        button(page, "Open").click()
        expect(button(page, "Save")).to_be_visible()
        other.reload()
        button(other, "Delete saved workspace engineering").click()
        decide(other, True, "Delete saved project")
        expect(button(other, "Open")).to_have_count(0)
        button(page, "Save").click()
        keep_source(page)
        expect(page.get_by_role("alert")).to_contain_text("another tab")
        other.reload()
        other.locator("#pick-saved").click()
        expect(other.get_by_role("region", name="Project dashboard")).to_contain_text("No saved projects")
        assert not errors, errors
    finally:
        other.close()
    print("PASS stale edit and deletion blocked across tabs with export available", flush=True)
