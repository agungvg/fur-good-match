const { test } = require("node:test");
const assert = require("node:assert/strict");
const E = require("../src/engine.js");

test("catalogue: 12 demo pets, sane fields", () => {
  assert.equal(E.PETS.length, 12);
  for (const p of E.PETS) {
    assert.ok(p.needCost > 0 && p.funded >= 0 && p.funded <= p.needCost, p.id);
    assert.ok(p.shelter.startsWith("Demo Shelter"), "demo data must be labelled");
  }
});

test("matchScore decomposes into 8 named factors, weights sum 100", () => {
  const m = E.matchScore(E.PETS[0], {});
  assert.equal(m.factors.length, 8);
  assert.equal(m.factors.reduce((s, f) => s + f.weight, 0), 100);
  assert.ok(m.score >= 0 && m.score <= 100);
  for (const f of m.factors) assert.ok(f.why.length > 3);
});

test("species mismatch is penalised, not hidden", () => {
  const cat = E.PETS.find(p => p.species === "cat");
  const any = E.matchScore(cat, { species: "any" }).score;
  const dog = E.matchScore(cat, { species: "dog" }).score;
  assert.ok(dog < any - 10, `${dog} !< ${any}`);
});

test("kids gate: pet not good with kids scores far lower for a family", () => {
  const koko = E.PETS.find(p => p.id === "koko");
  const noKids = E.matchScore(koko, { kids: false }).score;
  const kids = E.matchScore(koko, { kids: true }).score;
  assert.ok(kids < noKids - 8);
});

test("rankPets sorts descending and is deterministic", () => {
  const prefs = { species: "dog", energy: 5, homeSize: 4, hoursAway: 4, kids: true, otherPets: true, experience: 4, budget: 50 };
  const a = E.rankPets(E.PETS, prefs), b = E.rankPets(E.PETS, prefs);
  assert.deepEqual(a.map(x => x.pet.id), b.map(x => x.pet.id));
  for (let i = 1; i < a.length; i++) assert.ok(a[i - 1].match.score >= a[i].match.score);
  assert.equal(a[0].pet.species, "dog");
});

test("allocateGift never over-funds, respects budget and max share", () => {
  const r = E.allocateGift(100, E.PETS);
  assert.ok(r.allocated <= 100);
  assert.equal(r.allocated + r.unallocated, 100);
  for (const l of r.lines) {
    const pet = E.PETS.find(p => p.id === l.petId);
    assert.ok(l.amount <= pet.needCost - pet.funded, l.petId);
    assert.ok(l.amount <= 60, "max 60% share cap");
    assert.equal(l.remainingAfter, pet.needCost - pet.funded - l.amount);
  }
  assert.ok(r.lines.length >= 2, "gift is spread, not dumped on one pet");
});

test("allocateGift edge cases: $0, huge gift caps at total remaining need", () => {
  assert.equal(E.allocateGift(0, E.PETS).allocated, 0);
  const totalRemaining = E.PETS.reduce((s, p) => s + p.needCost - p.funded, 0);
  const r = E.allocateGift(100000, E.PETS, { maxShare: 1 });
  assert.equal(r.allocated, totalRemaining);
  assert.equal(r.needsCompleted, E.PETS.length);
});

test("small gift completes a nearly-funded need (Daisy $7 left)", () => {
  const r = E.allocateGift(25, E.PETS);
  const daisy = r.lines.find(l => l.petId === "daisy");
  assert.ok(daisy, "urgent nearly-funded pet should receive allocation");
});

test("urgencyScore: fully funded = 0, urgent+waiting > calm+new", () => {
  const done = { ...E.PETS[0], funded: E.PETS[0].needCost };
  assert.equal(E.urgencyScore(done), 0);
  const bella = E.PETS.find(p => p.id === "bella");
  const mochi = E.PETS.find(p => p.id === "mochi");
  assert.ok(E.urgencyScore(bella) > E.urgencyScore(mochi));
});

test("readinessProfile bounds and next step", () => {
  for (const p of E.PETS) {
    const r = E.readinessProfile(p);
    assert.ok(r.overall >= 0 && r.overall <= 100);
    assert.equal(r.dims.length, 4);
    assert.ok(r.nextStep.length > 5);
  }
});

test("streakReward tiers", () => {
  assert.equal(E.streakReward(0).tier, "Newcomer");
  assert.equal(E.streakReward(7).tier, "Friend");
  assert.equal(E.streakReward(30).bonusMatchPct, 10);
  assert.equal(E.streakReward(9999).days, 365);
});
