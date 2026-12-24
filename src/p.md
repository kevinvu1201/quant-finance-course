# Primers: maths, Python, finance

Everything later rests on a small set of tools. Try each exercise before reading the lesson. If you can do it, move on.

## Calculus and Taylor series

The one calculus result that matters most in this course is the Taylor expansion. It turns a complicated function into a local polynomial:

$$f(x+h)=f(x)+hf'(x)+\tfrac12h^2f''(x)+O(h^3)$$

In two variables, which is how option values $V(S,t)$ behave:

$$dV\approx \frac{\partial V}{\partial t}dt+\frac{\partial V}{\partial S}dS+\frac12\frac{\partial^2V}{\partial S^2}dS^2+\dots$$

In ordinary calculus you drop $dS^2$ because it is tiny compared with $dS$. In Module 1 you will see that for a random $S$ you **cannot** drop it. That single change is the origin of Itô's lemma, of gamma, and of the Black-Scholes equation.

**Rules to have at your fingertips**

- Product: $(uv)'=u'v+uv'$. Chain: $\frac{d}{dx}f(g(x))=f'(g(x))g'(x)$.
- $\frac{d}{dx}e^{ax}=ae^{ax}$ and $\frac{d}{dx}\ln x=1/x$.
- By parts: $\int u\,dv=uv-\int v\,du$.
- Leibniz: $\frac{d}{dK}\int_K^\infty g(x,K)dx=-g(K,K)+\int_K^\infty\frac{\partial g}{\partial K}dx$. It is used to differentiate option prices by strike.

**Worked example.** A bond price falls as its yield $y$ rises. With $P(y)$ known, a yield move $\delta$ gives $\Delta P\approx P'\delta+\frac12P''\delta^2$. The first term is *duration*, the second *convexity*. Module 6 is largely this formula applied carefully.

**Exercise.** Expand $\ln(1+r)$ to second order and use it to compare the simple return and log return for $r=10\%$.

<details><summary>Solution</summary>

$\ln(1+r)\approx r-\frac{r^2}{2}=0.10-0.005=0.095$. The exact value is $0.0953$. Log returns are always no greater than simple returns, and the gap is about half the squared return. Remember that half: it returns as $-\frac12\sigma^2$.

</details>

## Differential equations

**First-order linear ODE.** For $\frac{dy}{dt}=a(b-y)$ the solution is

$$y(t)=b+(y_0-b)e^{-at}$$

The value decays towards $b$ at speed $a$, with half-life $\ln2/a$. Add noise and you have the Vasicek interest rate model.

**The heat equation.** The partial differential equation behind most of pricing is

$$\frac{\partial u}{\partial\tau}=\frac{\partial^2u}{\partial x^2}$$

A concentrated spike of heat spreads into a widening bell curve. Its fundamental solution is a normal density with variance $2\tau$:

$$u(x,\tau)=\frac{1}{2\sqrt{\pi\tau}}e^{-x^2/4\tau}$$

For a general starting shape $u_0$, average it against that bell curve. Black-Scholes is this equation in disguise: the payoff is the initial heat, and time to expiry is $\tau$.

**Exercise.** A rate starts at 6%, its long-run level is 4%, and $a=0.5$ per year. Where is it expected to be after two years?

<details><summary>Solution</summary>

$4\%+2\%\times e^{-1}=4\%+0.736\%=4.74\%$.

</details>

## Probability and statistics

**Expectation and variance.** $E[aX+bY]=aE[X]+bE[Y]$ always. For variance the cross term matters:

$$\text{Var}(aX+bY)=a^2\sigma_X^2+b^2\sigma_Y^2+2ab\rho\sigma_X\sigma_Y$$

This one line is the mathematics of diversification.

**Normal and lognormal.** If $X\sim N(m,s^2)$ then $E[e^X]=e^{m+s^2/2}$. Prices are modelled as lognormal because they cannot go negative and returns compound.

**Central limit theorem.** An average of $n$ independent draws has standard error $s/\sqrt n$. To halve a Monte Carlo error you need four times the paths.

**Conditional expectation.** $E[X\mid\mathcal F_t]$ is the best forecast given information at time $t$. The *tower property* $E[E[X\mid\mathcal F_t]]=E[X]$ is used in almost every martingale argument.

**Estimation.** Maximum likelihood picks the parameters that make the observed data most probable. For normal returns it gives the sample mean and variance. For GARCH in Module 2 you maximise numerically.

**A warning about means.** With annual volatility 20%, the standard error of an average return after 25 years is $20\%/\sqrt{25}=4\%$. Volatility can be estimated well from data. Expected return hardly can. This fact shapes the whole of portfolio theory.

