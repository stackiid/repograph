"""Offline metadata, link, asset and client exposure checks. No outbound requests."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin,urlsplit
from xml.etree import ElementTree
from zipfile import ZipFile
import sys,re,hashlib,base64,os,json,tomllib
from archive import ROOT,manifest

base=(os.getenv("REPOGRAPH_PUBLIC_URL") or "https://repographio.vercel.app/").rstrip("/")+"/"
netlify=tomllib.loads((ROOT/"netlify.toml").read_text())
assert netlify["build"]["publish"]=="dist" and netlify["build"]["command"].endswith("npm run build")
assert "redirects" not in netlify and any(row["for"]=="/repograph-sw.js" for row in netlify["headers"])
class Page(HTMLParser):
    def __init__(self,text):
        super().__init__()
        self.meta={}
        self.links={}
        self.resource=[]
        self.h1=0
        self.feed(text)
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=="link": self.links[a.get("rel")]=a["href"]
        if tag=="meta": self.meta[a.get("name") or a.get("property")]=a.get("content")
        if tag=="img":assert "alt" in a
        if tag=="h1":self.h1+=1
        if tag in ("link","img","script","a"):
            if tag=="script":assert "src" not in a
            url=a.get("href") or a.get("src")
            if url and not url.startswith(("data:","#")):self.resource.append((tag,url))

def discovery(dist):
    seen=set()
    titles=set()
    descriptions=set()
    external=set()
    files=sorted(dist.rglob("*.html"))
    assert len(files)==12
    for f in files:
        text=f.read_text(encoding="utf8")
        page=Page(text)
        path=f.relative_to(dist).as_posix()
        url=base+path.removesuffix("index.html")
        title=re.search("<title>(.+?)</title>",text)[1]
        assert title not in titles and page.meta['description'] not in descriptions
        titles.add(title)
        descriptions.add(page.meta["description"])
        assert '<html lang="en"' in text
        assert page.links["icon"].startswith("data:image/svg+xml")
        if path=="import/index.html":
            assert page.meta["robots"]=="noindex,nofollow"
            assert "optional-choices" not in text
            continue
        assert page.links["apple-touch-icon"]=="data:image/png;base64,"+base64.b64encode((dist/"assets/apple-touch-icon.png").read_bytes()).decode()
        connect = "https://formspree.io/f/xnpvdnrj" if path=="contact/index.html" else "'none'"
        assert page.h1==1 and f"connect-src {connect}; form-action 'none'" in text, path
        m=page.meta
        assert m["og:title"]==title==m["twitter:title"]
        assert m['og:description']==m['description']==m["twitter:description"]
        assert m['og:type']=="website" and m["og:url"]==url
        assert m['og:image']==base+"assets/social.png"
        assert m["twitter:image"]==base+"assets/social-1280x640.png"
        assert m['og:image:alt'] and m["twitter:image:alt"]
        assert m['og:image:width']=="2400" and m["og:image:height"]=="1260" and m['twitter:card']=='summary_large_image'
        if path!="404.html":assert page.links["canonical"]==url
        assert m["og:image:secure_url"]==m["og:image"] and m["og:image:type"]=="image/png"
        assert m["og:locale"]=="en_US" and m["og:site_name"]=="RepoGraph"
        assert m["og:image:alt"]==m["twitter:image:alt"] and "See how your files connect" in m["og:image:alt"]
        blocks=re.findall(r'<script type="application/ld\+json">(.+?)</script>',text)
        if m["robots"]=="index,follow":
            seen.add(url)
            assert len(blocks)==1
            schema=json.loads(blocks[0])
            assert schema["@context"]=="https://schema.org"
            web,article=schema["@graph"]
            assert web["url"]==base and web["@type"]=="WebSite"
            assert article["url"]==url and article["name"]==title
            assert article["description"]==m["description"]
            assert article["primaryImageOfPage"]["url"]==m["og:image"]
            assert article["primaryImageOfPage"]["width"]==int(m["og:image:width"])
            assert article["primaryImageOfPage"]["height"]==int(m["og:image:height"])
            assert article["primaryImageOfPage"]["caption"]==m["og:image:alt"]
            if url==base:
                assert article["mainEntity"]["@type"]=="WebApplication"
            else:
                assert [item["item"] for item in article["breadcrumb"]["itemListElement"]]==[base,url]
        else:
            assert not blocks and m["robots"]=="noindex,nofollow"
        for tag,link in page.resource:
            target=urljoin(url,link)
            if not target.startswith(base):
                assert tag=="a" and urlsplit(target).scheme in ("mailto","https"),(path,link)
                external.add(target)
                continue
            targetfile=dist/urlsplit(target).path.removeprefix(urlsplit(base).path)
            if targetfile.is_dir():targetfile=targetfile/"index.html"
            assert targetfile.is_file(),(path,link)
    assert seen == {base+s for s in ("","guide/","how-it-works/","coverage/","about/","story/")}
    assert {"https://warecon.netlify.app/","https://chromafold-studio.vercel.app/","https://aegiskeygen.vercel.app/"} <= external
    assert not re.search("Study Station|Cashew",(dist/"about/index.html").read_text())
    locs=[item.text for item in ElementTree.parse(dist/"sitemap.xml").findall(".//{*}loc")]
    assert len(locs)==len(seen) and set(locs)==seen
    assert 'Sitemap: '+base+"sitemap.xml" in (dist/"robots.txt").read_text()
    for name, size, limit in [("social.png",(2400,1260),3000000),
                              ("social-1280x640.png",(1280,640),1000000),
                              ("social-1000x658.webp",(1000,658),200000)]:
        data=(dist/"assets"/name).read_bytes()
        assert data==(ROOT/"public/assets"/name).read_bytes() and len(data)<limit
        if name.endswith(".webp"):
            assert data[:4]==b"RIFF" and data[8:16]==b"WEBPVP8 "
            assert tuple(int.from_bytes(data[i:i+2],"little")&0x3fff for i in (26,28))==size
        else:
            assert data.startswith(b"\x89PNG\r\n\x1a\n")
            assert tuple(int.from_bytes(data[i:i+4],"big") for i in (16,20))==size
    print("PASS 12 pages, 6 indexable routes, sitemap, canonical metadata, icons, preview and internal resources",len(external),"external destinations")

# Screen common credentials without logging matches. Project fixtures also
# contain intentional fake credentials for the in-app scanner tests.
patterns=[
 rb'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----',
 rb'\bgh[pousr]_[A-Za-z0-9]{35,255}\b',
 rb'\bgithub_pat_[A-Za-z0-9_]{60,255}\b',
 rb'\b(?:AKIA|ASIA)[A-Z0-9]{16}\b',
 rb'\bsk-(?:proj-)?[a-zA-Z0-9_-]{38,200}\b',
 rb'https://[^/\s:@]+:[^/\s@]{8,}@',
 rb'\bAIza[0-9A-Za-z_-]{35}\b',
 rb'(?i)\b(?:client_secret|private_key|api_key|access_token)\s*[:=]\s*["\x27][a-zA-Z0-9_/.+-]{24,}',
]
def screen(items):
    matches=[]
    count=0
    for path,data in items:
        count+=1
        assert not path.endswith((".map",".env",".pem",".key",".p12",".log")),path
        if path.endswith(('.png','.ico','.woff2','.webp')):continue
        if path.startswith(("dist/","RepoGraph/src/","RepoGraph/site/")):
            assert not re.search(rb'(?:import\.meta\.env\.VITE_|process\.env\.VITE_)',data),path
        if (path=="RepoGraph/src/test/trust/scanner.test.ts" and
            hashlib.sha256(data).hexdigest()=="98dd082070144ee9ac1402b1d144ef8abb847cc8492168c00e4729c43a651223"):
            # Only the two inspected fake markers in this exact, test-only fixture.
            data=data.replace(b"-----BEGIN "+b"PRIVATE KEY-----",b"").replace(b"example_very_long_test_fixture",b"")
        for i,pattern in enumerate(patterns):
            if re.search(pattern,data):matches.append((path,i))
    assert not matches,matches
    print('PASS client pattern screen and file extensions',count,'files')

if __name__=='__main__':
    if not __debug__:raise SystemExit("Assertions required")
    dist=ROOT/"dist"
    discovery(dist)
    screen((n,f.read_bytes()) for n,f in manifest().items())
    screen(("dist/"+str(f.relative_to(dist)),f.read_bytes()) for f in dist.rglob("*") if f.is_file())
    if len(sys.argv)>1:
        with ZipFile(sys.argv[1]) as z:screen((n,z.read(n)) for n in z.namelist())
