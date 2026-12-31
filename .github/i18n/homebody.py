"""Compose the home page from the already translated Webflow and engineering sections."""

from bs4 import BeautifulSoup


def _drawing(view, paths, name):
    return BeautifulSoup(
        f'<svg class="{name}" viewBox="{view}" aria-hidden="true" focusable="false" '
        'fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" '
        f'stroke-linecap="round">{paths}</svg>', 'html5lib'
    ).svg


# Same projection and stroke across the four product families.
_SYMBOLS = (
    '''<g transform="rotate(-27 24 24)"><path d="M8 21H3v6h5M14 12a7 12 0 0 0 0 24h18a7 12 0 0 0 0-24Z"/>
    <ellipse cx="32" cy="24" rx="7" ry="12"/><path class="rt-cut" d="M35.4 20a4 7 0 1 0 0 8"/>
    <path d="M33 21a1.7 3 0 0 0 0 6h11a1.7 3 0 0 0 0-6Z"/></g>''',
    '''<g transform="rotate(-27 24 24)"><path d="M10 11a7 13 0 0 0 0 26h27a7 13 0 0 0 0-26Z"/>
    <ellipse cx="37" cy="24" rx="7" ry="13"/><ellipse class="rt-cut" cx="37" cy="24" rx="4" ry="8"/>
    <path d="M12 15h16"/></g>''',
    '''<ellipse cx="24" cy="20" rx="20" ry="11"/><ellipse class="rt-cut" cx="24" cy="20" rx="12" ry="6"/>
    <path d="M4 20v7a20 11 0 0 0 40 0v-7M13.5 23a12 6 0 0 1 21 0"/>''',
    '''<path d="M17 23 5 35a5 5 0 0 0 7 7l13-13M10 37l2-2M28 26a12 12 0 0 0 15-15l-8 8-6-6 8-8a12 12 0 0 0-15 14Z"/>
    <path class="rt-cut" d="m7 4 8 4 1 5 23 23-3 3-23-23-5-1-4-8Z"/>''',
)

# A decorative projection of a covered roller, with extension and centre lines.
_BLUEPRINT = '''
<g transform="rotate(-21 255 155)">
  <g opacity=".55" stroke-width="1">
    <path d="M113 46V13m260 33V13M113 23h260m-265 5 10-10m250 10 10-10M386 54h107m-107 202h107M483 54v202m-5-197 10-10m-10 212 10-10"/>
    <path d="M7 155h500M373 36v240M113 36v240" stroke-dasharray="19 4 3 4"/>
  </g>
  <path d="M63 138H43a8 17 0 0 0 0 34h20m-30-5H18a6 12 0 0 1 0-24h15M113 54a50 101 0 0 0 0 202h260V54Z" stroke="none" fill="#183784" fill-opacity=".24"/>
  <path d="M63 138H43a8 17 0 0 0 0 34h20m-26-5H18a6 12 0 0 1 0-24h19M113 54a50 101 0 0 0 0 202h260M113 54h260"/>
  <path d="M113 54a50 101 0 0 1 0 202M113 74a40 81 0 1 1 0 162 40 81 0 1 1 0-162ZM113 74h260M113 236h260" stroke-dasharray="5 6" opacity=".4"/>
  <ellipse cx="373" cy="155" rx="50" ry="101"/>
  <path d="M413 135a41 83 0 1 0 0 40" stroke="#ff8277" stroke-width="2.6"/>
  <path d="M411 135a39 79 0 1 0 0 40M405 135a34 69 0 1 0 0 40M385 135a15 31 0 1 0 0 40"/>
  <path d="M373 135h50a10 20 0 0 0 0 40h-50a10 20 0 0 1 0-40Zm57 6a10 20 0 0 0-7-6m0 40a10 20 0 0 0 7-6"/>
  <path d="M424 141h28a7 14 0 0 1 0 28h-28a7 14 0 0 1 0-28Zm28 0a7 14 0 0 0 0 28"/>
  <ellipse cx="452" cy="155" rx="3" ry="6"/>
</g>'''


def apply(soup, lang):
    """Keep link targets, IDs, lightboxes, translations and event hooks intact."""
    if soup.select_one('.rt-home-content'):
        return
    parts = [soup.select_one(selector) for selector in (
        '.products-section-homepage', '#industries',
        '#roller-layers', '.rr-feature', '.cleanup-uvex', '.cta-section-bottom-page',
    )]
    if not all(parts):
        raise ValueError(f'Incomplete {lang} homepage sections')
    products, sectors, explorer, resources, eyewear, quote = parts
    content = soup.new_tag('div', attrs={'class': 'rt-home-content'})
    products.insert_before(content)
    for section in parts:
        content.append(section.extract())
    for section, key in ((products, 'products'), (resources, 'resources')):
        heading = section.h2
        if not heading.has_attr('id'):
            heading['id'] = f'rt-home-{key}'
        section['aria-labelledby'] = heading['id']
    for card, drawing in zip(products.select('.content-link-card .icon-wrapper-small'), _SYMBOLS):
        card.clear()
        card.append(_drawing('0 0 48 48', drawing, 'rt-family-symbol'))
    # Keep the translated caption, replacing its large decorative Webflow SVG.
    products.select_one('.title-caption .icon-small').decompose()
    products.select_one('.title-caption .text-block').unwrap()
    # Mobile cards use a smaller crop next to the industry description.
    for photo in sectors.select('.rt-sector-photo img[sizes]'):
        photo['sizes'] = photo['sizes'].replace('580px) 92vw', '580px) 26vw')
    if lang == 'de':
        for label in sectors.find_all(string='Lebensmittelverarbeitung'):
            label.replace_with('Lebensmittel\u00adverarbeitung')
    # Keep the decorative arrows consistent on systems without a diagonal arrow glyph.
    for marker in content.select('.rr-go span[aria-hidden], .rt-sector-end b'):
        if marker.get_text(strip=True) == '↗':
            marker.clear()
            marker.append(_drawing('0 0 18 18', '<path d="M4 14 14 4M4 4h10v10"/>', 'rt-up-right'))
    quote.select_one('.fn-cta-banner').append(_drawing('0 -42 522 370', _BLUEPRINT, 'rt-blueprint'))
