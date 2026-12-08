"""
Reference values for DOE_Training interactive simulators.

Every number printed here is the target that web/src/lib/stats.ts and the
React simulators must reproduce. Data are defined inline so this file is the
single source of truth for the sample datasets (data/make_data.py must
generate CSVs that yield the same results).

Run:  python design/tools/reference_values.py
Deps: numpy, scipy
"""
import numpy as np
from scipy import stats

def head(t):
    print("\n== " + t + " " + "=" * (58 - len(t)))

# ----------------------------------------------------------------- M4
A = [12.1, 12.4, 11.9, 12.3, 12.0, 12.2]            # Machine A
B = [12.6, 12.9, 12.4, 12.8, 13.0, 12.7, 12.5]      # Machine B
head("M4 two-sample t (Welch)")
welch = stats.ttest_ind(A, B, equal_var=False)
print("t = %.4f   df = %.4f   p = %.6f" % (welch.statistic, welch.df, welch.pvalue))
pooled = stats.ttest_ind(A, B, equal_var=True)
print("pooled: t = %.4f  df = %d  p = %.6f" % (pooled.statistic, len(A)+len(B)-2, pooled.pvalue))
da, db = np.array(A), np.array(B)
diff = da.mean() - db.mean()
se = np.sqrt(da.var(ddof=1)/len(A) + db.var(ddof=1)/len(B))
df = (da.var(ddof=1)/len(A) + db.var(ddof=1)/len(B))**2 / (
    (da.var(ddof=1)/len(A))**2/(len(A)-1) + (db.var(ddof=1)/len(B))**2/(len(B)-1))
tc = stats.t.ppf(0.975, df)
print("diff = %.4f   95%% CI = [%.4f, %.4f]" % (diff, diff-tc*se, diff+tc*se))
print("mean A = %.4f  sd A = %.4f | mean B = %.4f  sd B = %.4f" %
      (da.mean(), da.std(ddof=1), db.mean(), db.std(ddof=1)))

# ----------------------------------------------------------------- M5
before = [45.2, 44.8, 45.5, 45.0, 44.9, 45.3, 45.1, 44.7]
after  = [44.1, 43.9, 44.4, 43.8, 44.0, 44.2, 44.3, 43.7]
head("M5 paired t (8 parts)")
p = stats.ttest_rel(before, after)
d = np.array(before) - np.array(after)
print("t = %.4f  df = %d  p = %.3e" % (p.statistic, len(d)-1, p.pvalue))
print("mean diff = %.4f  sd diff = %.4f" % (d.mean(), d.std(ddof=1)))
ip = stats.ttest_ind(before, after, equal_var=False)
print("if pairing ignored (Welch): t = %.4f  p = %.6f" % (ip.statistic, ip.pvalue))

# ----------------------------------------------------------------- M6
m1 = [10.2, 10.5, 10.1, 10.4, 10.3]
m2 = [10.6, 10.8, 10.5, 10.7, 10.9]
m3 = [10.1, 10.3, 10.0, 10.2, 10.1]
head("M6 one-way ANOVA (3 x 5)")
f = stats.f_oneway(m1, m2, m3)
groups = [np.array(m1), np.array(m2), np.array(m3)]
gm = np.concatenate(groups).mean()
SSB = sum(len(g)*(g.mean()-gm)**2 for g in groups)
SSW = sum(((g-g.mean())**2).sum() for g in groups)
SST = SSB + SSW
print("F = %.4f  p = %.6f" % (f.statistic, f.pvalue))
print("SSB = %.4f  SSW = %.4f  SST = %.4f  dfB = 2  dfW = 12" % (SSB, SSW, SST))
print("MSB = %.4f  MSW = %.4f" % (SSB/2, SSW/12))
print("group means: %.4f  %.4f  %.4f" % (groups[0].mean(), groups[1].mean(), groups[2].mean()))

# ----------------------------------------------------------------- M9
runs = [(-1,-1,-1), (-1,-1,1), (-1,1,-1), (-1,1,1),
        (1,-1,-1), (1,-1,1), (1,1,-1), (1,1,1)]
y = [42.1, 41.5, 45.2, 44.9, 50.3, 49.6, 58.4, 57.9]   # pull strength
head("M9 2^3 full factorial effects")
X = np.array([[1, a, b, c, a*b, a*c, b*c, a*b*c] for a, b, c in runs], float)
coef, *_ = np.linalg.lstsq(X, np.array(y), rcond=None)
names = ["Mean", "A", "B", "C", "AB", "AC", "BC", "ABC"]
for n, cf in zip(names, coef):
    print("%-4s = %+.3f" % (n if n == "Mean" else "effect " + n, cf if n == "Mean" else 2*cf))

# ----------------------------------------------------------------- M10
head("M10 run counts (minimal standard designs)")
print("k  full 2^k | screening res III | res IV | res V")
for k in range(5, 11):   # k<5: use full factorial
    full = 2 ** k
    iii = 8 if k <= 7 else 16
    iv = 16 if k <= 8 else 32
    v = 16 if k <= 5 else 32
    print("%-2d %-7d | %-17d | %-6d | %d" % (k, full, iii, iv, v))
print("k=7 fractional res IV: 2^(7-3) = 16 runs vs full 128 runs (8x saving)")

# ----------------------------------------------------------------- M11
head("M11 quadratic RSM (coded x1,x2 in [-1,1])")
b0, b1, b2, b12, b11, b22 = 12.40, -1.35, -0.85, 0.62, 0.95, 0.55
g = np.linspace(-1, 1, 41)
best = None
for x1 in g:
    for x2 in g:
        yy = b0 + b1*x1 + b2*x2 + b12*x1*x2 + b11*x1**2 + b22*x2**2
        if best is None or yy < best[0]:
            best = (yy, x1, x2)
print("coefs: b0=%.2f b1=%.2f b2=%.2f b12=%.2f b11=%.2f b22=%.2f" % (b0, b1, b2, b12, b11, b22))
print("min on 41x41 grid: y = %.4f  at x1 = %.3f  x2 = %.3f" % best)

# ----------------------------------------------------------------- M12
head("M12 Ppk before / after (gap dimension, target 10.00 +/- 0.20)")
before_dim = [10.030, 10.050, 10.066, 10.078, 10.089, 10.099, 10.109, 10.117,
              10.127, 10.138, 10.146, 10.155, 10.042, 10.104, 10.059, 10.122,
              10.165, 10.072, 10.096, 10.136]
after_dim  = [9.928, 9.949, 9.965, 9.978, 9.989, 9.999, 10.009, 10.017,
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

# ----------------------------------------------------------------- M2
head("M2 distribution spot values")
print("binom(n=20, p=0.05) P(X>=2) = %.6f" % stats.binom.sf(1, 20, 0.05))
print("poisson(lam=3) P(X<=1)      = %.6f" % stats.poisson.cdf(1, 3))
print("normal(10, 0.2) P(X>10.35)  = %.6f" % stats.norm.sf(10.35, 10, 0.2))

# ----------------------------------------------------------------- M3
head("M3 power / sample size")
for n in (5, 10, 20, 31):
    # analytic power via noncentral t (alpha 0.05, two-sided, delta = 1 SD)
    df = 2*n - 2
    ncp = 1.0 / np.sqrt(2.0/n)
    crit = stats.t.ppf(0.975, df)
    power = stats.nct.sf(crit, df, ncp)
    print("n = %-3d per group -> power = %.3f  (alpha 0.05, delta = 1 SD)" % (n, power))
