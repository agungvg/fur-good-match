# FurGood Match — Swipe. Match. Fund a forever home. 🐾

**Live demo:** https://agungvg.github.io/fur-good-match/
**Competition:** PetFinder.my AI Fur Good (Kaggle) — $50,000 ($20k/$10k/$5k + 3×$5k category awards: Budget Deployment, Community Engagement, Premium Feature). Entry closes 21 Feb 2027, final submission 28 Feb 2027.
**Author:** Agung Premana (Lyso) · GitHub [@agungvg](https://github.com/agungvg)

![FurGood Match](docs/screenshot-hero.png)

## The problem
Shelters lose twice: donors give to whoever shouts loudest (over-funding small needs, starving urgent ones), and adopters pick pets their life doesn't fit (returns, re-sheltering, cost). FurGood Match fixes both with one consumer loop:

1. **Swipe** — shelter needs as cards: what's wrong, what it costs, how close to funded. Guest-playable in <10 seconds, no signup.
2. **Match** — an explainable 8-factor engine (species, energy, space, hours alone, kids, other pets, experience, gift impact) ranks pets for *your* life and shows its working. Mismatches are penalised in the open, never silently hidden.
3. **Fund the finish line** — a budget allocator splits one gift across pets by urgency × need-type impact with diminishing returns and a 60% share cap. It never over-funds a care plan, and it completes nearly-funded plans first — a finished plan is a pet ready for a home.

## Category award mapping
| Award | Feature |
|---|---|
| Budget Deployment | Cost-per-impact allocator; runs free in-browser, zero API spend per donor |
| Community Engagement | Swipe loop, streak tiers + sponsor-match bonuses, shelter leaderboard, PNG impact share-cards |
| Premium Feature | Adoption-readiness profile (health/training/social/independence) a shelter can hand to a vet or adopter |

## Honest scope
- The 12-pet catalogue is **fictional demo data**, labelled "Demo Shelter" everywhere. No real donations are taken; no real shelter results are claimed.
- Matching weights are hand-set priors. Before any accuracy claim they must be validated against real adoption-return data with shelter partners.
- Production path: PetFinder.my shelter listings with shelter consent, gifts routed to each shelter's own payment page, Kaggle Notebook with starter data for the writeup.

## Run / test
```bash
node --test tests/engine.test.js   # 11 tests, zero dependencies
python3 -m http.server 8000        # then open http://localhost:8000
```
Engine: `src/engine.js` (pure functions, browser + Node). UI: `index.html` (single file, no build step).

## License
MIT — winners license open source per competition terms.
