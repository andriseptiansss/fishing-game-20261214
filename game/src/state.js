// Tidebell Pier rules: the cast -> wait -> hook -> reel loop, species,
// streaks, coins, bait, rod upgrades and the day quota. Pure logic with
// a seeded RNG: the browser shell feeds it press/release/tick, and the
// headless bot test plays whole days through the same calls.
import { BAITS, DAY_SECONDS, SPECIES, quotaForDay, rodPrice, zoneForDistance } from "./config.js";
import { makeRng, pickWeighted, range } from "./random.js";

export const PHASES = ["ready", "charging", "casting", "waiting", "nibble", "bite", "reeling", "caught", "escaped", "dayover"];

export function newGame(seed = 20261214) {
  return {
    rng: makeRng(seed),
    seed,
    phase: "ready",
    phaseT: 0,
    held: false,
    day: 1,
    timeLeft: DAY_SECONDS,
    score: 0,
    dayScore: 0,
    coins: 40,
    streak: 0,
    bestStreak: 0,
    casts: 0,
    caught: 0,
    escapedCount: 0,
    baitId: "worm",
    bait: { worm: 12, shrimp: 4, lure: 1 },
    rod: 1,
    power: 0,
    powerDir: 1,
    dist: 0,
    zone: null,
    waitT: 0,
    nibbleAt: -1,
    biteWindow: 0,
    fish: null, // species biting / being reeled
    fishKg: 0,
    progress: 0,
    tension: 0,
    struggle: false,
    surgeT: 0,
    lastCatch: null,
    message: "Hold SPACE (or mouse) to charge your cast.",
    log: {}, // species id -> {count, bestKg}
    events: [],
    dayWon: false,
    gameOver: false,
  };
}

function say(game, text) {
  game.message = text;
}

function emit(game, kind) {
  game.events.push(kind);
}

function setPhase(game, phase) {
  game.phase = phase;
  game.phaseT = 0;
}

export function quota(game) {
  return quotaForDay(game.day);
}

export function quotaMet(game) {
  return game.dayScore >= quota(game);
}

export function selectBait(game, id) {
  if (!BAITS.some((b) => b.id === id)) return false;
  game.baitId = id;
  const bait = BAITS.find((b) => b.id === id);
  say(game, `${bait.name} on the hook (${game.bait[id]} left) — ${bait.blurb}.`);
  emit(game, "bait");
  return true;
}

export function buyBait(game) {
  const bait = BAITS.find((b) => b.id === game.baitId);
  if (game.coins < bait.price) {
    say(game, `Not enough coins for ${bait.name} (${bait.price}c). Catch something first!`);
    emit(game, "deny");
    return false;
  }
  game.coins -= bait.price;
  game.bait[bait.id] += 5;
  say(game, `Bought 5 × ${bait.name} for ${bait.price}c. You hold ${game.bait[bait.id]}.`);
  emit(game, "buy");
  return true;
}

export function upgradeRod(game) {
  if (game.rod >= 4) {
    say(game, "Your Tidebell Rod is already the finest on the pier.");
    return false;
  }
  const price = rodPrice(game.rod);
  if (game.coins < price) {
    say(game, `A better rod costs ${price}c — you hold ${game.coins}c.`);
    emit(game, "deny");
    return false;
  }
  game.coins -= price;
  game.rod += 1;
  say(game, `Rod upgraded to level ${game.rod}: faster reel, gentler tension.`);
  emit(game, "buy");
  return true;
}

function chooseFish(game) {
  const bait = BAITS.find((b) => b.id === game.baitId);
  const pool = SPECIES.filter((s) => s.unlock <= game.day && s.zones.includes(game.zone.id));
  const fish = pickWeighted(game.rng, pool, (s) => s.weight * (s.baits[bait.id] || 0.35));
  return fish || SPECIES[0];
}

function scheduleWait(game) {
  const bait = BAITS.find((b) => b.id === game.baitId);
  game.waitT = range(game.rng, 1.6, 4.6) / bait.biteSpeed;
  // Half of waits tease with a false nibble first.
  game.nibbleAt = game.rng() < 0.5 ? game.waitT * range(game.rng, 0.35, 0.7) : -1;
}

function startCast(game) {
  if (game.bait[game.baitId] <= 0) {
    say(game, `Out of ${game.baitId}! Press B to buy more, or 1/2/3 to switch bait.`);
    emit(game, "deny");
    setPhase(game, "ready");
    return;
  }
  game.bait[game.baitId] -= 1;
  game.casts += 1;
  game.dist = 0.12 + 0.85 * game.power;
  game.zone = zoneForDistance(game.dist);
  setPhase(game, "casting");
  say(game, `Cast into the ${game.zone.name}…`);
  emit(game, "cast");
}

