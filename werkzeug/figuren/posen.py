"""Alle Haltungen in Zentimetern. x zeigt nach vorn, y nach oben, z zur rechten Körperseite.

P Hüftmitte, b und c Neigung von Becken und Brustkorb in Grad (0 = aufrecht, 90 = Bauchlage, -90 = Rückenlage), k Kopf.
H Hände, E Ellbogenrichtung, A Knöchel, T Fußneigung, K Knierichtung: gelten gespiegelt für beide Seiten.
Mit r oder l dahinter (Hr, Al …) nur für eine Seite.
"""
from math import atan2, cos, degrees, hypot, radians, sin, sqrt

STAND = dict(P=(0, 91), b=0, c=0, H=(4, 69, 24), E=(-1, 0, .25), A=(-1, 8, 10), T=0, K=(1, 0, .12))
def p(basis=STAND, **neu): return {**basis, **neu}
def brett(knoechel, schulter, **neu):
    """Gerade Linie vom Knöchel zur Schulter."""
    dx, dy = schulter[0] - knoechel[0], schulter[1] - knoechel[1]; n = hypot(dx, dy); u = (dx / n, dy / n); w = degrees(atan2(u[0], u[1]))
    return p(P=(schulter[0] - 52 * u[0], schulter[1] - 52 * u[1]), b=w, c=w, A=(*knoechel, 9), K=(0, -1, .1), **neu)
def lehne(knoechel, w, **neu):
    """Gestreckter Körper, der sich um die Fersen dreht."""
    u = (sin(radians(w)), cos(radians(w))); return p(P=(knoechel[0] + 83 * u[0], knoechel[1] + 83 * u[1]), b=w, c=w, A=(*knoechel, 9), **neu)

HANG = p(P=(-3, 25), b=4, c=-4, k=4, H=(0, 138, 25), E=(.2, 0, 1), A=(18, 12, 9), T=-32, K=(1, .25, .15), griff='stange')
OBEN = p(HANG, P=(-14, 73), b=4, c=-14, k=2, E=(-.35, -1, .75), A=(-6, 46, 9), T=-60, K=(1, 0, .15))
KNIE = (1, 0, .35)
GOB = dict(kb=1, griff='kugel', kd=(.12, -1, 0))
GOB_STAND = p(H=(23, 126, 7), E=(-.1, -1, .55), A=(-1, 8, 15), K=KNIE, **GOB)
GOB_TIEF = p(P=(-25, 47), b=36, c=27, k=6, H=(26, 74, 7), E=(-.1, -1, .4), A=(-1, 8, 17), K=(1, 0, .5), **GOB)
GOB_STUHL = p(P=(-37, 57), b=36, c=30, k=8, H=(16, 84, 7), E=(-.1, -1, .4), A=(-1, 8, 16), K=(1, 0, .3), **GOB)
STUHL_HINTEN = dict(art='stuhl', x=-50, seite=-1)
AUS0 = p(P=(20, 91), A=(20, 8, 9)); AUS1 = p(P=(4, 76), b=6, c=4, Ar=(20, 8, 9), Al=(-24, 20, 9), Tr=0, Tl=-35); AUS2 = p(P=(-20, 50), b=5, c=4, Ar=(22, 8, 9), Al=(-62, 17, 9), Tr=0, Tl=-62)
def mit_kb(q, x): return {**q, **GOB, 'H': (q['P'][0] + x, q['P'][1] + 31, 7), 'E': (-.1, -1, .55)}
RDL0 = p(P=(-2, 91), b=2, c=0, H=(13, 72, 4), E=(-1, 0, .6), A=(-1, 8, 12), kb=1, kd=(.05, -1, 0), griff='beide')
RDL1 = p(P=(-27, 82), b=66, c=70, k=52, H=(17, 46, 4), E=(-1, 0, .6), A=(-1, 8, 12), kb=1, kd=(0, -1, 0), griff='beide')
SCHRITT = dict(Ar=(2, 8, 9), Al=(-24, 14, 9), Tr=0, Tl=-38)
def liege(y, x=0, **n): return brett((-70, 17), (-70 + sqrt(136 ** 2 - (y - 17) ** 2), y), T=-78, k=66, **n)
LS0 = dict(H=(62, 5, 26), E=(-1, .2, .75), griff='flach')
RUECK = p(P=(0, 12), b=-90, c=-90, k=-90, H=(2, 5, 30), E=(0, .1, 1), A=(40, 8, 10), T=0, K=(.3, 1, .05), griff='flach')
BRUECKE = p(RUECK, P=(-3, 39), b=-120, c=-114, k=-92)
UA = dict(H=(86, 6, 12), E=(-1, -1, .1), griff='faust', T=-78)
SEIT = dict(quer=1, Hl=(66, 6, 30), El=(0, -1, -.6), griff='faust', Er=(-.4, 1, -.5), Kr=(0, 0, 1), Kl=(0, 0, 1), fuss_quer=1)
WAND = dict(art='wand', x=-13)

