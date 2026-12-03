"""Inline the Vite browser-demo build so its HTML can open directly from disk."""
import re
import sys
from pathlib import Path

root = Path(sys.argv[1])
html = (root / "index.html").read_text(encoding="utf-8")
html = re.sub(r'<link[^>]*https://fonts\.[^>]+>', '', html)
def inline_js(match):
    code = (root / match[1].lstrip('/')).read_text(encoding="utf-8")
    return '<script type="module">' + re.sub(r'</script', r'<\\/script', code, flags=re.I) + '</script>'
def inline_css(match):
    return '<style>' + (root / match[1].lstrip('/')).read_text(encoding="utf-8") + '</style>'
html = re.sub(r'<script type="module"[^>]*src="([^"]+)"[^>]*></script>', inline_js, html)
html = re.sub(r'<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>', inline_css, html)
Path(sys.argv[2]).write_text(html, encoding="utf-8")
