"""A small local server for the web UI: streams OpenUI Lang answers and serves web/dist.

    python -m skill_scout.cli serve            # http://127.0.0.1:8787
    cd web && npm run dev                      # or the Vite dev server, which proxies /api here
"""
from __future__ import annotations

import json
import mimetypes
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from .config import ROOT, settings

DIST = ROOT / "web" / "dist"
MAX_QUESTION = 500


class Handler(BaseHTTPRequestHandler):
    server_version = "skill-scout"

    def log_message(self, fmt: str, *args) -> None:  # quieter than the default
        print(f"{self.command} {self.path} {args[1] if len(args) > 1 else ''}")

    def _json(self, status: int, body: dict) -> None:
        data = json.dumps(body).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self) -> None:
        if self.path == "/api/health":
            self._json(HTTPStatus.OK, {"ok": True, "llm": bool(settings.chat_model_id)})
            return
        self._static()

    def do_POST(self) -> None:
        if self.path != "/api/ask":
            self._json(HTTPStatus.NOT_FOUND, {"error": "not found"})
            return
        try:
            length = int(self.headers.get("Content-Length") or 0)
            body = json.loads(self.rfile.read(min(length, 10_000)) or b"{}")
        except (ValueError, json.JSONDecodeError):
            self._json(HTTPStatus.BAD_REQUEST, {"error": "bad JSON"})
            return
        question = " ".join(str(body.get("question", "")).split())[:MAX_QUESTION]
        engine = body.get("engine", "llm")
        if not question:
            self._json(HTTPStatus.BAD_REQUEST, {"error": "question is empty"})
            return

        from . import ui

        try:
            if engine == "search" or not settings.chat_model_id:
                chunks = iter([ui.search_openui(question)])
            else:
                chunks = ui.stream_openui(question)
            first = next(chunks, "")
        except Exception as exc:  # report, don't crash the server
            print(f"ask failed: {exc!r}")
            self._json(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": "ask failed, see server log"})
            return

        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Transfer-Encoding", "chunked")
        self.end_headers()
        try:
            if first:
                self._chunk(first)
            for text in chunks:
                self._chunk(text)
            self.wfile.write(b"0\r\n\r\n")
        except (BrokenPipeError, ConnectionResetError):
            pass

    def _chunk(self, text: str) -> None:
        data = text.encode("utf-8")
        self.wfile.write(f"{len(data):x}\r\n".encode() + data + b"\r\n")
        self.wfile.flush()

    def _static(self) -> None:
        if not DIST.exists():
            self._json(HTTPStatus.NOT_FOUND, {"error": "web/dist missing: run `npm run build` in web/"})
            return
        rel = self.path.split("?", 1)[0].lstrip("/") or "index.html"
        target = (DIST / rel).resolve()
        if not target.is_relative_to(DIST.resolve()) or not target.is_file():
            target = DIST / "index.html"
        data = target.read_bytes()
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", mimetypes.guess_type(target.name)[0] or "application/octet-stream")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def serve(host: str = "127.0.0.1", port: int = 8787) -> None:
    httpd = ThreadingHTTPServer((host, port), Handler)
    mode = "model answers" if settings.chat_model_id else "search-only answers (CHAT_MODEL_ID not set)"
    print(f"skill-scout UI on http://{host}:{port} ({mode})")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
