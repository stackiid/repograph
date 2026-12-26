"""Local, repeatable dense topology with wide fan-out and interleaved layers."""
import io,zipfile

def large_sample(n,links=None):
    data=io.BytesIO()
    remaining=links if links is not None else round(n*3.36)
    def name(i):
        return ['shell','article','nav','report','tools','commands','hub','scene','review','theme','layers','window','settings','palette','editor','inspect','preview','route','files','profile'][i%20]+'-'+str(i).zfill(4)
    with zipfile.ZipFile(data,'w',zipfile.ZIP_DEFLATED) as archive:
        for i in range(n):
            targets=[i+34,i+68+(i*7)%17,i+102+(i*11)%25,i+136+(i*5)%32,i+201]
            keep=[k for k in targets if k<n][:min(remaining,4 if i%3 else 5)]
            remaining-=len(keep)
            archive.writestr('src/'+name(i)+'.ts',''.join("import './"+name(k)+"';\n" for k in keep)+'export const id='+str(i))
        assert remaining==0
    return dict(name='Studio-Layers.zip',mimeType='application/zip',buffer=data.getvalue())
