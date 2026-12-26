#!/usr/bin/env python3
"""Berechnet die 3D-Bilder aller Übungen und legt sie in bilder/ ab.

Aufruf:  python3 werkzeug/figuren/figuren.py [--vorschau ordner] [kennung …]
Braucht g++, numpy und Pillow. Die App selbst braucht davon nichts: Sie zeigt nur die fertigen Bilder.
"""
import json, os, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
from posen import UEBUNGEN

HIER = Path(__file__).resolve().parent; WURZEL = HIER.parent.parent
BREITE, HOEHE, BILDER, SPALTEN = 560, 420, 20, 4
v = lambda *a: np.array(a, float)
def norm(a): return a / max(1e-6, np.linalg.norm(a))
def quer_zu(u, w):
    r = u - w * np.dot(u, w); return norm(r if np.linalg.norm(r) > 1e-3 else np.cross(w, v(.3, .5, .8)))
def lin(h): return tuple(((int(h[i:i + 2], 16) / 255) ** 2.2) for i in (1, 3, 5))
HAUT, HOSE, SCHUH, METALL, HOLZ, GUMMI, KUGEL, KISSEN, WANDF = map(lin, ('#d9d3ca', '#27453d', '#33413c', '#8b9794', '#c9a77c', '#4f9c88', '#3a4448', '#8fa8a0', '#cfd8d3'))
HAUPT, HILFE = lin('#f0501e'), lin('#f5a27c')
OBERARM, UNTERARM, HAND, SCHENKEL, SCHIEN = 29, 26, 7.5, 44, 40

def rahmen(w): w = np.radians(w); return v(np.sin(w), np.cos(w), 0), v(np.cos(w), -np.sin(w), 0)
def gelenk(a, z, l1, l2, pol):
    d = z - a; n = np.linalg.norm(d); e = norm(d); n = min(max(n, abs(l1 - l2) + 1), l1 + l2 - .15); z = a + e * n
    x = (l1 * l1 - l2 * l2 + n * n) / (2 * n); q = norm(pol - e * np.dot(pol, e)); return a + e * x + q * np.sqrt(max(0, l1 * l1 - x * x)), z

class Bild:
    def __init__(s): s.t = []; s.punkte = []; s.n = -1
    def z(s, *a): s.t.append(' '.join(x if isinstance(x, str) else ' '.join(f'{q:.4f}' for q in np.atleast_1d(x)) for x in a))
    def gruppe(s, k, farbe, glanz=.25): s.z('GRUPPE', k, farbe, glanz); s.n += 1; return s.n
    def kegel(s, a, b, r1, r2): s.z('C', a, b, r1, r2)
    def ei(s, c, u, w, r): w = norm(w); s.z('E', c, quer_zu(u, w), w, r)
    def kiste(s, c, r, rund, u=v(1, 0, 0), w=v(0, 1, 0)): s.z('B', c, u, w, r, rund)
    def fleck(s, c, u, w, r, farbe, st, von, bis): w = norm(w); u = quer_zu(u, w); s.z('M', c, u, w, r, farbe, st, f'{von} {bis}')

def seiten(q, name, vorgabe=None):
    r = q.get(name + 'r', q.get(name, vorgabe)); l = q.get(name + 'l', None)
    if l is None: l = q.get(name, vorgabe); l = (l[0], l[1], -l[2]) if isinstance(l, tuple) else l
    elif isinstance(l, tuple) and name in 'A' and l[2] > 0: l = (l[0], l[1], -l[2])
    return r, l

def zustand(q):
    """Haltung in Zahlen, die sich mischen lassen."""
    z = dict(P=v(*q['P'], 0))
    if q.get('quer'):
        for n, a in (('b', q['bv']), ('c', q['cv']), ('k', q['cv'])): z[n + 'u'], z[n + 'f'] = norm(v(*a, 0)), v(0, 0, 1)
    else:
        for n in 'bck': z[n + 'u'], z[n + 'f'] = rahmen(q.get(n, q['c'] * .6))
    for n in 'HEAK':
        z[n + 'r'], z[n + 'l'] = (v(*a) for a in seiten(q, n))
    for s, w in zip('rl', seiten(q, 'T', 0)):
        z['T' + s] = v(0, 0, 1) if q.get('fuss_quer') else v(np.cos(np.radians(w)), np.sin(np.radians(w)), 0)
        z['O' + s] = v(.95, .3, 0) if q.get('fuss_quer') else v(-np.sin(np.radians(w)), np.cos(np.radians(w)), 0)
    z['kd'] = norm(v(*q.get('kd', (0, -1, 0)))); return z
