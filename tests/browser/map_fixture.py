import io, zipfile
def sample(n=68,links=61):
 data=io.BytesIO()
 with zipfile.ZipFile(data,"w",zipfile.ZIP_DEFLATED) as z:
  names=['main','Shell','Header','Menu','Editor','Cards','Tools','Search','Files','Report','Workspace','Toolbar','Profile','Settings','Links','Summary','Source','Preview','Outline','Footer','Sidebar','Controls','History','Utils','Tokens','Palette','Colors','Themes']
  def name(i):return names[i] if i<len(names) else "module"+str(i)
  remaining=links
  for i in range(n):
   lines=[]
   for j in range(min(remaining,4 if n>100 else 3)):
    k=(i+[1,4,9,17][j])%n
    lines.append("import './"+name(k)+"';")
    remaining-=1
   z.writestr('src/'+name(i)+'.ts','\n'.join(lines)+'\nexport const id='+str(i))
 return {'name':'Studio.zip','mimeType':'application/zip','buffer':data.getvalue()}
