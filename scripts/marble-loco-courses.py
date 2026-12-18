"""Draws Marble Rush's two machine courses (Marble Loco ideas, Dec 2026) and writes shared/marble/locoCourses.ts.

Run from the project folder: python3 scripts/marble-loco-courses.py
Each course is painted as rectangles of one tile letter at one height; then every gap next to a floor gets a rail ('='),
except the cells listed in `open` (none so far). Slopes are painted with `slope`, which works out each tile's high edge.
"""
import json

B36 = '0123456789abcdefghijklmnopqrstuvwxyz'


class Grid:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.ch = [['.'] * w for _ in range(h)]
        self.lv = [[0] * w for _ in range(h)]

    def rect(self, x0, y0, x1, y1, c, h):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                self.ch[y][x] = c
                self.lv[y][x] = h

    def slope(self, x0, y0, x1, y1, d, high):
        """Tiles going down towards d ('E','W','N','S'), starting at `high` on the upper side; returns the height after."""
        c = {'E': '>', 'W': '<', 'N': '^', 'S': 'v'}[d]
        n = (x1 - x0 + 1) if d in 'EW' else (y1 - y0 + 1)
        for k in range(n):
            if d == 'E':
                self.rect(x0 + k, y0, x0 + k, y1, c, high - k)
            elif d == 'W':
                self.rect(x1 - k, y0, x1 - k, y1, c, high - k)
            elif d == 'S':
                self.rect(x0, y0 + k, x1, y0 + k, c, high - k)
            else:
                self.rect(x0, y1 - k, x1, y1 - k, c, high - k)
        return high - n

    def rail(self):
        for y in range(self.h):
            for x in range(self.w):
                if self.ch[y][x] != '.':
                    continue
                near = False
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < self.w and 0 <= ny < self.h and self.ch[ny][nx] not in '.=':
                            near = True
                if near:
                    self.ch[y][x] = '='

    def out(self):
        return [''.join(r) for r in self.ch], [''.join(B36[v] for v in r) for r in self.lv]


def harbour():
    """Harbour Cranes (Port of Tauranga): boost strips, brake pads, crumbling wharf boards, a crane platform."""
    g = Grid(48, 34)
    H = 16
    g.rect(2, 2, 7, 6, '#', H)
    g.rect(3, 4, 3, 4, 's', H)
    g.rect(8, 2, 8, 6, 'R', H)              # boost strip east
    g.rect(9, 2, 16, 6, '#', H)
    h = g.slope(17, 2, 18, 6, 'E', H)       # down to 14
    g.rect(19, 2, 21, 6, '#', h)
    g.rect(22, 2, 23, 6, 'p', h)            # brake pads before the corner
    g.rect(24, 2, 28, 6, '#', h)
    g.rect(24, 7, 28, 8, '#', h)
    g.rect(24, 9, 28, 12, 'x', h)           # crumbling wharf boards
    g.rect(24, 13, 28, 13, '#', h)
    g.rect(24, 14, 28, 15, 'c', h)          # pit stop / checkpoint
    g.rect(24, 16, 28, 16, '#', h)
    g.rect(25, 17, 27, 22, 'd', h)          # crane platform, slides north-south
    g.rect(24, 23, 28, 25, '#', h)
    g.rect(24, 26, 28, 26, 'k', h)          # 1-second question stop
    g.rect(24, 27, 28, 31, '#', h)
    g.rect(29, 27, 30, 31, '#', h)
    g.rect(31, 27, 31, 31, 'R', h)          # boost east
    h2 = g.slope(32, 27, 35, 31, 'E', h)    # down
    g.rect(36, 27, 37, 31, 'p', h2)
    g.rect(38, 27, 40, 31, '#', h2)
    g.rect(41, 27, 41, 31, 'h', h2)         # half-second question stop
    g.rect(42, 27, 43, 31, '#', h2)
    g.rect(44, 27, 45, 31, 'f', h2)
    g.rail()
    rows, heights = g.out()
    route = [[3.5, 4.5], [8.5, 4.5], [16.5, 4.5], [21.5, 4.5], [24.0, 4.5], [26.5, 4.5], [26.5, 8.0], [26.5, 13.5], [26.5, 15.5],
             [26.0, 16.5], [26.0, 17.4], [26.0, 21.6], [26.0, 23.5], [26.5, 26.5], [26.5, 29.0], [29.5, 29.0], [35.5, 29.0], [41.5, 29.0], [44.6, 29.0]]
    return dict(id='harbour-cranes', name='Harbour Cranes', rows=rows, heights=heights, route=route)


