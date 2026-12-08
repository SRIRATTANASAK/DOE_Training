"""
Reference values for the Hypothesis Testing course simulators.

Every number printed here is the target that web/src/lib/stats.ts and the
React simulators must reproduce. Data are defined inline so this file is the
single source of truth for the ht_* sample datasets (data/make_data.py must
generate CSVs that yield the same results).

Run:  python design/tools/ht_reference_values.py
Deps: numpy, scipy
"""
import numpy as np
from scipy import stats

def head(t):
    print("\n== " + t + " " + "=" * (58 - len(t)))

# ----------------------------------------------------------------- M4
A = [12.1, 12.4, 11.9, 12.3, 12.0, 12.2]            # Machine A
B = [12.6, 12.9, 12.4, 12.8, 13.0, 12.7, 12.5]      # Machine B
head("H4 two-sample t (Welch)")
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
head("H5 paired t (8 parts)")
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
head("H6 one-way ANOVA (3 x 5)")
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

# ----------------------------------------------------------------- M2
head("H2 distribution spot values")
print("binom(n=20, p=0.05) P(X>=2) = %.6f" % stats.binom.sf(1, 20, 0.05))
print("poisson(lam=3) P(X<=1)      = %.6f" % stats.poisson.cdf(1, 3))
print("normal(10, 0.2) P(X>10.35)  = %.6f" % stats.norm.sf(10.35, 10, 0.2))

# ----------------------------------------------------------------- M3
head("H3 power / sample size")
for n in (5, 10, 20, 31):
    # analytic power via noncentral t (alpha 0.05, two-sided, delta = 1 SD)
    df = 2*n - 2
    ncp = 1.0 / np.sqrt(2.0/n)
    crit = stats.t.ppf(0.975, df)
    power = stats.nct.sf(crit, df, ncp)
    print("n = %-3d per group -> power = %.3f  (alpha 0.05, delta = 1 SD)" % (n, power))
