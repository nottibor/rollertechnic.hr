"""Keep the existing sitemap URLs when Cloudflare's default HTML redirects are off."""
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree

import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'i18n'))
from eyewear import FILE, LEGACY

# Retain the superseded English uvex brochure in the repository only.
# Point bookmarked links to the current English safety eyewear range.
old_brochure = "documents/KSB-2024-English-1.pdf"
rules = {"/" + old_brochure: ("/" + FILE, 302)}
for file in sorted(Path(".").rglob("*")):
    if file.is_symlink():
        raise ValueError(f"Unexpected symbolic link: {file}")
    if file.name == ".DS_Store":
        file.unlink()
        continue
    if file.name.startswith(".") or file.stat().st_size > 25 * 1024 * 1024:
        raise ValueError(f"Invalid public asset: {file}")
    if file.as_posix() == old_brochure or file.as_posix() in LEGACY:
        # Remove only superseded copies in the isolated public staging directory.
        if Path('.github').exists():
            raise ValueError("Expected a staged public site")
        file.unlink()
        continue
    if file.suffix != ".html":
        continue
    path = "/" + file.as_posix()
    if file.name == "index.html":
        directory = path.removesuffix("index.html")
        rules[directory] = (path, 200)
        if directory != "/":
            rules[directory[:-1]] = (directory, 301)
    else:
        rules[path.removesuffix(".html")] = (path, 301)

for loc in ElementTree.parse("sitemap.xml").findall(".//{*}loc"):
    path = urlsplit(loc.text).path
    if path.endswith('/' + FILE):
        for old in sorted(LEGACY):
            legacy = path.removesuffix(FILE) + old
            rules[legacy] = rules[legacy.removesuffix('.html')] = (path, 301)
    target, status = rules.get(path, (path, 200))
    if status != 200 or not Path(target.lstrip("/")).is_file():
        raise ValueError(f"Missing or redirected canonical URL: {path}")

if len(rules) > 2000:
    raise ValueError("Too many static redirects")
Path("_redirects").write_text("".join(
    f"{source} {target} {status}\n" for source, (target, status) in rules.items()
))
print(f"Validated {len(rules)} Cloudflare routes")
