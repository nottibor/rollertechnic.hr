"""Orthographic seal drawings. The dimensions here are illustration units only."""
from math import cos, sin, tau


def _n(value):
    return f'{value:.2f}'.rstrip('0').rstrip('.')


class _View:
    def __init__(self, prefix, pitch):
        self.prefix = prefix
        self.pitch = pitch
        self.defs = []

    def _paint(self, name, stops, direction=''):
        ref = self.prefix + name
        gradient = 'radialGradient' if direction == 'radial' else 'linearGradient'
        if direction == 'radial':
            direction = ''
        colors = []
        for step in stops.split():
            pos, color, *alpha = step.split(':')
            opacity = f' stop-opacity="{alpha[0]}"' if alpha else ''
            colors.append(f'<stop offset="{pos}" stop-color="#{color}"{opacity}/>')
        self.defs.append(f'<{gradient} id="{ref}" {direction}>{"".join(colors)}</{gradient}>')
        return f'url(#{ref})'

    def _loop(self, r, y=0, x=0):
        a = f'a{r} {_n(r*self.pitch)} 0 1 1 '
        return f'M{_n(x-r)} {_n(y)}{a}{2*r} 0{a}{-2*r} 0Z'

    def _rim(self, r, y, paint, width=1, opacity=1):
        return (f'<ellipse rx="{r}" ry="{_n(r*self.pitch)}" cy="{y}" fill="none" '
                f'stroke="{paint}" stroke-width="{width}" opacity="{opacity}"/>')

    def _wall(self, r, y, depth, paint, inner=False, end=None):
        # The outer front face and the far wall of the bore have opposite sweeps.
        r2 = end or r
        s = int(inner)
        d = (f'M{-r} {y}A{r} {_n(r*self.pitch)} 0 0 {s} {r} {y}'
             f'L{r2} {y+depth}A{r2} {_n(r2*self.pitch)} 0 0 {1-s} {-r2} {y+depth}Z')
        return f'<path d="{d}" fill="{paint}"/>'

    def _bore(self, r, y, depth, paint, name):
        # Clip against the top opening so the front edge stays intact.
        ref = self.prefix + name
        self.defs.append(f'<clipPath id="{ref}"><path d="{self._loop(r,y)}"/></clipPath>')
        return f'<g clip-path="url(#{ref})">{self._wall(r,y,depth,paint,True)}</g>'

    def shadow(self, r, y):
        color = self._paint('shadow', '0:0a112b:.03 .5:122040:.08 .77:0b1935:.23 .86:132850:.17 1:244475:0', 'radial')
        return f'<ellipse cx="7" cy="{y}" rx="{r}" ry="{_n(r*self.pitch)}" fill="{color}"/>'

    def rubber(self):
        side = self._paint('rub', '0:131821 .1:3b434e .27:1d2330 .64:101420 .86:353c49 1:0a101f')
        light = self._paint('rubLight', '0:576272 .15:bac3cd .42:5a6878 .7:434954 .9:808a99 1:212736')
        # Offset contours model the continuously rounded section of an O-ring.
        bands = [(0, 30, '#141b27', 1), (-1.6, 27, side, 1), (-4, 22, light, .19),
                 (-6, 17, light, .21), (-7, 12, light, .28), (-8, 7, light, .24),
                 (-9, 3, light, .34), (-10, 1, '#fff', .22)]
        return ''.join(self._rim(200,y,color,width,alpha) for y,width,color,alpha in bands)

    def ptfe(self):
        face = self._paint('ptfe', '0:c1cbdb .08:ecf1f7 .25:fffef8 .47:ececf1 .77:bbc4d3 .92:e4e9ef 1:8995a8')
        top = self._paint('ivory', '0:fdfdfb .53:f5f6f6 .81:e2e6eb 1:fefefe', 'x2=".26" y2="1"')
        bore = self._paint('inner', '0:d5deeb .18:abb5c7 .5:8695aa .82:bbc7d8 1:fafbf8')
        return ''.join([
            self._wall(225, 0, 43, '#77869a'),
            self._wall(225, 0, 41, face),
            self._bore(176, 0, 43, bore, 'ptfeBore'),
            f'<path d="{self._loop(225)}{self._loop(176)}" fill-rule="evenodd" fill="{top}"/>',
            self._rim(225, 0, '#8695ab', 1.4, .7),
            self._rim(223, 0, '#fff', 2),
            self._rim(179, 0, '#fff', 1.8),
            self._rim(176, 0, '#9ba8ba', 1.4),
        ])

    def pu(self):
        face = self._paint('pu', '0:133b99 .04:2164ca .13:4c8ded .19:326dd4 .38:1646a5 .68:092c78 .88:1b55b6 .96:123d98 1:062868')
        inner = self._paint('puInner', '0:214a9b .16:113887 .4:06235f .78:0d3f9e .93:2566cc 1:457fe0')
        lip = self._paint('lip', '0:487de2 .26:94c8ff .6:316cd1 .9:82bcff 1:2865c4')
        # Recessed channel between the two sealing lips.
        return ''.join([
            self._wall(249, 0, 17, face, end=244),
            self._wall(244, 11, 38, face),
            self._wall(244, 48, 4, '#08276a', end=241),
            self._bore(186, 0, 52, inner, 'puBore'),
            f'<path d="{self._loop(249)}{self._loop(186)}" fill-rule="evenodd" fill="{lip}"/>',
            self._rim(249, 0, '#99c9ff', 1.4),
            self._rim(186, 0, '#c9e3ff', 1.5),
            f'<path d="{self._loop(239)}{self._loop(196)}" fill-rule="evenodd" fill="#051c50"/>',
            self._bore(239, 0, 12, inner, 'lipBore'),
            self._wall(196, 0, 16, face, end=202),
            self._rim(196, 0, '#cceaff', 1.4),
            self._rim(239, 0, '#1444aa', 1.6),
        ])

    def flat(self):
        top = self._paint('fibre', '0:f6997d .26:e8745b .69:c04b3e 1:d56850', 'x2=".6" y2=".85"')
        side = self._paint('cut', '0:7b2a25 .15:c4513b .44:942c21 .8:6c2524 1:b34735')
        bore = self._paint('cutInner', '0:5c1f1a .5:842623 1:c65740')
        holes = [self._loop(300), self._loop(192)]
        walls = []
        # Reuse one recessed hole at equal angular intervals around the flange.
        ref = self.prefix + 'bolt'
        self.defs.append(f'<g id="{ref}">{self._bore(19,0,7,bore,"hole")}{self._rim(19,0,"#ffb494",1)}</g>')
        for i in range(10):
            angle = tau * (i+.5) / 10
            x, y = 246*cos(angle), 246*sin(angle)*self.pitch
            holes.append(self._loop(19,y,x))
            walls.append(f'<use href="#{ref}" x="{_n(x)}" y="{_n(y)}"/>')
        return ''.join([
            self._wall(300, 0, 7, side),
            self._bore(192, 0, 7, bore, 'flatBore'),
            f'<path fill-rule="evenodd" d="{"".join(holes)}" fill="{top}"/>',
            self._rim(300, 0, '#ffae90', 1.5),
            self._rim(192, 0, '#ffbfa4', 1.5),
            *walls
        ])

    def bellows(self):
        rubber = self._paint('body','0:202635 .18:585f6e .34:272f42 .7:101625 .91:283043 1:111727')
        top = self._paint('ridge','0:484f61 .26:85909e .5:525d6c .85:363e50 1:525e71')
        shade = self._paint('shade','0:080b17 .53:131826 1:202738')
        flute = (self._wall(138,0,17,shade,end=95)
                 + f'<path fill="{rubber}" d="{self._loop(138)}"/>'
                 + self._wall(95,-12,12,top,end=138)
                 + self._rim(138,0,'#848e9e',2))
        ref = self.prefix + 'flute'
        self.defs.append(f'<g id="{ref}">{flute}</g>')
        return ''.join([
            self._wall(126,132,22,rubber),
            f'<path fill="{rubber}" d="{self._loop(126,132)}"/>',
            *(f'<use href="#{ref}" y="{y}"/>' for y in range(109,-40,-29)),
            self._wall(91,-93,48,rubber),
            self._bore(68,-93,72,shade,'opening'),
            f'<path fill-rule="evenodd" fill="{top}" d="{self._loop(91,-93)}{self._loop(68,-93)}"/>',
            self._rim(91,-93,'#9eabba',2)
        ])

    def svg(self, kind, box, body):
        return (f'<svg class="{kind}" viewBox="{box}" xmlns="http://www.w3.org/2000/svg" '
                f'aria-hidden="true" focusable="false"><defs>{"".join(self.defs)}</defs>{body}</svg>')


def hero():
    view = _View('rsH', .32)
    body = view.shadow(329, 459)
    for draw, y in [(view.flat, 431), (view.pu, 290), (view.ptfe, 172), (view.rubber, 86)]:
        body += f'<g transform="translate(0 {y})">{draw()}</g>'
    return view.svg('seal-assembly', '-360 0 720 576', body)


def part(index):
    view = _View(f'rs{index}', .48 if index != 4 else .26)
    draw = [view.rubber, view.ptfe, view.flat, view.pu, view.bellows][index]
    radius = [215, 225, 300, 249, 138][index]
    y = [20, 48, 15, 56, 164][index]
    box = ['-247 -159 498 332', '-258 -147 516 344', '-343 -222 690 460',
           '-283 -165 570 380', '-291 -161 582 388'][index]
    body = view.shadow(round(radius*1.12), y) + draw()
    return view.svg('seal-part', box, body)
