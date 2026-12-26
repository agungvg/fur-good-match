# Pitch — FurGood Match (≤1,500-word writeup skeleton)

**Hook:** Shelters don't need more guilt. They need the right human and the right dollar, fast.

**Problem.** Two leaks drain shelter fundraising: (1) donations concentrate on the most photogenic pet, over-funding small needs while urgent care starves; (2) mismatched adoptions bounce back, costing the shelter twice. Both are allocation problems — and allocation is what AI is for.

**Solution.** A consumer swipe loop (guest, <10s) over real shelter needs; an explainable 8-factor matching engine that ranks pets against an adopter's actual life and shows every factor; and a budget allocator that splits one gift by urgency × impact with diminishing returns, a share cap, and a hard never-over-fund rule — completing nearly-funded care plans first.

**Why it wins its categories.** Budget Deployment: cost-per-impact-point is computed and shown to the donor; the whole engine runs client-side, so marginal cost per donor is ~zero. Community Engagement: streaks, leaderboard, and generated PNG share-cards turn one gift into the next donor. Premium Feature: an adoption-readiness profile shelters can hand to vets/adopters.

**Evidence (honest).** Working prototype + 11 passing engine tests (allocation invariants: never over-funds, respects caps, completes needs; matching: factor decomposition, gate penalties). Demo data is fictional and labelled; no traction or accuracy is claimed yet.

**Roadmap to Feb 2027.** Shelter partner pilot with real listings (consent-based), Kaggle Notebook on starter data, weight validation against adoption outcomes, payment routing to shelters' own pages, Malay/English UI.
