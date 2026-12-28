"""Create real, exact-length ZIPs locally. Requires up to 1 GB of temporary space."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED

GB = 1_000_000_000

def make(path, size=GB, heavy=False):
    path=Path(path)
    def write(pad):
        with ZipFile(path,"w",compression=ZIP_DEFLATED,allowZip64=False) as z:
            z.writestr("example/main.py","from helper import value\nimport numpy as np\na = np.array([value])\n")
            if heavy:
                text="# "+("source "*149790)+"\n"
                for n in range(155):
                    z.writestr("example/notes/n%03d.py"%n,text)
            z.compression=ZIP_STORED
            with z.open("example/assets/film.mp4","w") as out:
                buf=b"\0"*(4*1024*1024)
                while pad:
                    step=min(pad,len(buf))
                    out.write(buf[:step])
                    pad-=step
            z.writestr("example/helper.py","value = 7\n",compress_type=ZIP_DEFLATED)
    write(0)
    write(size-path.stat().st_size)
    assert path.stat().st_size==size
    with ZipFile(path) as z:
        assert z.testzip() is None
    return path

if __name__=="__main__":
    import argparse
    cmd=argparse.ArgumentParser(description=__doc__)
    cmd.add_argument("file",type=Path)
    cmd.add_argument("--heavy",action="store_true")
    cmd.add_argument("--bytes",type=int,default=GB)
    a=cmd.parse_args()
    if a.file.exists(): cmd.error("Choose a new path.")
    make(a.file,a.bytes,a.heavy)