def mische(a, b, t):
    z = {k: a[k] * (1 - t) + b[k] * t for k in a}
    for n in 'bck': z[n + 'u'] = norm(z[n + 'u']); f = z[n + 'f']; z[n + 'f'] = norm(f - z[n + 'u'] * np.dot(f, z[n + 'u']))
    for s in 'rl': z['T' + s] = norm(z['T' + s]); o = z['O' + s]; z['O' + s] = norm(o - z['T' + s] * np.dot(o, z['T' + s]))
    z['kd'] = norm(z['kd']); return z

def mensch(b, z, q, muskeln):
    P, bu, bf, cu, cf, ku, kf = (z[k] for k in ('P', 'bu', 'bf', 'cu', 'cf', 'ku', 'kf')); bs, cs = np.cross(bf, bu), np.cross(cf, cu)
    mitte = P + bu * 20; C = P + bu * 22 + cu * 17; S = C + cu * 13
    J = {}
    for s, sg in (('r', 1), ('l', -1)):
        H = z['H' + s]; roh = S + cs * sg * 18.5
        # Schulterblatt geht ein Stück mit der Hand mit
        zug = norm(H - roh); schulter = roh + zug * np.clip(np.linalg.norm(H - roh) - 60.5, 0, 4) + cu * max(0, np.dot(zug, cu)) * 2.5
        flach = q.get('griff') == 'flach'; ziel = H if flach else H - norm(H - schulter) * 0
        if not flach:
            e0, w0 = gelenk(schulter, H, OBERARM, UNTERARM + HAND, z['E' + s]); u = norm(w0 - e0); ellb, hg, hand = e0, e0 + u * UNTERARM, w0
        else: ellb, hg = gelenk(schulter, ziel, OBERARM, UNTERARM, z['E' + s]); hand = hg
        huefte = P + bs * sg * 9.2; knie, kn = gelenk(huefte, z['A' + s], SCHENKEL, SCHIEN, z['K' + s])
        J[s] = dict(sg=sg, sch=schulter, ell=ellb, hg=hg, hand=hand, hue=huefte, knie=knie, kn=kn, T=z['T' + s], O=z['O' + s])
    # Rumpf und Kopf
    rumpf = b.gruppe(5.5, HAUT)
    b.ei(P + bu * 5, bf, bu, (10, 11.5, 15)); b.ei(mitte, bf, norm(bu + cu), (9, 14, 13)); b.ei(C + cu * 1, cf, cu, (11, 16.5, 15.5)); b.ei(C + cu * 9 - cf, cf, cu, (9, 9, 17))
    for sg in (1, -1):
        b.ei(C + cu * 4.5 + cf * 6.8 + cs * sg * 7.4, cf, cu, (4.6, 6.6, 8)); b.ei(C - cu * 1 - cf * 3 + cs * sg * 11, cf, cu, (6.5, 13.5, 5))
        b.kegel(S + cu * 7 - cf * 1.5 + cs * sg * 3, J['r' if sg > 0 else 'l']['sch'] - cs * sg * 3 + cu * 2, 4.4, 4.2)
    for s in 'rl': b.ei(J[s]['sch'], cf, cu, (6.6, 7, 6.4))
    hals = S + cu * 4 - cf * .5; kopf = hals + cu * 6 + ku * 13 + kf * 2.5
    b.kegel(hals, kopf - ku * 7 - kf * 1.5, 5.8, 5.4)
    kg = b.gruppe(4, HAUT); b.ei(kopf + ku * 1.5 - kf * .8, kf, ku, (10, 10.6, 8.2)); b.ei(kopf - ku * 5 + kf * 2.6, kf, ku, (6.6, 7, 5.9)); b.ei(kopf - ku * 2 + kf * 9.4, kf, ku, (1.7, 2.6, 1.3))
    for sg in (1, -1): b.ei(kopf - ku * 1.6 - kf * .8 + np.cross(kf, ku) * sg * 8.2, kf, ku, (2.2, 3.2, 1))
    haar = b.gruppe(2, lin('#3b4a45')); b.ei(kopf + ku * 3.4 - kf * 2.2, norm(kf + ku * .35), norm(ku - kf * .35), (9.7, 9.5, 8.7))
    arme = b.n + 1
    for s in 'rl':
        j = J[s]; u = norm(j['ell'] - j['sch']); w = norm(j['hg'] - j['ell']); beuge = norm(w - u * np.dot(w, u)) if abs(np.dot(w, u)) < .985 else norm(cf - u * np.dot(cf, u)); j['beuge'], j['u'], j['w'] = beuge, u, w
        b.gruppe(3.2, HAUT); b.ei(j['sch'] + u * 1.5, norm(np.cross(u, cs)), u, (6.3, 7.6, 6.2)); b.kegel(j['sch'], j['ell'], 5, 3.9)
        b.ei(j['sch'] + u * 15 + beuge * 1.7, beuge, u, (3.9, 9, 3.8)); b.ei(j['sch'] + u * 14 - beuge * 1.8, beuge, u, (3.8, 10, 4))
        b.kegel(j['ell'], j['hg'], 3.9, 2.6); b.ei(j['ell'] + w * 7.5, beuge, w, (4.2, 8, 4.3))
        if q.get('griff') == 'flach':
            vor = norm(v(1, 0, 0)) if not q.get('hand_vor') else norm(v(*q['hand_vor'])); b.ei(j['hg'] + vor * 5 - v(0, 1.6, 0), vor, v(0, 1, 0), (7, 2.2, 4.4)); b.ei(j['hg'] + vor * 10.5 - v(0, 2.3, 0), vor, v(0, 1, 0), (5, 1.5, 4.2)); b.kegel(j['hg'] + vor * 3 - v(0, 2, -j['sg'] * -2.5), j['hg'] + vor * 7.5 - v(0, 2.4, -j['sg'] * -6), 1.5, 1.1)
        else: b.ei(j['hand'] - w * .6, beuge, w, (4.3, 4.6, 4.1)); b.kegel(j['hg'], j['hand'], 2.6, 3)
    arme_bis = b.n; beine = b.n + 1
    for s in 'rl':
        j = J[s]; o = norm(j['knie'] - j['hue']); n = norm(j['kn'] - j['knie']); vorn = -(n - o * np.dot(n, o)); vorn = norm(vorn) if np.linalg.norm(vorn) > .12 else norm(z['K' + s] - o * np.dot(z['K' + s], o)); j['o'], j['n'], j['vorn'] = o, n, vorn; vu = norm(vorn - n * np.dot(vorn, n)); j['vu'] = vu
        b.gruppe(3.6, HAUT); b.kegel(j['hue'], j['knie'], 8, 5.2); b.ei(j['hue'] + o * 20 + vorn * 2.2, vorn, o, (6.6, 17, 7)); b.ei(j['hue'] + o * 22 - vorn * 2.4, vorn, o, (5.6, 15, 6.2))
        b.ei(j['knie'] + vorn * .8, vorn, o, (5, 5.6, 4.9)); b.kegel(j['knie'], j['kn'], 4.7, 3.1); b.ei(j['knie'] + n * 12 - vu * 2.6, vu, n, (4.6, 11, 5))
    beine_bis = b.n
    # Hose
    hose = b.gruppe(3.5, HOSE, .08); b.ei(P + bu * 6.5, bf, bu, (11, 11, 16)); b.ei(P + bu * 1, bf, bu, (10.8, 8.5, 15.5))
    for s in 'rl': j = J[s]; b.kegel(j['hue'] + j['o'] * 1, j['hue'] + j['o'] * 20, 9.6, 8.7); b.ei(P + bs * j['sg'] * 7 - bf * 5.4 + bu * .5, bf, bu, (7.6, 9, 7.8))
    # Schuhe
    for s in 'rl':
        j = J[s]; T, O, K = j['T'], j['O'], j['kn']; quer = np.cross(T, O)
        b.gruppe(2.4, SCHUH, .15); b.ei(K - O * 3.8 - T * 2, T, O, (6.6, 4.4, 4.1)); b.ei(K - O * 4.6 + T * 9, T, O, (9.5, 3.3, 4.7)); b.kegel(K + O * 1.5, K - O * 2, 4, 4.2)
        b.gruppe(1, lin('#eef1ee'), .1); b.kiste(K - O * 7.1 + T * 5.2, (13.2, 1.1, 4.5), 1.05, T, O)
    # Muskeln färben
    a0, a1, b0, b1 = arme, arme_bis, beine, beine_bis
    def male(name, farbe, st):
        F = lambda c, u, w, r, von, bis: b.fleck(c, u, w, r, farbe, st, von, bis)
        for s in 'rl':
            j = J[s]; sg = j['sg']; quer = np.cross(j['beuge'], j['u'])
            if name == 'lat': F(C - cu * 5 - cf * 7 + cs * sg * 9.5, cf, norm(cu + cs * sg * .28), (9.5, 17, 7.6), rumpf, rumpf)
            if name == 'nacken': F(S - cu * 1 - cf * 8 + cs * sg * 6.5, cf, norm(cu * .5 + cs * -sg * .5), (6, 9, 9), rumpf, rumpf)
            if name == 'ruecken': F(P + bu * 22 - bf * 9 + bs * sg * 4.2, bf, norm(bu + cu), (6, 17, 4), rumpf, rumpf)
            if name == 'brust': F(C + cu * 4.8 + cf * 10 + cs * sg * 8, cf, cu, (7, 7.6, 7.8), rumpf, rumpf)
            if name == 'bauch': 
                for h, br in ((14.5, 4.5), (22.5, 4.7), (30.5, 4.7)): F(P + bu * min(h, 22) + cu * max(0, h - 22) + norm(bf + cf) * 9.5 + bs * sg * 4.1, bf, bu, (5.5, 4.9, br), rumpf, rumpf)
            if name == 'schraeg': F(P + bu * 20 + bs * sg * 13 + bf * 2, bf, bu, (9, 12, 6), rumpf, rumpf)
            if name == 'schulter': F(j['sch'] + j['u'] * 2.5 + cs * sg * 1.5, norm(np.cross(j['u'], quer)), j['u'], (9, 9.5, 9), rumpf if False else a0, a1); F(j['sch'] + cs * sg * 4 + cu * 1, cf, cu, (8, 7.5, 7), rumpf, rumpf)
            if name == 'bizeps': F(j['sch'] + j['u'] * 17 + j['beuge'] * 4.8, j['beuge'], j['u'], (4.6, 9.5, 5), a0, a1)
            if name == 'trizeps': F(j['sch'] + j['u'] * 15 - j['beuge'] * 4.8, j['beuge'], j['u'], (4.8, 11.5, 5.4), a0, a1)
            if name == 'unterarm': F(j['ell'] + j['w'] * 8.5, j['beuge'], j['w'], (6.5, 9.5, 6.5), a0, a1)
            if name == 'gesaess': F(P + bs * sg * 7.4 - bf * 9 + bu * .5, bf, bu, (8.5, 9.6, 7.8), hose, hose)
            if name == 'quadrizeps': F(j['hue'] + j['o'] * 25 + j['vorn'] * 6.5, j['vorn'], j['o'], (7, 18, 7.2), b0, hose)
            if name == 'beinbeuger': F(j['hue'] + j['o'] * 26 - j['vorn'] * 6, j['vorn'], j['o'], (6, 16.5, 6.6), b0, hose)
            if name == 'wade': F(j['knie'] + j['n'] * 12 - j['vu'] * 5.5, j['vu'], j['n'], (5.5, 11, 5.6), b0, b1)
    for m in muskeln[1]: male(m, HILFE, .85)
    for m in muskeln[0]: male(m, HAUPT, .95)
    # Kettlebell
    if q.get('kb'):
        kd = z['kd']; g = J['r']['hand'] if q['griff'] == 'rechts' else (J['r']['hand'] + J['l']['hand']) / 2; ax = norm(np.cross(kd, v(0, 1, 0)) if abs(kd[1]) < .8 else v(0, 0, 1)); ax = v(0, 0, 1) if q['griff'] != 'rechts' else norm(v(1, 0, 0) - kd * kd[0]); ax = norm(ax - kd * np.dot(ax, kd))
        if q['griff'] == 'kugel': g = g - kd * 3
        b.gruppe(1.6, KUGEL, .9); mk = g + kd * 14.5; b.ei(mk, ax, kd, (9.6, 9.2, 9.6))
        for sg in (1, -1): b.kegel(g + ax * sg * 5.4, mk + ax * sg * 6.2 - kd * 5, 1.7, 1.9)
        b.kegel(g - ax * 5.4, g + ax * 5.4, 1.7, 1.7); b.gruppe(.5, lin('#e9ece9'), .3); b.ei(mk + (v(0, 0, 1) - kd * kd[2]) * 9, norm(np.cross(kd, v(0, 0, 1)) if abs(kd[2]) < .9 else v(1, 0, 0)), norm(kd - v(0, 0, 1) * kd[2]) if abs(kd[2]) < .9 else v(0, 1, 0), (3.6, 3.6, .9)); b.punkte += [mk + v(0, a, 0) for a in (-9, 9)]
    for j in J.values(): b.punkte += [j[k] for k in ('sch', 'ell', 'hand', 'knie', 'kn')] + [j['kn'] + j['T'] * a - j['O'] * c for a, c in ((17, 6), (17, 11), (-8, 11))]
    b.punkte += [kopf + a for a in (ku * 12, kf * 11, -kf * 11)] + [P]

