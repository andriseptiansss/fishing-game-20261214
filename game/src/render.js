// Canvas scene: dusk sky, pier and angler, line and bobber, fish
// shadows under the surface, splash rings and the timing bars.

export const W = 920;
export const H = 600;
const WATER_Y = 372;
const PIER_X = 150;

function bobberPos(game, t) {
  const x = PIER_X + 90 + game.dist * (W - PIER_X - 190);
  const bob = Math.sin(t * 2.4 + game.dist * 9) * 3;
  const dip = game.phase === "bite" ? 10 : game.phase === "nibble" ? 5 : 0;
  return { x, y: WATER_Y + 26 + bob + dip };
}

function drawSky(ctx, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, "#1d2a52");
  grad.addColorStop(0.55, "#5a4a7a");
  grad.addColorStop(0.85, "#e88a5c");
  grad.addColorStop(1, "#f7b267");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, WATER_Y);
  // stars
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % W;
    const y = (i * 97) % 190;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + i));
    ctx.globalAlpha = tw * (1 - y / 220);
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // moon
  ctx.fillStyle = "#f6ead2";
  ctx.beginPath(); ctx.arc(798, 82, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(230,210,170,0.7)";
  ctx.beginPath(); ctx.arc(786, 72, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(812, 94, 5, 0, Math.PI * 2); ctx.fill();
  // far hills + lighthouse silhouette
  ctx.fillStyle = "#2c3358";
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  ctx.lineTo(0, 300); ctx.lineTo(180, 258); ctx.lineTo(360, 306);
  ctx.lineTo(560, 266); ctx.lineTo(760, 312); ctx.lineTo(W, 282);
  ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#232a4a";
  ctx.fillRect(858, 218, 20, 74);
  ctx.fillStyle = "#ffd97a";
  ctx.fillRect(862, 208, 12, 12);
  const beam = ctx.createLinearGradient(868, 214, 640, 260);
  beam.addColorStop(0, "rgba(255,217,122,0.35)");
  beam.addColorStop(1, "rgba(255,217,122,0)");
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(868, 208); ctx.lineTo(620, 238); ctx.lineTo(620, 292); ctx.lineTo(868, 222);
  ctx.closePath(); ctx.fill();
}

function drawWater(ctx, game, t) {
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, "#2e6f8e");
  grad.addColorStop(0.25, "#1f5673");
  grad.addColorStop(1, "#0e2f47");
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // moon glitter path
  ctx.fillStyle = "rgba(246,234,210,0.20)";
  for (let i = 0; i < 26; i++) {
    const y = WATER_Y + 8 + i * 8.4;
    const wob = Math.sin(t * 2 + i * 1.7) * 14;
    const w = 26 + i * 2.6;
    ctx.fillRect(798 - w / 2 + wob, y, w, 2.4);
  }
  // wave strokes
  ctx.strokeStyle = "rgba(190,230,245,0.35)";
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row++) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const y = WATER_Y + 16 + row * 44 + Math.sin(x / 46 + t * 1.6 + row) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // zone markers on the surface
  const zones = [["SHALLOWS", 0.2], ["REEDBED", 0.56], ["THE DEEP", 0.86]];
  ctx.font = "bold 12px system-ui, sans-serif";
  ctx.textAlign = "center";
  for (const [label, d] of zones) {
    const x = PIER_X + 90 + d * (W - PIER_X - 190);
    const active = game.zone && ["waiting", "nibble", "bite", "reeling"].includes(game.phase)
      && Math.abs(d - game.dist) < 0.2;
    ctx.fillStyle = active ? "#ffe9a8" : "rgba(220,240,250,0.55)";
    ctx.fillText(label, x, WATER_Y + 196);
  }
  // reeds
  ctx.strokeStyle = "#2f6b4f";
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const x = 470 + i * 13;
    const sway = Math.sin(t * 1.4 + i) * 5;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y + 60);
    ctx.quadraticCurveTo(x + sway, WATER_Y + 6, x + sway * 1.6, WATER_Y - 34 - (i % 3) * 12);
    ctx.stroke();
  }
}