# muskeln: (haupt, hilfe). tempo in ms: hin, oben halten, zurück, unten halten. blick: Winkel der Kamera (90 = von vorn, 0 = von der Seite, negativ = von hinten)
B = lambda *k, **a: dict(k=list(k), **a)
UEBUNGEN = {
    'klimmzug': B(HANG, OBEN, m=(['lat'], ['bizeps', 'nacken', 'unterarm']), blick=-52, hoehe=6, dinge=[dict(art='stange', y=138)], tempo=(1100, 350, 1700, 350)),
    'chinup': B(p(HANG, H=(0, 138, 16), E=(1, 0, .2)), p(OBEN, H=(0, 138, 16), E=(.55, -1, .15), P=(-15, 73)), m=(['lat', 'bizeps'], ['nacken', 'unterarm']), blick=48, hoehe=4, dinge=[dict(art='stange', y=138)], tempo=(1100, 350, 1700, 350)),
    'negativ': B(OBEN, HANG, m=(['lat'], ['bizeps', 'nacken', 'unterarm']), blick=-52, hoehe=6, dinge=[dict(art='stange', y=138)], tempo=(3400, 400, 900, 500)),
    'rudern_stange': B(lehne((118, 10), -80.5, H=(0, 92, 24), E=(0, 0, 1), T=62, k=-66, griff='stange'), lehne((118, 10), -61, H=(0, 92, 24), E=(.6, -1, .7), T=66, k=-50, griff='stange'), m=(['lat', 'nacken'], ['bizeps', 'unterarm']), blick=-34, hoehe=8, dinge=[dict(art='stange', y=92)]),
    'rudern_hoch': B(lehne((15, 10), -35, H=(0, 138, 24), E=(0, 0, 1), T=26, k=-20, griff='stange'), lehne((15, 10), -12, H=(0, 138, 24), E=(-.9, -.8, .6), T=6, k=-6, griff='stange'), m=(['lat', 'nacken'], ['bizeps', 'unterarm']), blick=-34, hoehe=8, dinge=[dict(art='stange', y=138)]),
    'kb_rudern': B(p(P=(-22, 85), b=66, c=74, k=56, Hr=(28, 46, 18), Hl=(50, 49, -14), Er=(-1, .3, .2), El=(-1, 0, -.4), Ar=(-8, 8, 12), Al=(2, 8, 12), T=0, kb=1, griff='rechts'),
                   p(P=(-22, 85), b=66, c=74, k=56, Hr=(4, 82, 21), Hl=(50, 49, -14), Er=(-1, 1, .25), El=(-1, 0, -.4), Ar=(-8, 8, 12), Al=(2, 8, 12), T=0, kb=1, griff='rechts'), m=(['lat'], ['nacken', 'bizeps', 'unterarm']), blick=22, hoehe=14, dinge=[dict(art='stuhl', x=58, seite=1)]),
    'liegestuetz': B(liege(61, **LS0), liege(21, **{**LS0, 'E': (-1, .5, .8)}), m=(['brust', 'trizeps'], ['schulter', 'bauch']), blick=34, hoehe=16, dinge=[dict(art='matte', x=0)]),
    'liegestuetz_eng': B(liege(61, H=(60, 5, 14), E=(-1, .1, .1), griff='flach'), liege(21, H=(60, 5, 14), E=(-1, .7, .12), griff='flach'), m=(['trizeps', 'brust'], ['schulter', 'bauch']), blick=34, hoehe=16, dinge=[dict(art='matte', x=0)]),
    'kb_druecken': B(p(Hr=(13, 137, 17), Hl=(10, 72, -30), Er=(.2, -1, .25), El=(-1, 0, -.3), kb=1, griff='rechts', kd=(.1, -.45, .88)), p(Hr=(-1, 204, 20), Hl=(10, 72, -30), Er=(.2, 0, 1), El=(-1, 0, -.3), kb=1, griff='rechts', kd=(-.75, -.5, .42)), m=(['schulter', 'trizeps'], ['bauch', 'nacken']), blick=52, hoehe=5),
    'clean_press': B(p(P=(-26, 80), b=58, c=62, k=40, Hr=(6, 47, 5), Hl=(18, 66, -34), Er=(-1, 0, .3), El=(-1, 0, -.6), A=(-1, 8, 16), kb=1, griff='rechts', kd=(-.2, -1, 0)), p(Hr=(13, 137, 17), Hl=(10, 72, -30), Er=(.2, -1, .25), El=(-1, 0, -.3), A=(-1, 8, 16), kb=1, griff='rechts', kd=(.1, -.45, .88)), p(Hr=(-1, 204, 20), Hl=(10, 72, -30), Er=(.2, 0, 1), El=(-1, 0, -.3), A=(-1, 8, 16), kb=1, griff='rechts', kd=(-.75, -.5, .42)), m=(['schulter', 'gesaess', 'trizeps'], ['beinbeuger', 'nacken', 'unterarm']), blick=46, hoehe=6, tempo=(1900, 350, 1900, 250)),
    'goblet': B(GOB_STAND, GOB_TIEF, m=(['quadrizeps', 'gesaess'], ['bauch', 'beinbeuger']), blick=46, hoehe=8),
    'goblet_stuhl': B(GOB_STAND, GOB_STUHL, m=(['quadrizeps', 'gesaess'], ['bauch', 'beinbeuger']), blick=40, hoehe=8, dinge=[STUHL_HINTEN]),
    'kniebeuge': B(p(A=(-1, 8, 15), K=KNIE), p(P=(-26, 47), b=38, c=30, k=8, H=(56, 90, 12), E=(0, -1, .6), A=(-1, 8, 17), K=(1, 0, .5)), m=(['quadrizeps', 'gesaess'], ['beinbeuger', 'bauch']), blick=42, hoehe=8),
    'kniebeuge_stuhl': B(p(A=(-1, 8, 15), K=KNIE), p(P=(-37, 57), b=38, c=33, k=10, H=(50, 96, 12), E=(0, -1, .6), A=(-1, 8, 16), K=(1, 0, .3)), m=(['quadrizeps', 'gesaess'], ['beinbeuger', 'bauch']), blick=40, hoehe=8, dinge=[STUHL_HINTEN]),
    'ausfallschritt': B(AUS0, p(AUS1, H=(8, 58, 24)), p(AUS2, H=(-14, 28, 25)), m=(['quadrizeps', 'gesaess'], ['beinbeuger', 'wade']), blick=30, hoehe=8),
    'ausfallschritt_kb': B(mit_kb(AUS0, 23), mit_kb(AUS1, 26), mit_kb(AUS2, 26), m=(['quadrizeps', 'gesaess'], ['beinbeuger', 'bauch']), blick=30, hoehe=8),
    'swing': B(p(P=(-30, 80), b=60, c=62, k=38, H=(-10, 62, 4), E=(-.6, 0, 1), A=(-1, 8, 18), K=(1, 0, .3), kb=1, griff='beide', kd=(-.85, -.5, 0)), p(P=(-3, 86), b=22, c=22, k=12, H=(30, 80, 4), E=(-.3, -1, .8), A=(-1, 8, 18), K=(1, 0, .3), kb=1, griff='beide', kd=(.4, -.9, 0)), p(P=(2, 91), b=-3, c=-4, k=0, H=(60, 131, 4), E=(0, -1, .9), A=(-1, 8, 18), K=(1, 0, .3), kb=1, griff='beide', kd=(1, -.12, 0)), m=(['gesaess', 'beinbeuger'], ['ruecken', 'unterarm', 'bauch']), blick=20, hoehe=8, tempo=(620, 60, 680, 40)),
    'kreuzheben': B(RDL0, RDL1, m=(['beinbeuger', 'gesaess'], ['ruecken', 'unterarm']), blick=-22, hoehe=9),
    'kreuzheben_schritt': B({**RDL0, **SCHRITT}, {**RDL1, **SCHRITT, 'P': (-24, 82)}, m=(['beinbeuger', 'gesaess'], ['ruecken', 'unterarm']), blick=-30, hoehe=9),
    'glute_bridge': B(RUECK, BRUECKE, m=(['gesaess'], ['beinbeuger', 'bauch']), blick=20, hoehe=7, dinge=[dict(art='matte', x=-12)]),
    'bridge_einbeinig': B(p(RUECK, Ar=(40, 8, 10), Al=(76, 44, 9), Tr=0, Tl=70), p(BRUECKE, Ar=(40, 8, 10), Al=(66, 86, 9), Tr=0, Tl=80), m=(['gesaess'], ['beinbeuger', 'bauch']), blick=20, hoehe=7, dinge=[dict(art='matte', x=0)]),
    'hollow': B(p(P=(0, 12), b=-90, c=-90, k=-90, H=(-110, 7, 15), E=(0, -.2, 1), A=(83, 10, 6), T=55, K=(0, 1, 0)), p(P=(0, 12), b=-88, c=-66, k=-50, H=(-106, 49, 13), E=(0, -.2, 1), A=(77, 40, 6), T=25, K=(0, 1, 0)), m=(['bauch'], ['quadrizeps']), blick=24, hoehe=14, dinge=[dict(art='matte', x=-10)], tempo=(1100, 3000, 1100, 500)),
    'superman': B(p(P=(0, 12), b=90, c=90, k=80, H=(112, 7, 17), E=(0, -.2, 1), A=(-83, 11, 9), T=-168, K=(0, -1, 0)), p(P=(0, 12), b=84, c=62, k=50, H=(107, 45, 17), E=(0, -.2, 1), A=(-77, 36, 9), T=-190, K=(0, -1, 0)), m=(['ruecken', 'gesaess'], ['beinbeuger', 'schulter']), blick=-24, hoehe=16, dinge=[dict(art='matte', x=10)]),
    'plank': B(p(P=(8, 15), b=82, c=66, k=56, A=(-74, 12, 9), K=(0, -1, .1), **{**UA, 'T': -100}), brett((-72, 17), (60, 40), k=74, **UA), m=(['bauch'], ['schulter', 'gesaess', 'quadrizeps']), blick=34, hoehe=13, dinge=[dict(art='matte', x=4)], tempo=(1000, 3000, 1000, 500)),
    'seitstuetz': B(p(P=(14, 21), bv=(1, .05), cv=(.86, .5), Ar=(-66, 17, 2), Al=(-66, 8, -2), Hr=(18, 43, 6), **SEIT), p(P=(13, 37), bv=(.95, .30), cv=(.95, .30), Ar=(-66, 18, 2), Al=(-66, 9, -2), Hr=(16, 58, 6), **SEIT), m=(['schraeg'], ['bauch', 'schulter', 'gesaess']), blick=12, hoehe=10, dinge=[dict(art='matte', x=0)], tempo=(1000, 3000, 1000, 500)),
    'knieheben': B(HANG, p(HANG, P=(4, 28), b=-24, c=-8, A=(38, 34, 9), T=-20, K=(.6, 1, .15)), m=(['bauch'], ['quadrizeps', 'unterarm']), blick=42, hoehe=6, dinge=[dict(art='stange', y=138)]),
    'beinheben': B(p(HANG, P=(-4, 26), A=(77, 12, 7), T=35, K=(0, 1, 0)), p(HANG, P=(4, 28), b=-26, c=-8, A=(80, 66, 7), T=70, K=(0, 1, 0)), m=(['bauch'], ['quadrizeps', 'unterarm']), blick=36, hoehe=6, dinge=[dict(art='stange', y=138)]),
    'front_lever': B(HANG, p(P=(36, 82), b=-94, c=-90, k=-76, H=(0, 138, 22), E=(0, 0, 1), A=(50, 118, 9), T=70, K=(-1, .7, .1), griff='stange'), m=(['lat', 'bauch'], ['nacken', 'unterarm']), blick=24, hoehe=6, dinge=[dict(art='stange', y=138)], tempo=(1300, 2600, 1300, 400)),
    'pike': B(p(P=(-3, 90), b=132, c=136, k=140, H=(61, 5, 23), E=(-.6, .5, .8), A=(-40, 17, 11), T=-50, K=(1, 0, .1), griff='flach'), p(P=(14, 79), b=146, c=148, k=146, H=(61, 5, 23), E=(-.8, .4, .9), A=(-40, 17, 11), T=-62, K=(1, 0, .1), griff='flach'), m=(['schulter', 'trizeps'], ['nacken', 'bauch']), blick=30, hoehe=10, dinge=[dict(art='matte', x=4)]),
    'dips_stuhl': B(p(P=(7, 53), b=-4, c=-2, H=(-13, 49, 23), E=(-1, .2, .1), A=(76, 11, 10), T=58, K=(0, 1, .1), griff='flach'), p(P=(8, 27), b=-6, c=2, H=(-13, 49, 23), E=(-1, .5, .1), A=(76, 11, 10), T=52, K=(0, 1, .1), griff='flach'), m=(['trizeps'], ['brust', 'schulter']), blick=26, hoehe=9, dinge=[dict(art='stuhl', x=-30, seite=-1)]),
    'stepup': B(p(P=(10, 103), Ar=(12, 21, 11), Al=(20, 24, 11), Tr=-10, Tl=12, H=(12, 82, 25)), p(P=(-3, 88), b=8, c=5, Ar=(12, 21, 11), Al=(27, 10, 11), Tr=-10, Tl=22, H=(6, 66, 26)), m=(['quadrizeps'], ['gesaess', 'wade']), blick=34, hoehe=8, dinge=[dict(art='stufe', x=16)]),
    'wandsitz': B(p(P=(1, 82), H=(6, 60, 24), A=(40, 8, 11)), p(P=(1, 52), H=(26, 62, 13), E=(-1, 0, .4), A=(42, 8, 11), griff='flach'), m=(['quadrizeps'], ['gesaess', 'wade']), blick=44, hoehe=7, dinge=[WAND], tempo=(1200, 3000, 1200, 400)),
}
_B0 = liege(61, **LS0)
def _knie(seite):
    a = _B0['A']; return p(_B0, **{'Ar': (4, 24, 9) if seite == 'r' else a, 'Al': (4, 24, 9) if seite == 'l' else a, 'Kr': (1, -.5, .1) if seite == 'r' else _B0['K'], 'Kl': (1, -.5, -.1) if seite == 'l' else (0, -1, -.1)})
