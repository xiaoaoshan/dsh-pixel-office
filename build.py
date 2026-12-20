"""Rebuild the plug-in and the standalone browser demo from local assets."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from base64 import b64encode
import json

source = Path(__file__).resolve().parent
assets = source / "assets"
plugin = source / "plugin"
dist = source / "dist"
dist.mkdir(exist_ok=True)

def text(path):
    return path.read_text(encoding="utf-8")

meta = json.loads(text(plugin / "package.json"))
font = b64encode((assets / "pixel.woff2").read_bytes()).decode("ascii")
renderer = text(assets / "markdown.inc") + text(source / "studio.js").replace("FONT_DATA", font)
client = ("window.__ModuleLoader__.load({id:'" + meta["name"] + "',factory(require){"
          + renderer + text(source / "host.js") + "\n}})\n")
(dist / "client.js").write_text(client, encoding="utf-8")
with ZipFile(dist / f"dsh-pixel-office-{meta['version']}.zip", "w", ZIP_DEFLATED) as bundle:
    for file in sorted(plugin.rglob("*")):
        if file.is_file() and not file.name.startswith("."):
            bundle.write(file, 'dsh-pixel-office/' + file.relative_to(plugin).as_posix())
    bundle.writestr("dsh-pixel-office/client.js", client)

html = ('<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" '
        'content="width=device-width, initial-scale=1"><title>鲸鱼事务所 · 交互演示</title>'
        '<body style="background:#f5f1e8"><script>' + renderer + text(source / "demo.js")
        + "</script></body></html>")
(dist / "studio.html").write_text(html, encoding="utf-8")
