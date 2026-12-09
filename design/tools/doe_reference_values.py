"""
Reference values for the DOE course simulators.

Every number printed here is the target that web/src/lib/stats.ts and the
React simulators must reproduce. Data are defined inline so this file is the
single source of truth for the doe_* sample datasets (data/make_data.py must
generate CSVs that yield the same results).

Run:  python design/tools/doe_reference_values.py
Deps: numpy, scipy
"""
import numpy as np
from scipy import stats

def head(t):
    print("\n== " + t + " " + "=" * max(1, 58 - len(t)))

# ------------------------------------------------------------- S05 (D3.2)
runs = [(-1, -1, -1), (-1, -1, 1), (-1, 1, -1), (-1, 1, 1),
        (1, -1, -1), (1, -1, 1), (1, 1, -1), (1, 1, 1)]
y = [42.1, 41.5, 45.2, 44.9, 50.3, 49.6, 58.4, 57.9]   # pull strength
head("S05 2^3 full factorial effects (doe_pull_strength.csv)")
X = np.array([[1, a, b, c, a*b, a*c, b*c, a*b*c] for a, b, c in runs], float)
coef, *_ = np.linalg.lstsq(X, np.array(y), rcond=None)
names = ["Mean", "A", "B", "C", "AB", "AC", "BC", "ABC"]
for n, cf in zip(names, coef):
    print("%-10s = %+.3f" % (n if n == "Mean" else "effect " + n,
                             cf if n == "Mean" else 2*cf))

# ------------------------------------------------------------- S07 (D4.1)
head("S07 minimal standard designs")
print("k  full 2^k | screening res III | res IV | res V")
for k in range(5, 11):
    print("%-2d %-9d | %-17d | %-6d | %d"
          % (k, 2**k, 8 if k <= 7 else 16, 16 if k <= 8 else 32,
             16 if k <= 5 else 32))
print("k=7 res IV fractional: 2^(7-3) = 16 runs vs full 128 runs (8x saving)")

# ------------------------------------------------------------- S11 (D5.2)
head("S11 quadratic RSM (coded x1,x2 in [-1,1])")
b0, b1, b2, b12, b11, b22 = 12.40, -1.35, -0.85, 0.62, 0.95, 0.55
g = np.linspace(-1, 1, 41)
best = None
for x1 in g:
    for x2 in g:
        yy = b0 + b1*x1 + b2*x2 + b12*x1*x2 + b11*x1**2 + b22*x2**2
        if best is None or yy < best[0]:
            best = (yy, x1, x2)
print("model: y = %.2f %+.2f*x1 %+.2f*x2 %+.2f*x1x2 %+.2f*x1^2 %+.2f*x2^2"
      % (b0, b1, b2, b12, b11, b22))
print("min on 41x41 grid: y = %.4f  at x1 = %.3f  x2 = %.3f" % best)

# ------------------------------------------------------------- S13 (D6)
head("S13 capstone Ppk (gap dimension, target 10.00 +/- 0.20)")
before_dim = [10.030, 10.050, 10.066, 10.078, 10.089, 10.099, 10.109, 10.117,
              10.127, 10.138, 10.146, 10.155, 10.042, 10.104, 10.059, 10.122,
              10.165, 10.072, 10.096, 10.136]
after_dim = [9.928, 9.949, 9.965, 9.978, 9.989, 9.999, 10.009, 10.017,
             10.028, 10.039, 10.047, 10.057, 9.940, 10.004, 9.958, 10.022,
             10.067, 9.971, 9.996, 10.037]
LSL, USL = 9.80, 10.20
def ppk(v):
    v = np.array(v, float)
    return min(USL - v.mean(), v.mean() - LSL) / (3 * v.std(ddof=1))
for name, v in (("before", before_dim), ("after", after_dim)):
    v = np.array(v)
    print("%-6s mean = %.4f  sd = %.4f  Ppk = %.3f  out-of-spec = %.1f%%"
          % (name, v.mean(), v.std(ddof=1), ppk(v),
             100*np.mean((v < LSL) | (v > USL))))

# ------------------------------------------------------------- S03 (D2.1)
head("S03 run counts (levels^factors * replicates + center points)")
for levels, k, rep, cp in ((2, 3, 1, 3), (2, 4, 2, 4), (2, 7, 1, 0)):
    print("levels=%d k=%d replicates=%d cp=%d -> full runs = %d"
          % (levels, k, rep, cp, levels**k * rep + cp))
print("2^(7-3) fraction (res IV) -> 16 runs")

# ------------------------------------------------------------- S01 (D1.1)
head("S01 OFAT vs DOE (3 factors)")
print("OFAT, 3 levels each, 1 baseline + 2 steps per factor = %d runs, sees NO interaction"
      % (1 + 3*(3-1)))
print("2^3 full factorial, 1 replicate                      = %d runs, sees ALL interactions" % 8)
print("3^3 full factorial (curvature), 1 replicate          = %d runs" % 27)
print("4+ factors: 2^7 full = %d runs vs 2^(7-3) res IV = %d runs (8x fewer)"
      % (2**7, 2**4))