**Exercise.** Prove $E[e^{X}]=e^{s^2/2}$ for $X\sim N(0,s^2)$.

<details><summary>Solution</summary>

$\int e^x\frac{1}{s\sqrt{2\pi}}e^{-x^2/2s^2}dx$. Complete the square: $x-\frac{x^2}{2s^2}=-\frac{(x-s^2)^2}{2s^2}+\frac{s^2}{2}$. The remaining integral is a normal density centred at $s^2$, which integrates to 1, leaving $e^{s^2/2}$.

</details>

## Linear algebra

- A portfolio with weights $w$ and covariance matrix $\Sigma$ has variance $w^\top\Sigma w$.
- $\Sigma$ is symmetric and positive semi-definite, so no portfolio has negative variance.
- **Eigenvectors** of $\Sigma$ are uncorrelated risk directions and the eigenvalues are their variances. This is principal component analysis (PCA).
- **Cholesky:** $\Sigma=LL^\top$. If $z$ holds independent standard normals, $Lz$ has covariance $\Sigma$. This is how you simulate correlated assets.
- **Least squares:** $\hat\beta=(X^\top X)^{-1}X^\top y$.

```python
import numpy as np
rng = np.random.default_rng(0)
vol = np.array([0.20, 0.30])
corr = np.array([[1, 0.6], [0.6, 1]])
cov = np.outer(vol, vol) * corr

L = np.linalg.cholesky(cov)
x = rng.standard_normal((200_000, 2)) @ L.T     # correlated draws
print("sample correlation", np.corrcoef(x.T)[0, 1].round(3))

val, vec = np.linalg.eigh(cov)
print("share of variance in main direction", (val[-1] / val.sum()).round(3))
```

**Exercise.** Two assets each have 20% volatility and correlation 0.5. What is the volatility of an equal split?

<details><summary>Solution</summary>

Variance $=2(0.25)(0.04)+2(0.25)(0.5)(0.04)=0.02+0.01=0.03$, so volatility is $17.3\%$, less than the 20% of either asset.

</details>

## Python from the beginning {8}

**The pieces you use every day**

| Piece | Example | Note |
|---|---|---|
| Variable | `rate = 0.05` | No type declaration needed |
| List | `[1, 2, 3]` | Indexing starts at 0 |
| Dictionary | `{"AAPL": 190.0}` | Look up by name |
| Loop | `for x in items:` | Indentation marks the block |
| Function | `def pv(c, r, t):` | Returns a value with `return` |

A small function shows good practice: a clear name, a docstring, a check on inputs, and a test.

```python
import math

def present_value(cashflow: float, rate: float, years: float) -> float:
    """Value today of one cash flow, with continuous compounding."""
    if years < 0:
        raise ValueError("years must be zero or more")
    return cashflow * math.exp(-rate * years)

# tests: cases where the answer is known
assert present_value(100, 0.05, 0) == 100
assert abs(present_value(100, 0.05, 1) - 95.1229) < 1e-4

bond = {1: 5, 2: 5, 3: 105}                       # year: cash flow
print("price", round(sum(present_value(c, 0.04, t) for t, c in bond.items()), 3))
try:
    present_value(100, 0.05, -1)
except ValueError as e:
    print("caught:", e)
```

**Debugging in order**

1. Read the last line of the error message first. It names the problem.
2. Reduce the input until the failure is small enough to check by hand.
3. Print shapes and types. Most NumPy bugs are shape bugs.
4. Step through with `breakpoint()`.
5. Turn the bug into a test, so it cannot return.

**Exercise.** What does `(100,)` minus `(100,1)` give in NumPy, and why is it dangerous?

<details><summary>Solution</summary>

A `(100,100)` array. Broadcasting stretches both. No error is raised, so a later `.mean()` returns a believable wrong number. Check `.shape` before subtracting predictions from targets.

</details>

## Python for quants

You need NumPy (arrays), pandas (time series), SciPy (distributions, optimisers) and scikit-learn (Modules 4 and 5). The main habit to learn is **vectorisation**: work on whole arrays instead of looping.

```python
import numpy as np, pandas as pd
rng = np.random.default_rng(1)
dates = pd.bdate_range("2024-01-01", periods=750)
r = rng.normal(0.0004, 0.012, len(dates))
px = pd.Series(100 * np.exp(np.cumsum(r)), index=dates)

ret = np.log(px).diff().dropna()
print("annualised vol", round(ret.std() * np.sqrt(252), 4))
drawdown = px / px.cummax() - 1
print("worst drawdown", round(drawdown.min(), 4))
print("last 21-day vol", round(ret.rolling(21).std().iloc[-1] * np.sqrt(252), 4))
```

