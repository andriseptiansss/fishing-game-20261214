// Shell: game loop, HUD panel, collection log, pause/restart and the
// deterministic ?shot= states used for screenshots. Rules in state.js.
import { BAITS, SPECIES, quotaForDay, rodName, rodPrice } from "./config.js";
import { buyBait, newGame, nextDay, press, quotaMet, release, selectBait, stageShot, tick, upgradeRod } from "./state.js";
import { H, W, drawScene } from "./render.js";
import { bindInput } from "./input.js";
import { playEvent } from "./audio.js";

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed")) || 20261214;
let game = newGame(seed);
let paused = false;
const shot = params.get("shot");
if (shot) stageShot(game, shot);

const canvas = document.getElementById("scene");
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext("2d");
const els = {};
for (const id of ["message", "stats", "baitrow", "log", "quota", "pausebtn"]) {
  els[id] = document.getElementById(id);
}

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function refreshPanel() {
  els.message.textContent = paused ? "⏸ Paused — press P to resume." : game.message;
  const quota = quotaForDay(game.day);
  els.quota.innerHTML =
    `<div class="qbar"><div class="qfill" style="width:${Math.min(100, (game.dayScore / quota) * 100)}%"></div></div>` +
    `<div>Day ${game.day} quota: <b>${game.dayScore} / ${quota} pts</b>${quotaMet(game) ? " ✅ press <b>N</b> for next day" : ""}</div>`;
  els.stats.innerHTML = [
    ["⏰ Dusk in", fmtTime(game.timeLeft)],
    ["⭐ Score", game.score],
    ["🪙 Coins", game.coins],
    ["🎣 Rod", `${rodName(game.rod)} (Lv ${game.rod})`],
    ["🐟 Caught", `${game.caught} / ${game.casts} casts`],
    ["🔥 Streak", `×${game.streak} (best ×${game.bestStreak})`],
  ].map(([k, v]) => `<div class="stat"><span>${k}</span><b>${v}</b></div>`).join("");
  els.baitrow.innerHTML = BAITS.map((b) =>
    `<button class="bait${game.baitId === b.id ? " on" : ""}" data-bait="${b.id}">` +
    `${b.key} · ${b.name} ×${game.bait[b.id]}<small>${b.blurb} · ${b.price}c/5</small></button>`,
  ).join("") +
    `<button class="bait act" id="buybtn">B · Buy 5 bait</button>` +
    `<button class="bait act" id="upbtn">U · Upgrade rod${game.rod < 4 ? ` (${rodPrice(game.rod)}c)` : " (max)"}</button>`;
  for (const btn of els.baitrow.querySelectorAll("[data-bait]")) {
    btn.addEventListener("click", () => { selectBait(game, btn.dataset.bait); drainEvents(); refreshPanel(); });
  }
  document.getElementById("buybtn").addEventListener("click", () => { buyBait(game); drainEvents(); refreshPanel(); });
  document.getElementById("upbtn").addEventListener("click", () => { upgradeRod(game); drainEvents(); refreshPanel(); });
  els.log.innerHTML = SPECIES.map((s) => {
    const entry = game.log[s.id];
    const locked = s.unlock > game.day;
    return `<div class="logrow${entry ? " got" : ""}"><span>${entry ? s.emoji : "❔"} ${locked ? `??? (day ${s.unlock})` : s.name}</span>` +
      `<b>${entry ? `×${entry.count} · best ${entry.bestKg.toFixed(1)}kg` : `${s.points} pts`}</b></div>`;
  }).join("");
}

function drainEvents() {
  for (const kind of game.events.splice(0)) playEvent(kind);
}

bindInput(canvas, {
  press: () => { if (!paused && !shot) { press(game); drainEvents(); refreshPanel(); } },
  release: () => { if (!paused && !shot) { release(game); drainEvents(); refreshPanel(); } },
  bait: (key) => { const b = BAITS.find((x) => x.key === key); if (b) selectBait(game, b.id); drainEvents(); refreshPanel(); },
  buy: () => { buyBait(game); drainEvents(); refreshPanel(); },
  upgrade: () => { upgradeRod(game); drainEvents(); refreshPanel(); },
  nextDay: () => { nextDay(game); drainEvents(); refreshPanel(); },
  pause: () => { paused = !paused; refreshPanel(); },
  restart: () => { game = newGame(seed); paused = false; refreshPanel(); },
});
els.pausebtn.addEventListener("click", () => { paused = !paused; refreshPanel(); });

let last = performance.now();
let panelT = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!paused && !shot) {
    tick(game, dt);
    drainEvents();
    panelT += dt;
    if (panelT > 0.15) { panelT = 0; refreshPanel(); }
  }
  drawScene(ctx, game, shot ? 12.5 : now / 1000);
  requestAnimationFrame(frame);
}
refreshPanel();
requestAnimationFrame(frame);
