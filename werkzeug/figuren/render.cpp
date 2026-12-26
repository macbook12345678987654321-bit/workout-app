// Kleiner 3D-Renderer für die Übungsfiguren (Abstandsfelder, weiche Schatten, Kantenglättung).
// Liest Bilder als Liste von Grundformen von stdin und schreibt rohe RGBA-Pixel nach stdout. Aufruf nur über figuren.py.
#include <cmath>
#include <cstdio>
#include <iostream>
#include <string>
#include <vector>
#include <thread>
#include <atomic>
#include <algorithm>
using namespace std;
struct V { float x, y, z; };
static inline V operator+(V a, V b) { return {a.x+b.x, a.y+b.y, a.z+b.z}; }
static inline V operator-(V a, V b) { return {a.x-b.x, a.y-b.y, a.z-b.z}; }
static inline V operator*(V a, float s) { return {a.x*s, a.y*s, a.z*s}; }
static inline V operator*(V a, V b) { return {a.x*b.x, a.y*b.y, a.z*b.z}; }
static inline float dot(V a, V b) { return a.x*b.x + a.y*b.y + a.z*b.z; }
static inline V kreuz(V a, V b) { return {a.y*b.z-a.z*b.y, a.z*b.x-a.x*b.z, a.x*b.y-a.y*b.x}; }
static inline float len(V a) { return sqrtf(dot(a, a)); }
static inline V norm(V a) { return a * (1.f / max(1e-6f, len(a))); }
static inline float kl(float x, float a = 0, float b = 1) { return x < a ? a : x > b ? b : x; }
static inline float weich(float a, float b, float x) { x = kl((x-a)/(b-a)); return x*x*(3-2*x); }
static inline V misch(V a, V b, float t) { return a*(1-t) + b*t; }

struct Form { char t; V a, u, v, w, r; float r1, r2, rund, ba2, a2, il2, rr, l2; };
struct Gruppe { float k; V farbe; float glanz; vector<Form> f; V mitte; float radius; };
struct Farbfleck { V c, u, v, w, r, farbe; float staerke; int von, bis; };
struct Szene { V auge, ziel; float fov; vector<Gruppe> g; vector<Farbfleck> m; float boden; V schatten; float schattenR; };