def ding(b, d):
    x = d.get('x', 0)
    if d['art'] == 'stange':
        y = d['y']; b.gruppe(.8, METALL, 1.0); b.kegel(v(0, y, -56), v(0, y, 56), 1.6, 1.6)
        for s in (1, -1): b.kegel(v(0, 3, 56 * s), v(0, y, 56 * s), 2.3, 2.3); b.kegel(v(-42, 2.6, 56 * s), v(42, 2.6, 56 * s), 2.4, 2.4); b.kegel(v(-24, 3, 56 * s), v(0, 28, 56 * s), 1.5, 1.5); b.kegel(v(24, 3, 56 * s), v(0, 28, 56 * s), 1.5, 1.5)
        b.gruppe(.5, SCHUH, .1)
        for s in (1, -1):
            for e in (1, -1): b.kegel(v(40 * e, 2.6, 56 * s), v(45 * e, 2.6, 56 * s), 2.9, 2.9)
        b.punkte += [v(e, h, 56 * s) for e in (-45, 45) for s in (1, -1) for h in (0,)] + [v(0, y, 56 * s) for s in (1, -1)]
    if d['art'] == 'stuhl':
        s = d['seite']; b.gruppe(.8, HOLZ, .2); b.kiste(v(x, 43, 0), (21, 2, 21), 1.8)
        for e in (1, -1):
            for f in (1, -1): b.kegel(v(x + e * 18, 42, f * 18), v(x + e * 20, 1.6, f * 19.5), 1.9, 1.5)
            b.kegel(v(x + s * 19, 43, e * 17), v(x + s * 24, 88, e * 17), 1.8, 1.6)
        b.kiste(v(x + s * 23, 78, 0), (1.5, 9, 19), 1.4, norm(v(1, -s * .11, 0)), norm(v(s * .11, 1, 0))); b.punkte += [v(x + s * 25, 88, 0), v(x - 21, 0, 21), v(x + 21, 0, -21), v(x + 21, 0, 21)]
    if d['art'] == 'matte': b.gruppe(.5, GUMMI, .05); b.kiste(v(x, .35, 0), (98, .8, 33), .7); b.punkte += [v(x + e * 90, 0, f * 30) for e in (1.1, -1.1) for f in (1.12, -1.12)]
    if d['art'] == 'tisch':
        b.gruppe(.8, HOLZ, .2); b.kiste(v(x, 74, 0), (28, 2, 48), 1.6)
        for e in (1, -1):
            for f in (1, -1): b.kegel(v(x + e * 24, 73, f * 43), v(x + e * 25, 1.8, f * 44), 2.4, 1.8)
        b.punkte += [v(x + e * 28, h, f * 46) for e in (1, -1) for f in (1, -1) for h in (0, 76)]
    if d['art'] == 'stufe': b.gruppe(.5, HOLZ, .15); b.kiste(v(x + 3, 5, 13), (21, 5, 12), 1.2); b.punkte += [v(x + 24, 0, 24)]
    if d['art'] == 'wand': b.gruppe(.5, WANDF, .02); b.kiste(v(x - 4, 82, 0), (4, 82, 46), 1.5); b.punkte += [v(x, h, f * 44) for h in (0, 162) for f in (1, -1)]