function escape(game, reason) {
  game.escapedCount += 1;
  game.streak = 0;
  game.fish = null;
  setPhase(game, "escaped");
  say(game, reason);
  emit(game, "escape");
}

function landFish(game) {
  const fish = game.fish;
  const kg = game.fishKg;
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  const streakBonus = Math.min(game.streak - 1, 5) * 10;
  const points = Math.round(fish.points * (0.7 + kg / fish.kg[1])) + streakBonus;
  const coins = Math.max(3, Math.round(points / 8));
  game.score += points;
  game.dayScore += points;
  game.coins += coins;
  game.caught += 1;
  const entry = game.log[fish.id] || { count: 0, bestKg: 0 };
  entry.count += 1;
  entry.bestKg = Math.max(entry.bestKg, kg);
  game.log[fish.id] = entry;
  game.lastCatch = { species: fish, kg, points, coins, streak: game.streak };
  game.fish = null;
  setPhase(game, "caught");
  say(game, `${fish.emoji} ${fish.name} — ${kg.toFixed(1)} kg, +${points} pts, +${coins}c${game.streak > 1 ? ` (streak ×${game.streak})` : ""}!`);
  emit(game, "catch");
}

export function press(game) {
  game.held = true;
  if (game.gameOver) return;
  switch (game.phase) {
    case "ready":
      game.power = 0;
      game.powerDir = 1;
      setPhase(game, "charging");
      say(game, "Charging… release in the green to reach the deep water!");
      break;
    case "waiting":
      // Reeling in early: the bait is spent, nothing hooked.
      setPhase(game, "ready");
      say(game, "Reeled in early. The bait is gone — cast again.");
      emit(game, "splash");
      break;
    case "nibble":
      // Struck at a tease: the real fish spooks and the wait restarts.
      scheduleWait(game);
      game.waitT += 1.2;
      setPhase(game, "waiting");
      say(game, "Just a nibble! You spooked it — wait for the real bite (!).");
      emit(game, "nibble");
      break;
    case "bite": {
      game.progress = 0.28;
      game.tension = 0.35;
      game.struggle = false;
      game.surgeT = range(game.rng, 0.7, 1.4);
      setPhase(game, "reeling");
      say(game, `Hooked! Hold to reel, ease off when it surges — land the ${game.fish.name}!`);
      emit(game, "hook");
      break;
    }
    default:
      break;
  }
}

export function release(game) {
  game.held = false;
  if (game.phase === "charging") startCast(game);
}

export function nextDay(game) {
  if (!quotaMet(game) || game.gameOver) return false;
  game.day += 1;
  game.dayScore = 0;
  game.timeLeft = DAY_SECONDS;
  game.bait.worm += 6;
  setPhase(game, "ready");
  say(game, `Day ${game.day}: quota ${quota(game)} pts. New species may stir… (+6 worms)`);
  emit(game, "day");
  return true;
}

function endDay(game) {
  game.dayWon = quotaMet(game);
  setPhase(game, "dayover");
  if (game.dayWon) {
    say(game, `Quota met! Press N for day ${game.day + 1}, or keep fishing for score.`);
    game.timeLeft = 30; // bonus dusk: keep fishing, then N still works
    setPhase(game, "ready");
  } else {
    game.gameOver = true;
    say(game, `Dusk falls on day ${game.day}: ${game.dayScore}/${quota(game)} pts. Press R to fish again.`);
    emit(game, "gameover");
  }
}