function drawFishShadow(ctx, x, y, size, color, flip, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -1 : 1, 1);
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.75;
  const wag = Math.sin(t * 7) * 0.18;
  ctx.beginPath();
  ctx.ellipse(0, 0, size, size * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-size * 0.9, 0);
  ctx.lineTo(-size * 1.5, -size * (0.42 + wag));
  ctx.lineTo(-size * 1.5, size * (0.42 - wag));
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#10222e";
  ctx.beginPath(); ctx.arc(size * 0.55, -size * 0.1, Math.max(2, size * 0.09), 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawPierAndAngler(ctx, game, t) {
  // pier planks + posts
  ctx.fillStyle = "#5a4230";
  ctx.fillRect(0, WATER_Y - 6, PIER_X + 66, 14);
  ctx.fillStyle = "#6e5138";
  for (let x = 6; x < PIER_X + 60; x += 26) ctx.fillRect(x, WATER_Y - 6, 20, 4);
  ctx.fillStyle = "#463322";
  ctx.fillRect(26, WATER_Y + 8, 14, 120);
  ctx.fillRect(PIER_X + 34, WATER_Y + 8, 14, 132);
  // lantern on a post
  ctx.fillRect(PIER_X + 52, WATER_Y - 84, 6, 80);
  const glow = ctx.createRadialGradient(PIER_X + 55, WATER_Y - 92, 4, PIER_X + 55, WATER_Y - 92, 62);
  glow.addColorStop(0, "rgba(255,214,120,0.85)");
  glow.addColorStop(1, "rgba(255,214,120,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(PIER_X + 55, WATER_Y - 92, 62, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffca6a";
  ctx.fillRect(PIER_X + 47, WATER_Y - 102, 16, 20);
  ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = 2;
  ctx.strokeRect(PIER_X + 47, WATER_Y - 102, 16, 20);
  // creel basket
  ctx.fillStyle = "#8a6a42";
  ctx.beginPath();
  ctx.moveTo(38, WATER_Y - 6); ctx.lineTo(46, WATER_Y - 34); ctx.lineTo(84, WATER_Y - 34); ctx.lineTo(92, WATER_Y - 6);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#6e5138";
  ctx.beginPath(); ctx.moveTo(42, WATER_Y - 20); ctx.lineTo(88, WATER_Y - 20); ctx.stroke();

  // angler (seated silhouette with hat)
  const ax = PIER_X - 6;
  const ay = WATER_Y - 8;
  const lean = game.phase === "charging" ? -game.power * 8 : game.phase === "reeling" ? -6 - game.tension * 8 : 0;
  ctx.strokeStyle = "#1c2438";
  ctx.fillStyle = "#1c2438";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + 26, ay - 2); ctx.stroke(); // legs
  ctx.beginPath(); ctx.moveTo(ax + 24, ay - 2); ctx.lineTo(ax + 30, ay + 26); ctx.stroke();
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(ax, ay - 4); ctx.lineTo(ax + lean, ay - 58); ctx.stroke(); // torso
  ctx.beginPath(); ctx.arc(ax + lean + 2, ay - 72, 13, 0, Math.PI * 2); ctx.fill(); // head
  ctx.fillRect(ax + lean - 17, ay - 82, 38, 6); // hat brim
  ctx.fillRect(ax + lean - 10, ay - 94, 24, 13); // hat top
  ctx.fillStyle = "#e88a5c";
  ctx.fillRect(ax + lean - 10, ay - 84, 24, 4); // hat band
  ctx.strokeStyle = "#1c2438";
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(ax + lean, ay - 50); ctx.lineTo(ax + 34, ay - 38); ctx.stroke(); // arm

  // rod, bending with charge / tension
  const handX = ax + 34;
  const handY = ay - 38;
  const bend = game.phase === "charging" ? game.power * 46
    : game.phase === "reeling" ? 18 + game.tension * 64
    : game.phase === "bite" ? 34 : 10;
  const tipX = handX + 168 - bend * 0.35;
  const tipY = handY - 128 + bend;
  ctx.strokeStyle = "#3a2a1a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(handX, handY);
  ctx.quadraticCurveTo(handX + 96, handY - 96 + bend * 0.4, tipX, tipY);
  ctx.stroke();
  return { tipX, tipY };
}

function drawLineAndBobber(ctx, game, t, tip) {
  if (["ready", "charging", "dayover"].includes(game.phase)) return;
  const bob = bobberPos(game, t);
  let bx = bob.x;
  let by = bob.y;
  if (game.phase === "casting") {
    const k = Math.min(1, game.phaseT / 0.65);
    bx = tip.tipX + (bob.x - tip.tipX) * k;
    by = tip.tipY + (bob.y - tip.tipY) * k - Math.sin(k * Math.PI) * 90;
  }
  if (game.phase === "reeling") {
    bx = bob.x - game.progress * (bob.x - PIER_X - 90);
    by = WATER_Y + 30 + Math.sin(t * 9) * 6;
  }
  if (game.phase === "caught" && game.lastCatch) {
    bx = PIER_X + 96;
    by = WATER_Y - 66 + Math.sin(t * 6) * 4;
  }
  ctx.strokeStyle = "rgba(240,248,255,0.85)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  const sag = game.phase === "reeling" ? 4 : 42;
  ctx.quadraticCurveTo((tip.tipX + bx) / 2, Math.max(tip.tipY, by) + sag, bx, by);
  ctx.stroke();
  // splash rings
  if (["waiting", "nibble", "bite", "reeling"].includes(game.phase)) {
    ctx.strokeStyle = "rgba(220,245,255,0.6)";
    for (let i = 0; i < 3; i++) {
      const r = 8 + ((t * 26 + i * 13) % 38);
      ctx.globalAlpha = Math.max(0, 0.65 - r / 60);
      ctx.beginPath(); ctx.ellipse(bx, WATER_Y + 30, r * 1.7, r * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  // bobber
  ctx.fillStyle = "#e8452c";
  ctx.beginPath(); ctx.arc(bx, by, 7, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#f6ead2";
  ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = "#7a2015"; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI * 2); ctx.stroke();
  return { x: bx, y: by };
}

function drawBar(ctx, x, y, w, h, frac, fill, label) {
  ctx.fillStyle = "rgba(10,18,32,0.72)";
  ctx.beginPath(); ctx.roundRect(x - 6, y - 22, w + 12, h + 32, 9); ctx.fill();
  ctx.fillStyle = "#f2e9d8";
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(label, x, y - 7);
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.fill();
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, Math.max(0, Math.min(1, frac)) * w, h, 6); ctx.fill();
}

function drawOverlays(ctx, game, t, bob) {
  ctx.textAlign = "center";
  if (game.phase === "charging") {
    const x = W / 2 - 210;
    drawBar(ctx, x, 84, 420, 20, game.power, game.power > 0.72 ? "#7fd86a" : "#f2c14e",
      `CAST POWER — release to throw (${game.power > 0.72 ? "THE DEEP!" : game.power > 0.4 ? "reedbed" : "shallows"})`);
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillRect(x + 420 * 0.72, 84, 3, 20);
  }
  if (game.phase === "bite" && bob) {
    const pulse = 1 + Math.sin(t * 18) * 0.16;
    ctx.save();
    ctx.translate(bob.x, bob.y - 58);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = "#e8452c";
    ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 36px system-ui, sans-serif";
    ctx.fillText("!", 0, 13);
    ctx.restore();
  }
  if (game.phase === "reeling" && game.fish) {
    drawBar(ctx, 250, 62, 420, 18, game.progress, "#5cc8e8",
      `REELING IN — ${game.fish.emoji} ${game.fish.name} (${game.fishKg.toFixed(1)} kg)`);
    const tFill = game.tension > 0.82 ? "#e8452c" : game.tension > 0.35 ? "#7fd86a" : "#f2c14e";
    drawBar(ctx, 250, 116, 420, 18, game.tension, tFill,
      game.struggle ? "⚠️ IT SURGES — EASE OFF!" : "LINE TENSION — hold in the green");
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.fillRect(250 + 420 * 0.82, 116, 3, 18);
  }
  if (game.phase === "caught" && game.lastCatch) {
    const c = game.lastCatch;
    ctx.fillStyle = "rgba(12,22,38,0.88)";
    ctx.beginPath(); ctx.roundRect(W / 2 - 235, 52, 470, 118, 16); ctx.fill();
    ctx.strokeStyle = "#f2c14e"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(W / 2 - 235, 52, 470, 118, 16); ctx.stroke();
    ctx.fillStyle = "#ffe9a8";
    ctx.font = "bold 30px system-ui, sans-serif";
    ctx.fillText(`${c.species.emoji} ${c.species.name}!`, W / 2, 96);
    ctx.fillStyle = "#f2e9d8";
    ctx.font = "20px system-ui, sans-serif";
    ctx.fillText(`${c.kg.toFixed(1)} kg · +${c.points} pts · +${c.coins} coins${c.streak > 1 ? ` · streak ×${c.streak}` : ""}`, W / 2, 128);
    ctx.font = "15px system-ui, sans-serif";
    ctx.fillStyle = "rgba(242,233,216,0.75)";
    ctx.fillText("Into the creel it goes.", W / 2, 152);
    drawFishShadow(ctx, PIER_X + 96, WATER_Y - 66, 44, c.species.color, false, t);
  }
  if (game.gameOver) {
    ctx.fillStyle = "rgba(8,12,26,0.78)";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#ffe9a8";
    ctx.font = "bold 46px system-ui, sans-serif";
    ctx.fillText("🌙 Dusk falls on Tidebell Pier", W / 2, 240);
    ctx.fillStyle = "#f2e9d8";
    ctx.font = "22px system-ui, sans-serif";
    ctx.fillText(`Final score ${game.score} · ${game.caught} fish · best streak ×${game.bestStreak}`, W / 2, 288);
    ctx.font = "18px system-ui, sans-serif";
    ctx.fillText("Press R to fish a new evening.", W / 2, 328);
  }
}

export function drawScene(ctx, game, t) {
  ctx.clearRect(0, 0, W, H);
  drawSky(ctx, t);
  drawWater(ctx, game, t);
  // ambient fish shadows drifting by
  for (let i = 0; i < 4; i++) {
    const speed = 14 + i * 7;
    const x = ((t * speed + i * 260) % (W + 220)) - 110;
    const y = WATER_Y + 74 + i * 38 + Math.sin(t + i * 2) * 6;
    drawFishShadow(ctx, x, y, 20 + i * 5, "rgba(16,44,62,0.9)", false, t + i);
  }
  // the interested fish circling the bobber
  if (["waiting", "nibble", "bite"].includes(game.phase)) {
    const bob = bobberPos(game, t);
    const near = game.phase === "waiting" ? 74 : 30;
    const fx = bob.x + Math.sin(t * 1.7) * near;
    drawFishShadow(ctx, fx, WATER_Y + 66, game.phase === "bite" ? 34 : 26,
      game.fish ? game.fish.color : "rgba(30,70,92,0.95)", Math.cos(t * 1.7) < 0, t);
  }
  if (game.phase === "reeling" && game.fish) {
    const fx = PIER_X + 90 + game.dist * (W - PIER_X - 190) * (1 - game.progress) + game.progress * 0;
    drawFishShadow(ctx, Math.max(PIER_X + 110, fx), WATER_Y + 44 + Math.sin(t * 8) * 7,
      30 + game.fish.fight * 16, game.fish.color, true, t);
  }
  const tip = drawPierAndAngler(ctx, game, t);
  const bob = drawLineAndBobber(ctx, game, t, tip);
  drawOverlays(ctx, game, t, bob);
}
