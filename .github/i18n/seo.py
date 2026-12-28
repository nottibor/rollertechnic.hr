"""Publish localized social cards in the static HTML read by link unfurlers."""
import json
from pathlib import Path

ORIGIN = "https://rollertechnic.hr"

# The four illustration keys are also used in the engineering catalogue.
CARDS = {
    "knives": ("industrial-knives", None),
    "finished": ("industrial-rollers", "Three finished rollers with smooth blue, graphite and turquoise coverings"),
    "grooved": ("grooved-roller", "Black roller with evenly spaced circumferential grooves"),
    "sleeves": ("printing-sleeves", "Three hollow sleeves showing the open bores and outer coverings"),
    "silicone": ("silicone-roller", "Smooth red silicone covering on a roller with stepped steel journals"),
    "seals": ("seals", "Klingerit & Tesnit sheet gaskets"),
    "safety": ("safety-glasses", "uvex sportstyle spectacles"),
    "ski": ("ski-goggles", "uvex epic ATTRACT"),
    "sports": ("sports-eyewear", "uvex sportstyle 237"),
    "lifestyle": ("sunglasses", "uvex LGL 45"),
}
PRODUCTS = {
    "services/sleeve-coverings.html": "sleeves",
    "services/rubber-seals.html": "seals",
    "industries/label-printing-industry.html": "sleeves",
    "uvex-safety-equipment/uvex-lifestyle-eyewear.html": "lifestyle",
    "uvex-safety-equipment/uvex-ski-goggles.html": "ski",
    "uvex-safety-equipment/uvex-sports-eyewear.html": "sports",
}


def publish(d, file, translate, pic=None, article=False):
    default = "safety" if file.startswith("uvex-safety-equipment/") else "finished"
    slug, caption = CARDS[pic or PRODUCTS.get(file, default)]
    path = Path("images/social") / (slug + ".jpg")
    if not path.is_file():
        raise FileNotFoundError(path)
    image = f"{ORIGIN}/{path.as_posix()}"
    alt = "Roller Technic — " + (translate(caption) if caption else d.h1.get_text(strip=False).strip())
    canonical = d.head.select_one('link[rel="canonical"]')
    url = canonical["href"]
    title = d.title.get_text(strip=True)
    description = d.head.select_one('meta[name="description"]')
    desc = description["content"]

    # Clear the Webflow export and, for generated pages, the inherited template.
    for tag in d.head.find_all("meta"):
        key = tag.get("property") or tag.get("name", "")
        if key.startswith(("og:image", "twitter:")) or key in {
            "og:url", "og:type", "og:title", "og:description", "og:site_name"
        }:
            tag.decompose()
    fields = {
        "og:site_name": "Roller Technic",
        "og:type": "article" if article else "website",
        "og:url": url,
        "og:title": title,
        "og:description": desc,
        "og:image": image,
        "og:image:type": "image/jpeg",
        "og:image:width": "1200",
        "og:image:height": "630",
        "og:image:alt": alt,
        "twitter:card": "summary_large_image",
        "twitter:title": title,
        "twitter:description": desc,
        "twitter:image": image,
        "twitter:image:alt": alt,
    }
    # Keep the complete preview before large inline scripts and stylesheets.
    nodes = [d.title.extract(), description.extract(), canonical.extract()]
    for key, value in fields.items():
        attr = "property" if key.startswith("og:") else "name"
        nodes.append(d.new_tag("meta", attrs={attr: key, "content": value}))
    if not d.head.select_one('meta[name="robots"]'):
        nodes.append(d.new_tag("meta", attrs={"name": "robots", "content": "max-image-preview:large"}))
    d.head.select_one("meta[charset]").insert_after(*nodes)

    script = d.head.select_one('script[type="application/ld+json"]')
    data = json.loads(script.string)
    graph = data["@graph"]
    company = next(node for node in graph if node['@type'] == 'Organization')
    company['description'] = d.select_one('.rr-footer-maker').get_text(strip=True)
    page = next(node for node in graph if node["@type"] in {"WebPage", "CollectionPage", "TechArticle", "AboutPage"})
    page["image"] = {
        "@type": "ImageObject", "@id": url + "#primaryimage", "url": image,
        "width": 1200, "height": 630, "caption": alt,
    }
    page["isPartOf"] = {"@id": ORIGIN + "/#website"}
    if article:
        page.pop("primaryImageOfPage", None)
        page["mainEntityOfPage"] = url
        page["headline"] = d.h1.get_text(strip=False).strip()
    else:
        page["primaryImageOfPage"] = {"@id": url + "#primaryimage"}
    crumbs = next(node for node in graph if node["@type"] == "BreadcrumbList")
    if len(crumbs["itemListElement"]) < 2:
        graph.remove(crumbs)
    else:
        crumbs["@id"] = url + "#breadcrumb"
        if article:
            page.pop("breadcrumb", None)
        else:
            page["breadcrumb"] = {"@id": crumbs["@id"]}
    script.string = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
