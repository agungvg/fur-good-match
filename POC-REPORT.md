# PoC Report — FurGood Match engine

Run: `node --test tests/engine.test.js` → **11/11 pass** (Node 24, zero deps).

Verified invariants:
- Match score decomposes into 8 named factors, weights sum to 100, each with a human-readable reason.
- Species/kids mismatches are steep visible penalties, not silent exclusion.
- Ranking is deterministic; dog-seeking active family gets a dog on top.
- Allocator: never over-funds a need, respects budget + 60% max-share cap, spreads a $100 gift across ≥2 pets, $0 → $0, unlimited gift caps exactly at total remaining need and completes all 12 plans.
- Urgency: fully-funded = 0; urgent long-waiting pet outranks calm new arrival.
- Readiness profile bounded 0–100 with concrete next step; streak tiers at 3/7/14/30 days.

Sample (engine output, demo data): a $50 gift completes nearly-funded plans first and reports cost per impact point; exact split is shown live on the site and reproducible from `allocateGift(50, PETS)`.

Not claimed: real-world matching accuracy, real donations, real shelter outcomes. Demo catalogue is fictional and labelled.