def steampunk():
    """Steampunk Works (Steampunk HQ, Ōamaru): sweepers, a turning bridge, crumbling floor, a sliding platform."""
    g = Grid(46, 38)
    H = 18
    g.rect(2, 2, 6, 6, '#', H)
    g.rect(3, 4, 3, 4, 's', H)
    g.rect(7, 2, 8, 6, '#', H)
    g.rect(9, 1, 17, 7, '#', H)             # gear room with a sweeper
    g.rect(13, 4, 13, 4, 'y', H)
    g.rect(18, 2, 19, 6, '#', H)
    h = g.slope(20, 2, 21, 6, 'E', H)       # down to 16
    g.rect(22, 2, 22, 6, '#', h)
    g.rect(23, 2, 24, 6, 'c', h)            # checkpoint
    g.rect(25, 3, 26, 5, '#', h)
    # Turning bridge: arms 2 long, 3 wide; box x27..33, y1..7. Enter from the west arm, leave by the south arm.
    for (x0, y0, x1, y1) in [(27, 3, 33, 5), (29, 1, 31, 7)]:
        g.rect(x0, y0, x1, y1, 'r', h)
    g.rect(29, 8, 31, 9, '#', h)
    g.rect(28, 10, 32, 11, '#', h)
    g.rect(28, 12, 32, 13, 'p', h)
    g.rect(28, 14, 32, 17, 'x', h)          # crumbling floor
    g.rect(28, 18, 32, 19, '#', h)
    g.rect(28, 20, 32, 20, 'k', h)          # question stop
    g.rect(28, 21, 32, 24, '#', h)
    g.rect(21, 22, 27, 24, '#', h)
    g.rect(14, 22, 20, 24, 'l', h)          # sliding platform, east-west
    g.rect(9, 21, 13, 25, '#', h)
    g.rect(9, 26, 13, 27, '#', h)
    h2 = g.slope(9, 28, 13, 29, 'S', h)     # down
    g.rect(9, 30, 13, 30, 'h', h2)          # half-second stop
    g.rect(14, 30, 22, 35, "#", h2)         # second gear room
    g.rect(18, 32, 18, 32, 'y', h2)
    g.rect(9, 31, 13, 35, '#', h2)
    g.rect(23, 31, 23, 33, 'R', h2)
    g.rect(24, 31, 28, 33, '#', h2)
    g.rect(29, 31, 30, 33, 'f', h2)
    g.rail()
    rows, heights = g.out()
    route = [[3.5, 4.5], [8.5, 4.5], [11.0, 2.5], [15.5, 2.5], [18.5, 4.5], [22.5, 4.5], [25.6, 4.0], [27.6, 4.0], [30.0, 4.0],
             [30.0, 7.0], [30.0, 9.5], [30.0, 13.0], [30.0, 18.5], [30.0, 22.5], [26.5, 23.0], [21.4, 23.0], [13.6, 23.0], [11.0, 23.0],
             [11.0, 27.0], [11.0, 30.5], [11.0, 33.5], [15.5, 35.0], [21.0, 35.0], [22.5, 32.0], [29.5, 32.0]]
    return dict(id='steampunk-works', name='Steampunk Works', rows=rows, heights=heights, route=route)


def ts(c, var):
    lines = [f"export const {var}: CourseDef = {{", f"  id: '{c['id']}',", f"  name: '{c['name']}',", '  rows: [']
    lines += [f"    '{r}'," for r in c['rows']]
    lines += ['  ],', '  heights: [']
    lines += [f"    '{r}'," for r in c['heights']]
    lines += ['  ],', f"  route: {json.dumps(c['route']).replace(' ', '').replace(',', ', ')},"]
    m = MEDALS[c['id']]
    lines += [f"  medals: {{ gold: {m['gold']}, silver: {m['silver']}, bronze: {m['bronze']}, goldMaths: {m['goldMaths']} }},", f"  hardSeconds: {m['hard']},", '};']
    return '\n'.join(lines)


try:
    MEDALS = json.load(open('scripts/marble-medals.json'))
except FileNotFoundError:
    MEDALS = {}
for cid in ('harbour-cranes', 'steampunk-works'):
    MEDALS.setdefault(cid, dict(gold=99, goldMaths=99, silver=150, bronze=250, hard=200))

out = ['/**',
       " * Marble Rush's two machine courses (ideas from Marble Loco, MIT; docs/plans/marble-loco/PLAN.md), as frozen literals.",
       ' * Drawn by scripts/marble-loco-courses.py; edit the script and run it again rather than editing these by hand.',
       ' * Medal times come from scripts/marble-medals.json (set from each course\'s reference run).',
       ' */',
       "import type { CourseDef } from './course';", '',
       ts(harbour(), 'LOCO_HARBOUR_CRANES'), '',
       ts(steampunk(), 'LOCO_STEAMPUNK_WORKS'), '',
       'export const LOCO_COURSE_DEFS: readonly CourseDef[] = [LOCO_HARBOUR_CRANES, LOCO_STEAMPUNK_WORKS];', '']
open('shared/marble/locoCourses.ts', 'w').write('\n'.join(out))
print('written')
