# Electives and final project

CQF students choose two electives. Pick yours for the job you want, and let them support your final project.

## Choosing two electives

| If you want to work in | Study | Then |
|---|---|---|
| Trading and systematic funds | Algorithmic trading | Advanced machine learning |
| Derivatives | Advanced volatility | Numerical methods or C++ |
| Risk | Advanced risk management | Counterparty credit risk |
| Asset management | Advanced portfolio management | Risk budgeting |
| Technology or research | Generative AI | Advanced machine learning |
| Commodities or FX | Energy trading | FX trading and hedging |

CQF's 2026 brochure lists 21: Advanced Ensemble Modeling, Advanced Machine Learning I and II, Advanced Portfolio Management, Advanced Risk Management, Advanced Volatility Modeling, Algorithmic Trading I and II, Behavioral Finance for Quants, Counterparty Credit Risk Modeling, Decentralized Finance Technologies, Energy Trading, FX Trading and Hedging, Generative AI Agents in Finance & Beyond, Generative AI and Large Language Models, Modeling with C++, Numerical Methods, Quantum Computing in Finance, R for Data Science and Machine Learning, Risk Budgeting, and Statistics Motivated by Finance. For changes, check the [official page](https://www.cqf.com/about-cqf/program-structure/cqf-qualification/advanced-electives).

The lessons below introduce the ones with the widest use.

## Algorithmic trading

**From idea to strategy:** hypothesis, data, signal, position sizing, costs, backtest, paper trading, live with small size.

**Pairs trading.** Two prices are *cointegrated* if some combination $y-\beta x$ is stationary, even though each wanders.

1. Regress $y$ on $x$ to get $\beta$ (Engle-Granger step one).
2. Test the residual for a unit root (step two). The critical values are stricter than for the ordinary Dickey-Fuller test.
3. Fit an OU process for the half-life.
4. Enter at about two standard deviations, exit near the mean.

```python
import numpy as np
rng = np.random.default_rng(21); n = 2000
x = 50 + np.cumsum(rng.normal(0,.5,n)); s = np.zeros(n)
for t in range(1,n): s[t] = .95*s[t-1] + rng.normal(0,.4)
y = 5 + 1.2*x + s; h = n//2
b, a = np.polyfit(x[:h], y[:h], 1); e = y - a - b*x        # fit on first half only
ph = np.polyfit(e[:h-1], e[1:h], 1)[0]
print(f"beta {b:.3f}, half-life {np.log(.5)/np.log(ph):.1f} days")
z = (e-e[:h].mean())/e[:h].std(); pos = np.zeros(n)
for t in range(h, n):
    p = pos[t-1]; pos[t] = -1 if z[t]>2 else 1 if z[t]<-2 else (0 if p*z[t]>=0 else p)
pnl = pos[h:-1]*np.diff(e[h:]); trades = np.abs(np.diff(pos[h-1:-1]))
for c in (0,.05,.20):
    q = pnl - c*trades; print(f"cost {c:.2f}/trade: out-of-sample Sharpe {q.mean()/q.std()*252**.5:.2f}")
```

The data was built to mean-revert, so this shows the method and not what to expect from markets. Real pairs often stop being cointegrated just after you find them.

**Execution.** Market impact grows roughly with the square root of order size. Almgren-Chriss balances impact (trade slowly) against price risk (trade fast).

**Backtest sins:** look-ahead, survivorship bias, ignored costs, and too many trials.

**Read:** Ernest Chan, *Algorithmic Trading*. Cartea, Jaimungal and Penalva, *Algorithmic and High-Frequency Trading*.

**Exercise.** Your backtest trades at the same close used to compute the signal. What is wrong?

<details><summary>Solution</summary>

It is look-ahead. You cannot know the close and trade at it. Use the next open or next close, or a price before the close for the signal.

</details>

## Advanced volatility

**Variance swap.** Pays realised variance minus a fixed strike. Itô on $\ln S$ shows it can be replicated by out-of-the-money options weighted by $1/K^2$. With forward $F$:

$$K_{var}=\frac{2e^{rT}}{T}\left[\int_0^F\frac{P(K)}{K^2}dK+\int_F^\infty\frac{C(K)}{K^2}dK\right]$$

The VIX is built from this formula.

**Dupire's local volatility** (no dividends):

$$\sigma_{loc}^2(K,T)=\frac{C_T+rKC_K}{\frac12K^2C_{KK}}$$

**Calibrating Heston.** The characteristic function is known, so prices come from a Fourier integral. Minimise vega-weighted price errors. $\kappa$ and $\xi$ are hard to separate, so fix one or add a penalty.

**Rough volatility.** Log-volatility behaves like fractional Brownian motion with Hurst exponent near 0.1, which explains the steep short-dated skew.

**Read:** Gatheral, *The Volatility Surface*. Lorenzo Bergomi, *Stochastic Volatility Modeling*.

