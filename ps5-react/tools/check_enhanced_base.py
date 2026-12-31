"""Fail early when the Enhanced overlay is applied to incompatible upstream files."""
import argparse
import hashlib
from pathlib import Path

# Unmodified upstream 1.2.1 dependencies; LF-normalized for Windows checkouts.
EXPECTED = {'app/version.js': 'a19ce7c2ef892ed371afdaff354b768266a27eea1d1d9343adfaa6e59c0e1dcf',
 'app/state/browser-popups.js': 'cb2279bbe08a82910947128a3546600cde00c05d2e989db6ed2f7b3450141e8d',
 'app/state/download-connections.js': '200c72a494d3b7ce67389a6725ddc45529585931d1f9c2609e0428592fe2e79e',
 'app/state/downloads.js': '1632e510dc09affb28485d6276f09654a34cb4cb2b7bbaa826d9630fd76156d4',
 'ps5-react/native/shared/network.hpp': '110f264a3aedd47e90817df5bc057d7cf4fd83bbea55054c04b59a9cf5cf52d8',
 'ps5-react/native/shared/network_api.cpp': '0b1b7db57484eb1c7ab5a27fd5296f5ad9068c5e6cc861e3adfb2780c9b03419',
 'ps5-react/native/shared/browser_capture_api.cpp': 'dfc7aa0d697bea773b18ae99a9021325aa5b9fd4ee552003fa6e3e2ae30c7a07',
 'ps5-react/native/shared/web_browser.hpp': '0f55920b1484b4d91b95bcc91ef3312b9ba39666c2526f077a20292453e0c4ad',
 'ps5-react/native/shared/web_browser_api.cpp': 'a8b8cb54b76645494fa22ebac635f13df2de34efa5f1b59babe19ca109f581ba',
 'ps5-react/tools/tests/network_client.cpp': 'fd874882056b7dd4db63272de25c55b556efb47161c1a0f4fcf3c9754d056bf6'}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[2])
    root = parser.parse_args().root
    mismatches = []
    for name, digest in EXPECTED.items():
        path = root / name
        if not path.is_file():
            mismatches.append(f"{name} (missing)")
        elif hashlib.sha256(path.read_bytes().replace(b"\r\n", b"\n")).hexdigest() != digest:
            mismatches.append(f"{name} (different upstream revision)")
    if mismatches:
        print("::error title=Mixed source versions::Expected the original 1.2.1 dependencies. Back up main, sync the compatible upstream base, and upload the Enhanced overlay again.")
        for name in mismatches:
            print("  " + name)
        return 1
    print("Enhanced preflight: all 10 upstream 1.2.1 dependencies match.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
