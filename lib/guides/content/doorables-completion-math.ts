const body = `
"How many more boxes until I finish?" is the question every Doorables collector asks eventually, usually while staring at a pile of duplicates. The answer is surprisingly predictable once you know a little probability, and understanding it will save you real money. This guide explains the math behind completing a blind-box series in plain language, shows worked examples using real checklist sizes from our catalog, and turns the numbers into a practical buying and trading plan.

You do not need to do any of this by hand. The free [completion calculator](/tools/completion-calculator) runs these numbers for any series with your own collection. But knowing why the numbers look the way they do makes it much easier to decide when to stop buying boxes.

## The coupon collector's problem

Mathematicians have studied this exact situation for centuries under the name the **coupon collector's problem**: if every pull gives you one item chosen at random from n possibilities, how many pulls does it take to collect them all?

Start with the simplest case, where every figure is equally likely. When you own none of a 50-figure series, every figure you pull is new. When you own 25, each pull has a 25 in 50 chance of being new, so you need two pulls on average to get the next new one. When you are missing just one figure, only 1 pull in 50 is the one you need, so you wait 50 pulls on average for that last figure.

Add up all those waits and you get the classic formula:

- **Expected pulls to finish = n × (1 + 1/2 + 1/3 + … + 1/n)**

The part in brackets is called the harmonic number. It grows slowly, roughly like the natural logarithm of n plus 0.58, which is why the total grows a bit faster than the checklist itself.

## What that means for real Doorables series

Here is what the formula gives for each main numbered series in our catalog, assuming equal odds. The table is calculated live from current checklist sizes.

[[completion-table]]

Two things stand out. First, finishing takes four to five times as many figures as the checklist has, even in the best case. Second, the multiplier creeps up with size: a big series is not just bigger, it is proportionally harder.

## The first half is cheap, the second half is not

The averages hide a striking imbalance. Take a 50-figure series like Series 16 with equal odds:

- Collecting the **first 25 different figures** takes about **34 pulls** on average.
- Collecting the **other 25** takes about **191 more**.
- The **last 10 figures alone** take about **146 pulls**.

In other words, roughly 85 percent of the effort goes into the second half of the checklist. Almost everything you open after the halfway point is a duplicate. This is the single most useful fact in Doorables collecting, and it is why experienced collectors stop opening boxes long before they finish.

## Luck matters more than you think

An average is just an average. For the same 50-figure series with equal odds, a collector has about a 50 percent chance of finishing within **215 pulls**, but needs about **309 pulls** to be 90 percent sure. Some people finish well under the average, and some need far more. If you are budgeting, plan for the 90 percent number, not the average.

## Rarity tiers make it much harder

Everything so far assumes every figure is equally likely, which is the best possible case. Real Doorables series pack rarer tiers less often. Just Play does not publish packing ratios, so no outside source can tell you the true odds, but we can explore what different assumptions do.

Suppose, purely as an example, that in Series 16 a Rare turns up half as often as a Common, an Ultra Rare a quarter as often, a Special Edition a tenth as often and the Limited Edition about a thirtieth as often. Under those made-up weights:

- The expected number of figures to finish all 50 jumps from about 225 to roughly **1,200**.
- Finishing just the **35 Commons and Rares** would take about **206** figures.
- The single Limited Edition would turn up about **once in every 1,000 figures**.

The exact numbers depend entirely on the assumed weights, which is why our calculator lets you edit them. The lesson does not depend on the weights at all: **the rarest figure dominates the cost of finishing**. If one figure is ten times rarer than the rest, you will spend most of your money waiting for that one figure, while piling up duplicates of everything else.

## The math of switching to trading

The probability that your next figure is new is simply the share of the checklist you are still missing (with equal odds). That gives a clean rule:

- **Missing more than half?** Most pulls are new. Blind boxes are fair value.
- **Missing less than half?** Most pulls are repeats. Each new figure costs more than two pulls on average and the price keeps climbing.
- **Missing the last few?** You are paying for dozens of duplicates per new figure. Trading or buying singles is almost always cheaper.

Duplicates are not wasted, though. In a 50-figure series you would expect around 175 duplicates on the way to finishing with equal odds. Each one is a potential trade. Two collectors who pool their duplicates and trade with each other dramatically cut the number of boxes each needs, because one person's repeat is often the other's missing figure.

## The math of buying singles

When you are down to one missing figure, the comparison is simple. With equal odds in a 50-figure series, you would expect to open 50 figures to find it. If boxes average 2.5 figures, that is about 20 boxes. Multiply by what you pay per box, and compare that with what collectors are asking for that one figure. For a chase figure that is packed less often, the box count is many times higher. Buying the single figure from a trusted seller wins almost every time. Read [how to spot fakes](/guides/spot-fake-damaged-doorables) before you buy.

## A plan based on the numbers

1. **Pick a goal you can afford.** Use the calculator to compare finishing everything with finishing everything below Ultra Rare.
2. **Open boxes while you are missing more than half.** This is where blind boxes are good value.
3. **Track every figure, including duplicates.** A tracker like [Adorable Vault](/demo) shows your extras automatically.
4. **Trade from the halfway point.** Offer duplicates to collectors who are missing them.
5. **Buy the last few singles.** Especially chase figures.
6. **Budget for bad luck.** Plan around the 90 percent number, not the average.

## Try it with your own collection

Open the [completion calculator](/tools/completion-calculator), pick your series, and enter how many different figures you own in each tier. It will show the expected figures and boxes still to go, the 50 to 90 percent range, the chance your next figure is new, and the odds of finding one specific chase figure in the boxes you plan to buy. To pick your next series, compare checklist sizes and chase counts in the [series explorer](/tools/series-explorer).
`;

export default body;
