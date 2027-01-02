"""Contact delivery checks with a fail-closed network boundary. No requests leave the browser."""
from email.parser import BytesParser
from email.policy import default
from phase01 import expect, axe

ENDPOINT = "https://formspree.io/f/xnpvdnrj"


def contact(browser, url, scan):
    p = browser.new_page(viewport=dict(width=390, height=844), reduced_motion="reduce",
                         service_workers="block")
    p.set_default_timeout(6000)
    errors, sent, unexpected, waiting = [], [], [], []
    reply = "accepted"
    p.on("pageerror", lambda err: errors.append(str(err)))

    def handle(route):
        req = route.request
        if req.is_navigation_request() and req.url == url+"contact/":
            return route.continue_()
        if req.url != ENDPOINT or req.method != "POST":
            unexpected.append((req.method, req.url))
            return route.abort()
        headers = req.all_headers()
        assert headers["accept"] == "application/json"
        assert not {"referer", "cookie", "authorization"}.intersection(headers)
        body = ("Content-Type: "+headers["content-type"]+"\r\n\r\n").encode() + req.post_data_buffer
        parts = list(BytesParser(policy=default).parsebytes(body).iter_parts())
        fields = {part.get_param("name", header="content-disposition"):part.get_content()
                  for part in parts}
        assert len(fields) == len(parts) and not any(item.get_filename() for item in parts)
        sent.append(fields)
        if reply == "delay":
            waiting.append(route)
        elif reply == "lost":
            route.abort()
        elif reply == "html":
            route.fulfill(content_type="text/html", body="<p>OK</p>",
                          headers={"access-control-allow-origin":"*"})
        else:
            status = {"rate":429, "invalid":422, "unavailable":503}.get(reply,200)
            data = {"ok":True} if reply == "accepted" else {"errors":[{"message":"untrusted detail"}]}
            route.fulfill(status=status,json=data,headers={"access-control-allow-origin":"*"})

    p.route("**/*", handle)
    p.goto(url+"contact/#permission")
    expect(p.locator('[value=permission]')).to_be_checked()
    send = p.locator('#contact button')
    status = p.locator('#contact [role=status]')
    alert = p.locator('#contact [role=alert]')
    expect(send).to_have_accessible_name("Send message")
    expect(p.locator("input[name=outcome],.review-note")).to_have_count(0)
    expect(p.locator("label[for=name]")).to_have_text("Name")
    for width in (320, 360, 390, 768, 920, 1280):
        p.set_viewport_size(dict(width=width, height=844))
        icons = p.locator(".contact-links svg").evaluate_all("""icons=>icons.map(icon=>{
          const r=icon.getBoundingClientRect(), shape=icon.querySelector('path').getBoundingClientRect();
          const css=getComputedStyle(icon);
          return css.borderRadius==='0px' && css.overflow==='visible'
            && r.width>=18 && r.height>=18 && shape.width>0
            && shape.left>=r.left-1 && shape.top>=r.top-1 && shape.right<=r.right+1
            && shape.bottom<=r.bottom+1 && icon.closest('a').getBoundingClientRect().height>=44;
        })""")
        assert icons==[True,True], (width,icons)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    p.set_viewport_size(dict(width=390,height=844))
    send.click()
    expect(p.locator('#name')).to_be_focused()
    expect(p.locator('#name-error')).to_have_text("Enter your name.")
    expect(p.locator('[aria-invalid=true]')).to_have_count(5)
    if scan:
        axe(p, "contact validation")
    p.locator("#name").fill("Example")
    p.locator("#email").fill("wrong")
    send.click()
    expect(p.locator("#email")).to_be_focused()
    expect(p.locator("#email-error")).to_contain_text("valid")
    assert not sent
    def fill():
        p.locator("#email").fill("review@example.org")
        p.locator("#subject").fill("Map")
        p.locator("#message").fill("How do I reopen saved work?")
    for key in ["support","issue","question","feature","permission","general"]:
        p.locator('[value='+key+']').check()
        fill()
        needs = key not in ["question","general"]
        assert p.locator("#details").is_visible() == needs
        data = dict(email="review@example.org", subject="Map", message="How do I reopen saved work?",
                    topic=key, _gotcha="")
        if needs:
            p.locator("#details").fill("Example")
            data["details"]="Example"
        assert p.locator("#contact").evaluate("""f=>[...f.querySelectorAll(
          'input:not([hidden]),textarea:not(:disabled)')].every(field=>field.required)""")
        before=len(sent)
        p.locator("#name").fill("   ")
        send.click()
        expect(p.locator("#name")).to_be_focused()
        expect(p.locator("#name")).to_have_attribute("aria-invalid","true")
        expect(p.locator('[aria-invalid=true]')).to_have_count(1)
        assert len(sent)==before
        p.locator("#name").fill("  Example  ")
        data["name"]="Example"
        send.click()
        expect(status).to_contain_text("Message sent")
        assert len(sent)==before+1 and sent[-1]==data,(key,sent[-1])
        expect(p.locator("#message")).to_have_value("")
    fill()
    p.locator("#name").fill("Example")
    p.locator("[value=issue]").check()
    p.locator("#details").fill("Discard when switching topics")
    p.locator("[value=general]").check()
    for reply,copy in [("rate","Too many"),("invalid","accepted"),("unavailable","unavailable"),
                       ("html","confirm delivery"),("lost","confirm delivery"),("error","accepted")]:
        send.click()
        expect(alert).to_contain_text(copy)
        expect(status).to_be_empty()
        expect(p.locator("#message")).to_have_value("How do I reopen saved work?")
        assert not "details" in sent[-1] and "untrusted detail" not in alert.inner_text()
    before=len(sent)
    p.context.set_offline(True)
    p.wait_for_function("()=>!navigator.onLine")
    send.click()
    expect(alert).to_contain_text("offline")
    p.context.set_offline(False)
    p.wait_for_function("()=>navigator.onLine")
    p.evaluate('localStorage.setItem("repograph_preferences_v1",JSON.stringify({localOnlyMode:true}))')
    send.click()
    expect(alert).to_contain_text("Local-Only")
    p.evaluate('localStorage.removeItem("repograph_preferences_v1")')
    p.locator("[name=_gotcha]").evaluate("e=>e.value='automated'")
    send.click()
    expect(status).to_be_empty()
    assert len(sent)==before
    p.locator("[name=_gotcha]").evaluate("e=>e.value=''")
    reply="delay"
    send.click()
    expect(send).to_be_disabled()
    expect(status).to_contain_text("Sending")
    p.locator("#contact").evaluate("f=>f.requestSubmit()")
    assert len(waiting)==1 and len(sent)==before+1
    waiting.pop().fulfill(json={"ok":True},headers={"access-control-allow-origin":"*"})
    expect(status).to_contain_text("Message sent")
    expect(send).to_be_enabled()
    if scan:
        axe(p,"contact confirmation")
    assert not errors and not unexpected,(errors,unexpected)
    assert p.evaluate("!localStorage.length && !sessionStorage.length")
    p.close()
    print("PASS 6 contact topics, request fields, validation, privacy, offline, honeypot, errors, duplicate prevention and recovery. Intercepted POSTs",len(sent),"external deliveries 0",flush=True)
