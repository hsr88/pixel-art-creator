"""Bundle the editor as one offline HTML file. No dependencies required."""
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1]


def read(name):
    return (root / name).read_text(encoding="utf-8")


html = read("index.html")
scripts = re.findall(r'<script defer src="([\w.-]+\.js)"></script>', html)
for name in scripts:
    html = html.replace(f'  <script defer src="{name}"></script>\n', '')
js = "".join(read(name) for name in scripts)
css = read("style.css")
page = html.replace('<link rel="stylesheet" href="style.css">', f"<style>\n{css}</style>")
page = page.replace("</body>", f"<script>\n{js}</script>\n</body>")
target = root / "pixel-art-creator.html"
if "--check" in sys.argv:
    if read(target.name) != page:
        sys.exit("Standalone file is out of date. Run python3 tools/build.py")
else:
    target.write_text(page, encoding="utf-8")
