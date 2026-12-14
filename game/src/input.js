// Keyboard + mouse/touch: hold-and-release is the whole game, plus
// bait, shop, next-day, pause and restart keys.

export function bindInput(canvas, handlers) {
  const pressKeys = new Set([" ", "Spacebar"]);
  window.addEventListener("keydown", (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (pressKeys.has(key)) {
      event.preventDefault();
      handlers.press();
    } else if (key === "1" || key === "2" || key === "3") handlers.bait(key);
    else if (key === "b" || key === "B") handlers.buy();
    else if (key === "u" || key === "U") handlers.upgrade();
    else if (key === "n" || key === "N") handlers.nextDay();
    else if (key === "p" || key === "P") handlers.pause();
    else if (key === "r" || key === "R") handlers.restart();
  });
  window.addEventListener("keyup", (event) => {
    if (pressKeys.has(event.key)) {
      event.preventDefault();
      handlers.release();
    }
  });
  canvas.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    canvas.setPointerCapture(event.pointerId);
    handlers.press();
  });
  canvas.addEventListener("pointerup", () => handlers.release());
  canvas.addEventListener("pointercancel", () => handlers.release());
}
