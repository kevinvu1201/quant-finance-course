# Case studies: how the ideas connect

Real events, told through the concepts in this course. In each chain, read downwards: every step causes the next. Tap a concept to open its lesson. Tap a dotted word for its meaning.

**How far the sources were checked.** I opened and read the cited pages for Silicon Valley Bank (Federal Reserve), oil (CFTC), LTCM, the 2018 volatility spike and the Swiss franc (BIS copy). The other links and figures come from search summaries of the original documents, which I did not open. Exercises use made-up round numbers unless they say otherwise.

## Silicon Valley Bank, 2023 {1}

**In one line:** safe bonds, the wrong maturity and nervous depositors.

**What happened.** The bank tripled in size, [from \$71 billion to over \$211 billion of assets](https://www.federalreserve.gov/publications/2023-April-SVB-Key-Takeaways.htm) between 2019 and 2021. It put much of the money into long-dated bonds. Rates then rose. It had [removed its interest rate hedges in 2022](https://oig.federalreserve.gov/reports/board-material-loss-review-silicon-valley-bank-sep2023.pdf), expecting rates to fall. On 8 March 2023 it announced a [\$1.8 billion loss on a bond sale](https://www.federalreserve.gov/newsevents/testimony/barr20230328a.htm). The next day depositors withdrew about \$42 billion.

| Key number | Value |
|---|---|
| Unrealised loss on held-to-maturity bonds, end 2022 | about \$15.2 billion |
| The same as a share of core capital (CET1) | [89%](https://www.gao.gov/assets/gao-23-106736.pdf) |
| Deposits above the insurance limit | about 94% |

```chain
m6-1|Rates rise, so long bonds lose value (duration)
m2-10|Assets fall more than liabilities: the duration gap eats equity
m6-10|Accounting hides it: held-to-maturity bonds are not marked to market
m2-10|Uninsured depositors run: funding liquidity disappears
m2-9|Supervision and capital rules had not forced a fix in time
```

**Exercise.** A bank holds \$90 billion of bonds with modified duration 5.5. Rates rise by 3 percentage points. Estimate the loss, and say why the true loss is a little smaller.

<details><summary>Solution</summary>

$90\times5.5\times0.03\approx\$14.9$ billion. Convexity makes the true loss smaller for a big rise in rates. These are illustrative numbers, not the bank's actual portfolio.

</details>

**The lesson:** no borrower had to default. Interest rate risk and liquidity risk multiplied each other.

## Negative oil prices, 2020 {2}

**In one line:** a price fell below zero, and a famous formula stopped working.

**What happened.** On 20 April 2020, the day before it expired, the May oil future opened at \$17.73 and [settled at −\$37.63 a barrel](https://www.cftc.gov/PressRoom/PressReleases/8315-20). Demand had collapsed in the pandemic and storage at the delivery point was nearly full. Anyone still holding the contract had to take real oil. The regulator's staff report describes these factors but does not name a single cause.

The exchange then [switched its option model from a Black-type formula to Bachelier](https://www.cmegroup.com/notices/clearing/2020/04/Chadv20-171.html), effective 22 April. It [switched back at the end of August](https://cmegroup.com/content/dam/cmegroup/notices/clearing/2020/08/Chadv20-320.pdf).

```chain
p-6|A future turns into physical delivery at expiry, so storage has a price
m1-4|Geometric Brownian motion can never go below zero
m3-1|Black-Scholes assumes that process, so ln(S/K) fails when S is negative
m1-2|Bachelier uses plain Brownian motion: moves in dollars, not percent
m4-8|Every model has a range where it is valid. Know where yours ends
```

**Exercise.** In Bachelier's model an at-the-money call is worth about $0.4\,\sigma_N\sqrt T$, with $\sigma_N$ in dollars. Price a three-month at-the-money call with $\sigma_N=\$20$ and no interest.

<details><summary>Solution</summary>

$0.4\times20\times\sqrt{0.25}=\$4$. The price of oil never enters, so the formula works even at −\$37.

</details>

**The lesson:** "prices cannot be negative" was an assumption, not a law.

## Long-Term Capital Management, 1998 {3}

**In one line:** small, sensible bets, made enormous with borrowed money.

**What happened.** The fund traded small price gaps between similar bonds, expecting them to close. Its August 1998 balance sheet had [over \$125 billion of assets, more than 25 times its starting capital of \$4.8 billion](https://www.cftc.gov/sites/default/files/tm/tmhedgefundreport.htm). Russia defaulted that month, investors rushed to the safest bonds, and the gaps widened together. By August it had lost over half its capital. Private firms put in about \$3.6 billion to prevent a disorderly collapse.

```chain
e-2|Convergence trades: bet that a spread returns to normal
m2-1|Many trades look diversified because past correlations are low
m2-4|VaR from calm data says the risk is small
m2-12|In stress, tails are fat and correlations jump towards one
m2-6|Leverage turns a small loss into margin calls and forced selling
```

**Exercise.** A fund has assets of 25 times its equity. By how much must assets fall to halve the equity?

<details><summary>Solution</summary>

Half of the equity is $0.5/25=2\%$ of assets. A 2% fall is enough.

</details>

**The lesson:** a trade can be right in the end and still ruin you first.

## The 2008 crisis: CDOs and AIG {4}

**In one line:** many mortgages were assumed to be nearly independent. They were not.

**What happened.** Mortgages were pooled into bonds, and those bonds were pooled again into CDOs. The top slices were rated triple-A. That rating depended on defaults not arriving together. The official inquiry found that the securities [proved much more highly correlated than the rating agencies had estimated](https://www.govinfo.gov/content/pkg/GPO-FCIC/pdf/GPO-FCIC.pdf). AIG had sold credit default swaps on CDOs. [Downgrades triggered collateral calls](https://www.gao.gov/assets/a585561.html) that it struggled to meet, and the US government stepped in.

```chain
m6-6|Each mortgage bond has a default probability
m6-7|A copula joins them; one correlation number sets the senior risk
m6-13|A Gaussian copula says joint disasters almost never happen
m6-8|AIG sold protection: its own credit was tied to the same market (wrong-way risk)
m2-6|Falling prices trigger collateral calls, which need cash now
m2-9|Rules were rewritten: more capital, liquidity buffers, better tail measures
```

**Exercise.** One hundred loans each default with probability 5%. Compare the chance that all default if they are independent and if they are perfectly dependent.

<details><summary>Solution</summary>

Independent: $0.05^{100}$, effectively never. Perfectly dependent: 5%. The average loss is the same in both cases. Only the dependence changed.

</details>

**The lesson:** pooling removes individual risk. It cannot remove shared risk.

## The London Whale, 2012 {5}

**In one line:** the risk number halved, but the risk did not.

**What happened.** A JPMorgan office in London built huge credit derivative positions, which [lost at least \$6.2 billion](https://www.hsgac.senate.gov/subcommittees/investigations/rep/senate-investigations-subcommittee-holds-hearing-and-releases-report-on-jpmorgan-chase-whale-trades/). During the build-up the office adopted a new VaR model that showed much lower risk. The bank's own review later found a spreadsheet that, when measuring changes in credit rates, [divided by their sum instead of their average](https://elischolar.library.yale.edu/cgi/viewcontent.cgi?article=1502&context=ypfs-documents). It judged that this probably halved the measured volatility.

```chain
m6-6|Positions in credit default swap indices
m2-5|Risk depends on an estimated volatility
m2-4|Halve the volatility and parametric VaR halves too
p-5|One wrong cell in a spreadsheet: code needs tests and review
m2-10|The position was too large to sell quietly (market liquidity)
```

**Exercise.** Two rates are 2% and 3%. Compute the relative change by dividing the difference by the average, then by the sum.

<details><summary>Solution</summary>

By the average: $1/2.5=40\%$. By the sum: $1/5=20\%$. The error always gives exactly half.

</details>

**The lesson:** the error did not make the bad trades. It switched off a warning light.

## The volatility spike of 5 February 2018 {6}

**In one line:** products that had to buy volatility as it rose made it rise more.

**What happened.** Some funds paid investors for betting that market volatility would stay low. On 5 February the S&P 500 fell about 4% and the VIX [jumped 20 points](https://www.bis.org/publ/qtrpdf/r_qt1803t.htm), far more than such a fall normally implies. Inverse and leveraged volatility funds all had to buy VIX futures near the close. Others saw it coming and bought first. One inverse product lost 84% and was closed.

```chain
m3-4|The VIX measures volatility implied by S&P 500 option prices
m3-12|Selling volatility earns steady income with rare, huge losses
m2-8|Volatility clusters and jumps up when shares fall
m3-3|Rebalancing in the direction of the move is like being short gamma
m2-10|Everyone buys in the same minutes, and liquidity vanishes
```

**Exercise.** An inverse fund with \$100 of assets is short \$100 of futures. Futures rise 20%. How much must it buy to be short exactly its assets again?

<details><summary>Solution</summary>

It loses \$20, leaving assets of \$80, while the short position is now worth \$120. It must buy back \$40. The more prices rise, the more it buys.

</details>

**Today:** options that expire the same day were [59% of S&P 500 index option volume in 2025](https://ir.cboe.com/news/news-details/2026/Cboe-Global-Markets-Reports-Trading-Volume-for-December-and-Full-Year-2025/default.aspx). Gamma is largest close to expiry, so hedging flows still matter.

## The Swiss franc shock, 2015 {7}

**In one line:** years of calm, then a move no volatility model expected.

**What happened.** From 2011 the Swiss National Bank held the euro above 1.20 francs. On 15 January 2015 it [ended the floor with immediate effect](https://www.snb.ch/en/publications/communication/press-releases/2015/pre_20150115) and cut its deposit rate to −0.75%. The dollar had risen against the euro, and the franc had weakened with it, so it judged the floor [no longer justified](https://www.bis.org/review/r150116a.htm). The franc jumped within minutes.

```chain
m3-11|A floor makes the exchange rate look almost riskless
m2-5|Volatility models learn from the calm and forecast more calm
m2-4|Historical VaR has no such day in its sample
m3-13|Jumps break continuous hedging: you cannot trade on the way down
m6-3|Negative interest rates become normal, so rate models must allow them
```

**Exercise.** The daily volatility estimate is 0.2%. The rate moves 15% in a day. How many standard deviations is that, and what do you conclude?

<details><summary>Solution</summary>

75. The correct conclusion is not "that was unlucky". It is that the model was wrong: it had no term for a change of policy. The numbers here are illustrative.

</details>

**The lesson:** low measured volatility can mean stored-up risk.

## Zillow Offers, 2021 {8}

**In one line:** a prediction model met a changing market.

**What happened.** Zillow bought homes, using forecasts of their price three to six months ahead, and resold them. In November 2021 it closed the business. Its shareholder letter said the [unpredictability of home prices far exceeded what it had expected](https://www.sec.gov/Archives/edgar/data/1617640/000161764021000085/exhibit993.htm), and that it would cut about 25% of its staff. It wrote down its homes by [\$407.9 million in 2021](https://www.sec.gov/Archives/edgar/data/1617640/000161764022000013/z-20211231.htm).

```chain
m4-1|A model is judged on data it has not seen, not on its past fit
m4-3|Even a good average forecast leaves large individual errors
m2-8|Markets are non-stationary: the rules change while you trade
e-2|Adverse selection: sellers accept your offer when it is too high
m2-10|Houses sell slowly, so errors turn into inventory and losses
```

**Exercise.** Your price errors average zero, with standard deviation 5%. Sellers accept only when you overvalue by more than 2%. Is your average error on the homes you buy still zero?

<details><summary>Solution</summary>

No. You only buy when the error is above 2%, so the average over purchases is well above it. This is the *winner's curse*, or adverse selection. For normal errors it is $5\%\times\phi(0.4)/(1-N(0.4))\approx5.3\%$.

</details>

**The lesson:** test the decision, not just the forecast.

## Knight Capital, 2012 {9}

**In one line:** forty-five minutes of untested code.

**What happened.** On 1 August 2012 new trading software was missing from one of eight servers. A reused flag woke up old code there. For 212 customer orders the system made [4 million trades in 154 stocks in about 45 minutes](https://www.sec.gov/files/litigation/admin/2013/34-70694.pdf), and the firm lost \$460 million. Before the market opened, 97 automatic emails had mentioned the error.

```chain
e-2|Algorithms split big orders into many small ones
p-5|Old code left in place, never retested
m2-6|No automatic limit stopped the position from growing
m2-10|Unwinding a huge position moves the price against you
```

**Exercise.** Name three controls that would each have limited this loss.

<details><summary>Solution</summary>

A hard cap on total position, an automatic stop when orders sent exceed orders received, and a deployment check that all servers run the same version. Also: alerts that someone must acknowledge.

</details>

**The lesson:** operational risk is quant risk. A kill switch is part of the model.

## The gilt market and pension funds, 2022 {10}

**In one line:** a hedge that worked on paper and ran out of cash in practice.

**What happened.** UK pension funds used leveraged funds, known as LDI, to match their long-dated promises. In September 2022 government bond yields jumped. The funds faced margin calls and [had to sell bonds, which pushed prices down further](https://www.bankofengland.co.uk/quarterly-bulletin/2023/2023/financial-stability-buy-sell-tools-a-gilt-market-case-study). The Bank of England bought £19.3 billion of gilts between 28 September and 14 October to stop the spiral. Its researchers later estimated that forced selling explained [about half of the fall in prices](https://www.bankofengland.co.uk/-/media/boe/files/working-paper/2024/fire-sales-of-safe-assets.pdf).

```chain
m2-10|Match the duration of assets to the duration of pension promises
m6-2|Swaps and repo give that duration with little cash: hidden leverage
m6-1|Yields jump, and long bonds fall furthest
m2-6|Margin calls demand cash within days
m2-10|Selling lowers prices, which causes more margin calls: a feedback loop
```

**Exercise.** When yields rise, a pension fund's liabilities fall in value too. So why was there a crisis?

<details><summary>Solution</summary>

The gain on liabilities is on paper and arrives over decades. The margin call is in cash and due now. The funds were hedged against *value* risk but not against *liquidity* risk.

</details>

**The lesson:** compare it with Silicon Valley Bank. Different institution, same two lessons: duration and liquidity.

## Archegos, 2021 {11}

**In one line:** several banks lent against the same shares, and none saw the total.

**What happened.** A private investment firm used total return swaps to take large positions in a few shares. According to the US regulator, it grew [from \$1.5 billion of capital with \$10 billion of exposure to \$36 billion with \$160 billion](https://www.sec.gov/newsroom/press-releases/2022-70) in a year. In March 2021 prices fell and it could not meet its margin calls. Credit Suisse alone [lost about \$5.5 billion](https://www.bankofengland.co.uk/news/2023/july/the-pra-imposes-record-fine-of-87m-on-credit-suisse). The founder was later convicted of fraud.

```chain
p-6|A total return swap gives the gains and losses of a share without owning it
m2-1|A few concentrated positions: no diversification
m6-8|Each bank faces counterparty exposure, and it grows as prices fall
m6-8|Wrong-way risk: the client fails exactly when its collateral drops
m2-6|Margin set too low for concentrated, illiquid positions
```

**Exercise.** A bank holds \$20 billion of shares as a hedge for a client's swap, with \$2 billion of margin. The client defaults and the bank sells at 25% below the last mark. What does it lose?

<details><summary>Solution</summary>

$20\times0.25-2=\$3$ billion. The numbers are illustrative. A first seller gets better prices than the last, which is why speed separated the banks.

</details>

**The lesson:** your exposure depends on what your client does with everyone else.

## The end of LIBOR, 2023–2024 {12}

**In one line:** the most used interest rate in the world was replaced.

**What happened.** LIBOR was the rate at which big banks said they could borrow from each other. It rested on few real trades and had been manipulated. The dollar panel [ended on 30 June 2023](https://fca.org.uk/news/news-stories/us-dollar-libor-panel-has-now-ceased), and the last settings [ceased on 30 September 2024](https://www.fca.org.uk/news/press-releases/end-libor). Dollar markets now use SOFR, an overnight rate based on actual secured loans.

```chain
p-9|Money markets: how banks fund themselves overnight
m6-2|Swaps and curves are rebuilt on overnight rates
m6-4|The LIBOR market model becomes a model of forward overnight rates
m6-8|SOFR contains almost no bank credit risk, so credit is priced separately
m6-11|New curves need new market data and new calibration
```

**Exercise.** LIBOR for three months was known at the *start* of the period. Compounded SOFR is known only at the *end*. Which one makes a caplet's volatility last longer?

<details><summary>Solution</summary>

SOFR. Its rate is still uncertain during the accrual period, so volatility continues, though it shrinks as daily rates become known. With LIBOR, uncertainty stopped at the start.

</details>

**The lesson:** market conventions change. The no-arbitrage logic under them does not. Older books, including Wilmott and Hull's earlier editions, still say LIBOR: read "overnight curve" instead.
