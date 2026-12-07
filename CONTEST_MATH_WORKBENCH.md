# DSA Lab · Contest Math Workbench

**Status** Math Concepts ships with Modular Arithmetic and the subtraction game. Prime sieves, factorization, CRT, combinatorics, Nim, and Sprague–Grundy remain planned. The lessons run locally in JavaScript. Optional modular inverse examples open in the Playground.

## 1. Learning flow and layout

Open **Math Concepts** at `#math`. The current lesson routes are `#math/modular` and `#math/games`. Planned lessons will use the same route structure.

```mermaid
flowchart TD
    Math["Math Concepts overview"]
    Math --> Modular["Modular Arithmetic"]
    Math --> Game["Game Theory: subtraction game"]
    Math -.-> Future["Planned: sieve, CRT, and combinatorics"]
    Modular --> Map["Residue map and inverse walkthroughs"]
    Modular --> Code["Optional Playground examples"]
    Game --> Play["Play against the computer"]
    Game --> Table["Inspect the winning and losing states"]
    Game -.-> Later["Planned: Nim and Sprague–Grundy"]
```

1. **Open an example.** The tool opens with populated inputs and a one-sentence question. Reset restores the example.
2. **Predict.** Each built-in example asks one concrete question, such as which residue maps to 1 or which game move leaves a losing position. Prediction is optional and local to the page.
3. **Explore.** Apply new parameters or step through an algorithm. Keep the current decision and its numeric result visible beside the visual. Invalid input leaves the last valid result visible and puts a specific error by the field.
4. **Read the derivation.** A section below the visual explains the invariant or identity, follows the same example, and ends with one common contest mistake.
5. **Apply it to a contest problem.** Show the official statement link, the part of the solution this tool teaches, and a brief note on adapting to the judge’s input and constraints.

Desktop puts inputs and visual side by side when space allows. On phones, order the sections as inputs, visual, result, derivation, practice. Provide a table or text equivalent to arrows and colors. Step animations begin paused, preserve focus, and use immediate state changes when reduced motion is enabled. At 360 px, wide tables scroll within their own region and keep row labels visible.

## 2. Modular arithmetic · Can I divide?

**Controls.** Modulus `m` from 2 to 32 and multiplier `a` plus right-hand side `b`, each a signed integer with absolute value at most 10⁶. Normalize residues to `0…m−1`. The default is `2x ≡ 3 (mod 7)`. The other presets are `2x ≡ 1 (mod 6)` and `2x ≡ 4 (mod 6)`.

**Visual.** Show two rows of residues. Draw an arrow from each `x` to `a·x mod m`. Selecting a result highlights every incoming arrow. Show Euclidean divisions as a step table with dividend, divisor, quotient, and remainder. The final row shows coefficients satisfying Bézout’s identity. Add a solution row for the entered equation.

**Derivation.** If `gcd(a,m)=1`, Bézout gives `au+mv=1`, so `u mod m` is the inverse. In the default example `7=3·2+1`, so `2·(−3)+7·1=1`. The inverse of 2 is 4 and the equation has the solution 5. If `g=gcd(a,m)>1`, the multiplier has no inverse. The general congruence has solutions exactly when `g` divides `b`. Reduce by `g`, then lift the one solution modulo `m/g` into `g` solutions modulo `m`. Handle reduced modulus 1 directly.

**Acceptance.** The default maps 5 to 3. Selecting output 1 highlights the inverse 4. For `m=6,a=2,b=1` show no solution. For `m=6,a=2,b=4` show solutions 2 and 5 while still reporting that the multiplier has no inverse. With `a=0,b=0`, every residue is a solution.