**Exercise.** Implied variance is on average higher than realised. Who earns the difference, and why does it persist?

<details><summary>Solution</summary>

Sellers of variance. They earn a premium for insurance: they lose heavily in crashes, exactly when losses hurt most.

</details>

## Risk budgeting {6}

Choose how much *risk* each asset may contribute, not how much money it gets. Volatility splits exactly:

$$\sigma_p=\sum_iRC_i,\qquad RC_i=w_i\frac{(\Sigma w)_i}{\sigma_p}$$

This is Euler's theorem, and it works because volatility doubles when all positions double. VaR and Expected Shortfall split the same way.

**Solve for budgets** $b_i$ summing to one, long-only, by the convex problem

$$\min_{y>0}\ \tfrac12y^\top\Sigma y-\sum_ib_i\ln y_i,\qquad w=\frac{y}{\sum y}$$

Its first-order condition is $y_i(\Sigma y)_i=b_i$, which is the budget. Equal $b_i$ gives **risk parity**.

```python
import numpy as np
from scipy.optimize import minimize
names = ["equities", "bonds", "commodities"]
vol = np.array([.16, .05, .18]); C = np.array([[1,-.1,.3],[-.1,1,0],[.3,0,1]]); S = np.outer(vol,vol)*C
def contrib(w): return w*(S@w)/(w@S@w)
def budget(b):
    x = minimize(lambda z: 1e3*(.5*np.exp(z)@S@np.exp(z) - b@z), np.zeros(3), method="BFGS").x
    return np.exp(x)/np.exp(x).sum()
for label, w in (("60/40", np.array([.6,.4,0])), ("risk parity", budget(np.ones(3)/3)), ("50/30/20 risk", budget(np.array([.5,.3,.2])))):
    print(f"{label:14s} weights {w.round(2)}  risk shares {contrib(w).round(2)}  vol {np.sqrt(w@S@w):.1%}")
```

A 60/40 fund holds almost all its risk in equities. Risk parity holds mostly bonds, so it usually needs borrowing to reach a target return, and it suffers when bonds and equities fall together, as in 2022.

**Read:** Thierry Roncalli, *Introduction to Risk Parity and Budgeting*.

**Exercise.** For two assets, show that risk parity weights are proportional to $1/\sigma_i$ whatever the correlation.

<details><summary>Solution</summary>

Set $w_1^2\sigma_1^2+w_1w_2\rho\sigma_1\sigma_2=w_2^2\sigma_2^2+w_1w_2\rho\sigma_1\sigma_2$. The cross terms cancel, so $w_1\sigma_1=w_2\sigma_2$.

</details>

## Generative AI for quant finance

**Useful patterns**

- **Retrieval-augmented generation:** find relevant passages by embedding similarity, then have the model answer from them with citations.
- **Extraction to a schema:** turn filings into tables, then check totals in code.
- **Code assistance:** ask for a pricer and test it against known values, as you did in Module 3.
- **Agents:** a model that calls tools such as a database or pricer in a loop, with limits and logs.

**Controls.** Never let a model do arithmetic you could do in code. Keep a labelled test set. Measure errors. Keep confidential data out of services that are not approved for it.

**Exercise.** Design a test of an LLM that extracts revenue from annual reports.

<details><summary>Solution</summary>

Label at least 100 reports by hand across sectors and layouts. Score exact matches after normalising units and currency. Record wrong answers separately from "not found", since wrong ones cost more. Rerun whenever the model or prompt changes.

</details>

## Final project

CQF describes a practical project based on a real industry scenario. CQF sets the actual topics. There is also an optional final exam for a Distinction. These four briefs are mine, for practice.

**A. Pairs trading system.** Test cointegration for real pairs, fit OU, optimise entry levels, backtest out of sample with costs. *Uses Modules 1, 2 and electives.*

**B. Basket credit derivatives.** Bootstrap five CDS curves, estimate rank correlation, price k-th to default under normal and t copulas, study sensitivities. *Uses Module 6.*

**C. Portfolio with views.** Compare Black-Litterman, risk parity and equal weight over ten years, with costs and bootstrapped error bars. *Uses Module 2.*

**D. Deep hedging.** Train a network to hedge an option with transaction costs. Compare with Black-Scholes delta. *Uses Modules 3 and 5.*

**How to do it well**

1. Write one page first: question, data, method, how you will know it worked.
2. Get the simplest version working end to end.
3. Validate every numerical part against a known answer.
4. Change one thing at a time, and record results that failed.
5. Report uncertainty, not just best numbers.

**Suggested report:** summary, mathematical background, data, implementation, validation, results, limits, references. Include code that runs from a clean start.

**Mark yourself:** correct mathematics, tests you can point to, honest out-of-sample results, clear limits, and a reader who could repeat it.