export function tick(game, dt) {
  if (dt <= 0) return;
  game.phaseT += dt;
  if (!game.gameOver && game.phase !== "dayover") {
    game.timeLeft -= dt;
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      endDay(game);
      if (game.gameOver) return;
    }
  }
  switch (game.phase) {
    case "charging": {
      game.power += game.powerDir * dt * 0.85;
      if (game.power >= 1) { game.power = 1; game.powerDir = -1; }
      if (game.power <= 0) { game.power = 0; game.powerDir = 1; }
      break;
    }
    case "casting":
      if (game.phaseT >= 0.65) {
        scheduleWait(game);
        setPhase(game, "waiting");
        say(game, `Bobber down in the ${game.zone.name}. Wait for the bite…`);
        emit(game, "splash");
      }
      break;
    case "waiting": {
      game.waitT -= dt;
      if (game.nibbleAt > 0 && game.waitT <= game.nibbleAt) {
        game.nibbleAt = -1;
        setPhase(game, "nibble");
        say(game, "…tap… tap… (a nibble — don't strike yet)");
        emit(game, "nibble");
      } else if (game.waitT <= 0) {
        game.fish = chooseFish(game);
        game.fishKg = range(game.rng, game.fish.kg[0], game.fish.kg[1]);
        game.biteWindow = Math.max(0.42, 1.0 - game.fish.fight * 0.28 - (game.day - 1) * 0.03);
        setPhase(game, "bite");
        say(game, "❗ BITE! Press SPACE / click NOW to hook it!");
        emit(game, "bite");
      }
      break;
    }
    case "nibble":
      if (game.phaseT >= 0.55) {
        setPhase(game, "waiting");
        say(game, "It settles again… wait for the real bite (!).");
      }
      break;
    case "bite":
      if (game.phaseT >= game.biteWindow) {
        escape(game, `Too slow — the ${game.fish ? game.fish.name : "fish"} took the bait and left.`);
      }
      break;
    case "reeling": {
      const fight = game.fish.fight;
      game.surgeT -= dt;
      if (game.surgeT <= 0) {
        game.struggle = !game.struggle;
        game.surgeT = game.struggle ? range(game.rng, 0.5, 1.1) : range(game.rng, 0.8, 1.6);
        if (game.struggle) emit(game, "surge");
      }
      const rodEase = 1 - (game.rod - 1) * 0.14;
      if (game.held) {
        const sweet = game.tension > 0.35 && game.tension < 0.82 ? 1.35 : 1;
        game.progress += dt * 0.145 * (1 + (game.rod - 1) * 0.22) * sweet * (game.struggle ? 0.4 : 1) / fight;
        game.tension += dt * (game.struggle ? 0.78 : 0.36) * fight * rodEase;
      } else {
        game.tension -= dt * 0.5;
        game.progress -= dt * 0.035 * fight;
      }
      game.tension = Math.max(0, game.tension);
      if (game.tension >= 1) {
        escape(game, `💥 The line snapped! Ease off while the ${game.fish.name} surges.`);
      } else if (game.progress <= 0) {
        escape(game, `The ${game.fish.name} shook the hook and slipped away.`);
      } else if (game.progress >= 1) {
        landFish(game);
      }
      break;
    }
    case "caught":
    case "escaped":
      if (game.phaseT >= 2.1) {
        setPhase(game, "ready");
        say(game, quotaMet(game) ? "Quota met — press N for the next day, or keep fishing!" : "Hold SPACE (or mouse) to charge your cast.");
      }
      break;
    default:
      break;
  }
}

// Deterministic staging for screenshots: put the game in a named,
// photogenic state without playing through it. Used only via ?shot=.
export function stageShot(game, shot) {
  game.day = 3;
  game.score = 1840;
  game.dayScore = 612;
  game.coins = 215;
  game.streak = 3;
  game.bestStreak = 5;
  game.caught = 11;
  game.casts = 14;
  game.rod = 2;
  game.bait = { worm: 9, shrimp: 6, lure: 3 };
  game.log = {
    minnow: { count: 4, bestKg: 0.4 },
    perch: { count: 3, bestKg: 1.1 },
    trout: { count: 2, bestKg: 2.4 },
    koi: { count: 1, bestKg: 2.8 },
    eel: { count: 1, bestKg: 4.1 },
  };
  game.timeLeft = 96;
  game.dist = 0.82;
  game.zone = zoneForDistance(game.dist);
  if (shot === "start") {
    game.day = 1; game.score = 0; game.dayScore = 0; game.caught = 0; game.casts = 0;
    game.streak = 0; game.log = {}; game.timeLeft = DAY_SECONDS; game.coins = 40; game.rod = 1;
    setPhase(game, "ready");
    say(game, "Hold SPACE (or mouse) to charge your cast.");
  } else if (shot === "bite") {
    game.fish = SPECIES.find((s) => s.id === "trout");
    game.fishKg = 2.2;
    setPhase(game, "bite");
    say(game, "❗ BITE! Press SPACE / click NOW to hook it!");
  } else if (shot === "catch") {
    const koi = SPECIES.find((s) => s.id === "koi");
    game.lastCatch = { species: koi, kg: 2.8, points: 286, coins: 36, streak: 4 };
    setPhase(game, "caught");
    say(game, "🎏 Ember Koi — 2.8 kg, +286 pts, +36c (streak ×4)!");
  } else {
    // cover / reel: mid-fight with a big fish near the surface
    game.fish = SPECIES.find((s) => s.id === "sturgeon");
    game.fishKg = 11.4;
    game.progress = 0.68;
    game.tension = 0.72;
    game.struggle = true;
    game.held = true;
    setPhase(game, "reeling");
    say(game, "Hooked! Hold to reel, ease off when it surges — land the Old Sturgeon!");
  }
  return game;
}