# ------------------------------------------------------------- S02 (D1.2)
# อ่านจาก data/doe_ofat.csv เพื่อเป็น "เส้นทางตรวจที่สอง" ไม่ใช่คำนวณซ้ำจากโมเดล
head("S02 OFAT trap (data/doe_ofat.csv)")
import csv
from pathlib import Path
csv_path = Path(__file__).resolve().parents[2] / "data" / "doe_ofat.csv"
rows = list(csv.DictReader(csv_path.open(encoding="utf-8")))
ofat = [r for r in rows if r["design"] == "ofat"]
fac = [r for r in rows if r["design"] == "factorial"]
val = lambda row: float(row["hardness_HV"])
pick = lambda label: next(val(r) for r in ofat if r["label"] == label)
base, a_hi, a_lo, b_hi, b_lo = (pick("baseline"), pick("A high"), pick("A low"),
                                pick("B high"), pick("B low"))
at = lambda a, b: next(val(r) for r in fac
                       if int(r["A_coded"]) == a and int(r["B_coded"]) == b)
print("OFAT  base=%.1f  A low=%.1f  A high=%.1f  B low=%.1f  B high=%.1f"
      % (base, a_lo, a_hi, b_lo, b_hi))
print("OFAT  effect A=%+.1f  effect B=%+.1f  predicted(Ahigh,Bhigh)=%.1f"
      % (a_hi - base, b_hi - base, a_hi + (b_hi - base)))
print("2^2   corners: (--)=%.1f (+-)=%.1f (-+)=%.1f (++)=%.1f"
      % (at(-1, -1), at(1, -1), at(-1, 1), at(1, 1)))
eff_a = (at(1, -1) + at(1, 1)) / 2 - (at(-1, -1) + at(-1, 1)) / 2
eff_b = (at(-1, 1) + at(1, 1)) / 2 - (at(-1, -1) + at(1, -1)) / 2
eff_ab = (at(-1, -1) + at(1, 1)) / 2 - (at(-1, 1) + at(1, -1)) / 2
print("2^2   effect A=%+.2f  B=%+.2f  AB=%+.2f" % (eff_a, eff_b, eff_ab))
print("best corner = %.1f HV" % max(at(-1, -1), at(1, -1), at(-1, 1), at(1, 1)))

# ------------------------------------------------------------- S04 (D3.1)
head("S04 center points and curvature (data/doe_pull_center.csv)")
center_path = Path(__file__).resolve().parents[2] / "data" / "doe_pull_center.csv"
center_rows = list(csv.DictReader(center_path.open(encoding="utf-8")))
pull_path = Path(__file__).resolve().parents[2] / "data" / "doe_pull_strength.csv"
pull_rows = list(csv.DictReader(pull_path.open(encoding="utf-8")))
corner_y = [float(r["pull_strength_N"]) for r in pull_rows]
center_y = [float(r["pull_strength_N"]) for r in center_rows]
print("center runs = %s  mean = %.3f" % (" / ".join("%.2f" % v for v in center_y), float(np.mean(center_y))))
print("corner mean = %.3f  curvature = %+.3f N" % (float(np.mean(corner_y)),
                                                   float(np.mean(center_y) - np.mean(corner_y))))

# ------------------------------------------------------------- S06 (D3.3)
head("S06 two-way cell means (data/doe_pull_strength.csv)")
def cells(i_key, j_key):
    out = {}
    for r in pull_rows:
        key = (int(r[i_key]), int(r[j_key]))
        out.setdefault(key, []).append(float(r["pull_strength_N"]))
    return {k: float(np.mean(v)) for k, v in sorted(out.items())}

for name, (i_key, j_key) in {"A x B": ("A_coded", "B_coded"),
                             "A x C": ("A_coded", "C_coded"),
                             "B x C": ("B_coded", "C_coded")}.items():
    c = cells(i_key, j_key)
    inter = (c[(1, 1)] + c[(-1, -1)]) / 2 - (c[(1, -1)] + c[(-1, 1)]) / 2
    print("%s cells: (--)=%.2f (-+)=%.2f (+-)=%.2f (++)=%.2f  interaction=%+.3f"
          % (name, c[(-1, -1)], c[(-1, 1)], c[(1, -1)], c[(1, 1)], inter))

# ------------------------------------------------------------- S08 (D4.2)
head("S08 defining relation / resolution (independent check)")
def mul(a, b):
    s = set(a)
    for f in b:
        s.symmetric_difference_update({f})
    return tuple(sorted(s))

def relation_of(generators):
    words = {()}
    for g in generators:
        w = mul(tuple(g.split("=")[0]), tuple(g.split("=")[1]))
        words |= {mul(w, x) for x in list(words)}
    return sorted(words, key=len)