def folge(name, zeiten):
    e = UEBUNGEN[name]; zs = [zustand(q) for q in e['k']]; szenen = []
    for t in zeiten:
        x = t * (len(zs) - 1); i = min(int(x), len(zs) - 2); b = Bild(); mensch(b, mische(zs[i], zs[i + 1], x - i), e['k'][i], e['m'])
        for d in e.get('dinge', []): ding(b, d)
        szenen.append(b)
    # Kamera passt für alle Bilder der Bewegung
    alle = np.array([q for b in szenen for q in b.punkte]); az, el = np.radians(e['blick']), np.radians(e['hoehe'])
    vor = -v(np.sin(az) * np.cos(el), np.sin(el), np.cos(az) * np.cos(el)); re = norm(np.cross(vor, v(0, 1, 0))); ho = np.cross(re, vor); fov = 20
    ziel = (alle.max(0) + alle.min(0)) / 2; dist = 600
    for _ in range(12):
        auge = ziel - vor * dist; r = alle - auge; t = r @ vor; f = 1 / np.tan(np.radians(fov / 2)); sx, sy = (r @ re) / t * f, (r @ ho) / t * f
        ziel = ziel + re * (sx.max() + sx.min()) / 2 * dist / f + ho * (sy.max() + sy.min()) / 2 * dist / f; dist *= max((sx.max() - sx.min()) / 2 / (BREITE / HOEHE) / .93, (sy.max() - sy.min()) / 2 / .91)
    boden = alle[alle[:, 1] < 25] if (alle[:, 1] < 25).any() else alle; m = (boden.max(0) + boden.min(0)) / 2; m[1] = 0; R = max(90, np.linalg.norm((boden.max(0) - boden.min(0))[[0, 2]]) * .5 + 70)
    kopf = ' '.join(['KAMERA', *(f'{q:.3f}' for q in (*(ziel - vor * dist), *ziel, fov, *m, R))])
    return [kopf + '\n' + '\n'.join(b.t) + '\nENDE\n' for b in szenen]

