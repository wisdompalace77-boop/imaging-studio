# Starfall Crash — RTP Explanation

## What is RTP?

**RTP (Return to Player)** is the theoretical percentage of all wagered credits that a game returns to players over a very large number of rounds.

For example, an RTP of **97%** means: if players collectively wager 1,000,000 credits over many thousands of rounds, the game is expected to pay back approximately 970,000 credits in winnings. The remaining 30,000 credits represent the "house edge."

## Starfall Crash RTP

**Target RTP: 97%**

This means the game is designed so that, over a very long period and many rounds, about 97% of all credits bet are returned to players as winnings.

## How the Crash Point Relates to RTP

Each round, a **crash point** is randomly determined. The star falls until it reaches this multiplier, then burns up (crashes).

The crash point is drawn from a probability distribution calibrated so that the **expected value** of a round equals the RTP.

### Simplified Formula

Let:
- `M` = crash multiplier (random variable)
- `f(m)` = probability density function of the crash point

For a target RTP of 97%, the distribution satisfies:

```
E[min(M, cashout)] = 0.97 × bet
```

In practice, we use a **discrete weighted table** of crash multipliers. Each possible crash point has a weight. The weights are chosen so the average payout across all possible outcomes equals 97% of the bet amount.

### Example (Conceptual)

| Crash Multiplier | Weight (Probability) |
|------------------|----------------------|
| 1.00x (instant crash) | ~3% |
| 1.01x – 1.50x | ~40% |
| 1.51x – 2.00x | ~20% |
| 2.01x – 5.00x | ~15% |
| 5.01x – 10.00x | ~10% |
| 10.01x – 50.00x | ~8% |
| 50.01x – 100.00x | ~3% |
| 100.01x+ | ~1% |

The exact weights are tuned so the expected payout = 97% of bet.

## Important: RTP Is Not a Guarantee

- **RTP is a long-term statistical average.** It applies over tens or hundreds of thousands of rounds.
- **Individual sessions vary wildly.** You may lose all credits quickly, or cash out at 50x several times in a row.
- **Each round is independent.** Past rounds do not influence future crash points.
- **Virtual credits only.** This demo uses virtual credits with no real-world value. No money can be won or lost.

## Randomness

The crash point for each round is determined by a pseudo-random number generator (PRNG) seeded at the start of the session. The distribution weights are fixed and transparent.

> **Note:** This demo does **not** implement a cryptographic "provably fair" commit-reveal system. That would require server-side verification and is not included in this browser-only demo. The RNG is client-side and for entertainment purposes only.

## Responsible Play

- This game is **for entertainment only**.
- Virtual credits have **no real-world value**.
- There are **no real-money deposits, withdrawals, or prizes**.
- Outcomes are **random**. You can lose all virtual credits.
- Take breaks. Set time limits. Do not chase losses.

---

*Last updated: Stage 1 — placeholder values. Final RTP table will be documented in the demo code.*