"""Decorate the exported navigation after local labels and destinations are ready."""
# The first path is the outline. The second is the small red detail.
MARKS = {
    'products': ('M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10', 'm7.5 4.5 9 5V13'),
    'industry': ('M2 21V10l7-4v6l7-4v5h6v8ZM17 11l.7-8h2.6l.7 8', 'M6 17h1m4 0h1m4 0h1'),
    'tools': ('M3 5h19v5H3ZM3 10v7l4-4v-3m5 0v3l4 4v-7M3 2v3m13-3v3', 'M7 21h5m-5-1v2m5-2v2M7 5v2m5-2v2m4-2v2'),
    'eyewear': ('M10 12H2v3a4 4 0 0 0 8 0Zm12 0h-8v3a4 4 0 0 0 8 0ZM2 12l2-6h2m16 6-2-6h-2', 'M10 14q2-2 4 0'),
    'rollers': ('M5 6h12a3.5 6 0 1 1 0 12H5A3.5 6 0 1 1 5 6Zm12 0a3.5 6 0 1 0 0 12M5 9h6', 'M17 12h6'),
    'sleeves': ('M6 5h11a5 7 0 1 1 0 14H6A5 7 0 1 1 6 5Zm11 0a5 7 0 1 0 0 14', 'M17 8a2.6 4 0 1 0 0 8 2.6 4 0 1 0 0-8'),
    'knives': ('M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20Zm0 3a7 7 0 0 1 7 7', 'M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6'),
    'seals': ('M2 10a10 5 0 1 0 20 0 10 5 0 1 0-20 0Zm0 0v4a10 5 0 0 0 20 0v-4', 'M7 10a5 2 0 1 0 10 0 5 2 0 1 0-10 0'),
    'repair': ('M21 6.5a6 6 0 0 1-7.5 7.7l-6 6a2.6 2.6 0 0 1-3.7-3.7l6-6A6 6 0 0 1 17.5 3L14 6.5l3.5 3.5Z', 'M6 18h.1'),
    'applications': ('M2 5h20v10H2ZM5 19h14M7 15v4m10-4v4', 'M6 8v4m4-4v4m4-4v4m4-4v4'),
    'model': ('M2 17V7l9-5 9 5v6m-18-6 9 5 9-5m-9 5v10l-9-5', 'M15 17h7m-3-3 3 3-3 3'),
    'knowledge': ('M12 6c-3-2-7-2-10-2v14c3 0 7 0 10 2 3-2 7-2 10-2V4c-3 0-7 0-10 2Zm0 0v14', 'M16 8.5l3-.5m-3 4 3-.5'),
}


def style(d, version):
    bar = d.select_one('.navbar')
    bar['data-duration'] = '160'
    bar['data-easing'] = 'ease-out'
    d.head.append(d.new_tag('link', rel='stylesheet', href='/css/navigation.css?v=' + version('navigation.css')))

    def mark(el, key):
        icon = d.new_tag('svg', attrs={'class': 'rn-symbol', 'viewBox': '0 0 24 24',
            'width': '22', 'height': '22', 'fill': 'none', 'stroke': 'currentColor',
            'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '1.7',
            'aria-hidden': 'true'})
        for path in MARKS[key]:
            icon.append(d.new_tag('path', d=path))
        el.insert(0, icon)

    menu = bar.select_one('.nav-menu-list')
    products, tools = menu.select('.w-dropdown-toggle')
    mark(products, 'products')
    mark(tools, 'tools')
    mark(menu.select_one('a[href*="/industries/"]'), 'industry')
    mark(menu.select_one('a[href*="/uvex-safety-equipment/"]'), 'eyewear')
    symbols = {
        'rubber-polyurethane-coverings.html': 'rollers',
        'sleeve-coverings.html': 'sleeves',
        'industrial-knives.html': 'knives',
        'rubber-seals.html': 'seals',
        'new-cores-service.html': 'repair',
        'roller-applications.html': 'applications',
        'roller-specification.html': 'model',
        'engineering': 'knowledge',
    }
    for link in menu.select('.w-dropdown-link:not(.products-menu-overview)'):
        mark(link, symbols[link['href'].rstrip('/').split('/')[-1]])
