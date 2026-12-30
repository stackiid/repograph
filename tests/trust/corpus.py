"""Original fixtures. Truth is declared with each dependency, independent of analyzer output."""
import json, random, hashlib
from pathlib import Path

SEEDS = (101,149,223,347,401,509,683,757,877,971)
LANGS = ("javascript","typescript","python","java","go")
DOMAINS = "ledger rental weather search invoice basket camera tickets transit clinic".split()

def corpus(lang, i):
    rng=random.Random(SEEDS[i])
    base=DOMAINS[i]
    files, labels, negative, calls = {}, [], [], []
    nl=("\n","\r\n","\n")[i%3]
    prefix=" "*(i%3) if lang!="python" else ""
    def line(src, code, target, case, offset=0, role="value", support="inferred"):
        start=files[src].count("\n")+1
        files[src]+=prefix+code+nl
        if target:
            labels.append(dict(src=src,to=target,case=case,role=role,support=support,
                span=[start,1+len(prefix)+offset,start,len(prefix)+len(code)+1]))
        else: negative.append(dict(src=src,line=start,case=case))
    names="order cost view time card note rule stock rate unit item trace".split()
    rng.shuffle(names)
    if i>=8: names=["next"+n for n in names[::-1]]
    if lang in ("javascript","typescript"):
        ts=lang=="typescript"
        ext=".ts" if ts else ".js"
        root="apps/"+base+"/"
        files["base.json"]=json.dumps({"compilerOptions":{"moduleResolution":"bundler","baseUrl":".","paths":{"@box/*":[root+"lib/*"],"fixed":[root+"lib/"+names[4]]}}})
        files[root+"tsconfig.json"]='{"extends":"../../base.json"}'
        files[root+"package.json"]=json.dumps({"name":base,"imports":{"#cost":"./lib/"+names[6]+ext}})
        files["packages/shared/package.json"]=json.dumps({"name":"@shop/math","exports":{".":{"import":"./entry"+ext,"require":"./alt"+ext}}})
        files["packages/shared/alt"+ext]="export const d=1"
        for j,n in enumerate(names):
            src=root+("main" if j%2 else "checkout")+ext
            files.setdefault(src,"// Δ "+base+nl)
            target=root+"lib/"+n+ext
            path="./lib/"+n
            tag="relative"
            role="value"
            support="confirmed"
            code='import {run as task'+str(j)+'} from "'+path+'";'
            if j==1: code='export * from "'+path+'";'; tag="barrel"
            if j==2: code='import("'+path+'");'; tag="lazy";role="lazy"
            if j==3: code='import "@box/'+n+'";';tag="extended wildcard"
            if j==4: code='import "fixed";';tag="exact path"
            if j==5: code='import "'+path+ext+'";';tag="explicit"
            if j==6: code='import "#cost";';tag="package imports";support="inferred"
            if j==7: code='import "@shop/math";';target="packages/shared/entry"+ext;tag="package exports";support="inferred"
            if j==8: target=root+"lib/"+n+"/index"+ext;tag="index"
            if j==9 and ts: code='import type {Value} from "'+path+'";';role="type";tag="type"
            if j==10: files[root+"lib/"+n+(".css" if i%2 else ".json")]="{}";tag="same stem"
            if j==11:
                langTag=' lang="ts"' if ts else ''
                src=root+("Panel.vue","Panel.svelte","Panel.astro")[i%3]
                files[src]=('---' if src.endswith("astro") else '<script'+langTag+'>')+nl
                tag="region"
            files[target]="export function run(){return 1}"+nl+("export type Value = number" if ts else "")
            line(src,code,target,tag,role=role,support=support)
            if j==11:files[src]+= ('---' if src.endswith('astro') else '</script>')
            if j==0:
                calls.append([src,files[src].count("\n")+1,1,target,"run"])
                files[src]+="task0();"+nl
                files[target]+=nl
                line(target,'import "../checkout";',src,"cycle",support="confirmed")
        src=root+"main"+ext
        for text,tag in [('import "./absent";',"missing"),('import(userChoice);',"computed"),('import "outside";',"external"),('import "plugin!./plug";',"plugin")]:
            line(src,text,None,tag)
        files[root+"plug"+ext]="export {}"
        files["unknown/one.ts"]=files["unknown/one.js"]="export {}"
        files["unknown/x"+ext]=""
        line("unknown/x"+ext,'import "./one";',None,"ambiguous")
    if lang=="python":
        root=base+"/"
        files[root+"__init__.py"]=""
        for j,n in enumerate(names):
            src=root+["main.py","calc.py","__init__.py"][j%3]
            files.setdefault(src,"# Δ"+nl)
            target=root+n+".py"
            files[target]="def run(): return 1"+nl
            code,case=[("from ."+n+" import run as job"+str(j),"relative"),
                       ("import "+base+"."+n+" as m"+str(j),"qualified"),
                       ("from . import "+n,"re-export")][j%3]
            line(src,code,target,case)
            if j==0:
                calls.append([src,files[src].count("\n")+1,1,target,"run"])
                files[src]+="job0()"+nl
                line(target,'from . import main',src,"cycle")
        files['src/twins.py']=files['twins.py']='value=1'
        for code,case in [('from .gone import x','missing'),('import twins','ambiguous'),('import os','external'),('__import__(choice)','computed')]:
            line(root+"main.py",code,None,case)
    if lang=="java":
        for j,n in enumerate(names):
            cls=n.title()
            src="app/"+["A","B","C"][j%3]+".java"
            files.setdefault(src,"package ui; // Δ"+nl)
            target="core/"+base+"/"+cls+".java"
            files[target]="package "+base+"; public class "+cls+" {public static int run(){return 2;}}"
            line(src,("import static "+base+"."+cls+".run;" if j==0 else "import "+base+"."+cls+";"),target,"static" if j==0 else "qualified",support="confirmed")
        src="app/A.java"
        files["other/"+names[2].title()+".java"]="package other; public class "+names[2].title()+" {}"
        files["a/Dup.java"]=files["b/Dup.java"]="package dup; public class Dup {}"
        for code,tag in [(base+".Gone","missing"),("dup.Dup","ambiguous"),("java.util.List","external"),("stdlib.*","wildcard")]:
            line(src,"import "+code+";",None,tag)
        calls.append([src,files[src].count("\n")+2,1,"core/"+base+"/"+names[0].title()+".java","run"])
        files[src]+="class A { int cost(){ return"+nl+"run(); }}"+nl
        for cl in "BC":files["app/"+cl+".java"]+="class "+cl+" {}"
    if lang=="go":
        root="services/"+base+"/"
        mod="example.test/"+base
        files[root+"go.mod"]="module "+mod+nl
        for j,n in enumerate(names):
            src=root+["entry","server","hub"][j%3]+"/main.go"
            files.setdefault(src,"package main // Δ"+nl)
            target=root+n+"/service.go"
            files[target]="package "+n+nl+"func Run() int { return 1 }"+nl
            alias=("m"+str(j)+" " if j%2==0 else "")
            line(src,'import '+alias+'"'+mod+'/'+n+'"',target,"alias" if alias else "package",7)
        src=root+"entry/main.go"
        files[root+"shared/a.go"]=files[root+"shared/b.go"]="package shared"+nl
        for code,tag in [(mod+"/gone","missing"),(mod+"/shared","ambiguous"),("fmt","external"),("other.test/remote","external")]:
            line(src,'import "'+code+'"',None,tag)
        calls.append([src,files[src].count("\n")+2,1,root+names[0]+"/service.go","Run"])
        files[src]+="func main(){"+nl+"m0.Run()"+nl+"}"+nl
    return dict(id=lang+"-"+base,language=lang,seed=SEEDS[i],
        partition="development" if i<4 else "held" if i<8 else "reserve",
        files=files,labels=labels,negative=negative,calls=calls)

def manifest():
    return [corpus(lang,i) for lang in LANGS for i in range(len(SEEDS))]
if __name__=="__main__":
    import sys
    raw=json.dumps(manifest(),sort_keys=True,indent=2).encode()
    Path(sys.argv[1]).write_bytes(raw)
    print(hashlib.sha256(raw).hexdigest())