UEBUNGEN['bergsteiger'] = B(_knie('r'), _B0, _knie('l'), m=(['bauch'], ['schulter', 'quadrizeps', 'brust']), blick=30, hoehe=14, dinge=[dict(art='matte', x=0)], tempo=(1300, 250, 1300, 250))

# ---------- Aufwärmen ----------
# kreis: Die Bewegung läuft im Kreis statt hin und zurück. tempo hat dann nur einen Wert für eine ganze Runde.
from math import pi
def _arm(w, r=60): return p(H=(sin(w) * r, 143 - cos(w) * r, 26), E=(-cos(w) * .6 - .3, -abs(sin(w)) * .3, .9))
UEBUNGEN['w_armkreisen'] = B(*[_arm(i * pi / 4) for i in range(9)], m=(['schulter'], ['nacken']), blick=40, hoehe=6, kreis=True, tempo=(2400,))
UEBUNGEN['w_hueftbeugen'] = B(p(P=(-2, 91), Hr=(9, 97, 16), E=(-.6, 0, 1)), p(P=(-28, 82), b=62, c=66, k=50, Hr=(-10, 95, 17), E=(-.4, .4, 1)), m=(['beinbeuger', 'gesaess'], ['ruecken']), blick=-22, hoehe=9)
UEBUNGEN['w_handgelenke'] = B(*[p(H=(38 + 5 * cos(i * pi / 4), 112 + 5 * sin(i * pi / 4), 13), E=(-.3, -1, .6)) for i in range(9)], m=(['unterarm'], []), blick=48, hoehe=6, kreis=True, tempo=(1500,))
_M0 = p(Hr=(6, 74, 25), Hl=(6, 74, -25))
_MR = p(P=(0, 91), Ar=(22, 52, 10), Al=(-1, 8, 10), Tr=-25, Tl=0, Hr=(-22, 82, 25), Hl=(30, 108, -20), Er=(-1, 0, .3), El=(-.4, -1, -.3))
_ML = p(P=(0, 91), Al=(22, 52, 10), Ar=(-1, 8, 10), Tl=-25, Tr=0, Hl=(-22, 82, -25), Hr=(30, 108, 20), El=(-1, 0, -.3), Er=(-.4, -1, .3))
UEBUNGEN['w_marsch'] = B(_M0, _MR, _M0, _ML, _M0, m=(['quadrizeps'], ['gesaess', 'wade']), blick=36, hoehe=7, kreis=True, tempo=(2000,))
_VIER = dict(H=(50, 5, 19), E=(-1, .2, .2), A=(-42, 9, 10), T=-172, K=(1, -1, 0), griff='flach')
UEBUNGEN['w_katze'] = B(p(P=(-6, 49), b=112, c=68, k=118, **_VIER), p(P=(-4, 47), b=66, c=104, k=58, **_VIER), m=(['ruecken'], ['bauch', 'nacken']), blick=16, hoehe=10, dinge=[dict(art='matte', x=4)], tempo=(1700, 500, 1700, 500))
_TISCH = dict(H=(50, 81, 24), E=(-1, -.1, .8), T=-50, griff='flach')
def _schraeg(x, y): q = brett((-55, 15), (x, y), k=48, **_TISCH); return q
UEBUNGEN['w_liegestuetz'] = B(_schraeg(30, 122), _schraeg(43, 109), m=(['brust', 'trizeps'], ['schulter']), blick=30, hoehe=8, dinge=[dict(art='tisch', x=62)])
UEBUNGEN['w_schultern'] = B(p(H=(34, 118, 20), E=(-.3, -1, .4), c=4), p(H=(6, 116, 36), E=(-1, -.6, .5), c=-7), m=(['nacken'], ['schulter']), blick=-40, hoehe=8, tempo=(1100, 900, 1100, 300))
UEBUNGEN['w_hang'] = B(p(P=(-16, 50), b=8, c=4, H=(0, 138, 24), E=(0, 0, 1), A=(22, 8, 11), K=(1, .3, .2), griff='stange'), p(P=(-9, 31), b=4, c=-2, H=(0, 138, 24), E=(0, 0, 1), A=(22, 8, 11), K=(1, .3, .2), griff='stange'), m=(['lat'], ['unterarm', 'schulter']), blick=-40, hoehe=7, dinge=[dict(art='stange', y=138)], tempo=(1600, 1600, 1600, 300))
