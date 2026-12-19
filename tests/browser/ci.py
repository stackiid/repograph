"""Required portable gate. The optional browser suite flags must not skip axe here."""
import os
from pathlib import Path
from phase09 import main as workflows
from phase10 import main as integration
if __name__=="__main__":
    if not os.environ.get("AXE_JS") or not Path(os.environ["AXE_JS"]).is_file():
        raise SystemExit("AXE_JS must point to the local axe.min.js bundle")
    workflows()
    integration()
