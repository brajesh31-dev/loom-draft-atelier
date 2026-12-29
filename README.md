# Loom Draft Atelier

![Original Loom Draft cover](site/art/cover.svg)

Independent fictional textile-graphic portfolio with an actual binary digital drawdown. Four invented 8×8 crossing structures are calculated from synthetic shaft, pick and tie-table data. This is not physical loom setup, operation, material behavior or production guidance.

## Contents
- [Live site](https://brajesh31-dev.github.io/loom-draft-atelier/)
- [Swatch archive](site/work.html)
- [Drawdown bench](site/bench.html)
- [Model](docs/MODEL.md)
- [Design](docs/DESIGN.md)
- [Accessibility](docs/ACCESSIBILITY.md)
- [Testing](docs/TESTING.md)
- [Security](SECURITY.md)
- [Contributing](CONTRIBUTING.md)

## Binary crossing proof
Each synthetic study has eight column shaft indices (0–3), eight row pick indices (0–3) and a 4×4 original binary tie table. A cyclic phase rotates the pick sequence 0–7 positions. Optionally invert one chosen tie bit relative to the original; the change is not cumulative. For row r and column c, lookup tie[pick[(r+phase) mod 8]][shaft[c]]. One means vertical virtual warp is on top; zero means horizontal virtual weft is on top.

Each SVG crossing contains two actual perpendicular 42-unit line segments. A 44-unit pitch places them at centers (26+44c,26+44r). The top strand is painted last. The exact binary receipt also presents each crossing as W or F in a text table, alongside the applied tie table and sequences.

## Meaningful receipts
Counts always sum to 64. Longest warp run is maximum consecutive ones down any finite column; longest weft run is maximum consecutive zeros across a row. These counts do not wrap around the edge and do not predict actual material properties. Default Alternation gives 32 warp/32 weft and runs1/1. Phase1 with flip row1/shaft1 gives24/40, runs1/3. Block gives32/32, runs4/4.

Native controls edit draft only. Apply commits and redraws; Undo restores up to30 prior states; Reset returns to Alternation with phase0 and no edit. Archive preset links select one allowlisted synthetic pattern; memory disappears on reload.

```mermaid
flowchart LR
 A[Draft pattern phase tie bit] --> B[Apply and history]
 B --> C[Binary lookup]
 C --> D[Actual SVG crossing order]
 C --> E[Tables and run receipts]
```

## Development and verification
Runtime is local HTML/CSS/ES modules/SVG only. Node24 fixture verifies all 1024 bounded combinations by independent bitmask encoding, slice/concat sequence rotation and regular-expression run counting.

```sh
npm test
npm install --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.62.1
CHROMIUM_PATH=/path/to/chrome npm run test:browser
```

Hosted browser tests read all64 actual SVG top-strand line orders and coordinates, stroke and line lengths; verify binary and tie receipts, native keyboard/touch, draft/apply/undo/reset, presets, canonical routes and original art, 404, no overflow or browser errors at four sizes and both motion preferences. Pages deploys after tests; CodeQL scans JavaScript and Actions. The initial hosted verification is recorded below.

## Provenance
Official Framer marketplace [Materia](https://www.framer.com/marketplace/templates/materia/) influenced broad craft editorial portfolio hierarchy only. Original code, image plates and fictional studio copy are independently authored. No copied textile patterns, material images, fonts, source, exact layout or external runtime assets. No actual maker, physical loom guidance, manufacturing, sales, transactions, audio, license grant, release or registry distribution.

## Verified deployment — 29 December 2026

Exact original source commit `8f8985f9b5f9028c0798df346093c4f4c472928e` passed [Pages verification and deployment](https://github.com/brajesh31-dev/loom-draft-atelier/actions/runs/52526187221) and [CodeQL](https://github.com/brajesh31-dev/loom-draft-atelier/actions/runs/52526187310). A separate oracle tested all 1,024 settings: 65,536 actual crossing bits and 87,040 independent comparisons including tie-table bits, contiguous run lengths and counts. Direct live verification confirmed all 64 SVG pairs paint the declared upper strand last, with 42-unit line geometry; phase 1 with tie 1:1 inverted yields 24 vertical and 40 horizontal top crossings with longest runs 1/3, only after Apply. Undo, Chevron phase 7, Reset and archive Block selection all behaved as documented. All four archive illustrations loaded. See [recorded test evidence](docs/TESTING.md).
