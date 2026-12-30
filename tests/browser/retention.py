"""Make the retention choice explicit in production browser tests."""
from playwright.sync_api import expect
from ui_controls import decide


def keep_source(page, replace=True, previous=False):
    panel = page.get_by_role("dialog", name="Save this workspace", exact=True)
    if previous:
        page.locator('[role="dialog"],dialog').or_(page.get_by_text("Saved",exact=True)).first.wait_for()
        if not panel.is_visible():
            expect(page.get_by_text("Saved",exact=True)).to_be_visible()
            return
    expect(panel).to_be_visible()
    confirm = panel.get_by_text("A local copy exists", exact=False).count()
    source = panel.get_by_role("button", name="Save map with source")
    (source if source.is_enabled() else panel.get_by_role("button", name="Save map only")).click()
    if confirm and replace:
        decide(page, True, "Replace this local project")
