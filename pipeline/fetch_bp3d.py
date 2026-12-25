"""BodyParts3D (part_of, 4.0) をダウンロードし、必要な骨と軟部の OBJ だけを assets/raw/ に取り出す。

    uvx python3 pipeline/fetch_bp3d.py
"""

import sys
import urllib.request
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from bones import BONES, STRUCTURES  # noqa: E402

BASE = "https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/"
# part_of にない筋や歯は is_a のほうにある (大きいので、足りないときだけ取る)
ARCHIVES = ["partof_BP3D_4.0_obj_99.zip", "isa_BP3D_4.0_obj_99.zip"]
ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "pipeline" / ".cache"
RAW = ROOT / "assets" / "raw"


def main() -> None:
    CACHE.mkdir(parents=True, exist_ok=True)
    RAW.mkdir(parents=True, exist_ok=True)
    wanted = {f"{fj}.obj" for b in BONES for fj in b.fj.split()} | {f"{fj}.obj" for s in STRUCTURES for fj in s.parts}
    count = len(wanted)
    for archive in ARCHIVES:
        if not wanted:
            break
        path = CACHE / archive
        if not path.exists():
            print(f"downloading {BASE}{archive}")
            urllib.request.urlretrieve(BASE + archive, path)
        with zipfile.ZipFile(path) as z:
            for name in z.namelist():
                base = name.rsplit("/", 1)[-1]
                if base in wanted:
                    (RAW / base).write_bytes(z.read(name))
                    wanted.discard(base)
    if wanted:
        sys.exit(f"missing in archive: {sorted(wanted)}")
    print(f"extracted {count} files to {RAW}")


if __name__ == "__main__":
    main()