**Practice.** Compute the coefficients required by [Aizu Online Judge · Extended Euclid Algorithm](https://onlinejudge.u-aizu.ac.jp/courses/library/6/NTL/1/NTL_1_E). Adapt the Euclidean step table to return the required coefficients.

## 3. Planned · Prime sieve and factorization · Learn more from each mark

**Controls.** Upper bound `N` from 2 to 200, with default 60. Toggle **Prime sieve** and **Smallest prime factor**. Select any value from 1 to `N` to inspect. Default to 60, and provide a square example such as 49.

**Visual.** Use a numbered grid. Advance by one prime pass and show the numbers newly marked. In smallest-prime-factor mode, attach the first marking prime to each composite. The factorization panel shows one division per step and groups equal factors into powers. Show 1 as neither prime nor composite, with an empty prime factorization.

**Derivation.** In a sieve, multiples below `p²` have already been covered by smaller primes. The first prime to mark a composite is its smallest prime factor. Give every prime its own value as its factor. For `60=2²·3·5`, the number of choices of factor exponents gives `(2+1)(1+1)(1+1)=12` divisors. Removing numbers divisible by any distinct prime factor gives `φ(60)=60·(1−1/2)(1−1/3)(1−1/5)=16`. Compute the product without floating-point arithmetic by repeatedly subtracting `result/p` from the current result.

**Acceptance.** Both modes agree on primes up through 60. The factor chain for 60 visits 60, 30, 15, 5, 1. In the square preset, 49 is assigned factor 7. For 1, both the divisor count and totient are 1.

**Practice.** Precompute smallest prime factors for the maximum query value, then count the exponents in each query for [CSES · Counting Divisors](https://cses.fi/problemset/task/1713/).

## 4. Planned · Chinese remainder theorem · Align two schedules

**Controls.** Two congruences `x≡a (mod m)` and `x≡b (mod n)`. Moduli range from 2 to 32. Residues accept signed integers of absolute value at most 10⁶. Default to `x≡2 (mod 3)` and `x≡3 (mod 5)`.

**Visual.** Display two lanes on a scrollable number line with shared points highlighted. Show the first nonnegative intersection and the period. Use a bounded window around the first intersection and provide previous and next windows so a valid answer outside the initial window stays reachable. Include a list of marked values as a keyboard-readable equivalent.

**Derivation.** Substitute `x=a+mk` to obtain `mk≡b−a (mod n)`. An intersection exists exactly when `gcd(m,n)` divides `b−a`. Divide by the gcd and use the modular tool’s inverse routine to solve for `k`. If the reduced modulus is 1, choose `k=0`. Normalize the merged residue into `0…lcm(m,n)−1`, and show the full solution class with that period. The default yields `x≡8 (mod 15)`.

**Acceptance.** For residues 1 mod 4 and 3 mod 6, show `9 mod 12`. For 1 mod 4 and 2 mod 6, show no intersection with the failed gcd check. Identical congruences retain the original period.

**Practice.** For an advanced application, learn how congruences reconstructed from permutation cycles reveal a hidden number. The workbench covers the merge step. The original task also requires designing the probe and handling an interactive judge. [AtCoder ABC286 F · Guess The Number 2](https://atcoder.jp/contests/abc286/tasks/abc286_f?lang=en)

## 5. Planned · Combinatorics · Three ways to count the same choice

**Controls.** `n` from 0 to 200 and `r` from 0 to `n`. Default to `C(5,2)=10`. Exact mode uses JavaScript `BigInt`. Optional modulus from 2 through 10⁹. Use method tabs with eligibility and estimated operation or table counts.

| Method | Visual behavior | When to show it |
|---|---|---|
| Enumeration | List size-`r` subsets of `1…n`. Group by whether the last item is included. | Show only when `n≤12` and at most 100 subsets would be displayed. |
| Pascal’s triangle | Highlight the two parent cells that sum to the selected cell. Offer a window over the rows for larger inputs. | Supports exact arithmetic and any allowed modulus. Show the `O(n²)` full-table cost. |
| Factorials | Highlight the numerator and denominator factors and show the result. In exact mode divide once using `BigInt`. | For a prime modulus greater than `n`, compute inverse factorials and describe the precompute plus constant-time queries. Otherwise explain why this version of the formula is unavailable and offer Pascal. |

**Derivation.** Split the choices by whether they contain item `n` to get `C(n,r)=C(n−1,r)+C(n−1,r−1)`. To derive the factorial formula, count ordered selections and divide by the `r!` orders for each subset. For judge-scale modular multiplication use exact intermediates. The browser implementation uses `BigInt` for modular products.

**Acceptance.** All eligible methods agree on `C(5,2)=10`. For modulus 6, Pascal gives 4 and the modular factorial method explains its restriction. For modulus 5 and `n=5`, Pascal gives 0 and the factorial method explains the zero factorial residue. `C(0,0)=1`.

**Practice.** Highlight the precomputation pattern for answering many queries. [CSES · Binomial Coefficients](https://cses.fi/problemset/task/1079/)

## 6. Game theory · Play, predict, then inspect

**First release: subtraction game.** Start with 9 stones and moves {1,3}. The player goes first. Offer piles from 0 to 60 and a list of 1–8 distinct positive moves no larger than 60. No legal move means a loss. This includes positive piles when all allowed moves exceed the pile. Applying new settings resets the round. Buttons show only legal moves.

**Play view.** Render the current pile, legal moves, whose turn it is, and a short move history. The computer chooses the smallest legal move that reaches a losing state when it can. From a losing state it chooses the smallest legal move. Apply each computer turn once, and cancel any pending turn on reset or navigation.

**Analysis view.** Keep the state table hidden until **Reveal strategy**. Step through pile sizes from 0 upward. For a selected row, show its legal moves and successor states. The recurrence is `win[s] = any(!win[s−move])` over legal moves. Row 0 is losing. With moves {1,3}, every move flips parity, so the even rows lose and the odd rows win. Ask the learner to add move 2 and predict whether pile 2 stays losing. Recompute and highlight the rows whose labels changed.

**Progression within Game Theory.**

1. **Subtraction game** teaches winning and losing states and gives the core play loop.
2. **Nim** shows up to four piles of size 0–31 and a binary XOR row. Explain that a move from XOR 0 makes it nonzero. For nonzero XOR `x`, a pile with the highest set bit of `x` can be reduced from `p` to `p XOR x`, making the combined XOR zero.
3. **Sprague–Grundy** gives each independently played subtraction pile a Grundy value. Show the reachable values and take their mex, the smallest nonnegative integer absent from the set. Explain the theorem for finite, impartial normal-play games and show why the combined value uses XOR of pile **Grundy values**. Use moves {1,3} and piles [2,1,1]. Their Grundy values [0,1,1] combine to 0, while the raw pile sizes wrongly suggest a winning position because their XOR is 2.

**Acceptance.** Under {1,3}, piles 8 and 9 are losing and winning respectively. From 9 the computer can leave 8. Under {1,2,3}, pile 2 is winning and pile 4 is losing. For ordinary Nim, [1,2,3] loses and [1,2,4] wins with a move to [1,2,3]. Independently verify that a multi-pile {1,3} game on [2,1,1] is losing.

**Practice.** Translate the state table into the output string for [CSES · Stick Game](https://cses.fi/problemset/task/1729). Continue with [CSES · Nim Game I](https://cses.fi/problemset/task/1730) and [CSES · Nim Game II](https://cses.fi/problemset/task/1098/).

## 7. Browser architecture and release order

| Responsibility | Implementation |
|---|---|
| Route and catalog | Use the existing hash router and the Math Concepts topic catalog. Mount each lesson on its first visit and keep its state when the learner switches topics. |
| Math logic | Plain ES modules, one per topic, with shared Euclidean and normalized modulo helpers. Take validated inputs and return result values and teaching steps. Keep DOM and playback timers outside the math logic. |
| Visualization | Use semantic tables and grids by default. The residue mapping and CRT lanes may use SVG with text equivalents. Reuse the existing player for deterministic step sequences. Record prime passes and small tables at teaching granularity. |
| Browser budget | Enforce the UI bounds in the math entry points. Keep large table rendering windowed. Calculate locally on Apply, with no third-party scripts or requests for the interactive tools. |
| Testing | Unit-test the acceptance cases above. Use brute-force checks on small domains for congruence solutions, divisor counts, binomial coefficients, and win/lose states. Verify deep links, reset, validation, mobile layout, and keyboard playback in the browser. |

**Delivery order.** Modular Arithmetic and the single-pile subtraction game shipped first. Add CRT using the shared modular helpers, then Sieve and Combinatorics. Extend the game analysis with Nim and Sprague–Grundy once the single-pile flow is working.