static inline float abstand(const Form& f, V p) {
  V d = p - f.a;
  if (f.t == 'C') { // Kegel mit runden Enden
    float y = dot(d, f.u), z = y - f.l2; V q = d*f.l2 - f.u*y; float x2 = dot(q, q), y2 = y*y*f.l2, z2 = z*z*f.l2;
    float k = (f.rr > 0 ? 1.f : f.rr < 0 ? -1.f : 0.f) * f.rr*f.rr*x2;
    if ((z > 0 ? 1.f : -1.f)*f.a2*z2 > k) return sqrtf(x2 + z2)*f.il2 - f.r2;
    if ((y > 0 ? 1.f : -1.f)*f.a2*y2 < k) return sqrtf(x2 + y2)*f.il2 - f.r1;
    return (sqrtf(x2*f.a2*f.il2) + y*f.rr)*f.il2 - f.r1;
  }
  V q{dot(d, f.u), dot(d, f.v), dot(d, f.w)};
  if (f.t == 'E') { V a{q.x/f.r.x, q.y/f.r.y, q.z/f.r.z}, b{a.x/f.r.x, a.y/f.r.y, a.z/f.r.z}; float k0 = len(a), k1 = len(b); return k1 < 1e-6f ? -min(f.r.x, min(f.r.y, f.r.z)) : k0*(k0-1)/k1; }
  V b{fabsf(q.x)-f.r.x+f.rund, fabsf(q.y)-f.r.y+f.rund, fabsf(q.z)-f.r.z+f.rund};
  V m{max(b.x,0.f), max(b.y,0.f), max(b.z,0.f)};
  return len(m) + min(max(b.x, max(b.y, b.z)), 0.f) - f.rund;
}
static inline float smin(float a, float b, float k) { float h = max(k - fabsf(a-b), 0.f)/k; return min(a, b) - h*h*k*0.25f; }
static float feld(const Szene& s, V p, int* wer = nullptr) {
  float d = 1e9; 
  for (size_t i = 0; i < s.g.size(); i++) {
    const Gruppe& g = s.g[i]; float h = len(p - g.mitte) - g.radius;
    if (h > d + 1.f || (h > 25.f && !wer)) { if (h < d) d = h; continue; }
    float e = 1e9; for (const Form& f : g.f) e = smin(e, abstand(f, p), g.k);
    if (e < d) { if (wer) *wer = (int)i; } 
    d = smin(d, e, 0.9f);
  }
  return d;
}
static V normale(const Szene& s, V p) {
  const float e = 0.12f; const V a{1,-1,-1}, b{-1,-1,1}, c{-1,1,-1}, d{1,1,1};
  return norm(a*feld(s, p+a*e) + b*feld(s, p+b*e) + c*feld(s, p+c*e) + d*feld(s, p+d*e));
}
static float schatten(const Szene& s, V p, V l, float k) {
  float r = 1, t = 1.2f;
  for (int i = 0; i < 48 && t < 220; i++) { float h = feld(s, p + l*t); r = min(r, 0.5f + 0.5f*k*h/t); if (r < 0) break; t += kl(h, 0.8f, 14.f); }
  r = max(r, 0.f); return r*r*(3-2*r);
}
static float ecken(const Szene& s, V p, V n) {
  float o = 0, w = 1; for (int i = 1; i <= 5; i++) { float h = 0.6f + 2.6f*i; o += (h - feld(s, p + n*h))*w; w *= 0.72f; } return kl(1 - 0.034f*o);
}
struct Px { float r, g, b, a; int id; V n; float t; };
struct Kamera { V o, x, y, z; float f; };
static Px strahl(const Szene& s, const Kamera& k, float u, float v) {
  V rd = norm(k.x*u + k.y*v + k.z*k.f); V L = norm(k.x*-0.55f + k.y*0.95f - k.z*0.62f), F = norm(k.x*0.9f + k.y*0.15f - k.z*0.3f);
  float t = 0, tb = rd.y < -1e-4f ? (s.boden - k.o.y)/rd.y : 1e9f; bool trifft = false;
  t = 150; for (int i = 0; i < 110; i++) { float h = feld(s, k.o + rd*t); if (h < 0.02f) { trifft = true; break; } t += h*0.92f; if (t > 1400 || t > tb + 8) break; }
  if (trifft && t < tb + 3) {
    V p = k.o + rd*t; int wer = 0; feld(s, p, &wer); V n = normale(s, p); const Gruppe& g = s.g[wer]; V c = g.farbe;
    for (const auto& m : s.m) if (wer >= m.von && wer <= m.bis) { V d = p - m.c; V q{dot(d,m.u)/m.r.x, dot(d,m.v)/m.r.y, dot(d,m.w)/m.r.z}; c = misch(c, m.farbe, m.staerke*(1 - weich(0.72f, 1.12f, len(q)))); }
    float sch = schatten(s, p + n*0.3f, L, 9), ao = ecken(s, p, n);
    float di = kl((dot(n, L) + 0.18f)/1.18f)*(0.25f + 0.75f*sch), fu = kl(dot(n, F)*0.5f + 0.5f), hi = 0.5f + 0.5f*n.y;
    V h = norm(L - rd); float sp = powf(kl(dot(n, h)), 38)*g.glanz*sch, ra = powf(1 - kl(-dot(n, rd)), 3.2f);
    V licht = V{1.28f,1.23f,1.16f}*di + V{0.40f,0.45f,0.50f}*(hi*ao) + V{0.20f,0.19f,0.19f}*(fu*ao) + V{0.13f,0.12f,0.10f}*((1-hi)*ao);
    V o = c*licht + V{1,1,1}*(sp + ra*0.16f*ao*hi);
    auto ton = [](float x) { x = max(0.f, x); x = x*(1 + x*0.12f)/(1 + x*0.30f); return powf(kl(x), 1/2.2f); };
    return {ton(o.x), ton(o.y), ton(o.z), 1, wer, n, t};
  }
  if (tb < 1e8f) {
    V p = k.o + rd*tb; float d = len(V{p.x - s.schatten.x, 0, p.z - s.schatten.z})/s.schattenR; if (d < 1.0f) {
      float a = (1 - schatten(s, p, L, 5))*0.26f + (1 - ecken(s, p, {0,1,0}))*0.42f; a *= 1 - weich(0.72f, 1.f, d); return {0.05f, 0.09f, 0.08f, kl(a, 0, 0.6f), -1, {0,1,0}, 0};
    }
  }
  return {0.05f, 0.09f, 0.08f, 0, -1, {0,1,0}, 0};
}
static V lies() { V a; cin >> a.x >> a.y >> a.z; return a; }
int main(int argc, char** argv) {
  int B = atoi(argv[1]), H = atoi(argv[2]); ios::sync_with_stdio(false); string w; Szene s;
  while (cin >> w) {
    if (w == "KAMERA") { s = Szene(); s.auge = lies(); s.ziel = lies(); cin >> s.fov; s.boden = 0; s.schatten = lies(); cin >> s.schattenR; }
    else if (w == "GRUPPE") { Gruppe g; cin >> g.k; g.farbe = lies(); cin >> g.glanz; s.g.push_back(g); }
    else if (w == "C") { Form f; f.t = 'C'; f.a = lies(); V b = lies(); cin >> f.r1 >> f.r2; f.u = b - f.a; if (len(f.u) < 0.01f) f.u = {0, 0.01f, 0}; f.l2 = dot(f.u, f.u); f.rr = f.r1 - f.r2; f.a2 = max(f.l2 - f.rr*f.rr, 1e-6f); f.il2 = 1/f.l2; s.g.back().f.push_back(f); }
    else if (w == "E" || w == "B") { Form f; f.t = w[0]; f.a = lies(); f.u = lies(); f.v = lies(); f.w = kreuz(f.u, f.v); f.r = lies(); f.rund = 0; if (w == "B") cin >> f.rund; s.g.back().f.push_back(f); }
    else if (w == "M") { Farbfleck m; m.c = lies(); m.u = lies(); m.v = lies(); m.w = kreuz(m.u, m.v); m.r = lies(); m.farbe = lies(); cin >> m.staerke >> m.von >> m.bis; s.m.push_back(m); }
    else if (w == "ENDE") {
      for (auto& g : s.g) { V lo{1e9,1e9,1e9}, hi{-1e9,-1e9,-1e9}; auto dazu = [&](V p, float r) { lo = {min(lo.x,p.x-r), min(lo.y,p.y-r), min(lo.z,p.z-r)}; hi = {max(hi.x,p.x+r), max(hi.y,p.y+r), max(hi.z,p.z+r)}; };
        for (auto& f : g.f) { if (f.t == 'C') { dazu(f.a, f.r1); dazu(f.a+f.u, f.r2); } else { float r = f.t == 'E' ? max(f.r.x, max(f.r.y, f.r.z)) : len(f.r); dazu(f.a, r); } } g.mitte = (lo+hi)*0.5f; g.radius = len(hi-lo)*0.5f; }
      Kamera k; k.o = s.auge; k.z = norm(s.ziel - s.auge); k.x = norm(kreuz(k.z, {0,1,0})); k.y = kreuz(k.x, k.z); k.f = 1/tanf(s.fov*0.5f*3.14159265f/180);
      vector<Px> px(B*H); auto U = [&](float x) { return (2*x - B)/H; }; auto W = [&](float y) { return (H - 2*y)/H; };
      int n = max(1u, thread::hardware_concurrency()); auto parallel = [&](auto fn) { atomic<int> z{0}; vector<thread> t; for (int i = 0; i < n; i++) t.emplace_back([&] { int y; while ((y = z++) < H) fn(y); }); for (auto& x : t) x.join(); };
      parallel([&](int y) { for (int x = 0; x < B; x++) px[y*B+x] = strahl(s, k, U(x+0.5f), W(y+0.5f)); });
      vector<unsigned char> aus(B*H*4);
      parallel([&](int y) { for (int x = 0; x < B; x++) {
        Px p = px[y*B+x]; bool kante = false;
        for (int j = -1; j <= 1 && !kante; j++) for (int i = -1; i <= 1; i++) { int a = x+i, b = y+j; if (a < 0 || b < 0 || a >= B || b >= H) continue; const Px& q = px[b*B+a]; if (q.id != p.id || dot(q.n, p.n) < 0.86f || fabsf(q.r-p.r)+fabsf(q.g-p.g) > 0.10f) { kante = true; break; } }
        if (kante) { float r = 0, g = 0, b = 0, al = 0; const float o[8][2] = {{.06f,.44f},{.19f,.81f},{.31f,.19f},{.44f,.62f},{.56f,.06f},{.69f,.94f},{.81f,.37f},{.94f,.69f}}; for (auto& q : o) { Px z = strahl(s, k, U(x+q[0]), W(y+q[1])); r += z.r*z.a; g += z.g*z.a; b += z.b*z.a; al += z.a; } if (al > 0) { p.r = r/al; p.g = g/al; p.b = b/al; } p.a = al/8; }
        unsigned char* o = &aus[(y*B+x)*4]; o[0] = (unsigned char)(kl(p.r)*255+.5f); o[1] = (unsigned char)(kl(p.g)*255+.5f); o[2] = (unsigned char)(kl(p.b)*255+.5f); o[3] = (unsigned char)(kl(p.a)*255+.5f); } });
      fwrite(aus.data(), 1, aus.size(), stdout); fflush(stdout);
    }
  }
}
