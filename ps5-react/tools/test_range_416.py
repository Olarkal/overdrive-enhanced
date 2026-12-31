#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
# Additional attribution term: see LICENSE-ATTRIBUTION.
"""Local-only integration tests for bounded range-refusal recovery."""
import hashlib
import http.server
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import threading
import time

ROOT = Path(__file__).resolve().parents[1]
DATA = bytes(range(256)) * (32 * 1024 * 1024 // 256)

class Handler(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    lock = threading.Lock()
    active = 0
    refused = 0

    def handle(self):
        try:
            super().handle()
        except (BrokenPipeError, ConnectionResetError):
            pass

    def log_message(self, *_):
        pass

    def do_GET(self):
        match = re.fullmatch(r"bytes=(\d+)-(\d+)", self.headers.get("Range", ""))
        if not match:
            self.send_error(400)
            return
        start, end = map(int, match.groups())
        total = len(DATA)
        if start == end == 0:
            return self.send_span(start, end)
        with self.lock:
            Handler.active += 1
            busy = Handler.active > 4
        try:
            if busy or self.path == "/changed":
                with self.lock:
                    Handler.refused += 1
                self.send_response(416)
                self.send_header("Content-Range", f"bytes */{total + (self.path == '/changed')}")
                self.send_header("Content-Length", "0")
                self.end_headers()
            else:
                time.sleep(0.12)
                self.send_span(start, end)
        finally:
            with self.lock:
                Handler.active -= 1

    def send_span(self, start, end):
        self.send_response(206)
        self.send_header("Content-Length", str(end-start+1))
        self.send_header("Content-Range", f"bytes {start}-{end}/{len(DATA)}")
        self.send_header("ETag", '"sample"')
        self.end_headers()
        try:
            self.wfile.write(DATA[start:end+1])
        except (BrokenPipeError, ConnectionResetError):
            pass

def main():
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        with tempfile.TemporaryDirectory() as temp:
            directory = Path(temp)
            binary = directory / "client"
            if len(sys.argv) == 2:
                binary = Path(sys.argv[1]).resolve()
            else:
                subprocess.run([os.environ.get("CXX", "clang++"), "-std=c++20", "-O2",
                    "-Wall", "-Wextra", "-Werror", "-pthread", "-I", str(ROOT/"native/shared"),
                    str(ROOT/"tools/tests/network_client.cpp"), str(ROOT/"native/shared/network.cpp"),
                    str(ROOT/"tools/tests/network_test_platform.cpp"), "-lcurl",
                    *([] if sys.platform == "darwin" else ["-lcrypto"]), "-o", str(binary)], check=True)
            env = dict(os.environ, NETWORK_TEST_ADAPTIVE="1", NETWORK_TEST_DEADLINE_MS="30000")
            def run(endpoint):
                dest = directory / endpoint
                result = subprocess.run([str(binary), f"http://127.0.0.1:{server.server_port}/{endpoint}",
                    str(dest), "10", "1048576", "0", hashlib.sha256(DATA).hexdigest()],
                    env=env, capture_output=True, text=True, timeout=35)
                assert result.returncode in (0, 1), result.stderr
                return dest, json.loads(result.stdout), result.stderr
            dest, result, log = run("busy")
            assert result["state"] == "completed", result
            assert dest.read_bytes() == DATA
            assert Handler.refused > 0 and "HTTP 416 window" in log, log
            print(f"Busy server: completed, SHA-256 correct, {result['retries']} retries; adaptive contraction logged.")
            _, result, log = run("changed")
            assert result["state"] == "failed", result
            assert "resource size or validator changed" in result["error"], result
            assert "HTTP 416 window" not in log
            print("Changed size: rejected safely, no congestion adjustment.")
    finally:
        server.shutdown()
        server.server_close()

if __name__ == "__main__":
    main()