def programm():
    ziel = Path(tempfile.gettempdir()) / 'wechselsatz-render'; q = HIER / 'render.cpp'
    if not ziel.exists() or ziel.stat().st_mtime < q.stat().st_mtime: subprocess.run(['g++', '-O3', '-march=native', '-ffast-math', '-std=c++17', '-pthread', str(q), '-o', str(ziel)], check=True)
    return str(ziel)
def rechne(szenen, w, h):
    roh = subprocess.run([programm(), str(w), str(h)], input=''.join(szenen).encode(), stdout=subprocess.PIPE, check=True).stdout
    return [Image.frombytes('RGBA', (w, h), roh[i * w * h * 4:(i + 1) * w * h * 4]) for i in range(len(szenen))]

if __name__ == '__main__':
    args = sys.argv[1:]; vorschau = None
    if args and args[0] == '--vorschau': vorschau, args = Path(args[1]), args[2:]
    namen = args or list(UEBUNGEN)
    daten = {n: dict(tempo=e.get('tempo', (1100, 300, 1400, 300)), haupt=e['m'][0], hilfe=e['m'][1], **({'kreis': True} if e.get('kreis') else {})) for n, e in UEBUNGEN.items()}
    (WURZEL / 'js/daten/figuren.js').write_text('// Automatisch erzeugt von werkzeug/figuren/figuren.py. Bitte nicht von Hand ändern.\nexport const BOGEN = ' + json.dumps(dict(breite=BREITE, hoehe=HOEHE, bilder=BILDER, spalten=SPALTEN)) + ';\nexport const FIGUREN = {\n' + ''.join(f'  {n}: {json.dumps(d)},\n' for n, d in daten.items()) + '};\n')
    if vorschau:
        w, h = 400, 300; blatt = Image.new('RGB', (w * 6, h * ((len(namen) + 1) // 2)), '#ffffff')
        for i, n in enumerate(namen):
            for k, im in enumerate(rechne(folge(n, [0, .5, 1]), w, h)): blatt.paste(im, ((i % 2 * 3 + k) * w, i // 2 * h), im)
        blatt.save(vorschau); sys.exit()
    aus = WURZEL / 'bilder'; aus.mkdir(exist_ok=True)
    for n in namen:
        b = rechne(folge(n, np.linspace(0, 1, BILDER, endpoint=not UEBUNGEN[n].get('kreis'))), BREITE, HOEHE); bogen = Image.new('RGBA', (BREITE * SPALTEN, HOEHE * -(-BILDER // SPALTEN)))
        for i, im in enumerate(b): bogen.paste(im, (i % SPALTEN * BREITE, i // SPALTEN * HOEHE))
        bogen.save(aus / f'{n}.webp', quality=80, alpha_quality=100, method=4)
        klein = Image.new('RGBA', (480, 180)); [klein.paste(im.resize((240, 180), Image.LANCZOS), (i * 240, 0)) for i, im in enumerate((b[0], b[-1] if not UEBUNGEN[n].get('kreis') else b[BILDER // 3]))]; klein.save(aus / f'{n}-klein.webp', quality=80, alpha_quality=100, method=4)
        print(n, (aus / f'{n}.webp').stat().st_size // 1024, 'KB', flush=True)
