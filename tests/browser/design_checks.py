import io
from zipfile import ZipFile
from phase01 import expect,axe,upload

def design(p):
    data=io.BytesIO()
    with ZipFile(data,"w") as z:
        z.writestr("Card.tsx","import React from 'react';export function Card(){return <p/>}")
        z.writestr("Home.tsx","import {Card as Tile} from './Card';\nexport function Home(){return <><Tile title='private' {...other}/><Tile selected/><Unknown/></>}")
        z.writestr("Shop.tsx","import {Card} from './Card';export function Shop(){return <Card/>}")
    upload(p,{"name":"catalog.zip","mimeType":"application/zip","buffer":data.getvalue()})
    b=lambda n:p.get_by_role("button",name=n,exact=True)
    b("Insights").click()
    b("Design system").click()
    panel=p.get_by_role("region",name="Design system",exact=True)
    expect(panel).to_contain_text("2 consumer files · 3 sites")
    expect(panel).to_contain_text("1 unassigned sites")
    p.get_by_role("searchbox",name="Find component or consumer").fill("Tile")
    b("Inspect prop evidence").first.click()
    expect(panel).to_contain_text("Explicit props: title")
    expect(panel).to_contain_text("Spread values are unknown")
    assert "private" not in panel.inner_text()
    axe(p,"design system evidence")
    p.set_viewport_size({"width":375,"height":812})
    assert panel.evaluate("el=>el.scrollWidth<=el.clientWidth+1")
    axe(p,"mobile design system")
    panel.locator(".rg-usage").first.get_by_text("Source · L2",exact=False).click()
    expect(p.get_by_role("dialog",name="Read-only source preview")).to_be_visible()
    expect(p.get_by_role("dialog",name="Read-only source preview")).to_contain_text("Home.tsx")
    p.keyboard.press("Escape")
    expect(panel).to_be_visible()