**Working habits that prevent most quant bugs**

1. Seed your random numbers so results can be repeated.
2. Test every pricer against a case with a known answer.
3. Write units in names: `vol_annual`, `rate_cc`, `t_years`.
4. Never use tomorrow's data in today's signal. Lag signals with `.shift(1)`.

**Exercise.** Why annualise daily volatility with $\sqrt{252}$ and not 252?

<details><summary>Solution</summary>

Variances of independent returns add, so annual variance is 252 times daily variance. Volatility is the square root of variance.

</details>

## Finance basics

**Time value of money.** One unit paid at $T$ is worth $e^{-rT}$ today under continuous compounding, or $(1+r)^{-T}$ with annual compounding.

**Instruments**

| Instrument | What it is |
|---|---|
| Forward | Obligation to trade at $K$ on date $T$ |
| Future | Exchange-traded forward with daily margin |
| Call | Right to buy at $K$: payoff $\max(S-K,0)$ |
| Put | Right to sell at $K$: payoff $\max(K-S,0)$ |
| Swap | Exchange of cash flows, such as fixed for floating |
| Bond | Loan paying coupons and principal |

**No arbitrage.** Two portfolios with identical future cash flows must cost the same today. This gives the forward price without any forecast: buy the asset with borrowed money, deliver it at $T$, so

$$F=S_0e^{(r-q)T}$$

where $q$ is the dividend yield.

**Put-call parity.** A call minus a put with the same strike always pays $S_T-K$, therefore

$$C-P=S_0-Ke^{-rT}$$

It holds in every model. If a pricer breaks it, the pricer is wrong.

**Exercise.** $S_0=100$, $K=100$, $T=1$, $r=5\%$. The call costs 10.45 and the put 6.00. Find the arbitrage.

<details><summary>Solution</summary>

Parity says $P=C-S_0+Ke^{-rT}=10.45-100+95.12=5.57$. The put is 0.43 too expensive. Sell the put, buy the call, short the share and invest 95.12. You keep 0.43 today and owe nothing at expiry whatever happens.

</details>

## The economy, money markets and capital markets {9}

**How the economy reaches asset prices**

- **Growth** raises company profits, and often interest rates.
- **Inflation** erodes fixed payments, so bond yields rise with expected inflation. The *Fisher relation*: nominal rate ≈ real rate + expected inflation.
- **Central banks** set the short rate to steer inflation. The Taylor rule describes this: $i=r^*+\pi+\frac12(\pi-\pi^*)+\frac12y$, with $\pi$ inflation, $\pi^*$ the target and $y$ the output gap.
- **The yield curve** reflects expected future short rates plus a *term premium*. An inverted curve suggests that markets expect cuts.

**Money markets** lend for up to about one year.

| Instrument | Secured? | Issuer |
|---|---|---|
| Treasury bill | Government credit | Governments |
| Repo | Yes, by bonds | Dealers, funds |
| Commercial paper | No | Companies |
| Certificate of deposit | No | Banks |

A **repo** is a sale of a bond with an agreement to buy it back. In effect it is a loan secured on the bond. The *haircut* is the gap between the bond's value and the loan.

**Capital markets** raise long-term money. The *primary* market issues new shares and bonds. The *secondary* market trades them, on exchanges or over the counter. *Clearing houses* stand between the two sides of a trade and collect margin.

**Quoting a T-bill.** US bills use a discount rate on a 360-day year: $P=100\left(1-d\cdot\frac{n}{360}\right)$.

**Exercise.** A 90-day bill is quoted at a 5% discount. Find its price and its true simple yield over 365 days.

<details><summary>Solution</summary>

$P=100(1-0.05\times0.25)=98.75$. The yield is $\frac{1.25}{98.75}\times\frac{365}{90}=5.13\%$. It is higher than 5% because you earn 1.25 on 98.75, not on 100, and over a longer year.

</details>

## Resources for the primers

- **Watch:** [3Blue1Brown](https://www.3blue1brown.com/), *Essence of Linear Algebra* and *Essence of Calculus*. The best route to intuition. Free.
- **Practise:** [MIT 18.06 Linear Algebra](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/). Lectures, problem sets and exams with solutions. Free.
- **Read:** Yves Hilpisch, *Python for Finance*. Covers the exact Python stack used here.
- **Read:** John Hull, *Options, Futures, and Other Derivatives*, opening chapters. The standard reference for instruments and conventions.
- **Read:** Joseph Blitzstein and Jessica Hwang, *Introduction to Probability*, if your probability is rusty.