for gens in (["D=ABC"], ["E=ABCD"], ["D=AB", "E=AC"], ["E=ABC", "F=BCD", "G=ACD"]):
    rel = relation_of(gens)
    shortest = min(len(w) for w in rel if w)
    print("%-32s resolution %d   words: %s" % (" ".join(gens), shortest,
          " ".join("".join(w) or "I" for w in rel[:6])))

# ------------------------------------------------------------- S09 (D4.3)
head("S09 screening 2^(10-6) res III (data/doe_screening.csv)")
screen_path = Path(__file__).resolve().parents[2] / "data" / "doe_screening.csv"
screen_rows = list(csv.DictReader(screen_path.open(encoding="utf-8")))
ra = {f: [] for f in "ABCDEFGHIJ"}
for f in ra:
    hi = [float(r["Ra_um"]) for r in screen_rows if int(r[f + "_coded"]) == 1]
    lo = [float(r["Ra_um"]) for r in screen_rows if int(r[f + "_coded"]) == -1]
    ra[f] = float(np.mean(hi) - np.mean(lo))
for f, v in ra.items():
    print("effect %s = %+.3f" % (f, v))
print("largest three: %s" % ", ".join(sorted(ra, key=lambda f: -abs(ra[f]))[:3]))
print("J is aliased with CE (J column = AB, and C*E exists) -> trap")

# ------------------------------------------------------------- S11 (D5)
head("S11 quadratic surface and grid search (model from design/03)")
def rsm(x1, x2):
    return 12.40 - 1.35 * x1 - 0.85 * x2 + 0.62 * x1 * x2 + 0.95 * x1**2 + 0.55 * x2**2

grid41 = [(i / 40 * 2 - 1, j / 40 * 2 - 1) for i in range(41) for j in range(41)]
best = min(grid41, key=lambda p: rsm(*p))
print("grid 41x41 min = %.4f at x1=%.3f x2=%.3f" % (rsm(*best), best[0], best[1]))
print("value at center (0,0) = %.3f" % rsm(0, 0))
print("worst corner (-1,-1)  = %.3f" % rsm(-1, -1))
rsm_path = Path(__file__).resolve().parents[2] / "data" / "doe_rsm.csv"
rsm_rows = list(csv.DictReader(rsm_path.open(encoding="utf-8")))
print("doe_rsm.csv rows = %d (factorial %d / axial %d / center %d)" % (
    len(rsm_rows),
    sum(1 for r in rsm_rows if r["run_type"] == "factorial"),
    sum(1 for r in rsm_rows if r["run_type"] == "axial"),
    sum(1 for r in rsm_rows if r["run_type"] == "center"),
))
resid = [abs(float(r["warpage_mm"]) - rsm(float(r["x1_coded"]), float(r["x2_coded"]))) for r in rsm_rows]
print("max |measured - model| = %.3f mm" % max(resid))

# ------------------------------------------------------------- S12 (D5)
head("S12 desirability trade-off (warpage vs cycle time)")
def cycle(x1, x2):
    return 30 + 3 * x1 + 2 * x2

def desirability(x1, x2, w):
    yv, cv = rsm(x1, x2), cycle(x1, x2)
    ws = max(0.0, min(1.0, (16.65 - yv) / (16.65 - 11.827)))
    cs = max(0.0, min(1.0, (35 - cv) / (35 - 25)))
    return w * ws + (1 - w) * cs, yv, cv

for w in (0.9, 0.7, 0.5):
    best = None
    for i in range(81):
        for j in range(81):
            x1, x2 = -1 + 2 * i / 80, -1 + 2 * j / 80
            d, yv, cv = desirability(x1, x2, w)
            if yv > 12.0 or cv > 33:
                continue
            if best is None or d > best[0]:
                best = (d, x1, x2, yv, cv)
    print("w=%.1f  best x1=%.2f x2=%.2f  warpage=%.3f mm  cycle=%.2f s  score=%.3f" % (w, best[1], best[2], best[3], best[4], best[0]))

# ------------------------------------------------------------- S13 (D6)
head("S13 gap dimension Ppk (data/doe_gap_dimension.csv + doe_confirm.csv)")
from math import erf, sqrt
def normal_cdf(z):
    return 0.5 * (1 + erf(z / sqrt(2)))

for label, fname in (("baseline", "doe_gap_dimension.csv"), ("after", "doe_confirm.csv")):
    path = Path(__file__).resolve().parents[2] / "data" / fname
    vals = np.array([float(r["gap_mm"]) for r in csv.DictReader(path.open(encoding="utf-8"))])
    m, sd = float(vals.mean()), float(vals.std(ddof=1))
    pk = min(10.2 - m, m - 9.8) / (3 * sd)
    oos = normal_cdf((9.8 - m) / sd) + (1 - normal_cdf((10.2 - m) / sd))
    print("%-9s n=%d mean=%.4f sd=%.5f Ppk=%.4f out-of-spec=%.4f%%" % (label, len(vals), m, sd, pk, oos * 100))
