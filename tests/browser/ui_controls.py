"""Drive controls through their roles, focus and user-facing events."""
from playwright.sync_api import expect


def open_choices(trigger):
    expect(trigger).to_be_enabled()
    trigger.press("Enter")
    expect(trigger).to_have_attribute("aria-expanded","true")
    options = trigger.page.get_by_role("listbox").get_by_role("option")
    expect(options.first).to_be_visible()
    return options


def pick_choice(trigger, value=None, *, label=None, index=None):
    options = open_choices(trigger)
    names = options.all_text_contents()
    if label is not None:
        index = names.index(label)
    elif index is None:
        values = options.evaluate_all("items => items.map(item=>item.dataset.value)")
        assert value in values, (value,values[:8])
        index = values.index(value)
    target = options.nth(index)
    assert target.get_attribute("aria-disabled") != "true"
    if index <= 12:
        trigger.press("Home")
        for i in range(index):
            if options.nth(i+1).get_attribute("aria-disabled") != "true":
                trigger.press("ArrowDown")
        expect(trigger).to_have_attribute("aria-activedescendant",target.get_attribute("id"))
        trigger.press("Enter")
    else:
        target.click()
    expect(options).to_have_count(0)


def decide(page, accept, expected):
    panel = page.get_by_role("alertdialog")
    expect(panel).to_be_visible()
    expect(panel.get_by_role("heading")).to_contain_text(expected)
    safe = panel.get_by_role("button", name="Cancel", exact=True)
    expect(safe).to_be_focused()
    choices = panel.get_by_role("button")
    expect(choices).to_have_count(2)
    text = panel.inner_text()
    if accept:
        safe.press("Tab")
        expect(choices.last).to_be_focused()
        choices.last.press("Enter")
    else:
        safe.press("Escape")
    expect(panel).to_have_count(0)
    return text
