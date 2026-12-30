"""Synthetic labels authored independently from analyzer output. No private input."""
import json
from pathlib import Path

def query(language,i,partition):
    suffix=str(i+{"dev":0,"held":100,"reserve":200}[partition])
    key="rate"+suffix
    name="Price"+suffix
    project={}
    newline="\r\n" if i%2 else "\n"
    shape=i%4
    if language in ["javascript","typescript"]:
        ext=".js" if language=="javascript" else ".ts"
        site="app"+ext
        path=key+ext
        project[path]=f"export function {name}(){{ return 42 }}\nexport function other(){{return 1}}"
        binding="cost" if shape else name
        mod=key
        expose=name if not shape else name+" as cost"
        if shape==2:
            project["bridge"+ext]=f'export {{{name} as localPrice}} from "./{key}";'
            expose="localPrice as cost"
            mod="bridge"
        project[site]=f'import {{{expose}}} from "./{mod}";\n'
        project["ignore"+ext]=f'import {{other}} from "./{key}";other();'
        project["dynamic"+ext]=f'import * as rates from "./{key}"; rates[k]();'
        call=binding+"()"
        tail=f'\nfunction no({binding}){{ {binding}(); }}'
    elif language=="java":
        site="apps/Sale.java"
        path=f"lib/{name}.java"
        project[path]=f"package domain; public class {name} {{ public static int {key}(){{ return 42; }} public static int other(){{ return 1; }} }}"
        project[site]=f"package apps;\nimport static domain.{name}.{key};\nclass Sale {{ int compute(){{ return\n"
        project["apps/Ignore.java"]=f"package apps;\nimport static domain.{name}.other;\nclass Ignore {{ int ignore(){{return other();}} }}"
        name=key
        call=name+"()"
        tail="; } }"
    elif language=="go":
        site="client/main.go"
        project["go.mod"]="module market.test/cart\n"
        path=key+"/amount.go"
        project[path]=f"package {key}\nfunc {name}() int {{ return 42 }}\nfunc Other() int {{ return 1 }}"
        project[site]=f'package main\nimport box "market.test/cart/{key}"\nfunc main() {{\n'
        project["other/tester.go"]=f'package other\nimport box "market.test/cart/{key}"\nfunc Do(){{box.Other()}}'
        call="box."+name+"()"
        tail="\n}"
    else:
        path=key+"/prices.py"
        site=key+"/caller.py"
        project[key+"/__init__.py"]=""
        project[path]=f"def {name}(): return 42\ndef other(): return 1"
        project[site]=f"from .prices import {name} as bill\n"
        project[key+"/unrelated.py"]="from .prices import other\nother()"
        call="bill()"
        tail=""
    project[site]+="\n"*shape
    line=project[site].count("\n")+1
    gap=" "*(i%3) if language!="python" else ""
    project[site]+=gap+call+tail
    files={k:v.replace("\n",newline) for k,v in project.items()}
    return dict(language=language,case=key,partition=partition,files=files,path=path,name=name,
                expected=[[site,line,len(gap)+1,path,name]],updated=files[path].replace("42","43"))

def cases():
    return [query(language,i,part) for part,n in [("dev",4),("held",24),("reserve",24)]
            for language in ["javascript","typescript","python","java","go"] for i in range(n)]

if __name__=="__main__":
    print(json.dumps(cases(),sort_keys=True))
