"use strict";

const { mouse, Point, Button, straightTo } = require("@nut-tree-fork/nut-js");

// Move o mouse instantaneamente (sem animação) para resposta de touchpad fluida.
mouse.config.mouseSpeed = 9999;
mouse.config.autoDelayMs = 0;

const BUTTONS = {
  left: Button.LEFT,
  right: Button.RIGHT,
  middle: Button.MIDDLE,
};

/** Move o cursor de forma relativa (delta) — usado pelo touchpad do celular. */
async function moveRelative(dx, dy, sensitivity = 1) {
  const pos = await mouse.getPosition();
  const target = new Point(
    Math.round(pos.x + dx * sensitivity),
    Math.round(pos.y + dy * sensitivity)
  );
  await mouse.setPosition(target);
}

/** Move o cursor para uma posição absoluta na tela. */
async function moveTo(x, y) {
  await mouse.setPosition(new Point(Math.round(x), Math.round(y)));
}

/** Clique simples. button: "left" | "right" | "middle". */
async function click(button = "left") {
  await mouse.click(BUTTONS[button] || Button.LEFT);
}

/** Clique duplo (esquerdo). */
async function doubleClick() {
  await mouse.doubleClick(Button.LEFT);
}

/** Scroll vertical/horizontal. Valores positivos/negativos definem a direção. */
async function scroll(dy = 0, dx = 0) {
  if (dy > 0) await mouse.scrollDown(dy);
  else if (dy < 0) await mouse.scrollUp(-dy);
  if (dx > 0) await mouse.scrollRight(dx);
  else if (dx < 0) await mouse.scrollLeft(-dx);
}

module.exports = { moveRelative, moveTo, click, doubleClick, scroll };
