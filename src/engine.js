// FurGood Match engine — transparent, explainable matching + fundraising allocation.
// Pure functions, no network, no ML black box: every score decomposes into named factors.
// Works in browser (window.FurGood) and Node (module.exports) for tests.
(function (root) {
  "use strict";
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const round2 = (v) => Math.round(v * 100) / 100;

  // Demo shelter catalogue. FICTIONAL demo data for the prototype — not real PetFinder listings.
  const PETS = [
    { id:"milo", name:"Milo", species:"cat", ageMo:8, emoji:"🐱", hue:28, shelter:"Demo Shelter A — Kuala Lumpur", energy:3, sociability:5, independence:3, training:4, size:1, goodKids:true, goodPets:true, need:"Vaccination + neuter", needCost:45, funded:18, urgency:4, daysWaiting:62, story:"Window-seat philosopher who head-butts first, asks questions later." },
    { id:"bella", name:"Bella", species:"dog", ageMo:24, emoji:"🐶", hue:200, shelter:"Demo Shelter B — Penang", energy:5, sociability:5, independence:2, training:3, size:3, goodKids:true, goodPets:true, need:"Heartworm treatment", needCost:120, funded:74, urgency:5, daysWaiting:141, story:"Trail buddy with a PhD in fetch. Needs treatment before her forever hike." },
    { id:"koko", name:"Koko", species:"cat", ageMo:36, emoji:"🐈", hue:150, shelter:"Demo Shelter A — Kuala Lumpur", energy:2, sociability:3, independence:5, training:5, size:1, goodKids:false, goodPets:false, need:"Dental surgery", needCost:90, funded:30, urgency:3, daysWaiting:210, story:"Quiet senior, professional napper, prefers one human and zero drama." },
    { id:"rocky", name:"Rocky", species:"dog", ageMo:14, emoji:"🦮", hue:350, shelter:"Demo Shelter C — Johor", energy:5, sociability:4, independence:3, training:2, size:4, goodKids:true, goodPets:false, need:"Behaviour training", needCost:80, funded:12, urgency:3, daysWaiting:88, story:"Big heart, bigger zoomies. Training turns chaos into charisma." },
    { id:"luna", name:"Luna", species:"cat", ageMo:5, emoji:"🌙", hue:260, shelter:"Demo Shelter B — Penang", energy:4, sociability:4, independence:2, training:3, size:1, goodKids:true, goodPets:true, need:"Kitten starter kit", needCost:35, funded:29, urgency:2, daysWaiting:21, story:"Tiny moon with turbo paws. Almost fully funded — finish her kit." },
    { id:"max", name:"Max", species:"dog", ageMo:60, emoji:"🐕", hue:45, shelter:"Demo Shelter C — Johor", energy:2, sociability:5, independence:4, training:5, size:3, goodKids:true, goodPets:true, need:"Senior bloodwork", needCost:65, funded:40, urgency:4, daysWaiting:320, story:"Grey muzzle, gold heart. The shelter's longest-waiting gentleman." },
    { id:"pip", name:"Pip", species:"rabbit", ageMo:10, emoji:"🐰", hue:320, shelter:"Demo Shelter A — Kuala Lumpur", energy:3, sociability:3, independence:4, training:4, size:1, goodKids:true, goodPets:false, need:"Spay surgery", needCost:55, funded:9, urgency:3, daysWaiting:47, story:"Apartment-sized, litter-trained, judges your salad choices silently." },
    { id:"sasha", name:"Sasha", species:"dog", ageMo:18, emoji:"🐩", hue:190, shelter:"Demo Shelter B — Penang", energy:4, sociability:3, independence:3, training:4, size:2, goodKids:false, goodPets:true, need:"Skin treatment", needCost:70, funded:51, urgency:4, daysWaiting:104, story:"Elegant, a little shy, blossoms with one calm person." },
    { id:"ginger", name:"Ginger", species:"cat", ageMo:12, emoji:"🧡", hue:18, shelter:"Demo Shelter C — Johor", energy:3, sociability:5, independence:2, training:3, size:1, goodKids:true, goodPets:true, need:"Eye treatment", needCost:60, funded:22, urgency:5, daysWaiting:73, story:"Social butterfly in cat form. Greets every visitor at the door." },
    { id:"bruno", name:"Bruno", species:"dog", ageMo:30, emoji:"🐾", hue:90, shelter:"Demo Shelter A — Kuala Lumpur", energy:3, sociability:4, independence:4, training:5, size:4, goodKids:true, goodPets:true, need:"Hip X-ray", needCost:110, funded:66, urgency:3, daysWaiting:256, story:"Gentle giant, couch-compatible, already knows five commands." },
    { id:"mochi", name:"Mochi", species:"cat", ageMo:7, emoji:"🍡", hue:300, shelter:"Demo Shelter B — Penang", energy:5, sociability:4, independence:1, training:2, size:1, goodKids:true, goodPets:true, need:"Vaccination + neuter", needCost:45, funded:5, urgency:2, daysWaiting:14, story:"Soft, round, unstoppable. Needs a playmate and a wand toy." },
    { id:"daisy", name:"Daisy", species:"dog", ageMo:9, emoji:"🌼", hue:55, shelter:"Demo Shelter C — Johor", energy:4, sociability:5, independence:2, training:3, size:2, goodKids:true, goodPets:true, need:"Parvo recovery care", needCost:95, funded:88, urgency:5, daysWaiting:39, story:"Survivor pup, 93% funded. One gift closes her care plan." },
  ];

  const NEED_TYPES = {
    medical:  { label:"Medical",  impactPerDollar:1.35 },
    surgery:  { label:"Surgery",  impactPerDollar:1.20 },
    training: { label:"Training", impactPerDollar:1.10 },
    kit:      { label:"Starter kit", impactPerDollar:0.95 },
    senior:   { label:"Senior care", impactPerDollar:1.25 },
  };
  function needType(pet){
    const n = pet.need.toLowerCase();
    if (/vaccin|neuter|spay|kit/.test(n)) return "kit";
    if (/surgery|x-ray/.test(n)) return "surgery";
    if (/training/.test(n)) return "training";
    if (/senior|bloodwork|dental/.test(n)) return "senior";
    return "medical";
  }

  // prefs: {species:'any'|..., energy 1-5, homeSize 1-4 (1=studio..4=house+yard),
  //         hoursAway 0-12, kids bool, otherPets bool, experience 1-5, budget $}
  function matchScore(pet, prefs){
    const p = Object.assign({species:"any",energy:3,homeSize:2,hoursAway:6,kids:false,otherPets:false,experience:3,budget:25}, prefs||{});
    const factors = [];
    const add = (key,label,score,weight,why)=>factors.push({key,label,score:round2(clamp(score,0,100)),weight,why});
    // Hard-ish gates expressed as steep (but explainable) penalties, never silent exclusion.
    add("species","Species fit", p.species==="any"||p.species===pet.species?100:8, 18,
        p.species==="any" ? "Open to any species" : (p.species===pet.species?`You asked for a ${pet.species}`:`You asked for ${p.species}, ${pet.name} is a ${pet.species}`));
    add("energy","Energy match", 100-Math.abs(pet.energy-p.energy)*22, 18,
        `${pet.name} energy ${pet.energy}/5 vs your pace ${p.energy}/5`);
    add("space","Space fit", pet.size<=p.homeSize?100:100-(pet.size-p.homeSize)*38, 14,
        pet.size<=p.homeSize?"Fits your home size":"Needs more space than you listed");
    const aloneOk = pet.independence*2.2; // hours comfortably alone
    add("alone","Time alone", p.hoursAway<=aloneOk?100:100-(p.hoursAway-aloneOk)*14, 14,
        `Comfortable alone ~${aloneOk.toFixed(0)}h, you're away ${p.hoursAway}h`);
    add("kids","Kids", !p.kids?100:(pet.goodKids?100:10), 12,
        !p.kids?"No kids at home":(pet.goodKids?"Good with kids":"Not recommended with kids"));
    add("pets","Other pets", !p.otherPets?100:(pet.goodPets?100:15), 10,
        !p.otherPets?"No other pets":(pet.goodPets?"Good with other pets":"Prefers to be the only pet"));
    add("skill","Experience fit", pet.training>=4||p.experience>=3?100:55+p.experience*10, 8,
        pet.training>=4?"Already well trained":"Still learning — rewards experience");
    const remaining = Math.max(0, pet.needCost-pet.funded);
    add("impact","Your gift impact", remaining===0?40:clamp(35+ (Math.min(p.budget,remaining)/remaining)*65,0,100), 6,
        remaining===0?"Already fully funded":`$${p.budget} covers ${Math.round(Math.min(p.budget,remaining)/remaining*100)}% of the $${remaining} left`);
    const totalW = factors.reduce((s,f)=>s+f.weight,0);
    const score = round2(factors.reduce((s,f)=>s+f.score*f.weight,0)/totalW);
    return { petId:pet.id, score, factors, verdict: score>=85?"Soulmate match":score>=70?"Strong match":score>=55?"Worth meeting":"Long shot" };
  }

  function rankPets(pets, prefs){
    return pets.map(pet=>({pet, match:matchScore(pet,prefs)}))
               .sort((a,b)=>b.match.score-a.match.score || b.pet.daysWaiting-a.pet.daysWaiting);
  }

  // Fundraising urgency: how much a dollar matters right now for this pet.
  function urgencyScore(pet){
    const remaining = Math.max(0, pet.needCost-pet.funded);
    if (remaining===0) return 0;
    const closeness = pet.funded/pet.needCost;            // near-complete = finishable
    const wait = clamp(pet.daysWaiting/320,0,1);
    return round2(clamp(pet.urgency*11 + closeness*26 + wait*19, 0, 100));
  }

  // Budget Deployment optimizer: split a gift across pets to maximise expected impact.
  // Greedy marginal-utility: each $1 chunk goes where urgency × type-impact × diminishing
  // returns (sqrt of share already allocated) is highest. Never over-funds a need.
  function allocateGift(amount, pets, opts){
    const o = Object.assign({chunk:1, maxShare:0.6}, opts||{});
    const budget = Math.floor(clamp(amount||0,0,100000));
    const state = pets.map(pet=>({pet, remaining:Math.max(0,pet.needCost-pet.funded), alloc:0,
      base: urgencyScore(pet)/100 * NEED_TYPES[needType(pet)].impactPerDollar}))
      .filter(s=>s.remaining>0 && s.base>0);
    let left = budget;
    const cap = Math.max(o.chunk, Math.floor(budget*o.maxShare));
    while (left>=o.chunk){
      let best=null, bestU=-1;
      for (const s of state){
        if (s.alloc>=s.remaining || s.alloc>=cap) continue;
        const u = s.base / Math.sqrt(1+s.alloc/8); // diminishing returns
        if (u>bestU){bestU=u;best=s;}
      }
      if (!best) break;
      const give = Math.min(o.chunk, left, best.remaining-best.alloc, cap-best.alloc);
      if (give<=0) break;
      best.alloc+=give; left-=give;
    }
    const lines = state.filter(s=>s.alloc>0).sort((a,b)=>b.alloc-a.alloc).map(s=>({
      petId:s.pet.id, name:s.pet.name, shelter:s.pet.shelter, need:s.pet.need,
      amount:s.alloc, remainingAfter:s.remaining-s.alloc,
      completesNeed: s.remaining-s.alloc===0,
      impactPoints: round2(s.alloc*s.base),
    }));
    return { budget, allocated:budget-left, unallocated:left, lines,
      needsCompleted: lines.filter(l=>l.completesNeed).length,
      totalImpactPoints: round2(lines.reduce((s,l)=>s+l.impactPoints,0)),
      costPerImpactPoint: lines.length? round2((budget-left)/Math.max(0.01,lines.reduce((s,l)=>s+l.impactPoints,0))) : null };
  }

  // Premium feature: adoption-readiness profile a shelter can hand to a vet/adopter.
  function readinessProfile(pet){
    const fundedPct = pet.needCost? pet.funded/pet.needCost : 1;
    const dims = [
      {key:"health", label:"Health plan funded", score:Math.round(fundedPct*100)},
      {key:"training", label:"Training", score:pet.training*20},
      {key:"social", label:"Sociability", score:pet.sociability*20},
      {key:"independence", label:"Independence", score:pet.independence*20},
    ];
    const overall = Math.round(dims.reduce((s,d)=>s+d.score,0)/dims.length);
    return { petId:pet.id, overall, dims,
      badge: overall>=80?"Adoption-ready":overall>=60?"Nearly ready":"Needs support",
      nextStep: fundedPct<1 ? `Fund the remaining $${pet.needCost-pet.funded} for ${pet.need.toLowerCase()}`
                             : "Book a meet-and-greet" };
  }

  // Community engagement: streak + share-card payload (deterministic, testable).
  function streakReward(days){
    const d = clamp(Math.floor(days||0),0,365);
    const tier = d>=30?"Guardian":d>=14?"Champion":d>=7?"Friend":d>=3?"Helper":"Newcomer";
    return { days:d, tier, bonusMatchPct: d>=30?10:d>=14?7:d>=7?5:d>=3?2:0,
             nextTierIn: d<3?3-d:d<7?7-d:d<14?14-d:d<30?30-d:0 };
  }

  const api = { PETS, NEED_TYPES, needType, matchScore, rankPets, urgencyScore,
                allocateGift, readinessProfile, streakReward, clamp };
  if (typeof module!=="undefined" && module.exports) module.exports = api;
  root.FurGood = api;
})(typeof window!=="undefined"?window:globalThis);
